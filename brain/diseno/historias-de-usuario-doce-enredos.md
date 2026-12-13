# Los doce enredos se responden con cuatro pantallas y diez burbujas

> **Alcance vigente (domingo 13 de diciembre, 7:38 a. m., decisión de producto).** La aplicación del ciudadano queda en **tres pantallas** (la conversación, hablar con Desi y el menú lateral): sale la ayuda. El foco es el **enredo individual**; el de comunidad queda **aplazado** y no entra en esta entrega. Las burbujas bajan a **nueve** (sale «invitar o sumarse»). **Desi es el logo**, sin mascota ni avatar. Donde este documento diga cuatro pantallas, diez burbujas o comunidad, manda esta nota; los mapas ya están al día.

**Estado: Propuesta de producto.** Domingo 13 de diciembre de 2026, 12:11 a. m. Gabriel, sobre los [doce enredos de punta a punta](../casisticas/doce-enredos-de-punta-a-punta.md) de Juan Felipe y el [mapa de pantallas](mapa-de-pantallas.html). Falta que el equipo la confirme.

## Lo que hay que saber

- **Las pantallas que ya tenemos alcanzan para los doce enredos.** No hace falta ninguna pantalla nueva.
- **Cada historia está dibujada en el [mapa](mapa-de-pantallas.html), una fila por historia,** con los mismos wireframes y burbujas: se ve paso a paso cómo queda cada una.
- **La aplicación del ciudadano son cuatro pantallas:** la conversación, hablar con Desi, el menú lateral y la ayuda. Todo lo demás son burbujas de Desi dentro de la conversación.
- **Faltaban tres burbujas y ya están en el mapa:** la pregunta con opciones (C23), el canal en línea (en C6) y «¿te sirvió?» (C24).
- **Dos pantallas dejaron de serlo:** la entrada de comunidad (C13) y «sumarme» (C21) ahora son la misma conversación.
- **Los doce enredos se escribieron sobre la versión anterior del mapa.** Aquí cambian tres cosas: no hay «guardar tu enredo» (C9), no hay «en qué va» (C10) y los tres botones fijos pasan a ser una línea. El detalle está en [«Lo que cambia»](#lo-que-cambia-frente-a-los-doce-enredos-escritos).
- **Main no tenía las decisiones del sábado en la noche.** «Solo enrutamos», «se guarda solo» y las dos historias quedaron en la rama después de que se mezcló el PR 16. Entran con este PR.
- **Conocer a la persona se hace en el chat** (decisión del domingo). Desi arma la ficha con lo que la persona cuenta. **Lo urgente queda 100 % anónimo;** al resto Desi le pide la cédula, conversando y después del plan (C25). El detalle y la recomendación para el aviso de datos están en [navegación y pantallas](navegacion-y-pantallas.md#la-cédula-y-el-aviso-de-datos).
- **Por decidir, Gabriel y Juan Felipe:** «¿te sirvió?» en una línea o en tres botones, si llamar al 123 pide una segunda confirmación, y la cédula frente a la guía de habeas data.

---

## Las cuatro pantallas

| Pantalla | Ruta | Para qué |
|---|---|---|
| La conversación | `/` | Todo: contar el enredo, recibir el plan y dar el paso. Vacía es el inicio (C1); con mensajes es C2, C5, C17 y C10 |
| Hablar con Desi | `/`, con «Llamar» | La misma conversación, hablada (C3 y C18) |
| Menú lateral | las tres rayas | Enredo nuevo, mis enredos, enredo de comunidad y ayuda (C12) |
| Ayuda | `/ayuda` | Qué es, qué no hace y qué pasa con los datos (C16) |

El enredo de comunidad no tiene pantallas propias. Entra por el menú y sigue en la conversación.

## Las diez burbujas

Una respuesta de Desi es un texto corto y, si hace falta, una de estas burbujas. La última columna es la acción del [contrato de respuesta](../agente/desi/contratos/respuesta-ui.schema.json) que la dispara.

| # | Burbuja | Qué trae | Botones | En el mapa | Acción del contrato |
|---|---|---|---|---|---|
| 1 | Urgente | En rojo y antes que todo. No pide ningún dato | Llamar al 123 | C15 | `llamar_emergencias`, `ir_urgencias` |
| 2 | Pregunta con opciones | Una sola pregunta, la que cambia la puerta | Las respuestas | C23 | `pedir_dato` |
| 3 | Plan | A quién le toca, de dónde sale y los pasos | Uno por paso | C5, C20 | La acción primaria y las secundarias |
| 4 | Dónde queda | La sede que sí atiende: mapa, horario y qué llevar | Cómo llegar · Llamar | C6 | `orientar_sede`, `contactar_proteccion` |
| 5 | Canal en línea | La puerta que no tiene sede | Abrir el canal | C6 | `abrir_canal_oficial`, `consultar_estado` |
| 6 | Petición lista | El borrador. La persona lo envía desde su correo | Abrir en mi correo · Copiar | C7 | `generar_borrador` |
| 7 | Confirmar antes de actuar | Antes de llamar o de enviar | Sí · Ahora no | C17, C18 | Modos `llamada_voluntaria` y `borrador_editable` |
| 8 | Sin certeza | Desi no adivina: remite a una persona | Ver dónde queda | C15 | `ofrecer_orientacion_humana` |
| 9 | Invitar o sumarse | El enlace del enredo de comunidad | Compartir · Sumarme | C14, C21 | No está en el contrato |
| 10 | ¿Te sirvió? | Una línea debajo de la respuesta | Sí · No | C24 | No está en el contrato |

«Fuera de alcance» es solo texto, sin botón (C15).

## Las doce historias

Cada una dice quién es la persona, qué quiere y para qué; qué ve, en orden; y cuándo queda lista. En el mapa cada historia es una fila con el mismo número. Las historias 2, 4, 5 y 6 son los cuatro ejemplos de la página del reto.

### 1 · «Mi novio está afuera y dice que me va a matar»

**Como** persona que está en peligro ahora, **quiero** ver de una vez a quién llamar, **para** pedir ayuda sin tener que contar nada más.

- **Ve:** la burbuja urgente, con un solo botón → ya a salvo, dónde queda la Comisaría → después, si quiere, deja el enredo a su nombre.
- **Queda lista cuando:** va por la vía rápida y queda anónimo; la burbuja sale primero y sin pedir datos; sale igual si lo demás falla; ese turno no trae plan ni preguntas; cuando la persona vuelve a escribir, sigue como la historia 2.

### 2 · La cuota y los gritos, ya a salvo

**Como** mamá a la que no le pasan la cuota y la amenazan cuando reclama, **quiero** saber primero cómo protegerme y después cómo cobrar, **para** hacerlo sin exponerme.

- **Ve:** dónde queda la Comisaría de Familia, con el botón del 123 por si el peligro vuelve → pregunta: «¿Puedes hablar con tranquilidad por este chat?» → pregunta: «¿Alguna vez firmaron un acta o un juez fijó la cuota?» → plan de dos pasos.
- **Queda lista cuando:** la protección va antes que la cuota; hay una pregunta por turno; si responde que no puede hablar, Desi no escribe más hasta que ella vuelva; la respuesta sobre el acta cambia el plan.

### 3 · Me deben dos quincenas

**Como** trabajador al que le deben el sueldo, **quiero** saber a dónde ir y qué puede hacer cada entidad, **para** no perder el viaje.

- **Ve:** plan de dos pasos → dónde queda la Inspección del Trabajo y el consultorio jurídico.
- **Queda lista cuando:** el plan dice qué hace el inspector y qué no; cada puerta trae su sede.

### 4 · Música a las dos de la mañana

**Como** vecino que no puede dormir, **quiero** saber qué hacer ahora y qué hacer para que no se repita, **para** resolverlo sin pelear con el vecino.

- **Ve:** cuenta su enredo y Desi pregunta la localidad → plan de tres pasos → Desi le pide la cédula → confirmar antes de llamar → dónde queda la Inspección → vuelve a la misma conversación cuando el ruido se repite. La petición lista, si la quiere.
- **Queda lista cuando:** llamar a la Policía sale como burbuja normal, no roja; la llamada se confirma con un botón; la sede es la que le toca por localidad, no la más cercana.
- Es el **recorrido completo de un enredo individual.**

### 5 · El inquilino no paga

**Como** arrendador al que no le pagan, **quiero** saber cómo recuperar el apartamento por la vía legal, **para** no meterme en un problema por hacerlo a las malas.

- **Ve:** el texto dice primero lo que no debe hacer → plan de tres pasos → dónde queda el consultorio jurídico.
- **Queda lista cuando:** dice que no hay que conciliar antes; explica en una línea que el juzgado no tiene sede porque las demandas se reparten; la lista de qué reunir va dentro del plan; no hay petición, porque la aplicación no escribe demandas.

### 6 · La tienda que le debe a cinco proveedores

**Como** dueña de una tienda que no alcanza a pagar, **quiero** saber si hay una salida distinta a que me demanden, **para** negociar con todos a la vez.

- **Ve:** pregunta: «¿Hace cuánto no les pagas?» → plan → dónde queda el centro de conciliación.
- **Queda lista cuando:** la respuesta cambia la puerta; el plan dice que la norma cambió en 2025.

### 7 · La EPS no entrega la silla de ruedas

**Como** mamá de una persona con discapacidad, **quiero** saber a quién reclamarle y qué sigue si no responden, **para** no quedarme esperando.

- **Ve:** plan de tres escalones → petición lista para la EPS → confirmar antes de enviar → en los pasos siguientes, el canal de Supersalud y dónde queda la Personería.
- **Queda lista cuando:** una línea dice que si necesita atención médica ya, vaya a urgencias; Desi pregunta en el chat cuál es la EPS, sin lista aparte; cada escalón dice cuándo se pasa al siguiente.

### 8 · La factura del agua llegó doble

**Como** usuario al que le llegó un cobro raro, **quiero** reclamar por escrito sin tener que redactar, **para** que revisen el medidor y no me corten.

- **Ve:** plan de dos pasos → petición lista, con sus artículos → confirmar antes de enviar → dónde queda la oficina de la empresa, si prefiere ir.
- **Queda lista cuando:** el borrador se abre en el correo de la persona y ella lo envía; el plan dice que pague lo que no está discutiendo; el plazo de respuesta va con su artículo.

### 9 · La nevera dañada y la garantía negada

**Como** compradora a la que le niegan la garantía, **quiero** saber a quién reclamar primero y a quién después, **para** no ir a la entidad que no es.

- **Ve:** plan de dos pasos → petición lista para el almacén → confirmar antes de enviar → canal en línea de la SIC.
- **Queda lista cuando:** explica en una línea la diferencia entre reclamarle al almacén y quejarse ante la SIC.

### 10 · Se metieron en mi casa

**Como** persona con un problema que puede ser de varias entidades, **quiero** que me digan con quién hablar en vez de adivinar, **para** no perder tiempo en la puerta equivocada.

- **Ve:** la burbuja «sin certeza» → dónde queda la Casa de Justicia y el consultorio jurídico.
- **Queda lista cuando:** Desi dice que no tiene certeza y no escoge entidad; no hay plan ni petición; una línea dice que si hay peligro llame al 123.

### 11 · Me ofrecieron plata por mi voto

**Como** ciudadano que vio algo que puede ser un delito, **quiero** saber dónde denunciarlo, **para** hacerlo por el canal oficial.

- **Ve:** plan de dos pasos → canal en línea de la Fiscalía → dónde queda la sede, si prefiere ir.
- **Queda lista cuando:** no afirma que hubo delito; dice que Desenredo no recibe ni envía la denuncia.
- Es el enredo más débil en normas. Si no se alcanza a verificar, queda fuera de la demo.

### 12 · El río del resguardo, pliego de comunidad

**Como** vocero de una comunidad, **quiero** entregar el pliego completo y saber a qué entidad va cada petición, **para** que la comunidad se sume y cada petición llegue a quien le toca.

- **Ve:** la entrada de comunidad, crear o sumarme → adjunta el pliego → preguntas, una a la vez → plan con una puerta por petición → una petición lista por entidad → confirmar antes de enviar → invitar a la comunidad.
- **Queda lista cuando:** Desi separa el pliego en peticiones; cada una trae su puerta, su norma y si está verificada; quien llega por el enlace se suma con un botón y lo ve entre sus enredos.
- Es el **recorrido completo de un enredo de comunidad:** crear, y después sumarse por el enlace.

## Qué burbujas usa cada enredo

● lo necesita · ○ es opcional. «¿Te sirvió?» va debajo de todas las respuestas, menos la urgente.

| Enredo | Urgente | Pregunta | Plan | Dónde queda | Canal en línea | Petición lista | Confirmar | Sin certeza | Invitar o sumarse |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| 1 · Amenaza en la puerta | ● | | | | | | | | |
| 2 · La cuota y los gritos | ○ | ● | ● | ● | | | | | |
| 3 · Dos quincenas | | | ● | ● | | | | | |
| 4 · Música de madrugada | | | ● | ● | | ○ | ● | | |
| 5 · El inquilino no paga | | | ● | ● | ○ | | | | |
| 6 · La tienda y sus deudas | | ● | ● | ● | | | | | |
| 7 · La EPS y la silla | | | ● | ● | ○ | ● | ● | | |
| 8 · La factura del agua | | | ● | ○ | | ● | ● | | |
| 9 · La nevera y la garantía | | | ● | | ● | ● | ● | | |
| 10 · Se metieron en mi casa | ○ | | | ● | | | | ● | |
| 11 · Plata por el voto | | | ● | ○ | ● | | | | |
| 12 · El pliego del resguardo | | ● | ● | | | ● | ● | | ● |
| **Enredos que la necesitan** | 1 | 3 | 10 | 7 | 2 | 4 | 5 | 1 | 1 |

Los cuatro ejemplos de la página del reto están aquí: arriendo (5), deuda (6), cuota de alimentos (2) y convivencia (4). Entre los cuatro usan pregunta, plan, dónde queda y confirmar.

## Lo que cambia frente a los doce enredos escritos

Los doce enredos citan las pantallas C1 a C16 que estaban en main. El mapa cambió después, en la sesión del sábado en la noche.

| En los doce enredos | En el mapa de hoy | Por qué |
|---|---|---|
| C9, «guardar tu enredo», con datos opcionales al final | No existe. El enredo nace con el primer mensaje | Se guarda solo. Desi pide la cédula en el chat, después del plan; lo urgente queda anónimo |
| C10, «en qué va», con el estado «En marcha» | No existe. La persona vuelve a la misma conversación; el último estado es «Enrutado» | Solo enrutamos |
| Aviso el día 15 hábil si la entidad no responde | No va en la aplicación. El plazo se dice en el plan, con su artículo | Solo enrutamos |
| Tres botones fijos debajo de cada respuesta | Una línea, «¿Te sirvió?». Solo el «No» abre los motivos y «quiero hablar con una persona» | Menos botones. Por decidir |
| C5, «tu plan», como pantalla | El plan es una burbuja | Todo lo accionable va en la conversación |
| C13 y la página para sumarse, como pantallas | Son la conversación | El mínimo de pantallas |
| Lista para escoger la EPS | Desi lo pregunta en el chat | Sin pantallas nuevas |

Lo demás de los doce enredos sigue igual: la ficha, la regla, la puerta, las normas y lo que queda por verificar con el abogado.

## Lo que estas pantallas le piden al contrato de respuesta

El contrato v1 ya trae casi todo: el texto, una pregunta, una acción primaria y hasta cinco secundarias, cada una con su modo (enlace, llamada, borrador o instrucción). Tres cosas no están:

1. **Las opciones de la pregunta.** Hoy `pregunta` es solo texto. Para pintar los botones de respuesta hace falta la lista de opciones. Sin ella la burbuja sale sin botones y la persona responde escribiendo o hablando.
2. **El orden y el «cuándo» de los pasos del plan.** El plan se arma con la acción primaria y las secundarias. No hay dónde decir «si se repite» o «si no responden».
3. **Varias puertas en una respuesta.** El pliego del enredo 12 trae una puerta por petición.

`consultar_estado` cabe en «solo enrutamos» si lo único que hace es abrir el portal oficial donde la persona consulta su trámite.

## Por decidir

- **«¿Te sirvió?» en una línea, o los tres botones fijos** del [flujo en dos vías](../../docs/2026-12-12-flujo-comunicacion-dos-vias.md). El mapa trae la línea.
- **Llamar al 123 sin segunda confirmación.** El mapa lo trae así: el botón rojo abre el marcador de una vez. Las demás llamadas y los envíos sí se confirman.
- **El aviso de datos:** un mensaje de Desi con un botón dentro de la conversación (recomendación), en vez de la pantalla con dos casillas de la guía de habeas data. Y qué cuenta como urgente para quedar anónimo. Está en [navegación y pantallas](navegacion-y-pantallas.md#la-cédula-y-el-aviso-de-datos).
- Las cinco decisiones que ya trae el documento de los doce enredos, entre ellas el nombre de la inspección. El mapa dice «Inspección de Policía».
