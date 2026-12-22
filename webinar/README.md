# Webinar · 9 de enero de 2027

Dos páginas nuevas, independientes de la agenda y la comunidad existentes:

- `/webinar/`: invitación y formulario de registro, sin video.
- `/webinar/confirmacion.html`: video de preparación, Google Calendar, WhatsApp e Instagram.

El registro invita a conocer mejor a cada perro, tenga o no una dificultad concreta. Su orden adapta la referencia de Axis: fecha y CTA, invitación, cuatro beneficios, contador, tres materias, historia de Camila y Kala, antes y después del aprendizaje, contenido del ticket, mensajes de tutores, audiencia, formulario y preguntas frecuentes. Todos los CTA llevan al mismo formulario. No incluye video en el registro. La valoración y los bonos usan las definiciones entregadas por Cristian.

La portada usa fondo crema con una cuadrícula tenue y sin el tinte morado; las demás secciones y tarjetas conservan sus fondos y colores anteriores. La paleta incluye ciruela `#632260`, crema `#FFF7E6`, lavanda y ámbar `#FEB350`, con Manrope en los títulos centrados, botones morados, iconos propios y fotos reales. La cabecera de marca, su eslogan y el pie de registro se retiraron; los textos y tarjetas usan más ancho de pantalla. La historia muestra la foto real de Camila y Kala en la playa, dándose mano y pata, sin pie de foto y con su proporción completa. `registration.css` limita sus estilos a `.registration-page`. La confirmación usa la misma paleta en `confirmation.css`, limitada a `.confirmation-page`: aviso de estado, fecha y video, dos tarjetas anchas para el grupo de WhatsApp e Instagram «LISTO», calendario destacado, mensajes reales y preguntas frecuentes. No modifica los fondos de la página de registro.

Las tres capturas del registro son las mismas usadas en la página de comunidad: comprensión y cafetería, tutores de Rex y cambios aplicados. Se ven completas en tres columnas en escritorio y una tira desplazable en móvil, sin rótulos «Ampliar mensaje» ni botones con flechas. Al tocar una captura se abre un diálogo con cierre por botón, Escape o fondo. Sin JavaScript abre la imagen original. Los CTA conservan su texto y destino sin flechas decorativas. La confirmación conserva sus cuatro capturas con desplazamiento nativo y sin controles de flechas. La fecha de inicio es `2027-01-09T15:00:00Z`: 12:00 Chile continental, 16:00 España peninsular y 09:00 Ciudad de México. Duración prevista: 90 minutos.

Justo debajo del CTA principal aparecen nueve retratos circulares de perros, a partir de los JPEG originales que Cristian añadió el 21-dic a `fotos-perros/`. Los encuadres se hacen con CSS y los originales se conservan sin cambios. El texto «Cientos de tutores acompañados en Latam.» es la redacción solicitada por Cristian el 21-dic. Debajo de las fotos aparece **9.4/10** con cinco estrellas blancas en cuadros verdes y el último cuadro parcialmente relleno (4,7 de 5), según la última indicación de Cristian. La cifra fue aportada por él; no se presenta como una puntuación de una plataforma externa ni se inventa un número de reseñas. La fila adapta su tamaño al ancho móvil. La foto de playa de la historia se sirve desde `../assets/camila-kala/camila-kala-playa.jpeg`, ruta compartida con la vista de `LANDINGS`.

Los enlaces a CSS y al módulo principal de ambas páginas incluyen una versión derivada del contenido. Al modificar esos archivos, actualizar su `?v=` en `index.html` y `confirmacion.html` para evitar reutilizar una copia antigua del navegador; las importaciones del módulo principal también usan versiones de contenido. Las capturas con todas las secciones crema, textos alineados a la izquierda y pie Entrenandog/Instagram corresponden a la revisión 3789388, anterior a la restauración de colores y limpieza del pie.

## Producción

El título visible del hero es **Cómo entender qué le pasa a tu perro y saber cómo ayudarlo, incluso si sientes que ya probaste de todo.** El subtítulo dice **Te muestro el Método Kala con casos reales y respondo tus preguntas en vivo.** Son los textos exactos solicitados por Cristian. El título de pestaña y la descripción de esta página acompañan el nuevo texto; el título de actividad del calendario y la confirmación se gestionan por separado. Se conserva el diseño, con el acento ciruela/subrayado en «ayudarlo», el precio histórico debajo, las fotos, la calificación y el formulario. Las fuentes locales son Manrope, Lora y Caveat. Los estilos se adaptan al ancho móvil y respetan la preferencia de movimiento reducido.

La revisión posterior del 21-dic presenta **Entrenamiento privado** y, debajo, **Cupos agotándose**, según la redacción solicitada. Todos los CTA de captación, incluido el formulario, dicen **Asegura tu lugar ahora**. El texto explica para qué sirve interpretar señales, cómo influyen las características de cada perro, qué observar en la rutina y cómo decidir ante una reacción.

El banner superior muestra las banderas en el orden solicitado: Chile, Argentina, México, Colombia y España, con 12:00 Chile continental, 12:00 Argentina, 09:00 México (CDMX), 10:00 Colombia y 16:00 España peninsular. Conserva el mismo instante del evento. El rótulo «Entrenamiento privado» incorpora un brillo morado fijo y un trazo más grueso, sin animación ni cambios en los fondos de las secciones.

El ticket presenta dos bonos para quienes elijan el acompañamiento 1 a 1 que Camila presentará al final del webinar: acceso gratuito a su comunidad de Skool y pago en cuotas o por etapas cumplidas. Esta definición procede de la aclaración de Cristian del 21-dic. No se especifican duración del acceso, número ni importe de cuotas. El encabezado y la introducción vinculan los bonos al acompañamiento; los tres contenidos del entrenamiento gratuito conservan su lista propia.

El temario vigente enumera materias del guion: lenguaje canino, emociones y necesidades, conducta y contexto. El iceberg se retiró de la página. La historia precede al antes/después, que muestra señales previas, interacciones, descanso, obediencia y diferencias entre perros; las listas destacan con cruces en círculos rojos y ticks en círculos verdes de 26 px. El ticket usa fondo blanco y texto negro, con tres inclusiones: comunicación y percepción del perro; análisis de casos reales según contexto y lenguaje corporal; preguntas y respuestas sobre los casos personales de los tutores. La referencia de cursos anteriores de **$15.000 a $30.000 CLP** está en la bajada del hero, junto a que este entrenamiento es gratis, según la ubicación solicitada por el usuario. No se presenta como un precio anterior de este mismo evento. Los bonos del acompañamiento de pago no se incluyen en el acceso gratuito.

`content.mjs` usa `mode: 'live'` y `trackingEnabled: true`, por la instrucción de publicar en producción e instrumentar los registros. El formulario guarda mediante el endpoint CRM existente; no se ha sustituido ni desplegado una versión nueva de Apps Script. Se desactiva la configuración automática de clics y metadatos (`autoConfig: false`) antes de `init`, según la [guía oficial de Meta](https://developers.facebook.com/documentation/meta-pixel/advanced/#automatic-configuration). Los eventos se instrumentan manualmente. El Pixel del navegador queda habilitado con ID público `1475128477623266`. La recepción de los eventos debe comprobarse en Events Manager; las pruebas locales usan un emisor simulado y no crean registros de prueba en producción. CAPI y la automatización pendiente de correo/Meet continúan fuera de este despliegue. El modo `preview` sigue disponible como configuración de desarrollo, sin envíos.

Desde la raíz del repositorio:

```sh
python3 -m http.server 4177 --bind 127.0.0.1
```

Abrir <http://localhost:4177/webinar/>. Los módulos requieren HTTP; no abrir los HTML mediante `file://`.

## Completar y publicar

`content.mjs` incorpora los dos enlaces entregados por Cristian: [video de bienvenida](https://youtu.be/yLBQdGw08KI) e [invitación al grupo Clase Método Kala Sábado 9 Enero](https://chat.whatsapp.com/JsvmveGVakG3sUWd4ZomPc). Ambos respondieron HTTP200; YouTube devolvió metadatos de Camila Lopez y el grupo devolvió ese nombre. La miniatura original de ese video está en `assets/webinar/video-confirmacion.jpg` (1280×720), sin editar. El registro no necesita video. `whatsappUrl` conserva por separado el contacto de Camila; el botón de confirmación usa `whatsappGroupUrl`, nunca ese contacto como sustituto. La inscripción real está habilitada con el CRM v5 existente. La autorización pendiente de la automatización de correo y Meet se gestiona por separado y no se da por concedida al publicar el frontend. La validación de recursos exige video, grupo y endpoint válidos; ahora los tres están configurados.

El formulario requiere nombre, WhatsApp con selector de país y código, correo y situación del perro. Chile queda seleccionado por defecto; Chile, Argentina, México, Colombia y España encabezan las 245 opciones de países y territorios. El catálogo local procede de Google libphonenumber, sin dependencias ni geolocalización en tiempo de ejecución. Un número pegado con `+` conserva su código; «Otro país» exige el número internacional completo. Se guarda un único `telefono` internacional, sin añadir campos al contrato del CRM. Solo confirma cuando Apps Script responde que guardó el mismo identificador de registro. Los reintentos del mismo formulario conservan ID y fecha. La confirmación no incluye datos personales en la URL.

Las cuatro situaciones permiten inscribirse. Tras el acuse de guardado del mismo identificador, el registro emite únicamente `CompleteRegistration` con `etapa_perro`, la categoría elegida y validada. La confirmación conserva ese recibo y recupera el envío si falta, sin duplicarlo al recargar. Cambiar el selector, pulsar enviar, fallar el guardado o visitar directamente la confirmación no genera una inscripción. El booleano histórico `qualified` del CRM no se usa en el tracker: el webinar no emite `Lead`, `QLEAD` ni `Purchase` por las respuestas. Los marcadores y los IDs estables evitan repetir conversiones. No se pasan nombre, teléfono, email ni texto libre como parámetros personalizados.

Las tarjetas siguen la referencia con «Paso 1:» y «Paso 2:», títulos grandes, un solo botón por tarjeta, iconos SVG de WhatsApp/Instagram, separador ámbar y el branding ciruela. El botón **IR AL INSTAGRAM DE CAMILA** abre `@entre.nandog` e intenta copiar **LISTO**, la palabra elegida por Cristian en su última instrucción. No hay botón auxiliar ni recuadro de mensaje. La persona pega o escribe LISTO y pulsa Enviar; el usuario aceptó que el enlace de la referencia solo abre Instagram. No se añaden parámetros de prellenado no documentados: la [documentación de Meta](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/ig-me-links) describe apertura del hilo y referencia, no texto prellenado. Esta página no activa una automatización de mensajes. Los titulares sobre información, bonos y entrenamiento previo reproducen el pedido explícito del usuario; no acreditan una entrega automática ni convierten los bonos del 1 a 1 en regalos de inscripción. LISTO se atiende personalmente; esta página no envía respuestas automáticas por DM. CLASE y KALA son las palabras para solicitar el enlace del webinar en historias y comentarios de publicaciones configuradas.

## Calendario y correo de confirmación

La clase se anuncia en Google Meet. El botón **Guardar en Google Calendar** abre un borrador de evento a la hora correcta, sin invitados ni datos personales; el visitante revisa y pulsa Guardar. El archivo ICS sigue disponible para otros calendarios. Mientras no exista un enlace de Meet confirmado por Apps Script, ambos guardan la fecha y la página de confirmación, sin inventar una sala.

El acuse del servidor puede devolver `meeting_url`, `google_calendar_url` y `email_status`. El cliente conserva solo valores válidos en la sesión, sin correo ni nombre. El acceso a la sala solo se muestra después de un registro real con un enlace válido. `email_status: sent` permite decir que se envió la confirmación; `queued`, `pending` o `processing` indican que llegará después. Los demás estados no se presentan como correo enviado. La integración del servidor y su autorización se configuran fuera de este repositorio.

## Eventos del navegador

Todos comparten `content_name: webinar-9-enero`, `event_slug: webinar-9-enero` y `funnel_type: webinar`. `eventID` va como opción separada, con identidad estable para deduplicar el registro y las acciones. Se habilita el código del Pixel; esto no acredita recepción ni configuración de públicos en Meta.

| Evento | Momento | Parámetros propios, además de los comunes |
|---|---|---|
| `PageView` | Apertura de registro o confirmación. | `page_type: registration/confirmation`, `step: page_view`. |
| `CompleteRegistration` | Apps Script confirma el guardado; recuperación en confirmación si falta. | `page_type: registration/confirmation`, `step: registration_completed`, `status: true`, `etapa_perro`. |
| `WebinarConfirmationViewed` | Confirmación con recibo real de registro en sesión. | `page_type: confirmation`, `step: confirmation_viewed`. |
| `WebinarWhatsAppClick` | Clic en la invitación válida al grupo. | `page_type: confirmation`, `step: whatsapp_click`, `destination: whatsapp_group`. |
| `WebinarInstagramClick` | Clic para abrir Instagram. | `page_type: confirmation`, `step: instagram_click`, `destination: instagram_dm`, `keyword: LISTO`. |
| `WebinarCalendarDownload` | Descarga ICS. | `page_type: confirmation`, `step: calendar_download`, `destination: calendar`. |
| `WebinarGoogleCalendarClick` | Apertura del borrador en Google Calendar. | `page_type: confirmation`, `step: google_calendar_click`, `destination: google_calendar`. |

`etapa_perro` se incluye solo en `CompleteRegistration` y acepta estas cuatro categorías:

| Respuesta | Valor |
|---|---|
| Tiene algo que me preocupa y ya busqué ayuda antes. | `concern_with_help` |
| Tiene algo que me preocupa, pero todavía no busco ayuda. | `concern_no_help` |
| Quiero aprender a entenderlo mejor, no tengo un problema puntual. | `learning` |
| Todavía no tengo perro. | `no_dog` |

Un clic no acredita ingreso al grupo, mensaje enviado, calendario guardado, asistencia ni reserva de asesoría. `WebinarAttended` y `Schedule` no están implementados en este recorrido. No hay conexión CAPI ni captura de UTMs. No se crearon conversiones personalizadas, audiencias ni campañas dentro de la cuenta Meta.

No agregar secretos al repositorio. El endpoint público del formulario y el ID público de Pixel no son credenciales de administración.

## Comprobación

```sh
node --test tests/webinar-core.test.mjs tests/webinar-transport.test.mjs tests/webinar-tracking.test.mjs tests/webinar-phone.test.mjs tests/webinar-app.test.mjs
```

Las pruebas locales no crean leads. Las pruebas verifican la configuración de producción, el teléfono internacional, el acuse de guardado, los parámetros permitidos y la deduplicación, con dependencias de red simuladas.


Los seis CTA de inscripción abren un diálogo nativo con el mismo formulario, sin duplicar campos ni manejadores. Cierra con X, Escape o fondo; devuelve el foco al CTA. También admite el enlace #inscripcion. Si el navegador no tiene showModal, conserva el formulario original al final como respaldo. La confirmación retira el bloque de cierre solicitado, simplifica fecha y horarios y limita el video a 760px, con reproducción central visible. El encabezado de bonuses reproduce el texto solicitado por Cristian.

Del hero se retiraron «Para quienes quieren conocer mejor a su perro» y el apoyo «Una clase para conocer y comprender mejor a los perros» debajo de la prueba social, según las últimas indicaciones de Cristian. Las fotos, 9.4/10 y «Cientos de tutores acompañados en Latam.» se conservan.
