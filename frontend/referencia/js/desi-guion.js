/* ==========================================================================
   Desenredo · la costura con Desi

   Toda respuesta de Desi sale de UNA función:

       Desi.responder(entrada, estado)  ->  respuesta

   Este archivo es el guion: solo sabe la historia de la música a las dos de
   la mañana, y lo que la persona escriba o diga no cambia la respuesta. Lo
   usan los trece estados, el tablero y la aplicación abierta con doble clic.
   La misma puerta, hablándole al servicio de Desi de verdad, está en
   desi-servicio.js. app.js escoge una de las dos al arrancar y no sabe de
   dónde viene la respuesta.

   ENTRADA
     { tipo: 'texto',   texto: '…' }     la persona escribió
     { tipo: 'audio' }                   la persona mandó un audio (el guion no lo oye)
     { tipo: 'archivo' }                 la persona adjuntó algo
     { tipo: 'accion',       accion }    tocó un botón que le pide algo a Desi
     { tipo: 'accion_hecha', accion }    confirmó una acción (por ejemplo, llamar)
     { tipo: 'opcion',  texto: '…' }     escogió una respuesta de una pregunta
     { tipo: 'abrir_enredo', enredo }    abrió un enredo guardado

   RESPUESTA
     Tiene la forma del contrato del equipo, respuesta-ui v1
     (brain/agente/desi/contratos/respuesta-ui.schema.json): texto, pregunta,
     accion_primaria, acciones_secundarias, urgencia, regla_id, puerta…
     Los valores de este guion son de ejemplo: no salen del catálogo.

   LO QUE LA INTERFAZ NECESITA Y EL CONTRATO TODAVÍA NO TRAE
     Va todo junto en respuesta.falta_en_contrato, para que se vea de un golpe:
       titulo      el título de la tarjeta (el contrato solo trae «texto»)
       plan        { pasos: [{ texto, accion }], apoyo }: los pasos en orden,
                   cada uno con su acción. Es lo que más falta: 10 de las 12
                   historias lo necesitan.
       opciones    las respuestas de una pregunta, para pintarlas como botones
       mapa        true cuando la tarjeta lleva el punto de la sede
       borrador    el texto de la petición lista
       hecho       la confirmación de algo que ya pasó («quedó a tu nombre»)
       sirvio      true cuando debajo va la línea «¿Te sirvió?»
       dicho       lo que Desi dice en voz alta, cuando no es igual al texto
       confirma    true: antes de seguir hay que confirmar accion_primaria
       luego       otra respuesta que llega enseguida (la cédula se pide
                   después del plan; el contrato permite una pregunta por turno)
       pide        el dato que Desi está esperando ('cedula')
       relato      lo que la persona había contado, al abrir un enredo guardado
       antes       lo que Desi le había respondido antes del plan, en ese enredo guardado
     Y en cada acción:
       confirmar   { titulo, texto, si, hablando, si_hablando, hecho }: los
                   textos de la tarjeta de confirmar y del aviso verde
       hecho       el aviso verde de una acción que no pide confirmar
       copia       true: copia el borrador

   LA MEMORIA
     estado.guion es la memoria de este guion (en qué paso va, la localidad,
     si ya llamó). Con el servicio real esa memoria vive en el servidor
     (servicio/sesion.mjs) y ese campo sobra.
   ========================================================================== */
var Desi = (function () {
  'use strict';

  /* Un canal con la forma del contrato. origen_catalogo es de ejemplo. */
  function canal(destino, etiqueta, modo) {
    return { canal_target: destino, etiqueta: etiqueta, modo_accion: modo, disponibilidad: null, origen_catalogo: 'catalogo_oficial' };
  }

  /* ---------- las acciones de este recorrido ---------- */
  var ACCIONES = {
    llamarCuadrante: {
      tipo: 'reportar_en_curso',
      canal: canal('cuadrante_del_barrio', 'Llamar', 'llamada_voluntaria'),
      confirmar: {
        titulo: 'Vas a llamar al cuadrante de tu barrio',
        texto: 'Es un reporte, no una emergencia. La llamada sale desde tu celular.',
        si: 'Sí, llamar',
        hablando: '¿Te comunico con el cuadrante?',
        si_hablando: 'Sí, llamar al cuadrante',
        hecho: 'Llamaste al cuadrante'
      }
    },
    verSede: {
      tipo: 'orientar_sede',
      canal: canal('inspeccion_de_policia', 'Ver', 'instruccion')
    },
    verConciliador: {
      tipo: 'ofrecer_orientacion_humana',
      canal: canal('conciliador', 'Ver', 'instruccion')
    },
    comoLlegar: {
      tipo: 'orientar_sede',
      canal: canal('ruta_a_la_sede', 'Cómo llegar', 'enlace'),
      hecho: 'Abriste la ruta en el mapa'
    },
    llamarSede: {
      tipo: 'abrir_canal_oficial',
      canal: canal('telefono_de_la_sede', 'Llamar', 'llamada_voluntaria'),
      confirmar: {
        titulo: 'Vas a llamar a la Inspección de Policía',
        texto: 'La llamada sale desde tu celular.',
        si: 'Sí, llamar',
        hablando: '¿Te comunico con la Inspección?',
        si_hablando: 'Sí, llamar a la Inspección',
        hecho: 'Llamaste a la Inspección'
      }
    },
    verSedeDelPaso2: {
      tipo: 'orientar_sede',
      canal: canal('inspeccion_de_policia', 'Ver sede', 'instruccion')
    },
    pedirPeticion: {
      tipo: 'generar_borrador',
      canal: canal('derecho_de_peticion', 'Mi petición', 'borrador_editable')
    },
    abrirCorreo: {
      tipo: 'generar_borrador',
      canal: canal('correo_de_la_persona', 'Abrir en mi correo', 'enlace'),
      confirmar: {
        titulo: 'Vas a abrir tu correo con la petición lista',
        texto: 'La envías tú: Desenredo no la envía por ti.',
        si: 'Sí, abrir',
        hablando: '¿Abro tu correo con la petición?',
        si_hablando: 'Sí, abrir mi correo',
        hecho: 'Abriste tu correo con la petición'
      }
    },
    copiarPeticion: {
      tipo: 'generar_borrador',
      canal: canal('portapapeles', 'Copiar', 'instruccion'),
      copia: true,
      hecho: 'Petición copiada'
    },
    otroPaso: {
      tipo: 'ofrecer_orientacion_humana',
      canal: canal('paso_del_plan', 'Ver', 'instruccion')
    }
  };

  /* ---------- los textos del recorrido (historia 4 del mapa de pantallas) ---------- */
  var TEXTO = {
    reflejo: 'Tranqui, esto tiene salida. Tu vecino pone música a todo volumen de madrugada y se repite.',
    localidad: '¿En qué localidad vives?',
    cedula: 'Para dejar este enredo a tu nombre, ¿me das tu número de cédula?',
    apoyo: 'Desenredo te orienta. No es asesoría jurídica ni radica por ti.'
  };

  /* Los campos que el contrato exige, con valores de ejemplo, más lo que cambie en cada respuesta */
  function respuesta(campos) {
    var r = {
      version_reglas: 'v0.1',
      regla_id: 'R04',
      criticidad: 'baja',
      urgencia: 'P3',
      razon_codigo: 'hecho_en_curso_no_critico',
      estado_verificacion: 'condicionada',
      texto: '',
      pregunta: null,
      accion_primaria: null,
      acciones_secundarias: [],
      falta_en_contrato: {}
    };
    for (var campo in campos) r[campo] = campos[campo];
    return r;
  }

  /* ---------- las respuestas del recorrido ---------- */

  function preguntaLaLocalidad() {
    return respuesta({
      texto: TEXTO.reflejo,
      pregunta: TEXTO.localidad,
      accion_primaria: { tipo: 'pedir_dato', canal: canal('localidad', 'Tu localidad', 'instruccion') }
    });
  }

  function elPlan(memoria) {
    var pedirCedula = memoria.cedula === 'sin pedir';
    if (pedirCedula) memoria.cedula = 'pedida';   // la pregunta llega enseguida, en «luego»
    return respuesta({
      puerta: 'Inspección de Policía',
      base_legal: 'Ley 1801 de 2016, art. 33',
      texto: 'Ruido que afecta la convivencia. Ley 1801 de 2016, art. 33.',
      accion_primaria: ACCIONES.llamarCuadrante,
      acciones_secundarias: [ACCIONES.verSede, ACCIONES.verConciliador],
      falta_en_contrato: {
        titulo: 'Tu plan · le toca a la Inspección de Policía',
        dicho: 'Le toca a la Inspección de Policía. Ahora puedes llamar a la Policía. Y si se repite, vas a la Inspección, para que no vuelva a pasar. Aquí te dejo los pasos.',
        plan: {
          pasos: [
            { texto: 'Ahora: llamar a la Policía', accion: ACCIONES.llamarCuadrante },
            { texto: 'Si se repite: ir a la Inspección', accion: ACCIONES.verSede },
            { texto: 'Hablar con el vecino, con un conciliador', accion: ACCIONES.verConciliador }
          ],
          apoyo: TEXTO.apoyo
        },
        sirvio: true,
        luego: pedirCedula ? pideLaCedula() : null
      }
    });
  }

  function pideLaCedula() {
    return respuesta({
      pregunta: TEXTO.cedula,
      accion_primaria: { tipo: 'pedir_dato', canal: canal('cedula', 'Tu cédula', 'instruccion') },
      falta_en_contrato: { pide: 'cedula' }
    });
  }

  function dondeQueda(memoria) {
    return respuesta({
      puerta: 'Inspección de Policía',
      que_llevar: ['La cédula', 'La dirección del vecino', 'Las fechas del ruido'],
      texto: 'Lun a vie, 7:00 a. m. a 4:00 p. m. Lleva la cédula, la dirección del vecino y las fechas del ruido.',
      accion_primaria: ACCIONES.comoLlegar,
      acciones_secundarias: [ACCIONES.llamarSede],
      falta_en_contrato: {
        titulo: memoria.localidad ? 'Inspección de Policía · ' + memoria.localidad : 'Inspección de Policía de tu localidad',
        mapa: true,
        dicho: 'Aquí está la Inspección de Policía. Atiende de lunes a viernes, de siete de la mañana a cuatro de la tarde.'
      }
    });
  }

  function sigamosConElPaso2() {
    return respuesta({
      texto: 'Como ya llamaste, ahora va la Inspección, para que no se repita.',
      accion_primaria: ACCIONES.verSedeDelPaso2,
      acciones_secundarias: [ACCIONES.pedirPeticion],
      falta_en_contrato: { titulo: 'Sigamos con el paso 2' }
    });
  }

  function laPeticion() {
    return respuesta({
      accion_primaria: ACCIONES.abrirCorreo,
      acciones_secundarias: [ACCIONES.copiarPeticion],
      falta_en_contrato: {
        titulo: 'Derecho de petición · borrador',
        borrador: 'Señores Inspección de Policía: solicito que se atienda el ruido que desde hace tres noches…',
        dicho: 'Aquí está tu petición lista. La envías tú.',
        luego: respuesta({ texto: 'Si quieres cambiarle algo, dime. La envías tú: Desenredo no la envía por ti.' })
      }
    });
  }

  /* Un enredo que la persona ya tenía guardado (historia 5 del mapa de pantallas) */
  function elEnredoDelArriendo() {
    return respuesta({
      regla_id: 'R05',
      puerta: 'Juez civil',
      base_legal: 'Código General del Proceso, art. 384',
      texto: 'Restitución del inmueble. Código General del Proceso, art. 384.',
      accion_primaria: ACCIONES.otroPaso,
      falta_en_contrato: {
        relato: 'Mi inquilino lleva cuatro meses sin pagar y quiero que me entregue el apartamento. ¿Le puedo cambiar la chapa?',
        antes: 'Cambiar la chapa no es la vía. La ley tiene un proceso ante el juez para que te lo devuelvan, y no necesitas conciliar antes.',
        titulo: 'Tu plan · le toca a un juez civil',
        plan: {
          pasos: [
            { texto: 'Demanda ante el juez civil', accion: ACCIONES.otroPaso },
            { texto: 'Opcional: conciliar gratis', accion: ACCIONES.otroPaso },
            { texto: 'Consultorio jurídico, para la demanda', accion: ACCIONES.otroPaso }
          ],
          apoyo: TEXTO.apoyo
        }
      }
    });
  }

  /* ---------- la función de la costura ---------- */

  function responder(entrada, estado) {
    var memoria = estado.guion;

    if (entrada.tipo === 'abrir_enredo') return elEnredoDelArriendo();

    /* La persona confirmó una acción */
    if (entrada.tipo === 'accion_hecha') {
      if (entrada.accion === ACCIONES.llamarCuadrante) {
        memoria.llamo = true;
        return respuesta({ texto: 'Si vuelve a pasar, escríbeme aquí mismo.' });
      }
      return null;
    }

    /* Tocó un botón que le pide algo a Desi */
    if (entrada.tipo === 'accion') {
      var accion = entrada.accion;
      if (accion === ACCIONES.verSede || accion === ACCIONES.verSedeDelPaso2) return dondeQueda(memoria);
      if (accion === ACCIONES.verConciliador) return respuesta({ texto: 'Un conciliador los ayuda a llegar a un acuerdo, gratis. Te digo dónde cuando quieras.' });
      if (accion === ACCIONES.pedirPeticion) return laPeticion();
      if (accion === ACCIONES.otroPaso) return respuesta({ texto: 'Cuando quieras seguimos con este paso.' });
      if (accion === 'ahora-no') return respuesta({ texto: 'Listo. Los pasos siguen aquí cuando quieras.' });
      if (accion === 'sirvio-si') return respuesta({ texto: 'Gracias. Aquí sigo si necesitas algo más.' });
      if (accion === 'sirvio-no') {
        return respuesta({
          pregunta: '¿Qué pasó?',
          falta_en_contrato: {
            opciones: ['La entidad me dijo que no era', 'La sede no existe o cambió', 'El horario o el correo está mal', 'No entendí la respuesta', 'Quiero hablar con una persona']
          }
        });
      }
      return null;
    }

    if (entrada.tipo === 'opcion') return respuesta({ texto: 'Gracias por decírmelo.' });

    /* La persona escribió, habló o adjuntó algo */
    var texto = String(entrada.texto || '').toLowerCase();

    if (memoria.paso === 0) {
      memoria.paso = 1;
      return preguntaLaLocalidad();
    }
    if (memoria.paso === 1) {
      memoria.paso = 2;
      if (entrada.tipo === 'texto') memoria.localidad = localidadDe(entrada.texto);
      return elPlan(memoria);
    }

    /* Ya tiene el plan: tres cosas que se pueden pedir con palabras */
    if (/llam/.test(texto)) return respuesta({ accion_primaria: ACCIONES.llamarCuadrante, falta_en_contrato: { confirma: true } });
    if (/d[oó]nde|inspecci|sede/.test(texto)) return dondeQueda(memoria);
    if (/petici/.test(texto)) return laPeticion();

    /* Desi había pedido la cédula */
    if (memoria.cedula === 'pedida') {
      var cifras = String(entrada.texto || '').replace(/\D/g, '');
      if (entrada.tipo === 'audio' || cifras.length >= 5) {
        memoria.cedula = 'dada';
        return respuesta({ falta_en_contrato: { hecho: 'Listo. Este enredo quedó a tu nombre' } });
      }
      memoria.cedula = 'no la dio';
      return respuesta({ texto: 'Listo, lo dejamos sin nombre por ahora. Los pasos siguen arriba.' });
    }

    if (memoria.llamo) return sigamosConElPaso2();
    return respuesta({ texto: 'Aquí sigo. Arriba están los pasos: toca el que quieras ver.' });
  }

  /* De «vivo en Engativá» saca «Engativá»; si no parece una localidad, no adivina */
  function localidadDe(texto) {
    var t = String(texto || '')
      .replace(/^\s*(vivo|estoy|queda|es)?\s*(en|por)?\s+/i, ' ')
      .replace(/[.!¡¿?,;]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    var parece = t && t.length <= 24 && t.split(' ').length <= 3 && /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/.test(t);
    if (!parece) return '';
    return t.replace(/(^|\s)([a-záéíóúüñ])/g, function (todo, espacio, letra) { return espacio + letra.toUpperCase(); });
  }

  return {
    responder: responder,
    ACCIONES: ACCIONES,

    /* La memoria con la que arranca un enredo nuevo */
    memoriaNueva: function () {
      return { paso: 0, localidad: '', cedula: 'sin pedir', llamo: false };
    },

    /* Los enredos guardados de la persona, de ejemplo, para el menú */
    misEnredos: function () {
      return [
        { id: 'ruido', nombre: 'Ruido del vecino', detalle: 'Enrutado · hoy' },
        { id: 'arriendo', nombre: 'Arriendo', detalle: 'Con plan · 3 dic' }
      ];
    }
  };
})();
