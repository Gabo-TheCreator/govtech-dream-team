package wa

import "encoding/json"

// Formas mínimas del payload del webhook de WhatsApp Cloud API.
// Solo deserializamos lo que Desi necesita; el resto se ignora.

type payload struct {
	Object string  `json:"object"`
	Entry  []entry `json:"entry"`
}

type entry struct {
	Changes []change `json:"changes"`
}

type change struct {
	Field string      `json:"field"`
	Value changeValue `json:"value"`
}

type changeValue struct {
	Metadata metadata    `json:"metadata"`
	Messages []waMessage `json:"messages"`
	Statuses []waStatus  `json:"statuses"`
}

type metadata struct {
	PhoneNumberID string `json:"phone_number_id"`
}

type waMessage struct {
	ID        string `json:"id"`
	From      string `json:"from"`
	Timestamp string `json:"timestamp"`
	Type      string `json:"type"`
	Text      struct {
		Body string `json:"body"`
	} `json:"text"`
}

type waStatus struct {
	ID          string `json:"id"`
	Status      string `json:"status"`
	RecipientID string `json:"recipient_id"`
	Timestamp   string `json:"timestamp"`
}

// Mensaje normalizado y estable (espejo de normalizarMensaje en parser.mjs).
// From es PII: NO se loguea nunca.
type Mensaje struct {
	ID            string
	From          string
	Timestamp     string
	PhoneNumberID string
	Tipo          string
	Texto         string
	Soportado     bool
}

// Estado de entrega (sent/delivered/read/failed). No entra al pipeline de Desi.
type Estado struct {
	ID          string
	Status      string
	RecipientID string
	Timestamp   string
}

// Interpretacion es la separación statuses vs mensajes tras el filtro por phone_number_id.
type Interpretacion struct {
	Mensajes   []Mensaje
	Estados    []Estado
	Rechazados []string // motivos (p. ej. phone_number_id_distinto)
	Ignorados  []string
}

// Interpretar separa estados de mensajes y FILTRA DURO por phone_number_id:
// solo eventos del número de Desi entran; cualquier otro número que comparta la
// misma app de Meta (p. ej. Leodora) se rechaza. Esto aísla a Desi aunque la WABA
// sea compartida.
func Interpretar(rawBody []byte, phoneNumberIDEsperado string) Interpretacion {
	out := Interpretacion{}
	if phoneNumberIDEsperado == "" {
		out.Ignorados = append(out.Ignorados, "phone_number_id_esperado_no_configurado")
		return out
	}
	var p payload
	if err := json.Unmarshal(rawBody, &p); err != nil {
		out.Ignorados = append(out.Ignorados, "json_invalido")
		return out
	}
	if p.Object != "whatsapp_business_account" {
		out.Ignorados = append(out.Ignorados, "payload_no_es_whatsapp_business_account")
		return out
	}
	for _, e := range p.Entry {
		for _, ch := range e.Changes {
			if ch.Field != "messages" {
				out.Ignorados = append(out.Ignorados, "field_no_messages")
				continue
			}
			phoneID := ch.Value.Metadata.PhoneNumberID
			if phoneID != phoneNumberIDEsperado {
				out.Rechazados = append(out.Rechazados, "phone_number_id_distinto")
				continue
			}
			for _, st := range ch.Value.Statuses {
				out.Estados = append(out.Estados, Estado{
					ID:          st.ID,
					Status:      st.Status,
					RecipientID: st.RecipientID,
					Timestamp:   st.Timestamp,
				})
			}
			for _, m := range ch.Value.Messages {
				out.Mensajes = append(out.Mensajes, normalizarMensaje(m, phoneID))
			}
		}
	}
	return out
}

func normalizarMensaje(m waMessage, phoneNumberID string) Mensaje {
	msg := Mensaje{
		ID:            m.ID,
		From:          m.From,
		Timestamp:     m.Timestamp,
		PhoneNumberID: phoneNumberID,
		Tipo:          m.Type,
	}
	if m.Type == "" {
		msg.Tipo = "desconocido"
	}
	if m.Type == "text" && m.Text.Body != "" {
		msg.Texto = m.Text.Body
		msg.Soportado = true
	}
	// button/interactive/audio/image/... quedan como no soportados en esta capa.
	return msg
}
