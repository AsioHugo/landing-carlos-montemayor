# Landing · Ahorro e inversión educativa · Carlos Montemayor

Sitio estático (HTML, CSS y JavaScript, sin dependencias ni compilación) con dos páginas:

- `index.html`: la landing. Incluye calculadora, guía de universidades, webinar, formulario de calificación y preguntas frecuentes.
- `gracias.html`: página de agenda. Muestra el Calendly de Carlos y cambia a "Cita confirmada" cuando se agenda.

## Abrir en Visual Studio Code

1. Descomprime la carpeta y ábrela con **Archivo › Abrir carpeta…**
2. Acepta la extensión recomendada **Live Server**; VS Code te la sugiere al abrir la carpeta.
3. Clic derecho en `index.html` › **Open with Live Server**. Se abre en `http://127.0.0.1:5500`.

Usa Live Server y no abras el archivo con doble clic: el formulario y Calendly necesitan un servidor.

## Estructura

```
index.html        Landing
gracias.html      Agenda con Calendly
css/styles.css    Colores, tipografía y diseño (variables al inicio)
js/config.js      Links y conexiones: lo único que normalmente cambias
js/main.js        Calculadora, validación, envío, píxel, UTM y Calendly
img/              Fotos optimizadas
```

## Configuración (`js/config.js`)

| Campo | Qué es |
| --- | --- |
| `calendlyUrl` | Calendario de Carlos (ya configurado) |
| `webhookUrl` | URL que recibe los formularios: ASIO CRM, Zapier o Make. Vacío = no envía datos |
| `linkGuia` | Link de pago de la guía |
| `linkWebinar` | Registro externo del webinar. Con `#` solo envía al webhook y muestra confirmación |
| `metaPixelId` | ID del píxel de Meta |
| `asesoriaGratuitaConfirmada` | `true` muestra la pregunta frecuente "¿La asesoría es gratuita?" |

## Qué envía cada formulario al webhook (JSON)

- **Asesoría** (`tipo: "asesoria"`): nombre, WhatsApp con +52, correo, edad del hijo menor, meta educativa, aportación mensual, cuándo comenzar, etiquetas (`NUEVO LEAD EDUCACIÓN`, `CALIFICADO`, `ALTA PRIORIDAD` o `PRESUPUESTO INSUFICIENTE`), fuente, UTM y `event_id`.
- **Webinar** (`tipo: "webinar"`): nombre, WhatsApp, correo, UTM y `event_id`.
- **Cita agendada** (`tipo: "cita_agendada"`): correo, WhatsApp, etiqueta `CITA AGENDADA` y los datos que devuelve Calendly.

## Eventos de Meta

| Evento | Cuándo se dispara |
| --- | --- |
| PageView | Al cargar cualquier página |
| Lead | Cuando el formulario de asesoría se envía correctamente |
| CompleteRegistration | Cuando se envía el registro al webinar |
| InitiateCheckout | Al dar clic en "Quiero la guía" |
| Schedule | Cuando Calendly confirma la cita, nunca al hacer clic en un botón |

Cada evento lleva un `event_id`, el mismo que llega al webhook, para deduplicar con la API de Conversiones.

## Pendientes antes de publicar

- [ ] Link de pago de la guía (precio: $100 MXN)
- [ ] Links de aviso de privacidad, términos y datos de contacto
- [ ] Webhook de ASIO CRM y ID del píxel
- [ ] Confirmar si la asesoría es gratuita
- [ ] Biografía real de Carlos, si se quiere ampliar
- [ ] Cambiar la foto `img/titulo.jpg`: el graduado lleva una banda de República Dominicana

## Publicar

Al ser un sitio estático, sube la carpeta completa a Netlify, Vercel, Cloudflare Pages, GitHub Pages o al hosting del dominio. No necesita base de datos ni compilación.
