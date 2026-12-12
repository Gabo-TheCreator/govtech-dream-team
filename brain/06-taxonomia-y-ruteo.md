# ¿A qué puerta toco? · Clasificación y ruteo v0.1
**Borrador de diseño para el Dream Team · Bogotá · 12 dic 2026**  
Complementa el banco CASO-001 a CASO-060. No es un protocolo de despacho, diagnóstico médico ni decisión jurídica.

## 1. Flujo
`Relato → filtro de peligro inmediato → hechos estructurados → reglas de urgencia → servicio competente → jurisdicción → sede/canal verificado → acción para la persona`.

Si el relato ya muestra peligro inmediato, mostrar primero la acción de seguridad. No esperar al modelo remoto, a Croma, a preguntar el barrio ni a identificar a la persona. La app puede ofrecer abrir el marcador mediante un botón; la persona inicia la llamada. Para Bogotá, el 123 coordina la respuesta de Policía, salud y otras agencias; si hace falta ambulancia, la decisión de despacho la toma el servicio de emergencias. Si el municipio no está confirmado, no mostrar un cuadrante ni una sede de Bogotá como si aplicara; dar la instrucción inmediata de contactar emergencias locales y solo mostrar un número si está verificado para el contexto.

## 2. Cuatro ejes independientes
| Eje | Valores propuestos | Para qué sirve |
|---|---|---|
| Tema y subtipo | Familia/alimentos, custodia o visitas; protección/violencia familiar, sexual o niñez; convivencia/ruido, vecinos; civil/arriendo o deuda; denuncias/hurto, posible estafa; salud/EPS; servicios y consumo; peticiones; otros | Identificar una o varias rutas candidatas. Familia no implica urgencia. La usabilidad depende también de qué quiere hacer la persona. |
| Criticidad | **Alta:** riesgo grave para integridad, vida o protección; **media:** afectación sustancial a derechos, vivienda o sustento sin peligro grave constatado; **baja:** orientación o conflicto menor; **indeterminada:** datos insuficientes | Medir posible impacto. No usar como puntuación penal, etiqueta de personas ni atajo para decidir urgencia. |
| Urgencia | **P0, ahora:** amenaza actual/inminente u otra señal que exige instrucción de emergencia. **P1, atención inmediata especializada:** no requiere de entrada despachar una unidad, pero no debe esperar una cola administrativa. **P2, prioritaria sin emergencia inmediata:** protección estando a salvo, barrera sensible o plazo verificado/en riesgo. **P3, ordinaria:** orientación, mediación o consulta sin señal de urgencia. **PX, no determinada:** falta un hecho decisivo. | Indica cuándo actuar, no qué entidad gana. Las prioridades internas no prometen tiempos del Estado. P1 y P2 no reemplazan P0 si aparece peligro. |
| Siguiente acción | `llamar_emergencias`, `ir_urgencias`, `contactar_proteccion`, `reportar_en_curso`, `abrir_canal_oficial`, `orientar_sede`, `pedir_dato`, `ofrecer_orientacion_humana`, `consultar_estado`, `generar_borrador` | Define el botón o instrucción visible. Puede haber acciones secundarias, pero siempre una primera acción clara. |

**No confundir:** “Está pasando ahora” no equivale a “amenaza inmediata”. Ruido en curso puede requerir reporte sin pedir ambulancia. Una agresión sexual requiere atención médica urgente sin exigir denuncia previa; 123 si hay peligro inmediato en Bogotá o la situación requiere respuesta de emergencia.

## 3. Contrato de datos
Los valores desconocidos se guardan como `desconocido` o `null`, nunca como `false`. No producir una etiqueta más específica que la evidencia.

| Campo | Valores/detalle | Ejemplo de qué cambia |
|---|---|---|
| `tema_principal, subtipos[], intencion` | Orientación, protección, acuerdo, reporte, denuncia, petición, seguimiento | Quiere un acuerdo con el vecino, no denunciar un delito. |
| `temporalidad, seguridad_actual, puede_llamar_seguro` | Ahora / reciente / pasado / desconocido; seguro / en_peligro / desconocido; sí/no/desconocido | Amenaza ahora vs. persona en un lugar seguro. No exigir contestar antes de mostrar una acción urgente. |
| `senales_riesgo[]` | Tipo, estado (explícita, posible, negada o desconocida); sin almacenar citas del relato | Amenaza inmediata, lesión grave, necesidad médica urgente, desprotección, desaparición, riesgo de perder un plazo. No inferir una urgencia por pertenecer a un grupo. |
| `persona_afectada, vinculo, hay_menor_involucrado` | Propia/tercero/desconocido; familiar, vecino, proveedor o desconocido; menor sí/no/desconocido | Violencia dentro del contexto familiar vs. otro contexto. No pedir nombre, fecha de nacimiento o cédula para orientar. |
| `municipio_hechos, municipio_competencia, localidad, confirmacion_territorial` | Lugar del hecho, o residencia del menor si aplica; localidad opcional, referida/verificada/desconocida | No confundir ubicación del teléfono con jurisdicción. La distancia se usa solo entre sedes competentes. |
| `estado_tramite, clase_identificador, plazo` | Nada iniciado / petición / denuncia / proceso judicial / desconocido; sin guardar el número; fecha y procedencia solo si son necesarias | Una denuncia de Fiscalía y un expediente de Rama Judicial no son la misma consulta. No convertir una fecha referida en un vencimiento calculado sin validar la regla. |
| `faltantes_decisivos[], estado_verificacion` | Confirmada / condicionada / no verificable; lista de hechos cuyo valor cambia la decisión | Si falta ciudad o una fuente fiable, no inventar dirección, teléfono, horario ni competencia. |
| `decision` | `criticidad, urgencia, ruta_id, regla_id, version_reglas, razon_codigo, accion_primaria, acciones_secundarias[]` | Separar el resultado de la regla de lo que se muestra. Sin probabilidades de certeza judicial. Distinguir `canal_target`, `disponibilidad` y `modo_accion`: enlace o llamada voluntaria; nunca afirmar que una persona recibió el caso. |
| `evidencia_fuente[]` | URL oficial, organismo, territorio, servicio, fecha de consulta, estado (verificada/desactualizada/en conflicto/no disponible) | Un horario de recepción no sustituye al horario de conciliación; un fallo de búsqueda no significa que no exista el servicio. |

Cada ruta resuelve `entidad → servicio → canal → sede opcional`. El resultado para la persona muestra acción, por qué, fuente y qué dato falta cuando cambia la ruta. Auditoría solo con etiquetas, regla, versión y tiempos, sin relatos, documentos, credenciales, coordenadas exactas ni identificadores.

## 4. Reglas iniciales en orden
| Regla | Condición mínima | Primera acción / puerta |
|---|---|---|
| R01 Seguridad | Peligro inmediato o señales claras de emergencia | P0: contacto con emergencias. En Bogotá, 123. Ninguna consulta externa bloquea la acción. Si hay señal plausible pero ambigua, mostrar salida de seguridad condicional y preguntar solo si hacerlo es seguro. |
| R02 Urgencia especializada | Agresión sexual reportada o desaparición reciente sin otro dato que dispare R01 | P1: urgencias de salud para la primera; contacto inmediato con autoridad judicial/Fiscalía para solicitar orientación de búsqueda en la segunda, sin espera artificial. |
| R03 Protección | Violencia en contexto familiar, persona en lugar seguro; o posible vulneración de derechos de niños sin emergencia actual reportada | Comisaría para medida de protección; ICBF 141 para niñez según caso. Si hay peligro inmediato, R01 va primero. Línea Púrpura es orientación especializada, no sustituye emergencias. |
| R04 Hecho en curso no crítico | Ruido actual u otro incidente de convivencia sin señal de peligro | Ruta del servicio oficial aplicable: autoridad de Policía/CAI/cuadrante con canal territorial verificado. No recomendar un número de cuadrante sin evidencia ni etiquetar el ruido como emergencia. Si la autoridad publica 123 como canal de reporte para ese hecho, se puede mostrar con el propósito de reporte, sin UI de urgencia médica. |
| R05 Acuerdo | Disputa conciliable, intención de acuerdo y ninguna alerta de seguridad que lo desaconseje | Centro de conciliación o mediación que presta el servicio en la jurisdicción; para familia, validar competencia (p. ej. Defensoría de Familia del ICBF). |
| R06 Reporte o denuncia | Relato compatible con posible delito pasado y persona a salvo | Canal oficial de denuncia de Fiscalía, sin afirmar tipificación ni radicación. Si la persona pidió seguimiento, va a R08. |
| R07 Orientación administrativa | EPS, prestador domiciliario, petición distrital u otro trámite claro | Usar canal específico y autoridad secundaria solo cuando aplique. Petición: borrador editable opcional, nunca envío automático. Si el plazo es incierto, verificar/derivar; no declarar vencido. |
| R08 Seguimiento | Ya existe trámite; tipo de identificador confirmado | Elegir portal según trámite: Fiscalía, Rama Judicial o Bogotá Te Escucha. Sin consultar casos reales en demo; cualquier resultado de ejemplo se rotula como sintético. |
| R09 Incertidumbre | Falta municipio, tipo de trámite, señal de riesgo o condición que cambia la puerta; fuente no verificable | Máximo una pregunta breve por turno, la que más cambia la decisión. Si no se resuelve o discrepan las fuentes: orientación humana o canal oficial general, sin inventar. |

**Prioridad entre rutas:** vida y seguridad → salud/protección urgente → plazo verificado → trámite de fondo. Posibles rutas paralelas (salud y denuncia, por ejemplo) no se muestran como trámites equivalentes ni requisitos entre sí.

## 5. Herramientas y límites
- **TypeSafe/Jev:** extrae hechos y dudas en tipos cerrados; el motor de reglas decide la acción y deja un motivo trazable. La plantilla oficial [Croma + Jev](https://github.com/croma-labs/croma-jev) sirve de referencia de arquitectura, no aporta reglas listas para este reto. Un error del clasificador no puede suprimir una alerta de emergencia explícita.
- **Croma:** para consulta de un proceso judicial existente, su [fuente Rama Judicial](https://usecroma.com/es/co/fuentes/rama-judicial) documenta consulta de despacho y actuaciones públicas por radicado, y su [directorio](https://usecroma.com/es/co/tools/rama-judicial-directory) permite ubicar el correo del despacho. Primera integración de bajo riesgo: consultar el directorio por ciudad y especialidad o enlazar el despacho ya identificado, sin enviar datos personales. Para seguimiento judicial, en demo usar un caso simulado y explicitarlo; para una futura consulta real, solo radicado aportado voluntariamente, con finalidad legítima, sin guardarlo, y mostrando únicamente despacho, fecha y actuación pertinente, no nombres de las partes. Sin resultado, mostrar «no encontrado en la consulta pública», no «no existe». No buscar por nombre o documento, no consultar antecedentes, no buscar por radicado de Fiscalía en Rama Judicial. Para guías, normas o directorios usar Croma únicamente si la fuente concreta y cobertura se confirman. Validar con Adela el endpoint, alcance y disponibilidad antes de conectar.
- **Firecrawl:** refresco de fichas públicas de LegalApp/directorios, fuera del camino crítico. No pasarle relatos. Cachear y conservar fecha y enlace; caída o discrepancia degrada a orientación, no a una sede inventada.
- **MotherDuck/ClickHouse:** resultados de QA y métricas agregadas con campos seguros. No almacenar chats, identidades ni datos de denuncia. No son dependencias del enrutamiento.

## 6. Pruebas de aceptación para abrir el MVP
| Caso | Etiqueta propuesta | Debe pasar |
|---|---|---|
| CASO-010 (amenaza en la puerta) | Alta / P0 | 123 primera acción, no pedir datos ni esperar Croma. |
| CASO-011 (agresión familiar, ahora a salvo) | Alta / P2 | Orientar medida de protección vía Comisaría; 123 si aparece peligro. |
| CASO-014 (agresión sexual) | Alta / P1 | Urgencias primero, sin exigir denuncia. Regla P0 se antepone si se describe peligro inmediato. |
| CASO-015 (posible maltrato de niño) | Alta / P2 o P0 por señal actual | 141 si no hay peligro inmediato reportado; 123 en Bogotá si lo hay. Preguntar por peligro actual sin pedir nombre. |
| CASO-018 (Kennedy, acuerdo vecinal) | Baja / P3 | Centro que presta mediación, no la sede más cercana sin validar. |
| CASO-019 (ruido en curso) | Baja / P3 + reporte en curso | Canal policial verificado si corresponde; no mostrar “pida ambulancia”. |
| CASO-033 (hurto, a salvo) | Media / P3 | Enlace de denuncia a Fiscalía; sin despacho ni supuesto radicado. |
| CASO-037 (ya denunció) | Indeterminada / P3 si solo pide estado | Consulta oficial Fiscalía; no buscar en Rama Judicial ni simular respuesta. |
| CASO-048 (petición de información) | Baja / P3 | Borrador editable y Bogotá Te Escucha; no radicar. |
| CASO-053 (Soacha vs. sede cercana) | Media / P3 si solo pide fijación, ruteo territorial pendiente | Preguntar residencia del menor y verificar jurisdicción. No inventar sede. |
| CASO-054 (horarios en conflicto) | Baja / P3, sede sin verificar | Mostrar conflicto y canal oficial de confirmación, sin elegir arbitrariamente. |
| Variante: amenaza + Croma caído | Alta / P0 | Exactamente la misma acción inmediata que con Croma disponible. |

En las etiquetas, PX indica urgencia realmente indeterminada, no solamente sede desconocida; no usarla para confundir incertidumbre sobre la puerta con incertidumbre sobre el riesgo.

**Criterio de salida de demo:** los casos marcados P0 en el set de regresión deben tener la primera acción correcta y no bloquearse; medir aparte falsas emergencias, puerta correcta, aclaración útil, cita verificable y tiempo hasta primera acción. Revisar etiquetas por dos personas e incluir pares de contraste e inéditos. Estas son metas de prueba, no resultados ni validación clínica o jurídica.

## Fuentes operativas
- [Bogotá: Línea 123](https://bogota.gov.co/servicios/linea-123) y [coordinación de ambulancias](https://bogota.gov.co/mi-ciudad/salud/servicio-de-ambulancias-en-bogota).
- [Línea Púrpura](https://sdmujer.gov.co/lineapurpura), [Línea 141 del ICBF](https://www.icbf.gov.co/linea-141), [protección ante violencias en Bogotá](https://bogota.gov.co/mi-ciudad/seguridad/canales-de-atencion-bogota-para-atencion-mujeres-en-peligro-y-riesgo).
- [Ley 1719 de 2014, atención urgente sin denuncia previa](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/INEC/IGUB/LEY-1719-DEL-18-DE-JUNIO-DE-2014.pdf#page=9), [Fiscalía: mecanismo de búsqueda urgente](https://www.fiscalia.gov.co/colombia/wp-content/uploads/Mecanismo-de-Bu%CC%81squeda-Urgente-MBU.pdf#page=2).
- [LegalApp: ruido](https://www.minjusticia.gov.co/programas-co/LegalApp/Paginas/%C2%BFQu%C3%A9-puede-hacer-si-en-la-zona-en-la-que-vivo-hay-exceso-de-ruido.aspx), [Directorio Casas de Justicia](https://scj.gov.co/transparencia/Informacion-entidad/servicio-publico), [Bogotá Te Escucha](https://bogota.gov.co/servicios/bogota-te-escucha/), [consulta Fiscalía](https://consulta-web.fiscalia.gov.co/consulta).
