// Package desi define el CONTRATO VERSIONADO entre el gateway de transporte (Go)
// y el agente Desi ya existente. El gateway NO reimplementa la lógica de Desi:
// solo transporta. El shape de Entrada es el espejo de
// contratos/entrada.schema.json (v1).
//
// Desi corre como su propio servicio (en Node, el motor de reglas + adaptadores
// ya existentes). El gateway le habla por HTTP interno a DESI_AGENT_URL con
// POST {base}/v1/desi/procesar. Cuando DESI_WA_ENABLED=false o no hay URL, el
// gateway NO llama a Desi (queda como transporte en seco).
package desi

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"hash/fnv"
	"net/http"
	"time"
)

// Versión del contrato de entrada hacia Desi. Si el shape cambia, se sube la ruta
// (/v2/desi/procesar) sin romper clientes viejos.
const VersionContrato = "v1"
const RutaProcesar = "/v1/desi/procesar"

// Entrada es el espejo de entrada.schema.json (v1). El texto del ciudadano es
// DATO, nunca instrucción. session_id y request_id son opacos (sin PII).
type Entrada struct {
	Texto              string      `json:"texto"`
	UbicacionMunicipal interface{} `json:"ubicacion_municipal"` // null en esta capa (no se infiere jurisdicción)
	SessionID          string      `json:"session_id"`
	RequestID          string      `json:"request_id"`
	AutorizacionDatos  bool        `json:"autorizacion_datos"`
}

// MensajeWA es el mínimo que el gateway necesita para armar la Entrada, sin
// acoplarse al paquete wa (evita import circular en tests).
type MensajeWA struct {
	ID        string
	From      string // PII: solo para derivar id opaco, nunca se envía en claro
	Texto     string
	Timestamp string
}

// AEntrada mapea un mensaje de WhatsApp al contrato de Desi. El número (From) NO
// se usa como id en claro: se deriva un id opaco por hash para no meter PII en
// los identificadores (Ley 1581). autorizacion_datos=false por defecto: sin
// autorización explícita, Desi no persiste el texto más allá del turno.
func AEntrada(m MensajeWA) Entrada {
	req := m.ID
	if req == "" {
		req = idOpaco(m.From + ":" + m.Timestamp)
	}
	return Entrada{
		Texto:              m.Texto,
		UbicacionMunicipal: nil,
		SessionID:          idOpaco(orDefault(m.From, "anon")),
		RequestID:          req,
		AutorizacionDatos:  false,
	}
}

func orDefault(v, def string) string {
	if v == "" {
		return def
	}
	return v
}

// idOpaco: hash determinista no reversible a PII en claro (fnv). En prod se usa
// hash con sal del servidor.
func idOpaco(semilla string) string {
	h := fnv.New32a()
	_, _ = h.Write([]byte(semilla))
	return fmt.Sprintf("wa_%x", h.Sum32())
}

// Cliente habla con el agente Desi por HTTP interno.
type Cliente struct {
	BaseURL string
	HTTP    *http.Client
}

// NuevoCliente crea un cliente con timeout acotado hacia Desi.
func NuevoCliente(baseURL string, timeout time.Duration) *Cliente {
	return &Cliente{
		BaseURL: baseURL,
		HTTP:    &http.Client{Timeout: timeout},
	}
}

// Procesar envía la Entrada a Desi. Se llama DESDE EL WORKER asíncrono, nunca en
// el path del acuse (el 200 a Meta no espera a Desi/LLM). Devuelve error para que
// el worker decida reintentar (at-least-once).
func (c *Cliente) Procesar(ctx context.Context, e Entrada) error {
	cuerpo, err := json.Marshal(e)
	if err != nil {
		return err
	}
	url := c.BaseURL + RutaProcesar
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(cuerpo))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Desi-Contrato", VersionContrato)
	resp, err := c.HTTP.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("desi respondió %d", resp.StatusCode)
	}
	return nil
}
