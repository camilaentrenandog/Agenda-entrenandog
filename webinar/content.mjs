/** Public webinar settings. Never put API keys or CRM credentials in this file. */
export const WEBINAR = Object.freeze({
  // Registration has no video. Keep preview until confirmation and automation are ready.
  mode: 'preview',
  activityId: 'webinar-9-enero',
  title: 'Lo que hay detrás de la reacción de tu perro',
  startIso: '2027-01-09T15:00:00Z',
  durationMinutes: 90,
  confirmationVideo: 'https://youtu.be/yLBQdGw08KI',
  platform: 'Google Meet',
  whatsappUrl: 'https://wa.me/56982091817?text=Hola%2C%20quiero%20recibir%20la%20informaci%C3%B3n%20de%20la%20clase%20de%20Entrenandog%20del%209%20de%20enero.',
  // Group invitation is distinct from the business contact above.
  whatsappGroupUrl: 'https://chat.whatsapp.com/JsvmveGVakG3sUWd4ZomPc',
  instagramUrl: 'https://ig.me/m/entre.nandog',
  instagramKeyword: 'READY',
  registrationUrl: 'https://entrenandog.cl/webinar/',
  confirmationUrl: 'https://entrenandog.cl/webinar/confirmacion.html',
  crmUrl: 'https://script.google.com/macros/s/AKfycbwi3vx0pI7359ygvN1M6Eu9ItIA_Dsi6mbUScy42HDQqw3kbWzsB4wD9F_yYjpnU4CF/exec',
  // Public Pixel ID; events are disabled throughout preview.
  pixelId: '1475128477623266',
  trackingEnabled: false,
});
