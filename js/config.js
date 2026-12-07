/* ==========================================================
   CONFIGURACIÓN · Cambia aquí los links y conexiones
   ========================================================== */
window.CONFIG = {
  // Calendario de Carlos (Calendly)
  calendlyUrl: 'https://calendly.com/cmontemayor261229/30min',

  // Webhook de ASIO CRM (o Zapier / Make) que recibe los formularios.
  // Déjalo vacío mientras no exista: el sitio funciona igual, solo no envía datos.
  webhookUrl: '',

  // Link de pago de la guía (Stripe, Mercado Pago, Hotmart, etc.)
  linkGuia: '#',

  // Página o sistema de registro del webinar. Si lo dejas en '#',
  // se envía al webhook y se muestra un mensaje de confirmación.
  linkWebinar: '#',

  // ID del píxel de Meta. Déjalo vacío hasta tenerlo.
  metaPixelId: '',

  // Cambia a true cuando confirmen que la asesoría es gratuita:
  // muestra la pregunta frecuente "¿La asesoría es gratuita?"
  asesoriaGratuitaConfirmada: false
};
