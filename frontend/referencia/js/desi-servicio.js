/* ==========================================================================
   Desenredo · Desi de verdad

   La misma puerta del guion (desi-guion.js), pero le pregunta al servicio:

       DesiServicio.responder(entrada, estado)  ->  una promesa con la lista de
                                                    respuestas, en el orden en que se pintan

   Solo funciona cuando la aplicación la sirve frontend/servidor.mjs, que es
   quien habla con Desi (POST /api/desi). Abierta con doble clic, o desde un
   servidor de archivos, la aplicación sigue usando el guion. app.js escoge.

   QUÉ MANDA
     { texto, session_id, autorizacion_datos }
     session_id es un identificador al azar que vive en esta pestaña: no dice
     nada de la persona. Con «Enredo nuevo» se cambia por otro.

   QUÉ LLEGA HOY DEL SERVICIO
     mensajes   uno o dos textos. El segundo suele ser «Tu plan, paso a paso:»
                con una lista numerada.
     decision   un resumen seguro: urgencia (P0 a P3 o PX), regla_id, ruta_id,
                puerta, razon_codigo y remitio_persona. NO trae las acciones.

   CÓMO SE PINTA (sin inventar contenido: solo se le da forma a lo que llegó)
     urgencia P0 ............ la tarjeta de peligro, con el botón del 123
     una lista numerada ..... la tarjeta con pasos; el paso que manda a llamar
                              lleva «Llamar», que pasa por la tarjeta de confirmar
     sin certeza ............ la tarjeta de sin certeza
     una sede con dirección . una tarjeta con sus datos y «Llamar» si trae teléfono
     lo demás ............... mensajes de Desi, un párrafo por burbuja

   MIS ENREDOS (conversaciones guardadas)
     Si api/salud dice conversaciones: true, cada turno se guarda en el servidor (solo con el
     aviso aceptado), bajo un identificador al azar de este navegador (cabecera
     X-Desenredo-Dueno, en localStorage). El menú lista «Mis enredos»; al abrir uno se vuelve
     a pintar tal cual llegó y la conversación sigue en esa misma sesión. Se puede borrar.

   LO QUE NO SE PUEDE PINTAR TODAVÍA, porque el servicio no lo manda:
     el mapa de la sede, los botones de cada acción (abrir el canal oficial,
     ver la sede), las opciones de una pregunta y el borrador de la petición.
     Cuando el servicio entregue accion_primaria y acciones_secundarias, este
     archivo deja de leer el texto y pinta desde ahí.
   ========================================================================== */
var DesiServicio = (function () {
  'use strict';

  var RUTA = 'api/desi';
  var RUTA_DE_SALUD = 'api/salud';
  var ESPERA_MAXIMA = 20000;           // milisegundos; después, Desi dice que no pudo
  var CLAVE_DE_SESION = 'desenredo-sesion';
  var sesionEnMemoria = '';
  var CLAVE_DE_DUENO = 'desenredo-dueno';
  var RUTA_DE_ENREDOS = 'api/conversaciones';
  var duenoEnMemoria = '';
  var guarda = false;            // el servidor sabe guardar «Mis enredos» (lo dice api/salud)
  var enredos = [];              // la lista del menú, la última que llegó
  var versionDeEnredos = 0;      // sube cada vez que cambia la lista, para repintar el menú
  var alCambiar = null;          // app.js se entera aquí de que cambió la lista

  /* ---------- la sesión: un identificador al azar, sin nada personal ---------- */

  function identificadorNuevo() {
    var letras = '';
    try {
      var bytes = new Uint8Array(12);
      window.crypto.getRandomValues(bytes);
      for (var i = 0; i < bytes.length; i++) letras += ('0' + bytes[i].toString(16)).slice(-2);
    } catch (e) {
      while (letras.length < 24) letras += Math.floor(Math.random() * 16).toString(16);
    }
    return 'web_' + letras;
  }

  function sesion() {
    if (sesionEnMemoria) return sesionEnMemoria;
    try { sesionEnMemoria = sessionStorage.getItem(CLAVE_DE_SESION) || ''; } catch (e) {}
    if (!/^web_[0-9a-f]{24}$/.test(sesionEnMemoria)) sesionNueva();
    return sesionEnMemoria;
  }

  function sesionNueva() {
    sesionEnMemoria = identificadorNuevo();
    try { sessionStorage.setItem(CLAVE_DE_SESION, sesionEnMemoria); } catch (e) {}
    return sesionEnMemoria;
  }

  /* ---------- el dueño: otro identificador al azar, que vive en este navegador ----------
     Junta las conversaciones de «Mis enredos». No dice nada de la persona: no es la cédula
     ni el celular. Si se borran los datos del navegador, se pierde el acceso a esa lista. */

  function dueno() {
    if (duenoEnMemoria) return duenoEnMemoria;
    try { duenoEnMemoria = localStorage.getItem(CLAVE_DE_DUENO) || ''; } catch (e) {}
    if (!/^d_[0-9a-f]{32}$/.test(duenoEnMemoria)) {
      var hex = '';
      try {
        var bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        for (var i = 0; i < bytes.length; i++) hex += ('0' + bytes[i].toString(16)).slice(-2);
      } catch (e) {
        while (hex.length < 32) hex += Math.floor(Math.random() * 16).toString(16);
      }
      duenoEnMemoria = 'd_' + hex;
      try { localStorage.setItem(CLAVE_DE_DUENO, duenoEnMemoria); } catch (e) {}
    }
    return duenoEnMemoria;
  }

  /* ---------- «Mis enredos»: la lista, abrir uno y borrarlo ---------- */

  function refrescaEnredos() {
    if (!guarda) return Promise.resolve(enredos);
    return conTope(RUTA_DE_ENREDOS, { cache: 'no-store', headers: { 'X-Desenredo-Dueno': dueno() } }, 5000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cuerpo) {
        var nueva = (cuerpo && Array.isArray(cuerpo.conversaciones)) ? cuerpo.conversaciones : [];
        if (JSON.stringify(nueva) !== JSON.stringify(enredos)) {
          enredos = nueva;
          versionDeEnredos++;
          if (alCambiar) alCambiar();
        }
        return enredos;
      })
      .catch(function () { return enredos; });
  }

  /* Trae una conversación guardada y la deja como la conversación actual: lo que la persona
     escriba después sigue en ella. Devuelve { id, titulo, turnos: [{ texto, respuesta }] } o null */
  function abreEnredo(id) {
    if (!guarda || !/^[A-Za-z0-9_-]{8,128}$/.test(String(id))) return Promise.resolve(null);
    return conTope(RUTA_DE_ENREDOS + '/' + encodeURIComponent(id), { cache: 'no-store', headers: { 'X-Desenredo-Dueno': dueno() } }, 5000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (c) {
        if (!c || !Array.isArray(c.turnos)) return null;
        sesionEnMemoria = c.id;
        try { sessionStorage.setItem(CLAVE_DE_SESION, sesionEnMemoria); } catch (e) {}
        return c;
      })
      .catch(function () { return null; });
  }

  function borraEnredo(id) {
    if (!guarda) return Promise.resolve(false);
    return conTope(RUTA_DE_ENREDOS + '/' + encodeURIComponent(id), { method: 'DELETE', headers: { 'X-Desenredo-Dueno': dueno() } }, 5000)
      .then(function (r) { return r.ok; })
      .catch(function () { return false; })
      .then(function (ok) { return refrescaEnredos().then(function () { return ok; }); });
  }

  /* ---------- utilidades para leer el texto de Desi ---------- */

  var ES_PASO = /^(\d{1,2})[.)]\s+(.+)$/;

  function parrafos(texto) {
    return String(texto == null ? '' : texto).split(/\n\s*\n/).map(function (p) { return p.replace(/^\s+|\s+$/g, ''); }).filter(Boolean);
  }
  function lineas(parrafo) {
    return String(parrafo).split('\n').map(function (l) { return l.replace(/^\s+|\s+$/g, ''); }).filter(Boolean);
  }
  function tieneLista(parrafo) {
    return lineas(parrafo).filter(function (l) { return ES_PASO.test(l); }).length >= 2;
  }
  function esSede(parrafo) {
    return /^\s*direcci[oó]n\s*:/im.test(parrafo);
  }
  function esPregunta(parrafo) {
    return /\?\s*$/.test(parrafo);
  }
  function sinPuntoFinal(texto) {
    return String(texto).replace(/[.:]+\s*$/, '');
  }
  /* «No tengo certeza… no adivinar. Cuéntame…» -> la primera frase y el resto */
  function primeraFrase(parrafo) {
    var corte = /^(.+?[.!?])\s+(\S.*)$/.exec(parrafo.replace(/\n/g, ' '));
    if (!corte) return { frase: sinPuntoFinal(parrafo), resto: '' };
    return { frase: sinPuntoFinal(corte[1]), resto: corte[2] };
  }

  /* ---------- las respuestas, con la forma que app.js ya sabe pintar ---------- */

  function canal(destino, etiqueta, modo) {
    return { canal_target: destino, etiqueta: etiqueta, modo_accion: modo, disponibilidad: null, origen_catalogo: null };
  }

  /* Traduce una acción del MOTOR de producción (accion_primaria/acciones_secundarias con
     { tipo, canal: { canal_target, etiqueta, modo_accion } }) a la forma que app.js sabe tocar:
     le agrega `abre` (tel:/https:) según el canal, para que el botón abra algo al tocarlo.
     Así el canal web pinta los mismos botones que WhatsApp (llamar, enlace de la ley, mapa). */
  function normalizarAccion(accion) {
    if (!accion || !accion.canal) return null;
    var c = accion.canal;
    var destino = String(c.canal_target || '');
    var modo = c.modo_accion || '';
    var r = {
      tipo: accion.tipo || 'abrir_canal_oficial',
      canal: { canal_target: destino, etiqueta: c.etiqueta || 'Abrir', modo_accion: modo, disponibilidad: c.disponibilidad || null, origen_catalogo: c.origen_catalogo || null },
      abre: accion.abre || null,
      enviar_texto: accion.enviar_texto || null   // boton de respuesta (Si autorizo, No enviar, poder…)
    };
    if (!r.abre) {
      if (/^https?:\/\//i.test(destino)) r.abre = destino;                 // enlace oficial / mapa
      else if (/^\d{3}$/.test(destino) || /^\d{7,10}$/.test(destino)) r.abre = 'tel:' + destino; // teléfono
      else if (modo === 'enlace') r.abre = destino;                         // ya es una URL en texto
    }
    return r;  // aunque no haya `abre`, el botón se pinta (reply-boton usa enviar_texto)
  }

  function respuesta(decision, campos) {
    var r = {
      version_reglas: decision.version_reglas || null,
      regla_id: decision.regla_id || null,
      criticidad: decision.criticidad || null,
      urgencia: decision.urgencia || null,
      razon_codigo: decision.razon_codigo || null,
      puerta: decision.puerta || null,
      texto: '',
      pregunta: null,
      accion_primaria: null,
      acciones_secundarias: [],
      falta_en_contrato: {}
    };
    for (var campo in campos) r[campo] = campos[campo];
    return r;
  }

  /* Llamar: abre el marcador del celular con el número. La persona es quien llama.
     conConfirmar: pasa primero por la tarjeta de confirmar (todo menos lo urgente) */
  function llamar(numero, etiqueta, conConfirmar) {
    var accion = {
      tipo: conConfirmar ? 'reportar_en_curso' : 'llamar_emergencias',
      canal: canal(numero, etiqueta, 'llamada_voluntaria'),
      abre: 'tel:' + numero
    };
    if (conConfirmar) {
      accion.confirmar = {
        titulo: 'Vas a llamar al ' + numero,
        texto: 'La llamada sale desde tu celular.',
        si: 'Sí, llamar',
        hablando: '¿Llamo al ' + numero + '?',
        si_hablando: 'Sí, llamar al ' + numero,
        hecho: null                      // la aplicación no sabe si la llamada se hizo: no lo afirma
      };
    }
    return accion;
  }

  /* El número al que un paso manda a llamar: «llama al 123 para que…» -> 123 */
  function numeroParaLlamar(texto) {
    var m = /\bll[aá]m\w*\s+(?:ya\s+|ahora\s+)?(?:a\s+la\s+l[ií]nea\s+|a\s+la\s+|al\s+|a\s+)?(\d{3}|\d{7,10})\b/i.exec(texto);
    return m ? m[1] : null;
  }
  /* El teléfono de una sede: «Teléfono: 2427030 EXT. 3178.» -> 2427030 */
  function telefonoDeSede(renglones) {
    for (var i = 0; i < renglones.length; i++) {
      var m = /^tel[eé]fono\s*:?\s*\(?\+?([\d][\d\s().-]{5,16}\d)/i.exec(renglones[i]);
      if (m) return m[1].replace(/\D/g, '');
    }
    return null;
  }

  /* Lo urgente: roja, un solo botón, sin segunda confirmación */
  function urgente(decision, ps) {
    var orden = null, cuerpo = [];
    ps.forEach(function (p) { if (!orden && /^ll[aá]ma\s+al\s+\d{3}\b/i.test(p)) orden = p; else cuerpo.push(p); });
    var numero = (/\b(\d{3})\b/.exec(orden || ps.join(' ')) || [null, '123'])[1];
    // Si el motor trae un teléfono en accion_primaria, usar ese (y su etiqueta).
    var delMotor = normalizarAccion(decision.accion_primaria);
    var accion = (delMotor && delMotor.abre && /^tel:/.test(delMotor.abre))
      ? llamar(delMotor.abre.replace('tel:', ''), delMotor.canal.etiqueta || ('Llamar al ' + numero), false)
      : llamar(numero, 'Llamar al ' + numero, false);
    return respuesta(decision, {
      texto: cuerpo.join('\n\n'),
      accion_primaria: accion,
      falta_en_contrato: { titulo: orden ? sinPuntoFinal(orden) : 'Si estás en peligro ahora, llama al ' + numero, variante: 'peligro' }
    });
  }

  /* Convierte lo que devolvió el servicio en la lista de respuestas que se pintan.
     Es una función pura: se puede probar sin navegador ni servicio. */
  function vistaDe(cuerpo) {
    var decision = (cuerpo && cuerpo.decision) || {};
    var mensajes = (cuerpo && cuerpo.mensajes) || [];
    var salida = [];

    // §4: si viene una carta (borrador), va en UNA sola tarjeta (fondo carta, saltos de linea),
    // sin partirla por parrafos. El intro + botones van en la misma pieza.
    if (cuerpo && cuerpo.borrador) {
      var intro = (mensajes[0] || '').split('————————')[0].trim();
      var acciones = [decision.accion_primaria].concat(decision.acciones_secundarias || []).filter(Boolean);
      salida.push(respuesta(decision, {
        texto: intro,
        accion_primaria: acciones[0] || null,
        acciones_secundarias: acciones.slice(1),
        falta_en_contrato: { titulo: intro || 'Tu carta', rol: 'borrador', variante: 'carta', notas: String(cuerpo.borrador).split('\n') }
      }));
      return salida;
    }

    mensajes.forEach(function (mensaje, cual) {
      var ps = parrafos(mensaje);
      if (!ps.length) return;

      if (cual === 0 && decision.urgencia === 'P0') { salida.push(urgente(decision, ps)); return; }

      var i = 0;
      var sinCerteza = cual === 0 && !tieneLista(ps[0]) && !esSede(ps[0]) &&
        (decision.razon_codigo === 'sin_certeza_remitir_persona' || (decision.remitio_persona === true && !decision.consultorio));
      if (sinCerteza) {
        var corte = primeraFrase(ps[0]);
        var notasDeCerteza = [];
        i = 1;
        while (i < ps.length && !esPregunta(ps[i]) && !tieneLista(ps[i]) && !esSede(ps[i])) notasDeCerteza.push(ps[i++]);
        salida.push(respuesta(decision, { texto: corte.resto, falta_en_contrato: { titulo: corte.frase, notas: notasDeCerteza, rol: 'sin-certeza' } }));
      }

      for (; i < ps.length; i++) {
        var p = ps[i];

        if (tieneLista(p)) {                               // el plan, paso a paso
          var antes = [], pasos = [], notas = [];
          lineas(p).forEach(function (l) {
            var m = ES_PASO.exec(l);
            if (m) pasos.push(m[2]); else (pasos.length ? notas : antes).push(l);
          });
          while (i + 1 < ps.length && !esPregunta(ps[i + 1]) && !tieneLista(ps[i + 1]) && !esSede(ps[i + 1])) notas = notas.concat(lineas(ps[++i]));
          salida.push(respuesta(decision, {
            falta_en_contrato: {
              titulo: antes.length ? sinPuntoFinal(antes.join(' ')) : 'Tu plan',
              plan: {
                pasos: pasos.map(function (texto) {
                  var numero = numeroParaLlamar(texto);
                  return { texto: texto, accion: numero ? llamar(numero, 'Llamar', true) : null };
                }),
                apoyo: null
              },
              notas: notas,
              sirvio: true,
              rol: 'plan'
            }
          }));
          continue;
        }

        if (esSede(p)) {                                   // una sede con sus datos
          var renglones = lineas(p);
          var telefono = telefonoDeSede(renglones);
          salida.push(respuesta(decision, {
            accion_primaria: telefono ? llamar(telefono, 'Llamar', true) : null,
            falta_en_contrato: { titulo: sinPuntoFinal(renglones[0]), notas: renglones.slice(1), rol: 'sede' }
          }));
          continue;
        }

        salida.push(respuesta(decision, { texto: p }));    // un párrafo, una burbuja
      }
    });

    /* Botones del MOTOR (llamar, enlace de la ley, mapa) — como en WhatsApp: se cuelgan
       de la última pieza. Si esa pieza es tarjeta, salen dentro; si es burbuja, la vuelvo
       tarjeta con rol 'respuesta' para que app.js pinte los botones. P0 ya trae su llamar. */
    if (salida.length && decision.urgencia !== 'P0') {
      var pri = normalizarAccion(decision.accion_primaria);
      var secs = (decision.acciones_secundarias || []).map(normalizarAccion).filter(Boolean);
      if (pri || secs.length) {
        var ult = salida[salida.length - 1];
        ult.accion_primaria = pri;
        ult.acciones_secundarias = secs;
        if (!ult.falta_en_contrato) ult.falta_en_contrato = {};
        if (!ult.falta_en_contrato.titulo && !ult.falta_en_contrato.plan) {
          // una burbuja suelta: la convierto en tarjeta para que los botones se vean
          ult.falta_en_contrato.titulo = ult.falta_en_contrato.titulo || ' ';
          ult.falta_en_contrato.rol = ult.falta_en_contrato.rol || 'respuesta';
        }
      }
    }

    /* Para la voz: todo lo que Desi dijo se lee en una sola pista */
    if (salida.length) {
      salida[0].falta_en_contrato.dicho = mensajes.join('\n\n').replace(/^(\d{1,2})[.)]\s+/gm, 'Paso $1: ');
      for (var k = 1; k < salida.length; k++) salida[k].falta_en_contrato.callado = true;
    }
    return salida;
  }

  /* Cuando el servicio no responde: un mensaje claro y la línea del 123. Nada técnico. */
  function noPudo() {
    return [respuesta({}, { texto: 'No pude responderte ahora. Intenta de nuevo.', falta_en_contrato: { apoyo_suelto: 'Si estás en peligro ahora, llama al 123.', fallo: true } })];
  }

  /* ---------- la red ---------- */

  function conTope(url, opciones, milisegundos) {
    var corte = typeof AbortController === 'function' ? new AbortController() : null;
    var reloj = setTimeout(function () { if (corte) corte.abort(); }, milisegundos);
    if (corte) opciones.signal = corte.signal;
    return fetch(url, opciones).then(
      function (r) { clearTimeout(reloj); return r; },
      function (e) { clearTimeout(reloj); throw e; }
    );
  }

  // Geolocalizacion del navegador: SOLO si la persona dio permiso. No se pide sola; se guarda
  // en memoria de la pestana (nunca se persiste) y se adjunta para que Desi arme el mapa a la
  // sede mas cercana. Exclusivo de la web.
  var _coords = null;
  function pedirUbicacion() {
    try {
      if (!navigator.geolocation || !/^https?:$/.test(location.protocol)) return Promise.resolve(null);
      return new Promise(function (ok) {
        navigator.geolocation.getCurrentPosition(
          function (p) { _coords = { lat: p.coords.latitude, lng: p.coords.longitude }; ok(_coords); },
          function () { ok(null); },
          { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
        );
      });
    } catch (e) { return Promise.resolve(null); }
  }

  function preguntaAlServicio(texto, estado) {
    var cuerpoReq = { texto: texto, session_id: sesion(), autorizacion_datos: !!(estado && estado.avisoAceptado) };
    if (_coords) cuerpoReq.coords = _coords;
    return conTope(RUTA, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Desenredo-Dueno': dueno() },
      cache: 'no-store',
      body: JSON.stringify(cuerpoReq)
    }, ESPERA_MAXIMA).then(function (r) {
      if (!r.ok) throw new Error('estado ' + r.status);
      return r.json();
    }).then(function (cuerpo) {
      var vista = vistaDe(cuerpo);
      if (estado && estado.avisoAceptado) refrescaEnredos();   // se guardó en «Mis enredos»
      return vista.length ? vista : noPudo();
    }).catch(function () { return noPudo(); });
  }

  /* ---------- la puerta ---------- */

  function responder(entrada, estado) {
    if (entrada.tipo === 'texto' || entrada.tipo === 'opcion') {
      var texto = String(entrada.texto || '').slice(0, 8000);
      if (!texto.replace(/\s/g, '')) return null;
      if (!_coords) pedirUbicacion();  // pide permiso una vez; no bloquea la respuesta
      return preguntaAlServicio(texto, estado);
    }
    /* Un audio que no se pudo pasar a texto, o un archivo: el servicio todavía no los recibe */
    if (entrada.tipo === 'audio') return respuesta({}, { texto: 'No alcancé a entenderte. Escríbemelo y te respondo.' });
    if (entrada.tipo === 'archivo') return respuesta({}, { texto: 'Por ahora no puedo abrir archivos. Cuéntame con tus palabras qué dice.' });
    /* «¿Te sirvió?», «ahora no» y las acciones ya hechas no le preguntan nada a Desi */
    return null;
  }

  /* ¿Está el servicio? Solo cuando la aplicación viene de un servidor (no con doble clic) */
  function disponible() {
    if (!/^https?:$/.test(location.protocol) || typeof fetch !== 'function') return Promise.resolve(false);
    return conTope(RUTA_DE_SALUD, { cache: 'no-store' }, 2500)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cuerpo) {
        guarda = !!(cuerpo && cuerpo.conversaciones);
        if (guarda) refrescaEnredos();
        return !!(cuerpo && cuerpo.ok && cuerpo.desi);
      })
      .catch(function () { return false; });
  }

  return {
    real: true,
    responder: responder,
    disponible: disponible,
    vistaDe: vistaDe,
    sesionNueva: sesionNueva,
    /* Con el servicio, la memoria de la conversación vive en el servidor */
    pedirUbicacion: pedirUbicacion,
    memoriaNueva: function () { return {}; },
    /* «Mis enredos»: lo que guardó el servidor para este navegador (vacío si no guarda) */
    misEnredos: function () { return enredos; },
    versionDeEnredos: function () { return versionDeEnredos; },
    alCambiarEnredos: function (hace) { alCambiar = hace; },
    abreEnredo: abreEnredo,
    borraEnredo: borraEnredo,
    refrescaEnredos: refrescaEnredos
  };
})();
