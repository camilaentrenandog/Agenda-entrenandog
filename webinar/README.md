# Webinar · 9 de enero de 2027

Dos páginas nuevas, independientes de la agenda y la comunidad existentes:

- `/webinar/`: invitación y formulario de registro, sin video.
- `/webinar/confirmacion.html`: video de preparación, Google Calendar, WhatsApp e Instagram.

El registro invita a conocer mejor a cada perro, tenga o no una dificultad concreta. Su orden adapta la referencia de Axis: fecha y CTA, invitación, cuatro beneficios, contador, tres materias, historia de Camila y Kala, antes y después del aprendizaje, contenido del ticket, mensajes de tutores, audiencia, formulario y preguntas frecuentes. Todos los CTA llevan al mismo formulario. No incluye video, cifras de valoración ni bonos pendientes.

La portada usa fondo crema con una cuadrícula tenue y sin el tinte morado; las demás secciones y tarjetas conservan sus fondos y colores anteriores. La paleta incluye ciruela `#632260`, crema `#FFF7E6`, lavanda y ámbar `#FEB350`, con Manrope en los títulos centrados, botones morados, iconos propios y fotos reales. La cabecera de marca, su eslogan y el pie de registro se retiraron; los textos y tarjetas usan más ancho de pantalla. La historia muestra la foto real de Camila y Kala en la playa, dándose mano y pata, sin pie de foto y con su proporción completa. `registration.css` limita sus estilos a `.registration-page`. La confirmación usa la misma paleta en `confirmation.css`, limitada a `.confirmation-page`: aviso de estado, fecha y video, dos tarjetas anchas para el grupo de WhatsApp e Instagram «READY», calendario destacado, mensajes reales y preguntas frecuentes. No modifica los fondos de la página de registro.

Las tres capturas del registro son las mismas usadas en la página de comunidad: comprensión y cafetería, tutores de Rex y cambios aplicados. Se ven completas en tres columnas en escritorio y una tira desplazable en móvil, sin rótulos «Ampliar mensaje» ni botones con flechas. Al tocar una captura se abre un diálogo con cierre por botón, Escape o fondo. Sin JavaScript abre la imagen original. Los CTA conservan su texto y destino sin flechas decorativas. La confirmación conserva sus cuatro capturas con desplazamiento nativo y sin controles de flechas. La fecha de inicio es `2027-01-09T15:00:00Z`: 12:00 Chile continental, 16:00 España peninsular y 09:00 Ciudad de México. Duración prevista: 90 minutos.

Justo debajo del CTA principal aparecen nueve retratos circulares de perros, a partir de los JPEG originales que Cristian añadió el 21-dic a `fotos-perros/`. Los encuadres se hacen con CSS y los originales se conservan sin cambios. El texto «Cientos de tutores acompañados en Latam.» es la redacción solicitada por Cristian el 21-dic. La fila adapta su tamaño al ancho móvil. La foto de playa de la historia se sirve desde `../assets/camila-kala/camila-kala-playa.jpeg`, ruta compartida con la vista de `LANDINGS`.

Los enlaces a CSS y al módulo principal de ambas páginas incluyen una versión derivada del contenido. Al modificar esos archivos, actualizar su `?v=` en `index.html` y `confirmacion.html` para evitar reutilizar una copia antigua del navegador; las importaciones del módulo principal también usan versiones de contenido. Las capturas con todas las secciones crema, textos alineados a la izquierda y pie Entrenandog/Instagram corresponden a la revisión 3789388, anterior a la restauración de colores y limpieza del pie.

## Vista previa

El título vigente es **Lo que hay detrás de la reacción de tu perro**. El apoyo del CTA dice «Una clase para conocer y comprender mejor a los perros» y el formulario invita a conocer y comprender mejor a tu perro. La bajada relaciona señales, necesidades y vida cotidiana; los ejemplos particulares no definen quién puede asistir. Las fuentes locales son Manrope, Lora y Caveat. Los estilos se adaptan al ancho móvil y respetan la preferencia de movimiento reducido.

La revisión posterior del 21-dic presenta **Entrenamiento privado** y, debajo, **Cupos agotándose**, según la redacción solicitada. Todos los CTA de captación, incluido el formulario, dicen **Asegura tu lugar ahora**. El texto explica para qué sirve interpretar señales, cómo influyen las características de cada perro, qué observar en la rutina y cómo decidir ante una reacción.

El banner superior muestra las banderas en el orden solicitado: Chile, Argentina, México, Colombia y España, con 12:00 Chile continental, 12:00 Argentina, 09:00 México (CDMX), 10:00 Colombia y 16:00 España peninsular. Conserva el mismo instante del evento. El rótulo «Entrenamiento privado» incorpora un brillo morado fijo y un trazo más grueso, sin animación ni cambios en los fondos de las secciones.

El ticket presenta dos bonos para quienes elijan el acompañamiento 1 a 1 que Camila presentará al final del webinar: acceso gratuito a su comunidad de Skool y pago en cuotas o por etapas cumplidas. Esta definición procede de la aclaración de Cristian del 21-dic. No se especifican duración del acceso, número ni importe de cuotas. El encabezado y la introducción vinculan los bonos al acompañamiento; los tres contenidos del entrenamiento gratuito conservan su lista propia.

El temario vigente enumera materias del guion: lenguaje canino, emociones y necesidades, conducta y contexto. El iceberg se retiró de la página. La historia precede al antes/después, que muestra señales previas, interacciones, descanso, obediencia y diferencias entre perros; las listas destacan con cruces en círculos rojos y ticks en círculos verdes de 26 px. El ticket usa fondo blanco y texto negro, con tres inclusiones: comunicación y percepción del perro; análisis de casos reales según contexto y lenguaje corporal; preguntas y respuestas sobre los casos personales de los tutores. La referencia de cursos anteriores de **$15.000 a $30.000 CLP** está en la bajada del hero, junto a que este entrenamiento es gratis, según la ubicación solicitada por el usuario. No se presenta como un precio anterior de este mismo evento. Los bonos del acompañamiento de pago no se incluyen en el acceso gratuito.

`content.mjs` mantiene `mode: 'preview'`. La barra superior lo indica. El formulario permite probar el recorrido sin escribir en Google ni enviar eventos a Meta. No se necesita introducir datos personales para revisar el diseño: la barra también enlaza directamente con la confirmación.

Desde la raíz del repositorio:

```sh
python3 -m http.server 4177 --bind 127.0.0.1
```

Abrir <http://localhost:4177/webinar/>. Los módulos requieren HTTP; no abrir los HTML mediante `file://`.

## Completar y publicar

`content.mjs` incorpora los dos enlaces entregados por Cristian: [video de bienvenida](https://youtu.be/yLBQdGw08KI) e [invitación al grupo Clase Método Kala Sábado 9 Enero](https://chat.whatsapp.com/JsvmveGVakG3sUWd4ZomPc). Ambos respondieron HTTP200; YouTube devolvió metadatos de Camila Lopez y el grupo devolvió ese nombre. La miniatura original de ese video está en `assets/webinar/video-confirmacion.jpg` (1280×720), sin editar. El registro no necesita video. `whatsappUrl` conserva por separado el contacto de Camila; el botón de confirmación usa `whatsappGroupUrl`, nunca ese contacto como sustituto. Antes de cambiar `mode` a `'live'`, completar la autorización de la automatización y revisar el recorrido. El seguimiento continúa apagado. La validación de recursos exige video, grupo y endpoint válidos; ahora los tres están configurados.

El formulario requiere nombre, WhatsApp con código de país, correo y situación del perro. Solo confirma cuando Apps Script responde que guardó el mismo identificador de registro. Los reintentos del mismo formulario conservan ID y fecha. La confirmación no incluye datos personales en la URL.

Las cuatro situaciones permiten inscribirse. Si se habilita el Pixel, la confirmación usa el acuse de guardado conservado en la sesión para enviar `CompleteRegistration`; `Lead` requiere `qualified: true` del servidor. Si el navegador bloquea el almacenamiento, se usa el acuse en la página de registro. Una visita directa sin ese acuse no genera una inscripción. Los marcadores y los IDs estables evitan repetir conversiones al recargar. Ningún nombre, teléfono, correo ni respuesta se envía al Pixel.

Las tarjetas siguen la referencia con «Paso 1:» y «Paso 2:», títulos grandes, un solo botón por tarjeta, iconos SVG de WhatsApp/Instagram, separador ámbar y el branding ciruela. El botón **IR AL INSTAGRAM DE CAMILA** abre `@entre.nandog` e intenta copiar **READY**, la palabra elegida por Cristian en su última instrucción. No hay botón auxiliar ni recuadro de mensaje. La persona pega o escribe READY y pulsa Enviar; el usuario aceptó que el enlace de la referencia solo abre Instagram. No se añaden parámetros de prellenado no documentados: la [documentación de Meta](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/ig-me-links) describe apertura del hilo y referencia, no texto prellenado. Esta página no activa una automatización de mensajes. Los titulares sobre información, bonos y entrenamiento previo reproducen el pedido explícito del usuario; no acreditan una entrega automática ni convierten los bonos del 1 a 1 en regalos de inscripción. El recurso de entrenamiento previo y el flujo histórico LISTO se gestionan aparte, sin activarlos aquí.

## Calendario y correo de confirmación

La clase se anuncia en Google Meet. El botón **Guardar en Google Calendar** abre un borrador de evento a la hora correcta, sin invitados ni datos personales; el visitante revisa y pulsa Guardar. El archivo ICS sigue disponible para otros calendarios. Mientras no exista un enlace de Meet confirmado por Apps Script, ambos guardan la fecha y la página de confirmación, sin inventar una sala.

El acuse del servidor puede devolver `meeting_url`, `google_calendar_url` y `email_status`. El cliente conserva solo valores válidos en la sesión, sin correo ni nombre. El acceso a la sala solo se muestra después de un registro real con un enlace válido. `email_status: sent` permite decir que se envió la confirmación; `queued`, `pending` o `processing` indican que llegará después. Los demás estados no se presentan como correo enviado. La integración del servidor y su autorización se configuran fuera de este repositorio.

## Eventos propuestos

`tracking.mjs` prepara los hitos siguientes, con el seguimiento apagado. Los nombres son una propuesta para revisar con el material técnico del lanzamiento.

| Evento | Evidencia que representa |
|---|---|
| `PageView` | Página abierta. |
| `CompleteRegistration` | Registro guardado confirmado por Apps Script. |
| `Lead` | El mismo registro devuelve intención calificada. |
| `WebinarConfirmationViewed` | Llegada a la confirmación con acuse de registro. |
| `WebinarWhatsAppClick` | Clic en la invitación válida del grupo de WhatsApp; no confirma que la persona haya entrado. |
| `WebinarInstagramClick` | Clic para abrir el chat. |
| `WebinarCalendarDownload` | Accionamiento de la descarga del archivo ICS. |
| `WebinarGoogleCalendarClick` | Apertura del borrador de evento en Google Calendar. |

Parámetros permitidos: `content_name`, `event_slug`, `funnel_type`, `page_type`, `step`; las acciones incluyen `destination` y solo Instagram incluye `keyword: 'READY'`. El `eventID` va como opción separada del Pixel. Un clic no confirma que se haya enviado un mensaje ni guardado un evento. No hay conexión CAPI ni captura de UTMs en esta propuesta.

No agregar secretos al repositorio. El endpoint público del formulario y el ID público de Pixel no son credenciales de administración.

## Comprobación

```sh
node --test tests/webinar-core.test.mjs tests/webinar-transport.test.mjs tests/webinar-tracking.test.mjs
```

Las pruebas locales no crean leads. La configuración de borrador se verifica como parte de la revisión previa a publicar; al habilitar producción debe actualizarse la expectativa de esa prueba.


Los seis CTA de inscripción abren un diálogo nativo con el mismo formulario, sin duplicar campos ni manejadores. Cierra con X, Escape o fondo; devuelve el foco al CTA. También admite el enlace #inscripcion. Si el navegador no tiene showModal, conserva el formulario original al final como respaldo. La confirmación retira el bloque de cierre solicitado, simplifica fecha y horarios y limita el video a 760px, con reproducción central visible. El encabezado de bonuses reproduce el texto solicitado por Cristian.
