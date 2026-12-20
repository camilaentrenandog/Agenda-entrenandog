# Webinar · 9 de enero de 2027

Dos páginas nuevas, independientes de la agenda y la comunidad existentes:

- `/webinar/`: invitación, video y formulario de registro.
- `/webinar/confirmacion.html`: video de preparación, calendario, grupo de WhatsApp e Instagram.

La propuesta usa crema, bosque, coral, Lora, Manrope, Caveat y fotografías reales de Camila y Kala. El orden de secciones sigue la jerarquía de la referencia de registro/confirmación indicada por Cristian, con el contenido propio de la clase: franja de fecha, invitación con video y CTA, contador, casos de Coki/Kayla/Emma, beneficios, temario numerado, Camila y Kala, antes/después, qué incluye el lugar, mensajes de tutores, perfil de asistentes, preguntas frecuentes y formulario. Todos los CTA llevan al mismo formulario. La confirmación destaca el acuse de registro, el video de ~4 minutos, WhatsApp, Instagram LISTO, calendario, mensajes de tutores y preguntas frecuentes en ese orden. Los mensajes de tutores usan el mismo carrusel horizontal en las dos páginas: sin JavaScript la tira sigue desplazándose con el dedo o con la rueda, y las flechas solo aparecen cuando hay algo fuera de la vista. La fecha de inicio es `2027-01-09T15:00:00Z`: 12:00 Chile continental, 16:00 España peninsular y 09:00 Ciudad de México. Duración prevista: 90 minutos.

## Vista previa

`content.mjs` mantiene `mode: 'preview'`. La barra superior lo indica. El formulario permite probar el recorrido sin escribir en Google ni enviar eventos a Meta. No se necesita introducir datos personales para revisar el diseño: la barra también enlaza directamente con la confirmación.

Desde la raíz del repositorio:

```sh
python3 -m http.server 4177 --bind 127.0.0.1
```

Abrir <http://localhost:4177/webinar/>. Los módulos requieren HTTP; no abrir los HTML mediante `file://`.

## Completar y publicar

En `content.mjs`, incorporar los enlaces reales de YouTube en `registrationVideo` y `confirmationVideo`, y el enlace de invitación del grupo en `whatsappUrl`. No se ha reutilizado el video de la agenda. Después de revisar el contenido, cambiar `mode` a `'live'`. La aplicación rechaza el envío si falta alguno de esos elementos. El seguimiento de Meta tiene su propio interruptor `trackingEnabled`; permanece apagado en esta propuesta.

El formulario requiere nombre, WhatsApp con código de país, correo y situación del perro. Solo confirma cuando Apps Script responde que guardó el mismo identificador de registro. Los reintentos del mismo formulario conservan ID y fecha. La confirmación no incluye datos personales en la URL.

Las cuatro situaciones permiten inscribirse. Si se habilita el Pixel, la confirmación usa el acuse de guardado conservado en la sesión para enviar `CompleteRegistration`; `Lead` requiere `qualified: true` del servidor. Si el navegador bloquea el almacenamiento, se usa el acuse en la página de registro. Una visita directa sin ese acuse no genera una inscripción. Los marcadores y los IDs estables evitan repetir conversiones al recargar. Ningún nombre, teléfono, correo ni respuesta se envía al Pixel.

El botón Instagram abre el chat; la persona debe escribir o pegar y enviar `LISTO`. El botón auxiliar copia la palabra. Esta página no activa por sí sola una automatización de mensajes.

## Eventos propuestos

`tracking.mjs` prepara los hitos siguientes, con el seguimiento apagado. Los nombres son una propuesta para revisar con el material técnico del lanzamiento.

| Evento | Evidencia que representa |
|---|---|
| `PageView` | Página abierta. |
| `CompleteRegistration` | Registro guardado confirmado por Apps Script. |
| `Lead` | El mismo registro devuelve intención calificada. |
| `WebinarConfirmationViewed` | Llegada a la confirmación con acuse de registro. |
| `WebinarWhatsAppClick` | Clic en el enlace válido del grupo. |
| `WebinarInstagramClick` | Clic para abrir el chat. |
| `WebinarCalendarDownload` | Accionamiento de la descarga del calendario. |

Parámetros permitidos: `content_name`, `event_slug`, `funnel_type`, `page_type`, `step`; las acciones incluyen `destination` y solo Instagram incluye `keyword: 'LISTO'`. El `eventID` va como opción separada del Pixel. Un clic no confirma ingreso al grupo ni mensaje enviado. No hay conexión CAPI ni captura de UTMs en esta propuesta.

No agregar secretos al repositorio. El endpoint público del formulario y el ID público de Pixel no son credenciales de administración.

## Comprobación

```sh
node --test tests/webinar-core.test.mjs tests/webinar-transport.test.mjs tests/webinar-tracking.test.mjs
```

Las pruebas locales no crean leads. La configuración de borrador se verifica como parte de la revisión previa a publicar; al habilitar producción debe actualizarse la expectativa de esa prueba.
