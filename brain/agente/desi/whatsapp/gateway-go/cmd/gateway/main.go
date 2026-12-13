// Comando gateway: transporte/webhook delgado de WhatsApp -> Desi.
//
// NO CONECTADO a producción. TLS lo termina el proxy existente del VPS, NO este
// binario (documentado en el README). Secretos/variables se inyectan en runtime
// (env), nunca en la imagen. DESI_WA_ENABLED=false por defecto.
package main

import (
	"context"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/Gabo-TheCreator/govtech-dream-team/brain/agente/desi/whatsapp/gateway-go/internal/dedupe"
	"github.com/Gabo-TheCreator/govtech-dream-team/brain/agente/desi/whatsapp/gateway-go/internal/desi"
	"github.com/Gabo-TheCreator/govtech-dream-team/brain/agente/desi/whatsapp/gateway-go/internal/wa"
)

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo}))

	cfg := wa.Config{
		Habilitado:    env("DESI_WA_ENABLED", "false") == "true",
		VerifyToken:   env("WHATSAPP_VERIFY_TOKEN", ""),
		AppSecret:     env("WHATSAPP_APP_SECRET", ""),
		PhoneNumberID: env("WHATSAPP_PHONE_NUMBER_ID", ""),
		DesiAgentURL:  env("DESI_AGENT_URL", ""),
	}
	puerto := env("PORT", "8080")
	rutaDedupe := env("DEDUPE_PATH", "/data/dedupe.log") // volumen persistente

	// Dedupe persistente (sobrevive reinicio en el volumen montado).
	dd, err := dedupe.Nuevo(dedupe.Opciones{Ruta: rutaDedupe})
	if err != nil {
		log.Error("no se pudo abrir el store de dedupe", "error", err.Error(), "ruta", rutaDedupe)
		os.Exit(1)
	}
	defer dd.Cerrar()

	cliDesi := desi.NuevoCliente(cfg.DesiAgentURL, 10*time.Second)
	srv := wa.NuevoServidor(cfg, dd, cliDesi, log)

	httpSrv := &http.Server{
		Addr:              ":" + puerto,
		Handler:           srv.Handler(),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	// Apagado limpio: SIGINT/SIGTERM -> deja de aceptar, drena worker.
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	go func() {
		log.Info("gateway escuchando",
			"puerto", puerto,
			"habilitado", cfg.Habilitado,
			"phone_number_id_set", cfg.PhoneNumberID != "",
			"desi_url_set", cfg.DesiAgentURL != "",
		)
		if err := httpSrv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Error("servidor http falló", "error", err.Error())
			stop()
		}
	}()

	<-ctx.Done()
	log.Info("señal de apagado recibida, drenando")

	apagarCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()

	// 1) Dejar de aceptar conexiones nuevas.
	_ = httpSrv.Shutdown(apagarCtx)
	// 2) Drenar el worker (procesamiento asíncrono pendiente).
	srv.Apagar(apagarCtx)
	log.Info("apagado completo")
}

func env(clave, def string) string {
	if v, ok := os.LookupEnv(clave); ok {
		return v
	}
	return def
}
