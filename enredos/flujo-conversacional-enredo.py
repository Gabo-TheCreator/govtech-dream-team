# FLUJO_ENREDO_V1 — maquina de estados para generar un "enredo" (tracking + correo real).
CONSULTA_RE = re.compile(r"\b(consultar|consulta|estado|c[oó]mo va|seguimiento|mi enredo)\b", re.I)
ACEPTA_RE = re.compile(r"\b(s[ií]|dale|hazlo|ok|listo|de una|por favor|porfa|claro|quiero|hagamoslo|vamos|obvio)\b", re.I)
RECHAZA_RE = re.compile(r"\b(no|despu[eé]s|luego|ahorita no|m[aá]s tarde|mejor no)\b", re.I)
ENR_NUM_RE = re.compile(r"ENR-[A-Z0-9]{4,8}", re.I)

def _ctx_desi_de_resp(d):
    bl = (d.get("base_legal") or {}) if isinstance(d, dict) else {}
    return {
        "puerta": d.get("puerta") or "",
        "base_legal": (bl.get("norma") or "") + ((" art. " + str(bl.get("articulo"))) if bl.get("articulo") else ""),
        "municipio": "",
        "modalidad": "desconocido",
        "resumen": (d.get("texto") or "")[:500],
    }

def flujo_enredo(con, wa_id, text, estado, ctx_desi):
    if ENR is None:
        return None, estado
    t = (text or "").strip()
    paso = estado.get("paso")

    # CONSULTA
    if paso == "consulta_doc":
        if ENR.documento_valido(t):
            estado["doc_consulta"] = re.sub(r"[.\s-]", "", t); estado["paso"] = "consulta_num"
            return "Gracias. Ahora dime tu numero de enredo (empieza con ENR-).", estado
        return "Necesito tu numero de documento (solo numeros) para buscar tu enredo.", estado
    if paso == "consulta_num":
        m = ENR_NUM_RE.search(t)
        if m:
            e = ENR.consultar_enredo(estado.get("doc_consulta", ""), m.group(0).upper())
            estado.clear()
            if e:
                return ("Tu enredo " + e["numero_enredo"] + " esta en estado: " + e["estado"] + ".\n"
                        "Entidad: " + e["entidad_nombre"] + ".\n"
                        "Caso: " + (e["resumen_caso"][:200]) + "\n"
                        "En cuanto la entidad responda, te avisamos aqui."), estado
            return "No encontre un enredo con ese documento y numero. Revisa los datos e intenta de nuevo.", estado
        return "Ese numero no parece valido. Debe empezar con ENR- (ej. ENR-ABC123).", estado
    if not paso and CONSULTA_RE.search(t):
        estado = {"paso": "consulta_doc"}
        return "Claro, reviso tu caso. Dime tu numero de documento, por favor.", estado

    # GENERAR
    if paso == "ofrecido":
        if RECHAZA_RE.search(t) and not ACEPTA_RE.search(t):
            estado.clear()
            return "Listo, cuando quieras te ayudo a enviarlo. ¿Algo mas en lo que te oriente?", estado
        if ACEPTA_RE.search(t):
            estado = {"paso": "pedir_nombre", "ctx": ctx_desi or estado.get("ctx", {})}
            return "Perfecto. Para armar tu solicitud, ¿cual es tu nombre completo?", estado
        return None, estado

    if paso == "pedir_nombre":
        if len(t) >= 3:
            estado["nombre"] = t[:120]; estado["paso"] = "pedir_doc"
            return "Gracias, " + t.split()[0] + ". ¿Cual es tu numero de documento?", estado
        return "Dime tu nombre completo, por favor.", estado

    if paso == "pedir_doc":
        if ENR.documento_valido(t):
            estado["documento"] = re.sub(r"[.\s-]", "", t); estado["paso"] = "pedir_correo"
            return "Ahora dime tu correo electronico (te dejaremos en copia del envio).", estado
        return "Necesito un numero de documento valido (solo numeros).", estado

    if paso == "pedir_correo":
        if ENR.correo_valido(t):
            estado["correo"] = t.strip(); estado["paso"] = "consentimiento"
            ctx = estado.get("ctx", {})
            ent = ENR.buscar_entidad(ctx.get("puerta", ""), ctx.get("municipio", "")) or {}
            estado["entidad"] = ent
            return ("Voy a enviar tu solicitud a " + (ent.get("nombre") or "la entidad competente") + ", "
                    "con tus datos, y te dejo en copia. Esto autoriza el tratamiento de tus datos personales "
                    "para este tramite (Ley 1581 de 2012). ¿Autorizas y lo envio? (responde SI o NO)"), estado
        return "Ese correo no parece valido. Escribelo de nuevo, por favor.", estado

    if paso == "consentimiento":
        if RECHAZA_RE.search(t) and not ACEPTA_RE.search(t):
            estado.clear()
            return "Entendido, no envio nada. Quedo atenta si cambias de idea.", estado
        if ACEPTA_RE.search(t):
            ctx = estado.get("ctx", {}); ent = estado.get("entidad", {})
            datos = {
                "documento": estado.get("documento", ""), "canal": "whatsapp",
                "wa_id_hash": _sid(wa_id), "puerta": ctx.get("puerta", ""),
                "base_legal": ctx.get("base_legal", ""), "entidad_nombre": ent.get("nombre", ""),
                "entidad_correo": ent.get("correo", ""), "modalidad": ctx.get("modalidad", "desconocido"),
                "nombre_solicitante": estado.get("nombre", ""), "correo_solicitante": estado.get("correo", ""),
                "municipio": ctx.get("municipio", ""), "resumen_caso": ctx.get("resumen", ""),
            }
            asunto, cuerpo = ENR.redactar_correo({**datos, "numero_enredo": "(pendiente)"})
            datos["cuerpo_correo"] = cuerpo
            creado = ENR.crear_enredo(datos)
            num = creado["numero_enredo"]
            asunto, cuerpo = ENR.redactar_correo({**datos, "numero_enredo": num})
            env = {"ok": False, "error": "sin_correo_entidad"}
            if ent.get("correo"):
                env = ENR.enviar_correo(ent["correo"], estado.get("correo", ""), asunto, cuerpo)
            ENR.marcar_correo_enviado(num, datos["documento"], env.get("ok", False), env.get("message_id", ""))
            estado.clear()
            if env.get("ok"):
                return ("Listo. Envie tu solicitud a " + (ent.get("nombre", "la entidad")) + " y te deje en copia.\n\n"
                        "Tu numero de enredo es: " + num + "\n"
                        "Guardalo. Para consultar como va, escribeme \"consultar\" y te pido tu documento y este numero."), estado
            return ("Genere tu enredo " + num + " y guarde tu caso, pero el envio del correo fallo. "
                    "Guarda tu numero: " + num + "."), estado
        return "¿Autorizas el envio? Responde SI o NO.", estado

    return None, estado
