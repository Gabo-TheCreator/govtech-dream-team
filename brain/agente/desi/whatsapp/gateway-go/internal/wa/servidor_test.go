package wa

import (
	"context"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/Gabo-TheCreator/govtech-dream-team/brain/agente/desi/whatsapp/gateway-go/internal/desi"
)

const (
	secretoPrueba = "secreto-de-prueba-solo-test"
	tokenPrueba   = "verify-token-de-prueba"
	phoneDesi     = "1331324870072089"
	phoneOtro     = "9999999999999999"
)

// ---- dobles de prueba ------------------------------------------------------

type dedupeMem struct {
	mu     sync.Mutex
	vistos map[string]bool
}

func nuevoDedupeMem() *dedupeMem { return &dedupeMem{vistos: map[string]bool{}} }
func (d *dedupeMem) YaVisto(id string) bool {
	d.mu.Lock()
	defer d.mu.Unlock()
	if id == "" {
		return false
	}
	if d.vistos[id] {
		return true
	}
	d.vistos[id] = true
	return false
}

type desiSpy struct {
	mu       sync.Mutex
	llamadas []desi.Entrada
	lento    time.Duration
}

func (s *desiSpy) Procesar(ctx context.Context, e desi.Entrada) error {
	if s.lento > 0 {
		select {
		case <-time.After(s.lento):
		case <-ctx.Done():
			return ctx.Err()
		}
	}
	s.mu.Lock()
	s.llamadas = append(s.llamadas, e)
	s.mu.Unlock()
	return nil
}
func (s *desiSpy) total() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	return len(s.llamadas)
}

func logSilencioso() *slog.Logger {
	return slog.New(slog.NewTextHandler(io.Discard, nil))
}

func servidorPrueba(habilitado bool, spy *desiSpy) (*Servidor, http.Handler) {
	cfg := Config{
		Habilitado:    habilitado,
		VerifyToken:   tokenPrueba,
		AppSecret:     secretoPrueba,
		PhoneNumberID: phoneDesi,
		DesiAgentURL:  "http://desi.interno",
	}
	s := NuevoServidor(cfg, nuevoDedupeMem(), spy, logSilencioso())
	return s, s.Handler()
}

func payloadTexto(phoneID, wamid, texto string) string {
	return `{"object":"whatsapp_business_account","entry":[{"changes":[{"field":"messages","value":{` +
		`"metadata":{"phone_number_id":"` + phoneID + `"},` +
		`"messages":[{"id":"` + wamid + `","from":"573110000000","timestamp":"1700000000","type":"text","text":{"body":"` + texto + `"}}]}}]}]}`
}

// ---- tests -----------------------------------------------------------------

func TestHandshakeOK(t *testing.T) {
	_, h := servidorPrueba(false, &desiSpy{})
	req := httptest.NewRequest(http.MethodGet,
		"/webhook?hub.mode=subscribe&hub.verify_token="+tokenPrueba+"&hub.challenge=reto-123", nil)
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("esperaba 200, dio %d", rec.Code)
	}
	if rec.Body.String() != "reto-123" {
		t.Fatalf("challenge mal devuelto: %q", rec.Body.String())
	}
}

func TestHandshakeTokenIncorrecto(t *testing.T) {
	_, h := servidorPrueba(false, &desiSpy{})
	req := httptest.NewRequest(http.MethodGet,
		"/webhook?hub.mode=subscribe&hub.verify_token=malo&hub.challenge=x", nil)
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("esperaba 403, dio %d", rec.Code)
	}
}

func TestFirmaValidaSobreBytesCrudos(t *testing.T) {
	spy := &desiSpy{}
	_, h := servidorPrueba(true, spy)
	body := payloadTexto(phoneDesi, "wamid.AAA", "hola")
	req := httptest.NewRequest(http.MethodPost, "/webhook", strings.NewReader(body))
	req.Header.Set("X-Hub-Signature-256", Firmar([]byte(body), secretoPrueba))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("esperaba 200, dio %d (%s)", rec.Code, rec.Body.String())
	}
	if rec.Body.String() != "EVENT_RECEIVED" {
		t.Fatalf("acuse inesperado: %q", rec.Body.String())
	}
}

func TestFirmaInvalidaRechaza(t *testing.T) {
	spy := &desiSpy{}
	_, h := servidorPrueba(true, spy)
	body := payloadTexto(phoneDesi, "wamid.BBB", "hola")
	req := httptest.NewRequest(http.MethodPost, "/webhook", strings.NewReader(body))
	// Firma de OTRO cuerpo: inválida sobre estos bytes.
	req.Header.Set("X-Hub-Signature-256", Firmar([]byte("otro cuerpo distinto"), secretoPrueba))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("esperaba 403 por firma inválida, dio %d", rec.Code)
	}
}

func TestFirmaSensibleAByte(t *testing.T) {
	// Verifica que la firma es sobre bytes crudos: mismo JSON con un espacio extra
	// (bytes distintos) debe fallar con la firma del original.
	body := payloadTexto(phoneDesi, "wamid.CCC", "hola")
	bodyConEspacio := body + " "
	sig := Firmar([]byte(body), secretoPrueba)
	if VerificarFirma([]byte(bodyConEspacio), sig, secretoPrueba).OK {
		t.Fatal("firma no debería validar con bytes distintos (re-serialización)")
	}
	if !VerificarFirma([]byte(body), sig, secretoPrueba).OK {
		t.Fatal("firma debería validar sobre los bytes exactos")
	}
}

func TestFiltroPorPhoneNumberID(t *testing.T) {
	spy := &desiSpy{}
	_, h := servidorPrueba(true, spy)
	// Evento de OTRO número (p. ej. Leodora): debe rechazarse, acuse 200 igual.
	body := payloadTexto(phoneOtro, "wamid.DDD", "hola")
	req := httptest.NewRequest(http.MethodPost, "/webhook", strings.NewReader(body))
	req.Header.Set("X-Hub-Signature-256", Firmar([]byte(body), secretoPrueba))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("esperaba acuse 200, dio %d", rec.Code)
	}
	time.Sleep(50 * time.Millisecond)
	if spy.total() != 0 {
		t.Fatalf("evento de otro número NO debía llegar a Desi, llegaron %d", spy.total())
	}
}

func TestAcuseNoBloqueaConLLMLento(t *testing.T) {
	// Desi tarda 2s; el acuse debe volver muy rápido (no espera al LLM).
	spy := &desiSpy{lento: 2 * time.Second}
	_, h := servidorPrueba(true, spy)
	body := payloadTexto(phoneDesi, "wamid.EEE", "consulta larga")
	req := httptest.NewRequest(http.MethodPost, "/webhook", strings.NewReader(body))
	req.Header.Set("X-Hub-Signature-256", Firmar([]byte(body), secretoPrueba))
	rec := httptest.NewRecorder()

	inicio := time.Now()
	h.ServeHTTP(rec, req)
	dur := time.Since(inicio)

	if rec.Code != http.StatusOK {
		t.Fatalf("esperaba 200, dio %d", rec.Code)
	}
	if dur > 500*time.Millisecond {
		t.Fatalf("el acuse se bloqueó %v esperando a Desi; debe ser inmediato", dur)
	}
}

func TestOffPorDefectoNoLlamaDesi(t *testing.T) {
	spy := &desiSpy{}
	_, h := servidorPrueba(false, spy) // DESI_WA_ENABLED=false
	body := payloadTexto(phoneDesi, "wamid.FFF", "hola")
	req := httptest.NewRequest(http.MethodPost, "/webhook", strings.NewReader(body))
	req.Header.Set("X-Hub-Signature-256", Firmar([]byte(body), secretoPrueba))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("esperaba acuse 200 aun estando OFF, dio %d", rec.Code)
	}
	time.Sleep(50 * time.Millisecond)
	if spy.total() != 0 {
		t.Fatalf("OFF no debía procesar en Desi, procesó %d", spy.total())
	}
}

func TestDedupeNoReprocesa(t *testing.T) {
	spy := &desiSpy{}
	s, h := servidorPrueba(true, spy)
	body := payloadTexto(phoneDesi, "wamid.GGG", "hola")
	sig := Firmar([]byte(body), secretoPrueba)
	for i := 0; i < 3; i++ {
		req := httptest.NewRequest(http.MethodPost, "/webhook", strings.NewReader(body))
		req.Header.Set("X-Hub-Signature-256", sig)
		h.ServeHTTP(httptest.NewRecorder(), req)
	}
	// Dar tiempo al worker.
	s.Apagar(contextoTimeout(t, 2*time.Second))
	if spy.total() != 1 {
		t.Fatalf("mismo wamid debía procesarse 1 vez, se procesó %d", spy.total())
	}
}

func TestHealthReady(t *testing.T) {
	_, h := servidorPrueba(false, &desiSpy{})
	for _, ruta := range []string{"/healthz", "/readyz"} {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, ruta, nil))
		if rec.Code != http.StatusOK {
			t.Fatalf("%s esperaba 200, dio %d", ruta, rec.Code)
		}
	}
}

func contextoTimeout(t *testing.T, d time.Duration) context.Context {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), d)
	t.Cleanup(cancel)
	return ctx
}
