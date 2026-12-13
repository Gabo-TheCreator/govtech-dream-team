package wa

import (
	"context"
	"io"
	"log/slog"
	"net/http"
	"sync"
	"time"

	"github.com/Gabo-TheCreator/govtech-dream-team/brain/agente/desi/whatsapp/gateway-go/internal/desi"
)

// Config del gateway. Solo NOMBRES de variables; los valores llegan en runtime
// (env), nunca en la imagen ni el repo.
type Config struct {
	Habilitado    bool   // DESI_WA_ENABLED (false por defecto)
	VerifyToken   string // WHATSAPP_VERIFY_TOKEN
	AppSecret     string // WHATSAPP_APP_SECRET
	PhoneNumberID string // WHATSAPP_PHONE_NUMBER_ID (= 1331324870072089)
	DesiAgentURL  string // DESI_AGENT_URL
	MaxBody       int64  // límite de bytes del body del POST
}

// Dedupe es la interfaz mínima que el servidor necesita (idempotencia persistente).
type Dedupe interface {
	YaVisto(id string) bool
}

// ClienteDesi es la interfaz del transporte hacia Desi (mockeable en tests).
type ClienteDesi interface {
	Procesar(ctx context.Context, e desi.Entrada) error
}

// Servidor es el transporte/webhook delgado.
type Servidor struct {
	cfg    Config
	dedupe Dedupe
	desi   ClienteDesi
	log    *slog.Logger

	cola   chan desi.Entrada // buffer: desacopla el acuse del procesamiento a Desi
	wg     sync.WaitGroup
	ready  bool
	readyM sync.RWMutex
}

// NuevoServidor arma el servidor y lanza el worker asíncrono.
func NuevoServidor(cfg Config, d Dedupe, c ClienteDesi, log *slog.Logger) *Servidor {
	if cfg.MaxBody <= 0 {
		cfg.MaxBody = 1 << 20 // 1 MiB
	}
	s := &Servidor{
		cfg:    cfg,
		dedupe: d,
		desi:   c,
		log:    log,
		cola:   make(chan desi.Entrada, 1024),
	}
	s.setReady(true)
	s.wg.Add(1)
	go s.worker()
	return s
}

// Handler devuelve el mux con todas las rutas.
func (s *Servidor) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/webhook", s.webhook)
	mux.HandleFunc("/healthz", s.healthz) // liveness: ¿el proceso responde?
	mux.HandleFunc("/readyz", s.readyz)   // readiness: ¿listo para tráfico?
	return mux
}

// webhook despacha GET (verificación) y POST (callback).
func (s *Servidor) webhook(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		s.handshake(w, r)
	case http.MethodPost:
		s.callback(w, r)
	default:
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
	}
}

func (s *Servidor) handshake(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	res := VerificarHandshake(
		q.Get("hub.mode"),
		q.Get("hub.verify_token"),
		q.Get("hub.challenge"),
		s.cfg.VerifyToken,
	)
	if !res.OK {
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}
	w.Header().Set("Content-Type", "text/plain; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	_, _ = io.WriteString(w, res.Challenge)
}

// callback: ACUSE NO BLOQUEANTE. Se verifica firma -> se parsea -> se deduplica ->
// se ENCOLA el evento -> se responde 200 de inmediato. El procesamiento a Desi
// (potencialmente lento/LLM) ocurre en el worker, FUERA del path del acuse, para
// que Meta nunca reintente por lentitud del modelo.
func (s *Servidor) callback(w http.ResponseWriter, r *http.Request) {
	// Límite de body: evita cuerpos enormes.
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, s.cfg.MaxBody))
	if err != nil {
		http.Error(w, "payload too large", http.StatusRequestEntityTooLarge)
		return
	}

	// 1) Firma sobre los BYTES CRUDOS (no sobre JSON re-serializado).
	if f := VerificarFirma(raw, r.Header.Get("X-Hub-Signature-256"), s.cfg.AppSecret); !f.OK {
		s.log.Warn("firma rechazada", "motivo", f.Motivo)
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	// 2) Parseo + filtro por phone_number_id + separación statuses/mensajes.
	in := Interpretar(raw, s.cfg.PhoneNumberID)
	for _, motivo := range in.Rechazados {
		s.log.Info("evento rechazado", "motivo", motivo)
	}

	encolados := 0
	for _, m := range in.Mensajes {
		// 3) Idempotencia persistente ANTES de encolar.
		if s.dedupe.YaVisto(m.ID) {
			continue
		}
		if !m.Soportado {
			continue
		}
		// 4) OFF por defecto: con la bandera apagada, se verifica y deduplica pero
		//    NO se procesa.
		if !s.cfg.Habilitado {
			continue
		}
		entrada := desi.AEntrada(desi.MensajeWA{
			ID:        m.ID,
			From:      m.From,
			Texto:     m.Texto,
			Timestamp: m.Timestamp,
		})
		// 5) Encolar SIN bloquear el acuse. Si la cola está llena, se descarta con
		//    log (backpressure); Meta reintregará por falta de procesamiento, no de
		//    acuse. En prod la "cola" es un store durable, no un buffer en memoria.
		select {
		case s.cola <- entrada:
			encolados++
		default:
			s.log.Warn("cola llena, evento descartado (reintrega esperada)")
		}
	}

	s.log.Info("acuse",
		"mensajes", len(in.Mensajes),
		"estados", len(in.Estados),
		"encolados", encolados,
		"habilitado", s.cfg.Habilitado,
	)

	// Ack liviano SIEMPRE (si la firma fue válida) para evitar reintentos por lentitud.
	w.WriteHeader(http.StatusOK)
	_, _ = io.WriteString(w, "EVENT_RECEIVED")
}

// worker consume la cola y llama a Desi FUERA del path del acuse.
// Entrega at-least-once: ante error reintenta con backoff acotado. NO se afirma
// exactly-once hacia afuera; la idempotencia aguas abajo la asegura Desi/outbound.
func (s *Servidor) worker() {
	defer s.wg.Done()
	for e := range s.cola {
		s.procesarConReintento(e)
	}
}

func (s *Servidor) procesarConReintento(e desi.Entrada) {
	const maxIntentos = 3
	backoff := 500 * time.Millisecond
	for intento := 1; intento <= maxIntentos; intento++ {
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		err := s.desi.Procesar(ctx, e)
		cancel()
		if err == nil {
			return
		}
		s.log.Warn("fallo al procesar en Desi", "intento", intento, "error", err.Error())
		if intento < maxIntentos {
			time.Sleep(backoff)
			backoff *= 2
		}
	}
	// Agotados los reintentos: en prod iría a una dead-letter durable. Aquí se loguea.
	s.log.Error("evento no procesado tras reintentos (requiere dead-letter en prod)")
}

func (s *Servidor) healthz(w http.ResponseWriter, _ *http.Request) {
	w.WriteHeader(http.StatusOK)
	_, _ = io.WriteString(w, "ok")
}

func (s *Servidor) readyz(w http.ResponseWriter, _ *http.Request) {
	s.readyM.RLock()
	ready := s.ready
	s.readyM.RUnlock()
	if !ready {
		http.Error(w, "draining", http.StatusServiceUnavailable)
		return
	}
	w.WriteHeader(http.StatusOK)
	_, _ = io.WriteString(w, "ready")
}

func (s *Servidor) setReady(v bool) {
	s.readyM.Lock()
	s.ready = v
	s.readyM.Unlock()
}

// Apagar hace shutdown limpio: marca no-ready, cierra la cola y espera a que el
// worker drene lo encolado (dentro del contexto dado).
func (s *Servidor) Apagar(ctx context.Context) {
	s.setReady(false)
	close(s.cola)
	done := make(chan struct{})
	go func() {
		s.wg.Wait()
		close(done)
	}()
	select {
	case <-done:
		s.log.Info("worker drenado limpio")
	case <-ctx.Done():
		s.log.Warn("timeout de apagado: quedaron eventos sin drenar")
	}
}
