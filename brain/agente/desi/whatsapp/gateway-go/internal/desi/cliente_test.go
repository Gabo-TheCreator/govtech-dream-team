package desi

import (
	"strings"
	"testing"
)

func TestAEntradaNoFiltraPIIEnIDs(t *testing.T) {
	m := MensajeWA{ID: "wamid.XYZ", From: "573110000000", Texto: "necesito orientación", Timestamp: "1700000000"}
	e := AEntrada(m)

	if e.Texto != "necesito orientación" {
		t.Fatalf("texto no transportado: %q", e.Texto)
	}
	if e.RequestID != "wamid.XYZ" {
		t.Fatalf("request_id debía ser el wamid: %q", e.RequestID)
	}
	// El número (PII) NO debe aparecer en claro en session_id.
	if strings.Contains(e.SessionID, "573110000000") {
		t.Fatalf("session_id no debe contener el número en claro: %q", e.SessionID)
	}
	if !strings.HasPrefix(e.SessionID, "wa_") {
		t.Fatalf("session_id debía ser id opaco wa_*: %q", e.SessionID)
	}
	// Por defecto, sin autorización de datos.
	if e.AutorizacionDatos {
		t.Fatal("autorizacion_datos debía ser false por defecto")
	}
	// No se infiere jurisdicción.
	if e.UbicacionMunicipal != nil {
		t.Fatal("ubicacion_municipal debía ser null (no se infiere)")
	}
}

func TestAEntradaSinIDDerivaRequestID(t *testing.T) {
	e := AEntrada(MensajeWA{From: "573110000000", Texto: "x", Timestamp: "1700"})
	if !strings.HasPrefix(e.RequestID, "wa_") {
		t.Fatalf("sin wamid, request_id debía derivarse opaco: %q", e.RequestID)
	}
}

func TestVersionContrato(t *testing.T) {
	if VersionContrato != "v1" || RutaProcesar != "/v1/desi/procesar" {
		t.Fatalf("contrato versionado inesperado: %s %s", VersionContrato, RutaProcesar)
	}
}
