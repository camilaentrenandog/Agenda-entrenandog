/** Public webinar settings. Never put API keys or CRM credentials in this file. */
export const WEBINAR = Object.freeze({
  // Keep preview until the two videos and the class WhatsApp group are ready.
  mode: 'preview',
  activityId: 'webinar-9-enero',
  title: 'Lo que hay debajo de la reacción de tu perro',
  startIso: '2027-01-09T15:00:00Z',
  durationMinutes: 90,
  registrationVideo: '',
  confirmationVideo: '',
  whatsappUrl: '',
  instagramUrl: 'https://ig.me/m/entre.nandog',
  registrationUrl: 'https://entrenandog.cl/webinar/',
  crmUrl: 'https://script.google.com/macros/s/AKfycbwi3vx0pI7359ygvN1M6Eu9ItIA_Dsi6mbUScy42HDQqw3kbWzsB4wD9F_yYjpnU4CF/exec',
  // Public Pixel ID; events are disabled throughout preview.
  pixelId: '1475128477623266',
  trackingEnabled: false,
});
