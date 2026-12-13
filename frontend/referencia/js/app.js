/* ==========================================================================
   Desenredo · el flujo de la aplicación del ciudadano (enredo individual)

   Tres pantallas: la conversación, hablar con Desi y el menú lateral.

   Cómo está armado este archivo:
     1. EL ESTADO     un solo objeto, `estado`. Todo lo que se ve sale de él.
     2. LA VISTA      pinta() arma la pantalla a partir del estado. No decide nada.
     3. LAS ACCIONES  lo que pasa cuando la persona toca, escribe o habla:
                      cambian el estado y llaman a pinta().
     4. DESI          se le pregunta a Desi.responder(...) y su respuesta se
                      convierte en piezas de la conversación.
     5. LA VOZ        el micrófono y la voz de Desi (lo único que no es estado:
                      son efectos del navegador).
     6. LOS ESTADOS   los trece momentos del recorrido, para abrirlos por
                      index.html#estado=…

   Para pasarlo a React: `estado` es el estado, cada «pinta…» es un
   componente, y las acciones son los manejadores de eventos.
   ========================================================================== */
(function () {
  'use strict';

  var C = Componentes;
  var marco = document.getElementById('marco');

  /* El aviso de datos. El texto corto es del mapa de pantallas. El texto completo es la
     casilla 1 de docs/autorizacion-datos-personales.md del equipo, frase por frase, sin
     cambiarle palabras. Lo que va entre corchetes está por llenar en ese documento. */
  var AVISO_CORTO = {
    titulo: 'Antes de empezar',
    texto: 'Te oriento con lo que me cuentes. No es asesoría jurídica. Tus datos se tratan como dice el aviso.'
  };
  function porLlenar(texto) { return '<span class="ap-por-llenar">' + texto + '</span>'; }
  var AVISO_COMPLETO =
    '<div class="ap-aviso">' +
      '<p>Autorizo a ' + porLlenar('[NOMBRE DEL RESPONSABLE]') + ' (correo ' + porLlenar('[CORREO]') + ', teléfono ' + porLlenar('[TELÉFONO]') + ', ' + porLlenar('[CIUDAD]') + ') ' +
        'a usar mi número de cédula, mi número de celular y lo que escribo sobre mi problema para:</p>' +
      '<ol>' +
        '<li>identificarme y reunir mis casos sin contraseña;</li>' +
        '<li>decirme qué entidad debe atenderlo, dónde queda y cómo contactarla;</li>' +
        '<li>armar el borrador de mi derecho de petición con mis datos, que yo mismo envío;</li>' +
        '<li>avisarme por mensaje y recordarme hacer seguimiento; y</li>' +
        '<li>hacer estadísticas anónimas por zona y tipo de problema para que las entidades se preparen.</li>' +
      '</ol>' +
      '<p>No compartimos mi cédula, mi nombre, mi celular ni mi relato con entidades ni con nadie más, salvo en la petición que yo decida enviar, y no me representan ante ninguna entidad.</p>' +
      '<p>Puedo ver, corregir o borrar mis datos y retirar este permiso cuando quiera escribiendo a ' + porLlenar('[CORREO]') + ', y puedo quejarme ante la Superintendencia de Industria y Comercio.</p>' +
      '<p>Soy mayor de 18 años. ' + porLlenar('[Política completa]') + '</p>' +
    '</div>';


  /* ========================================================================
     1. EL ESTADO
     ======================================================================== */

  var estado = null;

  function estadoNuevo(avisoAceptado, modo) {
    return {
      pantalla: 'conversacion',        // 'conversacion' o 'voz'
      menuAbierto: false,
      modo: modo === 'noche' ? 'noche' : 'dia',   // el día manda: la noche se escoge en el menú
      avisoAceptado: !!avisoAceptado,  // la persona ya aceptó el aviso de datos
      enredo: 'nuevo',                 // qué enredo está abierto: 'nuevo', 'ruido' o 'arriendo'
      empezo: false,                   // ya hay conversación (se fue la pantalla vacía)
      hilo: [],                        // las piezas de la conversación, en orden. Son datos, no marcado
      borrador: '',                    // lo que la persona lleva escrito en el campo
      grabando: false,                 // está grabando un audio
      segundos: 0,                     // cuánto lleva grabando
      desiOcupada: false,              // Desi está armando la respuesta
      sonando: null,                   // el id del audio que está sonando
      pendiente: null,                 // una respuesta de Desi que llega enseguida (la cédula, después del plan)
      quieta: false,                   // se abrió por #estado=…: todo llega de una vez, sin animación ni sonido
      guion: Desi.memoriaNueva()       // la memoria del guion; con el servicio real, sobra
    };
  }

  /* Las piezas del hilo. Cada una lleva: tipo, sus datos, un id y una revisión que sube cuando cambia.
     Tipos: vacio, apoyo, hecho, persona, desi, nota, pista, archivo, pensando, tarjeta, boton, sirvio */
  var cuentaDePiezas = 0;

  function pon(pieza) {
    pieza.id = ++cuentaDePiezas;
    pieza.revision = 0;
    estado.hilo.push(pieza);
    return pieza;
  }

  function cambia(pieza, campos) {
    for (var campo in campos) pieza[campo] = campos[campo];
    pieza.revision++;
  }

  function quita(cuales) {
    estado.hilo = estado.hilo.filter(function (pieza) { return !cuales(pieza); });
  }

  function piezaDe(id) {
    for (var i = 0; i < estado.hilo.length; i++) if (String(estado.hilo[i].id) === String(id)) return estado.hilo[i];
    return null;
  }

  function ultimaPieza(cual) {
    for (var i = estado.hilo.length - 1; i >= 0; i--) if (cual(estado.hilo[i])) return estado.hilo[i];
    return null;
  }

  /* Lo que se ve antes del primer mensaje: Desi, el aviso de datos y la línea del 123 */
  function ponElInicio() {
    pon({ tipo: 'vacio', deInicio: true });
    if (!estado.avisoAceptado) {
      pon({
        tipo: 'tarjeta', rol: 'antes', deInicio: true,
        titulo: AVISO_CORTO.titulo, texto: AVISO_CORTO.texto,
        botones: [{ texto: 'Acepto y empiezo' }, { texto: 'Leer el aviso' }],
        acciones: ['aceptar', 'leer-aviso']
      });
    }
    pon({ tipo: 'apoyo', deInicio: true, texto: 'Si estás en peligro ahora, llama al 123.' });
  }

  /* Con el primer mensaje se va lo del inicio y queda solo la conversación */
  function empiezaLaConversacion() {
    if (estado.empezo) return;
    estado.empezo = true;
    quita(function (pieza) { return pieza.deInicio; });
  }


  /* ========================================================================
     2. LA VISTA
     pinta() se puede llamar cuantas veces se quiera: solo toca lo que cambió.
     ======================================================================== */

  var armada = null;   // qué pantalla está armada en el marco
  var firmas = {};     // con qué datos se pintó cada parte, para no repintar lo que no cambió

  function pinta() {
    if (armada !== estado.pantalla) armaLaPantalla();
    pintaElHilo();
    pintaLaCabezaDeVoz();
    pintaElPie();
    pintaElMenu();
  }

  /* El armazón de la pantalla: la barra y los lugares donde va lo demás */
  function armaLaPantalla() {
    armada = estado.pantalla;
    firmas = {};
    if (estado.pantalla === 'voz') {
      marco.innerHTML =
        '<div class="dz-pantalla">' +
          C.BarraDeArriba({ variante: 'voz' }) +
          '<section class="dz-voz ap-voz" aria-label="Hablar con Desi">' +
            '<div class="ap-voz__rollo" id="rollo">' +
              '<div class="ap-voz__lugar" id="cabeza"></div>' +
              '<div class="ap-voz__hilo" id="hilo" role="log" aria-live="polite"></div>' +
            '</div>' +
            '<div class="ap-voz__pie" id="pie"></div>' +
          '</section>' +
          '<div id="capa"></div>' +
        '</div>';
    } else {
      marco.innerHTML =
        '<div class="dz-pantalla">' +
          C.BarraDeArriba({ variante: 'conversacion', titulo: 'Desi' }) +
          '<main class="dz-hilo" id="hilo" role="log" aria-live="polite"></main>' +
          '<div class="ap-pie" id="pie"></div>' +
          '<div id="capa"></div>' +
          '<input type="file" id="archivo" hidden>' +
        '</div>';
    }
  }

  function lugar(id) { return document.getElementById(id); }

  /* El marcado de una pieza del hilo: aquí se cruza cada tipo con su componente */
  function vistaDePieza(pieza) {
    var suena = estado.sonando === pieza.id;
    switch (pieza.tipo) {
      case 'vacio':    return C.ConversacionVacia({ titulo: 'Cuéntame tu enredo' });
      case 'apoyo':    return C.TextoDeApoyo({ texto: pieza.texto });
      case 'hecho':    return C.AvisoDeHecho({ texto: pieza.texto });
      case 'persona':  return C.MensajeDeLaPersona({ texto: pieza.texto });
      case 'desi':     return C.MensajeDeDesi({ texto: pieza.texto, conAvatar: estado.pantalla === 'conversacion' });
      case 'nota':     return C.NotaDeVoz({ segundos: pieza.segundos, sonando: suena });
      case 'pista':    return C.PistaDeAudio({ segundos: pieza.segundos, sonando: suena, avance: pieza.avance });
      case 'archivo':  return C.Archivo({ nombre: pieza.nombre, tipo: pieza.clase });
      case 'pensando': return C.DesiEstaRespondiendo();
      case 'sirvio':   return C.TeSirvio({ apagada: pieza.apagada });
      case 'boton':    return '<div>' + C.Boton({ texto: pieza.texto, bloque: true, accion: 'boton', dato: 0, apagado: pieza.apagada }) + '</div>';
      case 'tarjeta':  return C.TarjetaDeAccion(pieza);
    }
    return '';
  }

  /* En la pantalla de voz no va la conversación vacía: ahí Desi ya está arriba.
     De lo del inicio solo queda el aviso de datos, mientras la persona no lo haya aceptado */
  function piezasVisibles() {
    if (estado.pantalla !== 'voz') return estado.hilo;
    return estado.hilo.filter(function (pieza) {
      if (pieza.tipo === 'vacio') return false;
      return !(pieza.deInicio && estado.avisoAceptado);
    });
  }

  /* Pone en el hilo lo que falta, cambia lo que cambió y deja quieto lo demás
     (así un audio que está sonando no se corta cuando llega otro mensaje) */
  function pintaElHilo() {
    var caja = lugar('hilo');
    var piezas = piezasVisibles();
    var actuales = {};
    var llegoAlgo = false;
    var i, nodo;

    for (i = 0; i < caja.children.length; i++) actuales[caja.children[i].getAttribute('data-clave')] = caja.children[i];

    piezas.forEach(function (pieza, lugarEnElHilo) {
      var firma = pieza.revision + '|' + (estado.sonando === pieza.id ? 'suena' : '');
      nodo = actuales[pieza.id];
      delete actuales[pieza.id];
      if (!nodo || nodo.getAttribute('data-firma') !== firma) {
        var nuevo = document.createElement('div');
        nuevo.innerHTML = vistaDePieza(pieza);
        nuevo = nuevo.firstElementChild;
        nuevo.setAttribute('data-clave', pieza.id);
        nuevo.setAttribute('data-firma', firma);
        if (!pieza.vista && !estado.quieta) nuevo.classList.add('dz-entra');
        if (nodo) caja.replaceChild(nuevo, nodo);
        if (!pieza.vista) llegoAlgo = true;
        pieza.vista = true;
        nodo = nuevo;
      }
      if (caja.children[lugarEnElHilo] !== nodo) caja.insertBefore(nodo, caja.children[lugarEnElHilo] || null);
    });
    for (var clave in actuales) caja.removeChild(actuales[clave]);

    if (llegoAlgo) bajaAlFinal(piezas[piezas.length - 1]);
  }

  /* Lleva la conversación a lo último que llegó. Si es largo (el aviso), lo deja desde su comienzo.
     deUnSalto: sin deslizar, para cuando se cambia de pantalla o de enredo */
  function bajaAlFinal(ultima, deUnSalto) {
    var rollo = lugar('rollo') || lugar('hilo');
    var mueve = function () {
      var destino = rollo.scrollHeight;
      if (ultima && ultima.desdeElComienzo) {
        var nodo = rollo.querySelector('[data-clave="' + ultima.id + '"]');
        if (nodo) destino = nodo.offsetTop - rollo.offsetTop - 12;
      }
      if (estado.quieta || deUnSalto) rollo.scrollTop = destino;
      else { try { rollo.scrollTo({ top: destino, behavior: 'smooth' }); } catch (e) { rollo.scrollTop = destino; } }
    };
    if (estado.quieta || deUnSalto) mueve(); else setTimeout(mueve, 40);
  }

  /* Lo que dice arriba la pantalla de voz. Se deduce del estado: no se guarda */
  function tituloDeVoz() {
    if (!estado.avisoAceptado) return 'Antes de empezar';
    if (estado.grabando) return 'Te escucho';
    if (estado.desiOcupada) return 'Un momento';
    var porConfirmar = ultimaPieza(function (pieza) { return pieza.tipo === 'boton' && !pieza.apagada; });
    if (porConfirmar) return porConfirmar.pendiente.confirmar.hablando;
    var sonando = estado.sonando && piezaDe(estado.sonando);
    if (sonando && sonando.tipo === 'pista') return 'Te respondo';
    return 'Te escucho';
  }

  function pintaLaCabezaDeVoz() {
    if (estado.pantalla !== 'voz') return;
    var compacta = piezasVisibles().length > 0;
    var escucha = estado.avisoAceptado && !estado.desiOcupada && !estado.sonando;
    var firma = [tituloDeVoz(), compacta, escucha].join('|');
    if (firmas.cabeza === firma) return;
    firmas.cabeza = firma;
    lugar('cabeza').className = 'ap-voz__lugar' + (compacta ? ' es-compacto' : '');
    lugar('cabeza').innerHTML = C.CabezaDeVoz({ titulo: tituloDeVoz(), compacta: compacta, escucha: escucha });
  }

  /* Abajo: en la conversación, el campo para escribir; en la voz, el botón de hablar */
  function pintaElPie() {
    var firma;
    if (estado.pantalla === 'voz') {
      var apagado = !estado.avisoAceptado || (estado.desiOcupada && !estado.grabando);
      firma = ['voz', estado.grabando, apagado].join('|');
      if (firmas.pie === firma) return;
      firmas.pie = firma;
      lugar('pie').innerHTML = C.ControlesDeVoz({ grabando: estado.grabando, tiempo: estado.segundos, apagado: apagado });
      return;
    }
    var como = !estado.avisoAceptado ? 'apagado' : estado.grabando ? 'grabando' : estado.borrador ? 'escribiendo' : 'reposo';
    firma = ['campo', como, estado.empezo].join('|');
    if (firmas.pie === firma) return;
    var veniaEscribiendo = firmas.pie && document.activeElement && document.activeElement.tagName === 'TEXTAREA';
    firmas.pie = firma;
    lugar('pie').innerHTML = C.CampoParaEscribir({ estado: como, tiempo: estado.segundos, ayuda: estado.empezo ? 'Escribe aquí' : 'Escribe tu enredo' });
    var campo = lugar('pie').querySelector('textarea');
    if (campo && !campo.disabled) {
      campo.value = estado.borrador;
      ajustaElAlto(campo);
      if (veniaEscribiendo && !estado.quieta) {
        campo.focus();
        try { campo.setSelectionRange(campo.value.length, campo.value.length); } catch (e) {}
      }
    }
  }

  function ajustaElAlto(campo) {
    campo.style.height = 'auto';
    if (campo.value) campo.style.height = Math.min(160, campo.scrollHeight + 4) + 'px';
  }

  function pintaElMenu() {
    var firma = estado.menuAbierto ? ['abierto', estado.enredo, estado.modo].join('|') : 'cerrado';
    if (firmas.menu === firma) return;
    firmas.menu = firma;
    lugar('capa').innerHTML = estado.menuAbierto ? C.MenuLateral({ enredos: Desi.misEnredos(), actual: estado.enredo, modo: estado.modo }) : '';
  }


  /* ========================================================================
     3. LAS ACCIONES
     ======================================================================== */

  /* Todo lo que se toca llega aquí, por su data-accion */
  function alTocar(accion, dato, pieza) {
    switch (accion) {
      case 'abrir-menu':        estado.menuAbierto = true; break;
      case 'cerrar-menu':       estado.menuAbierto = false; break;
      case 'cambiar-tema':      ponElModo(estado.modo === 'noche' ? 'dia' : 'noche', true); break;
      case 'enredo-nuevo':      abreElEnredo('nuevo'); return;
      case 'abrir-enredo':      abreElEnredo(dato); return;
      case 'ir-a-voz':          vaA('voz'); return;
      case 'ir-a-conversacion': vaA('conversacion'); return;
      case 'adjuntar':          lugar('archivo').click(); return;
      case 'grabar-audio':      empiezaAGrabar(); return;
      case 'cancelar-audio':    cancelaElAudio(); return;
      case 'enviar-audio':      terminaDeGrabar(); return;
      case 'hablar':            if (estado.grabando) terminaDeGrabar(); else if (!estado.desiOcupada) empiezaAGrabar(); return;
      case 'oir-pista':         if (estado.sonando === pieza.id) paraElAudio(); else suenaLaPista(pieza); break;
      case 'oir-nota':          if (estado.sonando === pieza.id) paraElAudio(); else suenaLaNota(pieza); break;
      case 'paso':              ejecuta(pieza.accionesDeLosPasos[dato], pieza); return;
      case 'boton':             ejecuta(pieza.acciones[dato], pieza); return;
      case 'opcion':            cambia(pieza, { elegida: Number(dato), apagada: true }); preguntaADesi({ tipo: 'opcion', texto: pieza.opciones[dato] }); return;
      case 'sirvio-si':
      case 'sirvio-no':         cambia(pieza, { apagada: true }); preguntaADesi({ tipo: 'accion', accion: accion }); return;
    }
    pinta();
  }

  /* Una acción viene de la aplicación (un texto: 'aceptar') o de Desi (un objeto con la forma del contrato) */
  function ejecuta(accion, pieza) {
    if (accion === 'aceptar') return aceptaElAviso();
    if (accion === 'leer-aviso') return muestraElAviso(pieza);
    if (accion === 'confirmar-si') return confirma(pieza, true);
    if (accion === 'confirmar-no') return confirma(pieza, false);

    if (accion.confirmar) {                      // lo que no se puede deshacer se confirma primero
      pideConfirmar(accion);
      pinta();
      return;
    }
    if (accion.copia) copiaAlPortapapeles(pieza.borrador);
    if (accion.hecho) {                          // se hace de una vez y queda el aviso verde
      pon({ tipo: 'hecho', texto: accion.hecho });
      pinta();
      return;
    }
    preguntaADesi({ tipo: 'accion', accion: accion });
  }

  /* El aviso de datos */
  function aceptaElAviso() {
    estado.avisoAceptado = true;
    quita(function (pieza) { return pieza.rol === 'antes' || pieza.rol === 'aviso'; });
    if (!estado.empezo) {
      /* el aviso verde queda encima de la línea del 123 */
      var verde = pon({ tipo: 'hecho', deInicio: true, texto: 'Aceptaste el aviso de datos' });
      var linea = ultimaPieza(function (pieza) { return pieza.tipo === 'apoyo' && pieza.deInicio; });
      if (linea) {
        estado.hilo.splice(estado.hilo.indexOf(verde), 1);
        estado.hilo.splice(estado.hilo.indexOf(linea), 0, verde);
      }
    }
    pinta();
    var campo = lugar('pie').querySelector('textarea');
    if (campo && !estado.quieta) campo.focus();
  }

  function muestraElAviso(tarjetaCorta) {
    cambia(tarjetaCorta, { apagada: true });
    pon({
      tipo: 'tarjeta', rol: 'aviso', deInicio: true, desdeElComienzo: true,
      titulo: 'Aviso de datos', contenido: AVISO_COMPLETO,
      botones: [{ texto: 'Acepto y empiezo' }], acciones: ['aceptar']
    });
    pinta();
  }

  /* Confirmar antes de actuar: en el chat, una tarjeta con dos botones; hablando, un solo botón */
  function pideConfirmar(accion) {
    var c = accion.confirmar;
    if (estado.pantalla === 'voz') {
      diceEnVoz(c.hablando + ' ' + c.texto);
      pon({ tipo: 'boton', texto: c.si_hablando, acciones: ['confirmar-si'], pendiente: accion });
    } else {
      pon({
        tipo: 'tarjeta', rol: 'confirmar', titulo: c.titulo, texto: c.texto,
        botones: [{ texto: c.si }, { texto: 'Ahora no' }],
        acciones: ['confirmar-si', 'confirmar-no'], pendiente: accion
      });
    }
  }

  function confirma(pieza, si) {
    cambia(pieza, { apagada: true });
    if (!si) { preguntaADesi({ tipo: 'accion', accion: 'ahora-no' }); return; }
    /* Aquí la aplicación real abre la llamada o el correo en el celular de la persona. Esta no lo hace. */
    pon({ tipo: 'hecho', texto: pieza.pendiente.confirmar.hecho });
    preguntaADesi({ tipo: 'accion_hecha', accion: pieza.pendiente });
  }

  /* Escribir y enviar */
  function envia() {
    var texto = estado.borrador.replace(/^\s+|\s+$/g, '');
    if (!texto || estado.desiOcupada || !estado.avisoAceptado) return;
    estado.borrador = '';
    empiezaLaConversacion();
    pon({ tipo: 'persona', texto: texto });
    preguntaADesi({ tipo: 'texto', texto: texto });
  }

  function adjunta(archivo) {
    if (!archivo || !estado.avisoAceptado) return;
    var clase = /^image\//.test(archivo.type) ? 'Foto' : /^video\//.test(archivo.type) ? 'Video' : /^audio\//.test(archivo.type) ? 'Audio' : 'Documento';
    empiezaLaConversacion();
    pon({ tipo: 'archivo', nombre: archivo.name, clase: clase });   // el archivo no sale del celular
    preguntaADesi({ tipo: 'archivo' });
  }

  /* Pasar de la conversación a la voz y volver: la conversación sigue donde iba */
  function vaA(pantalla) {
    paraElAudio();
    sueltaLaGrabacion();
    estado.grabando = false;
    estado.menuAbierto = false;
    estado.pantalla = pantalla;
    pinta();
    bajaAlFinal(null, true);
    if (pantalla === 'voz' && !estado.quieta) {
      desbloqueaLaVoz();
      if (!estado.avisoAceptado) habla(AVISO_CORTO.texto);
    }
  }

  /* El menú: un enredo nuevo o uno de los guardados */
  function abreElEnredo(cual) {
    var aceptado = estado.avisoAceptado;
    paraElAudio();
    sueltaLaGrabacion();
    estado = estadoNuevo(aceptado, estado.modo);
    estado.enredo = cual;
    if (cual === 'ruido') {
      estado.avisoAceptado = false;
      deUnaVez(function () { ponElInicio(); recorre(ESTADOS.vuelve); });
    } else if (cual === 'arriendo') {
      estado.avisoAceptado = true;
      estado.guion.paso = 2;            // ese enredo ya tenía su plan
      estado.guion.cedula = 'dada';
      deUnaVez(function () { estado.empezo = true; muestra(Desi.responder({ tipo: 'abrir_enredo', enredo: cual }, estado)); });
    } else {
      estado.enredo = 'nuevo';
      ponElInicio();
    }
    armada = null;
    pinta();
    bajaAlFinal(null, true);
  }


  /* ========================================================================
     4. DESI
     ======================================================================== */

  /* Le pregunta a Desi y, cuando llega la respuesta, la pone en la conversación */
  function preguntaADesi(entrada) {
    var respuesta = Desi.responder(entrada, estado);
    if (!respuesta) { pinta(); return; }
    if (estado.quieta) { muestra(respuesta); pinta(); return; }

    var conPausa = entrada.tipo === 'texto' || entrada.tipo === 'audio' || entrada.tipo === 'archivo';
    var espera = conPausa ? pon({ tipo: 'pensando' }) : null;
    estado.desiOcupada = true;
    pinta();
    despues(conPausa ? 1400 : 350, function () {
      if (espera) quita(function (pieza) { return pieza === espera; });
      estado.desiOcupada = false;
      muestra(respuesta);
      pinta();
    });
  }

  /* Convierte una respuesta de Desi (el contrato más lo que le falta) en piezas del hilo */
  function muestra(respuesta) {
    var falta = respuesta.falta_en_contrato || {};
    var acciones = [respuesta.accion_primaria].concat(respuesta.acciones_secundarias || []).filter(Boolean);
    var esTarjeta = !!falta.titulo;

    if (falta.confirma) { pideConfirmar(respuesta.accion_primaria); return; }

    if (falta.relato) pon({ tipo: 'persona', texto: falta.relato });
    if (falta.antes) pon({ tipo: 'desi', texto: falta.antes });

    /* Lo que Desi dice: en la voz, una pista con su texto; en el chat, mensajes */
    if (estado.pantalla === 'voz') {
      var dicho = falta.dicho || [esTarjeta ? '' : respuesta.texto, respuesta.pregunta].filter(Boolean).join(' ');
      if (dicho) diceEnVoz(dicho);
    } else {
      if (respuesta.texto && !esTarjeta) pon({ tipo: 'desi', texto: respuesta.texto });
      if (respuesta.pregunta && !falta.opciones) pon({ tipo: 'desi', texto: respuesta.pregunta });
    }

    if (falta.hecho) pon({ tipo: 'hecho', texto: falta.hecho });

    if (falta.opciones) {
      pon({ tipo: 'tarjeta', rol: 'pregunta', titulo: respuesta.pregunta, opciones: falta.opciones });
    }

    if (esTarjeta) {
      var plan = falta.plan;
      pon({
        tipo: 'tarjeta', rol: plan ? 'plan' : 'respuesta',
        titulo: falta.titulo, texto: respuesta.texto,
        conMapa: !!falta.mapa, borrador: falta.borrador,
        pasos: plan ? plan.pasos.map(function (paso) { return { texto: paso.texto, etiqueta: paso.accion ? paso.accion.canal.etiqueta : '' }; }) : null,
        accionesDeLosPasos: plan ? plan.pasos.map(function (paso) { return paso.accion; }) : null,
        apoyo: plan ? plan.apoyo : null,
        botones: plan ? null : acciones.map(function (accion) { return { texto: accion.canal.etiqueta, icono: iconoDe(accion) }; }),
        acciones: plan ? null : acciones
      });
    }

    if (falta.sirvio) pon({ tipo: 'sirvio' });

    /* Lo que llega enseguida: la cédula, después del plan */
    if (falta.luego) {
      if (estado.quieta) estado.pendiente = falta.luego;
      else despues(1600, function () { muestra(falta.luego); pinta(); });
    }
  }

  /* El ícono de un botón sale del tipo de acción */
  function iconoDe(accion) {
    if (accion.copia) return 'copiar';
    if (accion.canal.modo_accion === 'llamada_voluntaria') return 'telefono';
    if (accion.canal.canal_target === 'correo_de_la_persona') return 'correo';
    if (accion.tipo === 'orientar_sede' && accion.canal.modo_accion === 'enlace') return 'ubicacion';
    return null;
  }

  /* Corre algo más tarde, salvo que entre tanto se haya abierto otro enredo */
  function despues(milisegundos, hace) {
    var elDeAhora = estado;
    setTimeout(function () { if (estado === elDeAhora) hace(); }, milisegundos);
  }

  /* Corre algo de una vez, sin pausas ni animación (para abrir un estado o un enredo guardado) */
  function deUnaVez(hace) {
    var antes = estado.quieta;
    estado.quieta = true;
    hace();
    estado.quieta = antes;
    estado.hilo.forEach(function (pieza) { pieza.vista = true; });
  }


  /* ========================================================================
     5. LA VOZ
     Audio va, pista de audio viene. Nada de lo que la persona dice sale del
     celular: la grabación vive en memoria y se pierde al cerrar.
     ======================================================================== */

  /* --- la voz de Desi (la del aparato, en español) --- */
  var sintesis = ('speechSynthesis' in window && window.SpeechSynthesisUtterance) ? window.speechSynthesis : null;
  var vozDesbloqueada = false;
  var fraseViva = null;      // el navegador necesita que alguien la sostenga mientras suena
  if (sintesis) {
    try {
      sintesis.getVoices();
      if ('onvoiceschanged' in sintesis) sintesis.onvoiceschanged = function () { sintesis.getVoices(); };
    } catch (e) {}
  }

  function vozEnEspanol() {
    var voces = [];
    try { voces = sintesis.getVoices() || []; } catch (e) {}
    var orden = ['es-co', 'es-mx', 'es-us', 'es-419', 'es-ar', 'es-cl', 'es-pe', 'es-ve', 'es-es'];
    var buenas = /paulina|jimena|soledad|ang[eé]lica|salom[eé]|dalia|sabina|m[oó]nica|marisol|google espa[nñ]ol/i;
    var raras = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|albert|bahh|bells|boing|bubbles|cellos|wobble|zarvox|trinoids|whisper|organ|jester|junior|ralph|fred|bad news|good news|superstar/i;
    var mejor = null, nota = 1e9;
    voces.forEach(function (voz) {
      var idioma = String(voz.lang || '').replace('_', '-').toLowerCase();
      if (idioma.indexOf('es') !== 0) return;
      var n = orden.indexOf(idioma);
      if (n < 0) n = 6;
      if (buenas.test(voz.name)) n -= 20;
      if (raras.test(voz.name)) n += 40;
      if (n < nota) { nota = n; mejor = voz; }
    });
    return mejor;
  }

  /* En iPhone la voz solo arranca si la primera vez la pidió un toque de la persona */
  function desbloqueaLaVoz() {
    if (!sintesis || vozDesbloqueada) return;
    vozDesbloqueada = true;
    try {
      var silencio = new SpeechSynthesisUtterance(' ');
      silencio.volume = 0;
      silencio.lang = 'es-CO';
      sintesis.speak(silencio);
    } catch (e) {}
  }

  /* Dice el texto en voz alta. Devuelve true si el aparato tiene voz */
  function habla(texto, alTerminar) {
    var yaTermino = false;
    var termina = function () { if (yaTermino) return; yaTermino = true; if (alTerminar) alTerminar(); };
    if (!sintesis || estado.quieta) return false;
    try {
      var habiaOtra = sintesis.speaking || sintesis.pending;
      if (habiaOtra) sintesis.cancel();
      var frase = new SpeechSynthesisUtterance(texto);
      var voz = vozEnEspanol();
      if (voz) { frase.voice = voz; frase.lang = voz.lang; } else { frase.lang = 'es-CO'; }
      frase.onend = termina;
      frase.onerror = termina;
      fraseViva = frase;
      if (habiaOtra) setTimeout(function () { try { sintesis.speak(frase); } catch (e) { termina(); } }, 80);
      else sintesis.speak(frase);
      return true;
    } catch (e) { return false; }
  }

  /* En la pantalla de voz, lo que Desi dice llega como pista de audio y además queda escrito */
  function diceEnVoz(texto) {
    var pista = pon({ tipo: 'pista', texto: texto, segundos: Math.max(2, Math.round(texto.length / 13)), avance: 0 });
    pon({ tipo: 'desi', texto: texto });
    if (!estado.quieta) suenaLaPista(pista);
  }

  /* --- los audios que suenan: la pista de Desi y la nota de la persona --- */
  var cuadro = 0;          // la animación del avance de la pista
  var sonido = null;       // el audio de la nota de voz
  var finDeLaNota = 0;

  function suenaLaPista(pista) {
    paraElAudio();
    estado.sonando = pista.id;
    pista.avance = 0;
    var arranque = Date.now();
    var hablando = habla(pista.texto, function () {
      hablando = false;
      if (estado.sonando === pista.id && (Date.now() - arranque) / 1000 >= pista.segundos * 0.5) terminaLaPista(pista);
    });
    var avanza = function () {
      if (estado.sonando !== pista.id) return;
      var parte = (Date.now() - arranque) / 1000 / pista.segundos;
      if ((parte >= 1 && !hablando) || parte >= 3) { terminaLaPista(pista); return; }
      pista.avance = Math.min(hablando ? 96 : 100, parte * 100);
      var barra = marco.querySelector('[data-clave="' + pista.id + '"] .dz-audio__avance');
      if (barra) barra.style.width = pista.avance + '%';
      cuadro = requestAnimationFrame(avanza);
    };
    cuadro = requestAnimationFrame(avanza);
  }

  function terminaLaPista(pista) {
    cancelAnimationFrame(cuadro);
    pista.avance = 100;
    estado.sonando = null;
    pinta();
  }

  function suenaLaNota(nota) {
    paraElAudio();
    estado.sonando = nota.id;
    var termina = function () { if (estado.sonando === nota.id) { estado.sonando = null; pinta(); } };
    if (nota.url) {
      try {
        sonido = new Audio(nota.url);
        sonido.onended = termina;
        sonido.onerror = termina;
        var promesa = sonido.play();
        if (promesa && promesa.catch) promesa.catch(termina);
      } catch (e) { termina(); }
    } else {
      finDeLaNota = setTimeout(termina, Math.min(nota.segundos, 4) * 1000);   // sin micrófono, la nota no tiene sonido
    }
  }

  function paraElAudio() {
    cancelAnimationFrame(cuadro);
    clearTimeout(finDeLaNota);
    if (sintesis) { try { sintesis.cancel(); } catch (e) {} }
    if (sonido) { try { sonido.pause(); } catch (e) {} sonido = null; }
    if (estado) estado.sonando = null;
  }

  /* --- el micrófono. Si no hay permiso, la nota de voz sale igual, sin sonido: nunca se ve un error --- */
  var grabacion = null;
  var reloj = 0;

  function empiezaAGrabar() {
    if (estado.quieta || !estado.avisoAceptado) return;
    desbloqueaLaVoz();
    paraElAudio();
    var g = grabacion = { inicio: Date.now(), trozos: [], soltada: false, grabadora: null, microfono: null };
    estado.grabando = true;
    estado.segundos = 0;
    reloj = setInterval(function () {
      estado.segundos = (Date.now() - g.inicio) / 1000;
      var cronometro = marco.querySelector('[data-cronometro]');
      if (cronometro) cronometro.textContent = C.minutos(estado.segundos);
    }, 250);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (microfono) {
          if (grabacion !== g || g.soltada) { microfono.getTracks().forEach(function (pista) { pista.stop(); }); return; }
          g.microfono = microfono;
          try {
            g.grabadora = new MediaRecorder(microfono);
            g.grabadora.ondataavailable = function (e) { if (e.data && e.data.size) g.trozos.push(e.data); };
            g.grabadora.start();
          } catch (e) {
            g.grabadora = null;
            microfono.getTracks().forEach(function (pista) { pista.stop(); });
            g.microfono = null;
          }
        }).catch(function () {});
      }
    } catch (e) {}
    pinta();
  }

  function terminaDeGrabar() {
    var g = grabacion;
    if (!g) return;
    grabacion = null;
    g.soltada = true;
    clearInterval(reloj);
    var segundos = Math.max(1, Math.round((Date.now() - g.inicio) / 1000));
    var elDeAhora = estado;
    estado.grabando = false;
    pinta();

    var lista = function (url) {
      if (estado !== elDeAhora) return;
      empiezaLaConversacion();
      pon({ tipo: 'nota', segundos: segundos, url: url });
      preguntaADesi({ tipo: 'audio' });
    };
    var apagaElMicrofono = function () { if (g.microfono) g.microfono.getTracks().forEach(function (pista) { pista.stop(); }); };

    if (g.grabadora && g.grabadora.state !== 'inactive') {
      g.grabadora.onstop = function () {
        var url = null;
        try { if (g.trozos.length) url = URL.createObjectURL(new Blob(g.trozos, { type: g.grabadora.mimeType || 'audio/webm' })); } catch (e) {}
        apagaElMicrofono();
        lista(url);
      };
      try { g.grabadora.stop(); } catch (e) { apagaElMicrofono(); lista(null); }
    } else {
      apagaElMicrofono();
      lista(null);
    }
  }

  function cancelaElAudio() {
    sueltaLaGrabacion();
    estado.grabando = false;
    pinta();
  }

  function sueltaLaGrabacion() {
    clearInterval(reloj);
    var g = grabacion;
    grabacion = null;
    if (!g) return;
    g.soltada = true;
    try { if (g.grabadora && g.grabadora.state !== 'inactive') { g.grabadora.onstop = null; g.grabadora.stop(); } } catch (e) {}
    if (g.microfono) g.microfono.getTracks().forEach(function (pista) { pista.stop(); });
  }

  function copiaAlPortapapeles(texto) {
    var aLaAntigua = function () {
      try {
        var caja = document.createElement('textarea');
        caja.value = texto;
        caja.setAttribute('readonly', '');
        caja.style.position = 'fixed';
        caja.style.opacity = '0';
        document.body.appendChild(caja);
        caja.select();
        document.execCommand('copy');
        document.body.removeChild(caja);
      } catch (e) {}
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(null, aLaAntigua);
      else aLaAntigua();
    } catch (e) { aLaAntigua(); }
  }


  /* ========================================================================
     6. LOS TRECE ESTADOS DEL RECORRIDO
     Cada estado es la lista de cosas que hizo la persona para llegar ahí.
     Al abrir index.html#estado=plan se repite esa lista de una vez, por las
     mismas funciones de arriba: no hay pantallas dibujadas aparte.
     ======================================================================== */

  var RELATO = 'Son las dos de la mañana y el vecino de arriba tiene la música a todo volumen otra vez. Ya le toqué y se ríe';
  var HASTA_EL_PLAN = ['aceptar', ['escribe', RELATO], ['escribe', 'En Engativá']];
  var HASTA_LA_CEDULA = HASTA_EL_PLAN.concat(['lo-que-sigue', ['escribe', '00.000.000']]);
  var HASTA_CONFIRMAR = HASTA_LA_CEDULA.concat([['escribe', 'Listo, llamemos']]);
  var HASTA_EL_PLAN_HABLANDO = ['aceptar', 'ir-a-voz', ['habla', 4], ['habla', 2]];

  var ESTADOS = {
    'inicio':        [],
    'aviso':         ['leer-aviso'],
    'lista':         ['aceptar'],
    'cuenta':        ['aceptar', ['escribe', RELATO], ['escribe-y-espera', 'En Engativá']],
    'plan':          HASTA_EL_PLAN,
    'cedula':        HASTA_LA_CEDULA,
    'confirmar':     HASTA_CONFIRMAR,
    'sede':          HASTA_CONFIRMAR.concat(['confirmar-si', ['escribe', '¿Dónde queda la inspección?']]),
    'vuelve':        HASTA_CONFIRMAR.concat(['confirmar-si', ['escribe', 'Vinieron y le bajó, pero hoy volvió a empezar']]),
    'voz':           ['aceptar', 'ir-a-voz'],
    'voz-responde':  HASTA_EL_PLAN_HABLANDO,
    'voz-confirma':  HASTA_EL_PLAN_HABLANDO.concat([['toca-el-paso', 0]]),
    'menu':          HASTA_EL_PLAN.concat(['abrir-menu'])
  };

  function recorre(pasos) {
    pasos.forEach(function (paso) {
      var que = typeof paso === 'string' ? paso : paso[0];
      var dato = typeof paso === 'string' ? null : paso[1];
      var pieza;
      switch (que) {
        case 'aceptar':
          aceptaElAviso();
          break;
        case 'leer-aviso':
          muestraElAviso(ultimaPieza(function (p) { return p.rol === 'antes'; }));
          break;
        case 'escribe':
          estado.borrador = dato;
          envia();
          break;
        case 'escribe-y-espera':           // la persona ya respondió y Desi todavía está armando la respuesta
          empiezaLaConversacion();
          pon({ tipo: 'persona', texto: dato });
          pon({ tipo: 'pensando' });
          break;
        case 'lo-que-sigue':               // lo que Desi dice enseguida: la cédula, después del plan
          if (estado.pendiente) { muestra(estado.pendiente); estado.pendiente = null; }
          break;
        case 'confirmar-si':
          pieza = ultimaPieza(function (p) { return p.pendiente && !p.apagada; });
          if (pieza) confirma(pieza, true);
          break;
        case 'toca-el-paso':
          pieza = ultimaPieza(function (p) { return p.rol === 'plan'; });
          if (pieza) ejecuta(pieza.accionesDeLosPasos[dato], pieza);
          break;
        case 'ir-a-voz':
          estado.pantalla = 'voz';
          break;
        case 'habla':
          empiezaLaConversacion();
          pon({ tipo: 'nota', segundos: dato, url: null });
          preguntaADesi({ tipo: 'audio' });
          break;
        case 'abrir-menu':
          estado.menuAbierto = true;
          break;
      }
    });
  }


  /* ========================================================================
     ARRANQUE
     ======================================================================== */

  /* Lo que viene en el enlace: index.html#estado=plan&tema=dark */
  function delEnlace() {
    var todo = {};
    [location.search.replace(/^\?/, ''), location.hash.replace(/^#/, '')].forEach(function (parte) {
      parte.split('&').forEach(function (par) {
        var corte = par.indexOf('=');
        if (corte > 0) todo[decodeURIComponent(par.slice(0, corte))] = decodeURIComponent(par.slice(corte + 1));
      });
    });
    return todo;
  }

  /* El modo: día (vainilla) o noche (azul oscuro). El día manda: se abre en día aunque el aparato
     esté en oscuro. Solo se recuerda lo que la persona escoge en el menú. */
  var CLAVE_DEL_MODO = 'desenredo-modo';

  function modoGuardado() {
    try { return localStorage.getItem(CLAVE_DEL_MODO) === 'noche' ? 'noche' : 'dia'; } catch (e) { return 'dia'; }
  }

  function ponElModo(modo, recordar) {
    modo = modo === 'noche' ? 'noche' : 'dia';
    if (estado) estado.modo = modo;
    document.documentElement.setAttribute('data-theme', modo === 'noche' ? 'dark' : 'light');
    if (recordar) { try { localStorage.setItem(CLAVE_DEL_MODO, modo); } catch (e) {} }
  }

  /* Los toques, el teclado y el archivo: un solo lugar para todos */
  marco.addEventListener('click', function (evento) {
    var tocado = evento.target.closest ? evento.target.closest('[data-accion]') : null;
    if (!tocado || tocado.disabled) return;
    var caja = tocado.closest('[data-clave]');
    alTocar(tocado.getAttribute('data-accion'), tocado.getAttribute('data-dato'), caja ? piezaDe(caja.getAttribute('data-clave')) : null);
  });
  marco.addEventListener('submit', function (evento) {
    evento.preventDefault();
    envia();
  });
  marco.addEventListener('input', function (evento) {
    if (evento.target.tagName !== 'TEXTAREA') return;
    estado.borrador = evento.target.value;
    ajustaElAlto(evento.target);
    pintaElPie();                          // el botón de audio pasa a ser el de enviar
  });
  marco.addEventListener('keydown', function (evento) {
    if (evento.target.tagName === 'TEXTAREA' && evento.key === 'Enter' && !evento.shiftKey && !evento.isComposing) {
      evento.preventDefault();
      envia();
    }
  });
  marco.addEventListener('change', function (evento) {
    if (evento.target.id !== 'archivo') return;
    adjunta(evento.target.files && evento.target.files[0]);
    evento.target.value = '';
  });

  /* El tablero de pantallas le avisa a cada marco cuando cambia de día a noche */
  window.addEventListener('message', function (evento) {
    if (evento.data && evento.data.desenredo === 'tema') { ponElModo(evento.data.tema === 'dark' ? 'noche' : 'dia', false); pinta(); }
  });
  window.addEventListener('hashchange', function () { location.reload(); });
  window.addEventListener('pagehide', function () { paraElAudio(); sueltaLaGrabacion(); });

  /* El modo sale, en este orden: de lo que pida el enlace (el tablero), de lo que la persona escogió, o día */
  var pedido = delEnlace();
  var modoInicial = pedido.tema === 'dark' ? 'noche' : pedido.tema === 'light' ? 'dia' : modoGuardado();

  estado = estadoNuevo(false, modoInicial);
  ponElModo(modoInicial, false);
  if (pedido.estado && ESTADOS[pedido.estado]) {
    document.body.classList.add('ap-quieta');
    estado.quieta = true;
    ponElInicio();
    recorre(ESTADOS[pedido.estado]);
    estado.hilo.forEach(function (pieza) { pieza.vista = false; });
    pinta();
    /* Ya quedó pintado: de aquí en adelante se puede recorrer como cualquier otra */
    setTimeout(function () {
      estado.quieta = false;
      document.body.classList.remove('ap-quieta');
    }, 400);
  } else {
    ponElInicio();
    pinta();
  }
})();
