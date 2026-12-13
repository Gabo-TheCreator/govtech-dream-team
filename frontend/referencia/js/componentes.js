/* ==========================================================================
   Desenredo · componentes de la aplicación del ciudadano

   Una función por componente. Cada una recibe un objeto de propiedades y
   devuelve su marcado (un texto HTML) con las clases dz- de componentes.css.

   Aquí no hay flujo: lo que se puede tocar lleva data-accion (y, si hace
   falta, data-dato), y quien decide qué pasa es app.js.

   Para pasarlo a React: cada función es un componente y su objeto de
   propiedades son las props. Los nombres siguen los del sistema de diseño.
   ========================================================================== */
var Componentes = (function () {
  'use strict';

  /* ---------- utilidades ---------- */

  /* Texto seguro para meter dentro del marcado */
  function limpio(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Los atributos con los que app.js sabe qué se tocó */
  function alTocar(accion, dato) {
    if (!accion) return '';
    return ' data-accion="' + limpio(accion) + '"' + (dato == null ? '' : ' data-dato="' + limpio(dato) + '"');
  }

  function minutos(segundos) {
    var s = Math.max(0, Math.round(segundos || 0));
    return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
  }

  /* El símbolo del equipo, tal cual está en brain/diseno/sistema/logo/desenredo-simbolo.svg */
  var TRAZO = 'M5 33C14 33 25 29 25 21C25 15.5 21.5 12 17 12C12.5 12 9 15.5 9 20.5C9 29 17 36 28 36H43';
  var SIMBOLO =
    '<svg viewBox="-10 -9 68 66" aria-hidden="true" fill="none">' +
      '<path d="' + TRAZO + '" stroke="#CE1126" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + TRAZO + '" stroke="#FCD116" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="47.206 999"/>' +
      '<path d="' + TRAZO + '" stroke="#003893" stroke-width="5" stroke-linecap="butt" stroke-linejoin="round" stroke-dasharray="23.603 999" stroke-dashoffset="-47.206"/>' +
    '</svg>';

  /* ---------- átomos ---------- */

  /* Icono({ nombre }) · nombre: menu, telefono, microfono, enviar, adjuntar, reproducir,
     pausar, detener, cerrar, ubicacion, correo, copiar, hecho, alerta, luna, sol */
  function Icono(p) {
    return '<svg class="dz-icono" aria-hidden="true"><use href="#dz-i-' + limpio(p.nombre) + '"/></svg>';
  }

  /* Desi({ tamano, escucha }) · Desi es el logo del equipo. tamano: 's' (32 px), 'm' (74 px) o 'l' (160 px) */
  function Desi(p) {
    var clases = 'dz-desi dz-desi--' + (p.tamano || 'm') + (p.escucha ? ' dz-desi--escucha' : '');
    return '<span class="' + clases + '" role="img" aria-label="Desi">' + SIMBOLO + '</span>';
  }

  /* WhatsApp: una sola fuente de verdad para el numero y el enlace de Desi. */
  var WHATSAPP = {
    numero: '573117640303',
    texto: 'Hola Desi, tengo un enredo',
    url: function () { return 'https://wa.me/' + this.numero + '?text=' + encodeURIComponent(this.texto); }
  };

  /* BotonWhatsApp({ variante, bloque, texto }) · abre el chat con Desi en WhatsApp.
     variante: 'principal' (verde) | 'secundario'. Es un <a>: funciona sin JS. */
  function BotonWhatsApp(p) {
    p = p || {};
    var clases = 'dz-boton dz-boton--whatsapp' + (p.variante === 'secundario' ? ' dz-boton--secundario' : '') + (p.bloque ? ' dz-boton--bloque' : '');
    return '<a class="' + clases + '" href="' + WHATSAPP.url() + '" target="_blank" rel="noopener" ' +
      'aria-label="Hablar con Desi por WhatsApp (se abre en otra ventana)">' +
      Icono({ nombre: 'whatsapp' }) + limpio(p.texto || 'Seguir por WhatsApp') + '</a>';
  }

  /* Boton({ texto, icono, variante, bloque, pastilla, apagado, accion, dato })
     variante: 'principal' (por defecto), 'secundario' o 'peligro' */
  function Boton(p) {
    var clases = 'dz-boton';
    if (p.variante === 'secundario') clases += ' dz-boton--secundario';
    if (p.variante === 'peligro') clases += ' dz-boton--peligro';
    if (p.bloque) clases += ' dz-boton--bloque';
    if (p.pastilla) clases += ' dz-boton--pastilla';
    return '<button type="button" class="' + clases + '"' + alTocar(p.accion, p.dato) + (p.apagado ? ' disabled' : '') + '>' +
      (p.icono ? Icono({ nombre: p.icono }) : '') + limpio(p.texto) +
    '</button>';
  }

  /* BotonDeIcono({ icono, etiqueta, variante, grande, apagado, enviaFormulario, clase, accion, dato })
     variante: '' (solo el ícono), 'lleno', 'contorno' o 'tinta'. etiqueta es lo que lee el lector de pantalla */
  function BotonDeIcono(p) {
    var clases = 'dz-boton-icono';
    if (p.variante) clases += ' dz-boton-icono--' + p.variante;
    if (p.grande) clases += ' dz-boton-icono--grande';
    if (p.clase) clases += ' ' + p.clase;
    return '<button type="' + (p.enviaFormulario ? 'submit' : 'button') + '" class="' + clases + '" aria-label="' + limpio(p.etiqueta) + '"' +
      alTocar(p.accion, p.dato) + (p.apagado ? ' disabled' : '') + '>' + Icono({ nombre: p.icono }) + '</button>';
  }

  /* TextoDeApoyo({ texto }) · letra pequeña para lo que siempre debe estar a la vista */
  function TextoDeApoyo(p) {
    return '<p class="dz-apoyo">' + limpio(p.texto) + '</p>';
  }

  /* ---------- moléculas: lo que va y viene en la conversación ---------- */

  /* MensajeDeLaPersona({ texto }) */
  function MensajeDeLaPersona(p) {
    return '<p class="dz-mensaje dz-mensaje--persona">' + limpio(p.texto) + '</p>';
  }

  /* Las direcciones de sitios que vengan en un texto se pueden tocar y abren en otra pestaña.
     Se ve el nombre del sitio, no la dirección completa. El texto ya llega limpio. */
  function conEnlaces(textoLimpio) {
    return textoLimpio.replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)\]]/g, function (direccion) {
      var sitio = direccion.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
      return '<a class="ap-enlace" href="' + direccion + '" target="_blank" rel="noopener noreferrer">' + sitio + '</a>';
    });
  }

  /* MensajeDeDesi({ texto, conAvatar }) · con el logo pequeño al lado en el chat; sin él en la pantalla de voz */
  function MensajeDeDesi(p) {
    var mensaje = '<p class="dz-mensaje dz-mensaje--desi">' + conEnlaces(limpio(p.texto)) + '</p>';
    if (!p.conAvatar) return mensaje;
    return '<div class="ap-fila">' + Desi({ tamano: 's' }) + mensaje + '</div>';
  }

  /* NotaDeVoz({ segundos, sonando }) · el audio que manda la persona */
  function NotaDeVoz(p) {
    var barras = '';
    for (var i = 0; i < 22; i++) {
      barras += '<i style="--h:' + (22 + Math.round(Math.abs(Math.sin(i * 1.7 + (p.segundos || 1))) * 70)) + '%"></i>';
    }
    return '<div class="dz-audio dz-audio--persona">' +
      BotonDeIcono({ icono: p.sonando ? 'pausar' : 'reproducir', etiqueta: p.sonando ? 'Pausar tu audio' : 'Oír tu audio', variante: 'lleno', accion: 'oir-nota' }) +
      '<span class="dz-audio__onda" aria-hidden="true">' + barras + '</span>' +
      '<span class="dz-audio__tiempo">' + minutos(p.segundos) + '</span>' +
    '</div>';
  }

  /* PistaDeAudio({ segundos, sonando, avance }) · la respuesta de Desi en audio. avance va de 0 a 100 */
  function PistaDeAudio(p) {
    return '<div class="dz-audio dz-audio--desi dz-audio--ancho">' +
      BotonDeIcono({ icono: p.sonando ? 'pausar' : 'reproducir', etiqueta: p.sonando ? 'Pausar la respuesta de Desi' : 'Oír la respuesta de Desi', variante: 'lleno', accion: 'oir-pista' }) +
      '<span class="dz-audio__pista" aria-hidden="true"><span class="dz-audio__avance" style="width:' + (p.avance || 0) + '%"></span></span>' +
      '<span class="dz-audio__tiempo">' + minutos(p.segundos) + '</span>' +
    '</div>';
  }

  /* Archivo({ nombre, tipo }) · lo que adjunta la persona. tipo: 'Documento', 'Foto', 'Video'… */
  function Archivo(p) {
    return '<div class="dz-archivo">' + Icono({ nombre: 'adjuntar' }) +
      '<span><span class="dz-archivo__nombre">' + limpio(p.nombre) + '</span><span class="dz-meta">' + limpio(p.tipo || 'Archivo') + '</span></span>' +
    '</div>';
  }

  /* AvisoDeHecho({ texto }) · verde, con visto bueno: confirma algo que ya pasó */
  function AvisoDeHecho(p) {
    return '<p class="dz-hecho">' + Icono({ nombre: 'hecho' }) + '<span>' + limpio(p.texto) + '</span></p>';
  }

  /* DesiEstaRespondiendo() · los tres puntos mientras llega la respuesta */
  function DesiEstaRespondiendo() {
    return '<div class="dz-escribiendo" role="status" aria-label="Desi está respondiendo">' +
      Desi({ tamano: 's' }) + '<span class="dz-escribiendo__puntos"><i></i><i></i><i></i></span>' +
    '</div>';
  }

  /* PasoDelPlan({ numero, texto, etiqueta, accion, dato }) · si no hay etiqueta, el paso no se puede tocar */
  function PasoDelPlan(p) {
    var adentro = '<span class="dz-paso__n">' + limpio(p.numero) + '</span><span class="dz-paso__texto">' + limpio(p.texto) + '</span>';
    var retraso = ' style="--i:' + ((p.numero || 1) - 1) + '"';
    if (!p.etiqueta) return '<div class="dz-paso"' + retraso + '>' + adentro + '</div>';
    return '<button type="button" class="dz-paso"' + retraso + alTocar(p.accion, p.dato) + (p.apagado ? ' disabled' : '') + '>' +
      adentro + '<span class="dz-etiqueta">' + limpio(p.etiqueta) + '</span></button>';
  }

  /* MapaConLaSede() · el lugar del mapa real, con el punto de la sede */
  function MapaConLaSede() {
    return '<div class="dz-mapa" aria-hidden="true">' + Icono({ nombre: 'ubicacion' }) + '</div>';
  }

  /* TeSirvio({ apagada }) · la línea que va debajo de cada respuesta */
  function TeSirvio(p) {
    return '<div class="dz-sirvio" role="group" aria-label="¿Te sirvió?"><span>¿Te sirvió?</span>' +
      Boton({ texto: 'Sí', variante: 'secundario', pastilla: true, accion: 'sirvio-si', apagado: p.apagada }) +
      Boton({ texto: 'No', variante: 'secundario', pastilla: true, accion: 'sirvio-no', apagado: p.apagada }) +
    '</div>';
  }

  /* TarjetaDeEnredo({ nombre, detalle, actual, dato }) · un enredo de la persona, en el menú */
  function TarjetaDeEnredo(p) {
    return '<button type="button" class="dz-enredo' + (p.actual ? ' es-actual' : '') + '"' + alTocar('abrir-enredo', p.dato) + '>' +
      '<span class="dz-enredo__nombre">' + limpio(p.nombre) + '</span><span class="dz-meta">' + limpio(p.detalle) + '</span>' +
    '</button>';
  }

  /* CambioDeTema({ modo }) · el control para pasar de día a noche y volver. modo: 'dia' o 'noche'
     (el que está puesto). Dice a cuál se va: en día, «Modo noche»; en noche, «Modo día» */
  function CambioDeTema(p) {
    var aNoche = p.modo !== 'noche';
    return '<button type="button" class="dz-enlace-menu ap-cambio-de-tema"' + alTocar('cambiar-tema') + '>' +
      Icono({ nombre: aNoche ? 'luna' : 'sol' }) + (aNoche ? 'Modo noche' : 'Modo día') +
    '</button>';
  }

  /* CampoParaEscribir({ estado, ayuda, tiempo })
     estado: 'reposo' (adjuntar, texto y audio), 'escribiendo' (el audio pasa a ser enviar),
     'grabando' (cancelar, cronómetro y enviar) o 'apagado' (antes de aceptar el aviso de datos) */
  function CampoParaEscribir(p) {
    var apagado = p.estado === 'apagado';
    if (p.estado === 'grabando') {
      return '<form class="dz-escribir" data-formulario="escribir">' +
        BotonDeIcono({ icono: 'cerrar', etiqueta: 'Cancelar el audio', accion: 'cancelar-audio' }) +
        '<div class="dz-escribir__grabando" role="status">Grabando · <span data-cronometro>' + minutos(p.tiempo) + '</span></div>' +
        BotonDeIcono({ icono: 'enviar', etiqueta: 'Enviar el audio', variante: 'lleno', accion: 'enviar-audio' }) +
      '</form>';
    }
    return '<form class="dz-escribir" data-formulario="escribir">' +
      BotonDeIcono({ icono: 'adjuntar', etiqueta: 'Adjuntar un archivo', accion: 'adjuntar', apagado: apagado }) +
      '<textarea class="dz-escribir__texto" rows="1" placeholder="' + limpio(p.ayuda || 'Escribe aquí') + '" aria-label="Escribe tu enredo"' + (apagado ? ' disabled' : '') + '></textarea>' +
      (p.estado === 'escribiendo'
        ? BotonDeIcono({ icono: 'enviar', etiqueta: 'Enviar', variante: 'lleno', enviaFormulario: true })
        : BotonDeIcono({ icono: 'microfono', etiqueta: 'Grabar un audio', variante: 'lleno', accion: 'grabar-audio', apagado: apagado })) +
    '</form>';
  }

  /* ---------- organismos ---------- */

  /* BarraDeArriba({ variante, titulo })
     variante: 'conversacion' (menú, título y «Hablar») o 'voz' (solo el menú) */
  function BarraDeArriba(p) {
    var menu = BotonDeIcono({ icono: 'menu', etiqueta: 'Abrir el menú', accion: 'abrir-menu' });
    if (p.variante === 'voz') return '<header class="dz-barra dz-barra--limpia">' + menu + '</header>';
    return '<header class="dz-barra">' + menu +
      '<span class="dz-barra__titulo">' + limpio(p.titulo || 'Desi') + '</span>' +
      '<button type="button" class="dz-barra__accion"' + alTocar('ir-a-voz') + '>' + Icono({ nombre: 'microfono' }) + 'Hablar</button>' +
    '</header>';
  }

  /* TarjetaDeAccion({ variante, titulo, texto, contenido, conMapa, borrador, pasos, notas, opciones, botones, apoyo, apagada, etiqueta })
     Es la respuesta de Desi con acción. De aquí salen las burbujas: plan, dónde queda, confirmar, petición lista…
       variante: 'base' (por defecto) o 'peligro' (lo urgente: roja y con un solo botón)
       contenido: marcado propio en lugar del texto (lo usa el aviso de datos)
       conMapa: pone el mapa arriba (dónde queda)
       borrador: el texto de la petición lista
       pasos: [{ texto, etiqueta }], máximo tres; al tocar uno, data-accion="paso" y data-dato con su lugar
       notas: ['…'], renglones de texto que van debajo de los pasos o del texto (qué llevar, la dirección de una sede)
       opciones: ['…'], máximo cinco, y elegida: el lugar de la que se escogió
       botones: [{ texto, icono, variante }], máximo dos; data-accion="boton" y data-dato con su lugar
       apagada: ya se usó; sus botones no responden */
  function TarjetaDeAccion(p) {
    var partes = '';
    if (p.conMapa) partes += MapaConLaSede();
    if (p.titulo) {
      partes += '<h3 class="dz-tarjeta__titulo">' + (p.variante === 'peligro' ? Icono({ nombre: 'alerta' }) : '') + '<span>' + limpio(p.titulo) + '</span></h3>';
    }
    if (p.contenido) partes += p.contenido;
    else if (p.texto) partes += '<p class="dz-tarjeta__texto">' + limpio(p.texto) + '</p>';
    if (p.borrador) partes += '<p class="dz-tarjeta__borrador">' + limpio(p.borrador) + '</p>';
    if (p.pasos && p.pasos.length) {
      partes += '<div class="dz-tarjeta__pasos">' + p.pasos.map(function (paso, i) {
        return PasoDelPlan({ numero: i + 1, texto: paso.texto, etiqueta: paso.etiqueta, accion: 'paso', dato: i, apagado: p.apagada });
      }).join('') + '</div>';
    }
    if (p.notas && p.notas.length) {
      partes += p.notas.map(function (nota) { return '<p class="dz-tarjeta__texto">' + limpio(nota) + '</p>'; }).join('');
    }
    if (p.opciones && p.opciones.length) {
      partes += '<div class="dz-tarjeta__opciones">' + p.opciones.map(function (opcion, i) {
        return '<button type="button" class="dz-opcion' + (p.elegida === i ? ' es-elegida' : '') + '" style="--i:' + i + '"' +
          alTocar('opcion', i) + (p.apagada ? ' disabled' : '') + '>' + limpio(opcion) + '</button>';
      }).join('') + '</div>';
    }
    if (p.botones && p.botones.length) {
      partes += '<div class="dz-tarjeta__acciones">' + p.botones.map(function (boton, i) {
        return Boton({
          texto: boton.texto, icono: boton.icono, accion: 'boton', dato: i, apagado: p.apagada,
          variante: p.variante === 'peligro' ? 'peligro' : (boton.variante || (i === 0 ? 'principal' : 'secundario'))
        });
      }).join('') + '</div>';
    }
    if (p.apoyo) partes += TextoDeApoyo({ texto: p.apoyo });
    return '<section class="dz-tarjeta' + (p.variante === 'peligro' ? ' dz-tarjeta--peligro' : '') + '" aria-label="' + limpio(p.etiqueta || p.titulo || 'Respuesta de Desi') + '">' + partes + '</section>';
  }

  /* ConversacionVacia({ titulo }) · lo que se ve antes del primer mensaje */
  function ConversacionVacia(p) {
    return '<div class="dz-vacio">' + Desi({ tamano: 'l' }) + '<h2 class="dz-titulo">' + limpio(p.titulo) + '</h2>' +
      '<p class="dz-vacio__wa">¿Prefieres WhatsApp?</p>' + BotonWhatsApp({ variante: 'principal' }) +
    '</div>';
  }

  /* MenuLateral({ enredos, actual, modo, borrable, confirmaBorrar }) · enredos: [{ id, nombre, detalle }]; actual: el id del que
     está abierto; modo: 'dia' o 'noche', para el cambio de tema que va al final */
  function MenuLateral(p) {
    return '<div class="dz-capa">' +
      '<nav class="dz-menu" aria-label="Menú">' +
        '<p class="dz-titulo">Desenredo</p>' +
        Boton({ texto: 'Enredo nuevo', bloque: true, accion: 'enredo-nuevo' }) +
        BotonWhatsApp({ variante: 'secundario', bloque: true }) +
        /* «Mis enredos» solo aparece si hay enredos guardados (con el servicio de verdad todavía no los hay) */
        ((p.enredos || []).length ? '<hr class="dz-separador"><p class="dz-menu__rotulo">Mis enredos</p>' : '') +
        (p.enredos || []).map(function (e) {
          return TarjetaDeEnredo({ nombre: e.nombre, detalle: e.detalle, actual: e.id === p.actual, dato: e.id });
        }).join('') +
        /* Borrar el enredo abierto (solo uno guardado). El primer toque pregunta, el segundo borra */
        (p.borrable ? '<div class="dz-menu__borrar">' + Boton({
          texto: p.confirmaBorrar ? 'Toca otra vez para borrarlo' : 'Borrar este enredo',
          variante: p.confirmaBorrar ? 'peligro' : 'secundario', bloque: true, accion: 'borrar-enredo'
        }) + '</div>' : '') +
        CambioDeTema({ modo: p.modo }) +
      '</nav>' +
      '<button type="button" class="dz-capa__velo" aria-label="Cerrar el menú"' + alTocar('cerrar-menu') + '></button>' +
    '</div>';
  }

  /* CabezaDeVoz({ titulo, escucha, compacta }) · Desi y lo que está pasando: «Te escucho», «Te respondo»… */
  function CabezaDeVoz(p) {
    return '<div class="ap-voz__cabeza' + (p.compacta ? ' es-compacta' : '') + '">' +
      Desi({ tamano: 'l', escucha: p.escucha }) + '<h2 class="dz-titulo">' + limpio(p.titulo) + '</h2>' +
    '</div>';
  }

  /* ControlesDeVoz({ grabando, tiempo, apagado }) · el botón grande de hablar y la equis para volver al chat */
  function ControlesDeVoz(p) {
    var apoyo = p.grabando
      ? 'Toca para terminar · <span class="ap-tiempo" data-cronometro>' + minutos(p.tiempo) + '</span>'
      : 'Toca para hablar';
    return '<p class="dz-apoyo">' + apoyo + '</p>' +
      '<div class="dz-voz__controles">' +
        BotonDeIcono({
          icono: p.grabando ? 'detener' : 'microfono', etiqueta: p.grabando ? 'Terminar de hablar' : 'Hablar',
          variante: 'contorno', grande: true, clase: p.grabando ? 'ap-grabando' : '', apagado: p.apagado, accion: 'hablar'
        }) +
        BotonDeIcono({ icono: 'cerrar', etiqueta: 'Volver al chat', variante: 'tinta', accion: 'ir-a-conversacion' }) +
      '</div>';
  }

  return {
    Icono: Icono,
    Desi: Desi,
    Boton: Boton,
    BotonWhatsApp: BotonWhatsApp,
    WHATSAPP: WHATSAPP,
    BotonDeIcono: BotonDeIcono,
    TextoDeApoyo: TextoDeApoyo,
    MensajeDeLaPersona: MensajeDeLaPersona,
    MensajeDeDesi: MensajeDeDesi,
    NotaDeVoz: NotaDeVoz,
    PistaDeAudio: PistaDeAudio,
    Archivo: Archivo,
    AvisoDeHecho: AvisoDeHecho,
    DesiEstaRespondiendo: DesiEstaRespondiendo,
    PasoDelPlan: PasoDelPlan,
    MapaConLaSede: MapaConLaSede,
    TeSirvio: TeSirvio,
    TarjetaDeEnredo: TarjetaDeEnredo,
    CambioDeTema: CambioDeTema,
    CampoParaEscribir: CampoParaEscribir,
    BarraDeArriba: BarraDeArriba,
    TarjetaDeAccion: TarjetaDeAccion,
    ConversacionVacia: ConversacionVacia,
    MenuLateral: MenuLateral,
    CabezaDeVoz: CabezaDeVoz,
    ControlesDeVoz: ControlesDeVoz,
    minutos: minutos
  };
})();
