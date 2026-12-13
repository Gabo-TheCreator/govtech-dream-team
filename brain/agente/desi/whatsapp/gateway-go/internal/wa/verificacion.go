// Package wa implementa la verificación del webhook de WhatsApp Cloud (Meta)
// y el parseo del payload. Es el espejo en Go de la referencia Node
// (verificacion.mjs + parser.mjs): mismo contrato, misma semántica.
//
// Reglas duras:
//   - El secreto (WHATSAPP_APP_SECRET) y el verify token viven SOLO en runtime (env).
//     Nunca en el repo, la imagen ni los logs.
//   - La firma se calcula sobre los BYTES CRUDOS del body, no sobre el JSON
//     re-serializado: reserializar cambiaría bytes y rompería la firma.
//   - Comparaciones en tiempo constante (hmac.Equal / subtle) para no filtrar por
//     temporización.
package wa

import (
	"crypto/hmac"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"strings"
)

// ResultadoHandshake es la salida del GET de verificación.
type ResultadoHandshake struct {
	OK        bool
	Challenge string
	Motivo    string
}

// VerificarHandshake valida el GET de verificación de Meta:
// hub.mode=subscribe & hub.verify_token coincide -> devuelve hub.challenge tal cual.
func VerificarHandshake(mode, token, challenge, verifyToken string) ResultadoHandshake {
	if verifyToken == "" {
		return ResultadoHandshake{Motivo: "verify_token_no_configurado"}
	}
	if mode != "subscribe" {
		return ResultadoHandshake{Motivo: "modo_invalido"}
	}
	if subtle.ConstantTimeCompare([]byte(token), []byte(verifyToken)) != 1 {
		return ResultadoHandshake{Motivo: "verify_token_no_coincide"}
	}
	if challenge == "" {
		return ResultadoHandshake{Motivo: "challenge_vacio"}
	}
	return ResultadoHandshake{OK: true, Challenge: challenge}
}

// ResultadoFirma es la salida de la verificación de X-Hub-Signature-256.
type ResultadoFirma struct {
	OK     bool
	Motivo string
}

// VerificarFirma valida el header "sha256=<hex>" contra HMAC-SHA256(appSecret, rawBody).
// rawBody DEBE ser el cuerpo crudo exacto recibido en el POST.
func VerificarFirma(rawBody []byte, header, appSecret string) ResultadoFirma {
	if appSecret == "" {
		return ResultadoFirma{Motivo: "app_secret_no_configurado"}
	}
	if !strings.HasPrefix(header, "sha256=") {
		return ResultadoFirma{Motivo: "firma_ausente_o_mal_formada"}
	}
	recibidoHex := strings.TrimSpace(header[len("sha256="):])
	recibido, err := hex.DecodeString(recibidoHex)
	if err != nil || len(recibido) == 0 {
		return ResultadoFirma{Motivo: "firma_mal_formada"}
	}
	mac := hmac.New(sha256.New, []byte(appSecret))
	mac.Write(rawBody)
	esperado := mac.Sum(nil)
	if !hmac.Equal(recibido, esperado) {
		return ResultadoFirma{Motivo: "firma_no_coincide"}
	}
	return ResultadoFirma{OK: true}
}

// Firmar calcula el header de firma para un cuerpo dado (útil en tests/fixtures).
func Firmar(rawBody []byte, appSecret string) string {
	mac := hmac.New(sha256.New, []byte(appSecret))
	mac.Write(rawBody)
	return "sha256=" + hex.EncodeToString(mac.Sum(nil))
}
