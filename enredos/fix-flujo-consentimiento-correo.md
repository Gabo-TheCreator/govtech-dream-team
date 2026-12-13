# Rediseno del flujo de enredo + correo en primera persona (2026-12-13)

Feedback del equipo, 4 correcciones:

1. **Consentimiento habeas data ANTES de pedir datos**, con botones [Si autorizo] [No autorizo]
   (Ley 1581). Si dice NO: solo se le muestra informacion, no se pide ningun dato.
2. **El correo lo escribe EL CIUDADANO en primera persona** ("Yo, Laura Bautista, me dirijo...").
   Desenredo ya NO aparece como remitente ni intermediario representante.
3. **Firma del ciudadano** (Cordialmente, <nombre>). El numero de enredo va al pie como dato
   interno de seguimiento, no como "radicado" que la entidad necesite.
4. **Se muestra el correo completo al ciudadano** y debe aprobarlo con botones [Si, enviar]
   [No enviar] antes de enviarlo.

Todas las decisiones usan **botones de respuesta rapida** (wa_send_buttons), no texto.
El webhook captura el click (interactive.button_reply.id): hd_si/hd_no, env_si/env_no, enr_si/enr_no.

Nuevo orden del flujo:
  orientar -> ofrecer -> CONSENTIMIENTO(botones) -> nombre -> documento -> correo
  -> PREVIEW del correo + aprobar(botones) -> crear enredo + enviar + numero.

P0 (emergencia) intacto.
