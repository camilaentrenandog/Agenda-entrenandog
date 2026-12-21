import { WEBINAR } from './content.mjs?v=76458cd8d650';
import { REGISTRATION_OPTIONS, validateRegistration, createSubmissionSession,
  getCountdown, calendarIcs, googleCalendarUrl, googleCalendarTemplateUrl, googleMeetUrl, youtubeEmbedUrl } from './core.mjs?v=70317629b987';
import { publicationIssues, saveRegistration, whatsappGroupUrl } from './transport.mjs?v=4c4161e5d61b';
import { createWebinarTracker } from './tracking.mjs?v=91ab1b35e736';
import { phoneCountryOptions, dialCodeForCountry, buildInternationalPhone } from './phone-countries.mjs?v=3de84a976eaf';

const $ = selector => document.querySelector(selector);
const preview = WEBINAR.mode === 'preview';
const ready = WEBINAR.mode === 'live' && publicationIssues(WEBINAR).length === 0;
const storageKey = `entrenandog-confirmation:${WEBINAR.activityId}`;
const form = $('#webinar-form');
const registrationContexts = new Set(REGISTRATION_OPTIONS.map(option => option.value));
let feedbackTimer;

function automationDetails(value = {}) {
  const details = {};
  const meetingUrl = googleMeetUrl(value.meeting_url);
  const calendarUrl = googleCalendarTemplateUrl(value.google_calendar_url);
  if (meetingUrl) details.meeting_url = meetingUrl;
  if (calendarUrl) details.google_calendar_url = calendarUrl;
  if (['queued', 'pending', 'sent', 'processing', 'uncertain', 'unavailable'].includes(value.email_status)) {
    details.email_status = value.email_status;
  }
  return details;
}

function feedback(message) {
  const element = $('#page-feedback');
  if (!element) return;
  clearTimeout(feedbackTimer);
  element.textContent = message;
  element.hidden = false;
  feedbackTimer = setTimeout(() => { element.hidden = true; }, 8000);
}

function saveConfirmation(value) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ mode: value.mode, registro: value.registro,
      etapa_perro: registrationContexts.has(value.etapa_perro) ? value.etapa_perro : undefined,
      ...automationDetails(value), savedAt: Date.now() }));
    return true;
  } catch { return false; }
}

function readConfirmation() {
  try {
    const value = JSON.parse(sessionStorage.getItem(storageKey));
    if (!value || !['preview', 'live'].includes(value.mode) ||
        typeof value.registro !== 'string' || !Number.isFinite(value.savedAt) ||
        value.savedAt > Date.now() || Date.now() - value.savedAt > 86400000) return null;
    return { mode: value.mode, registro: value.registro,
      etapa_perro: registrationContexts.has(value.etapa_perro) ? value.etapa_perro : undefined,
      ...automationDetails(value), savedAt: value.savedAt };
  } catch { return null; }
}

function setupPreview() {
  if (!preview) return;
  const banner = $('#preview-banner');
  if (banner) {
    banner.hidden = false;
    banner.replaceChildren(document.createTextNode('Vista previa · Puedes revisar el recorrido sin enviar datos. '));
    if (form) {
      const link = document.createElement('a');
      link.href = './confirmacion.html';
      link.textContent = 'Ver la confirmación';
      banner.append(link);
    }
  }
}

function setupVideos() {
  for (const container of document.querySelectorAll('[data-video="confirmation"]')) {
    const source = youtubeEmbedUrl(WEBINAR.confirmationVideo);
    if (!source) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'video-play';
    const icon = document.createElement('span');
    icon.className = 'video-play-icon';
    icon.textContent = '▶';
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'video-play-label';
    label.textContent = 'Reproducir video de bienvenida';
    button.append(icon, label);
    button.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = `${source}?autoplay=1&rel=0`;
      iframe.title = 'Camila: prepara tu clase';
      iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      container.replaceChildren(iframe);
      iframe.focus();
    }, { once: true });
    const placeholder = container.querySelector('.video-placeholder');
    if (placeholder) placeholder.remove();
    container.append(button);
  }
}

function setupCountdown() {
  const element = $('#countdown');
  if (!element) return;
  const labels = ['días', 'horas', 'min', 'seg'];
  const units = ['days', 'hours', 'minutes', 'seconds'];
  element.classList.add('countdown-grid');
  const values = units.map((unit, index) => {
    const wrapper = document.createElement('span');
    wrapper.className = 'countdown-unit';
    const number = document.createElement('strong');
    const label = document.createElement('span');
    label.textContent = labels[index];
    wrapper.append(number, label);
    return { unit, wrapper, number };
  });
  element.replaceChildren(...values.map(value => value.wrapper));
  let timer;
  const update = () => {
    const remaining = getCountdown(WEBINAR.startIso);
    if (remaining.expired) {
      clearInterval(timer);
      element.classList.remove('countdown-grid');
      element.textContent = 'La clase ya comenzó.';
      if (form && !preview) {
        $('#register-submit').disabled = true;
        showFormError('Las inscripciones a esta clase ya cerraron.');
      }
      return;
    }
    for (const value of values) value.number.textContent = String(remaining[value.unit]).padStart(2, '0');
  };
  update();
  if (!getCountdown(WEBINAR.startIso).expired) timer = setInterval(update, 1000);
}

function showFormError(message, errors = {}) {
  const error = $('#form-error');
  if (error) { error.textContent = message; error.hidden = !message; }
  if (!form) return;
  for (const name of ['nombre', 'telefono', 'email', 'etapa_perro']) {
    const input = form.elements.namedItem(name);
    input?.setAttribute('aria-invalid', errors[name] ? 'true' : 'false');
  }
}

function initializePixel() {
  if (!ready || WEBINAR.trackingEnabled !== true || !/^\d+$/.test(WEBINAR.pixelId)) return null;
  try {
  if (!window.fbq) {
    const fbq = function () { fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments); };
    fbq.queue = []; fbq.loaded = true; fbq.version = '2.0'; fbq.push = fbq;
    window.fbq = fbq;
    window._fbq = fbq;
    const script = document.createElement('script');
    script.async = true; script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.append(script);
  }
  // Manual events only: opening a form or clicking a selector is not a conversion.
  window.fbq('set', 'autoConfig', false, WEBINAR.pixelId);
  window.fbq('init', WEBINAR.pixelId);
  return (...args) => window.fbq(...args);
  } catch { return null; }
}

function setupPhoneCountry() {
  const select = $('#phone-country');
  if (!form || !select) return;
  const selected = select.value || 'CL';
  const options = phoneCountryOptions().map(country => {
    const option = document.createElement('option');
    option.value = country.iso2;
    option.textContent = country.label;
    return option;
  });
  const other = document.createElement('option');
  other.value = '';
  other.textContent = 'Otro país (número completo con +)';
  select.replaceChildren(...options, other);
  select.value = selected;
  const update = () => {
    form.elements.namedItem('telefono').placeholder = select.value === 'CL' ? '9 1234 5678'
      : select.value ? 'Tu número de WhatsApp' : '+ código de país y número';
  };
  select.addEventListener('change', update);
  update();
}

function setupRegistration() {
  if (!form) return;
  const button = $('#register-submit');
  // A missing script must never fall back to posting personal data to this static page.
  form.noValidate = true;
  const select = form.elements.namedItem('etapa_perro');
  for (const option of REGISTRATION_OPTIONS) {
    const existing = Array.from(select.options).find(item => item.value === option.value);
    if (existing) existing.textContent = option.label;
  }
  form.elements.namedItem('nombre').maxLength = 100;
  const session = createSubmissionSession({ activityId: WEBINAR.activityId });
  let submitting = false;
  if (!preview && !ready) {
    button.disabled = true;
    showFormError('Las inscripciones todavía no están abiertas. Vuelve pronto.');
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting || (!preview && !ready)) return;
    if (!preview && getCountdown(WEBINAR.startIso).expired) {
      showFormError('Las inscripciones a esta clase ya cerraron.');
      button.disabled = true;
      return;
    }
    const input = Object.fromEntries(new FormData(form));
    const phone = buildInternationalPhone(input.telefono, dialCodeForCountry($('#phone-country')?.value ?? 'CL'));
    input.telefono = phone.telefono;
    const validation = validateRegistration(input);
    if (phone.error) { validation.valid = false; validation.errors.telefono = phone.error; }
    if (!validation.valid) {
      showFormError(Object.values(validation.errors).join(' '), validation.errors);
      form.elements.namedItem(Object.keys(validation.errors)[0])?.focus();
      return;
    }
    showFormError('');
    submitting = true;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    const originalLabel = button.textContent;
    button.textContent = preview ? 'Abriendo la vista previa…' : 'Guardando tu inscripción…';
    try {
      const payload = session.build(input);
      const result = preview ? { registro: `preview:${payload.submission_id}` }
        : await saveRegistration(payload, { endpoint: WEBINAR.crmUrl });
      const receipt = { mode: preview ? 'preview' : 'live', registro: result.registro,
        etapa_perro: payload.etapa_perro, ...automationDetails(result) };
      const stored = saveConfirmation(receipt);
      if (!preview) tracker.registration(receipt, 'registration');
      if (stored) window.location.assign('./confirmacion.html');
      else {
        button.textContent = preview ? 'Vista previa completada' : 'Inscripción guardada';
        const status = $('#form-error');
        status.setAttribute('role', 'status');
        status.replaceChildren(document.createTextNode(preview ? 'Esta prueba no envió datos. ' : 'Tu inscripción quedó guardada. '));
        const link = document.createElement('a');
        link.href = './confirmacion.html'; link.textContent = 'Continúa aquí para preparar la clase.';
        status.append(link); status.hidden = false;
      }
    } catch (error) {
      showFormError(error.message || 'No pudimos confirmar tu inscripción. Vuelve a intentarlo.');
      button.disabled = false;
      button.textContent = originalLabel;
      submitting = false;
    } finally { button.removeAttribute('aria-busy'); }
  });
  // Enabled only after the handler is installed; HTML starts disabled.
  if (preview || (ready && !getCountdown(WEBINAR.startIso).expired)) button.disabled = false;
}

function setupRegistrationDialog() {
  if (!form) return;
  const dialog = $('#registration-dialog');
  const mount = $('#registration-dialog-body');
  const source = $('#inscripcion');
  if (!dialog || !mount || !source || typeof dialog.showModal !== 'function') return;
  let opener;
  mount.append(form);
  source.hidden = true;
  const open = element => {
    if (dialog.open) return;
    opener = element || null;
    dialog.showModal();
    document.body.classList.add('registration-modal-open');
    form.elements.namedItem('nombre')?.focus({ preventScroll: true });
  };
  for (const link of document.querySelectorAll('a[href="#inscripcion"]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', 'registration-dialog');
    link.addEventListener('click', event => {
      if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(link);
    });
  }
  $('#registration-dialog-close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('registration-modal-open');
    opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  const openFragment = () => { if (window.location.hash === '#inscripcion') open(); };
  window.addEventListener('hashchange', openFragment);
  openFragment();
}

// Horizontal review carousel. Without scripting the track still scrolls and swipes natively.
function setupCarousels() {
  for (const carousel of document.querySelectorAll('.reviews-carousel')) {
    const track = carousel.querySelector('.reviews-track');
    const previous = carousel.querySelector('.carousel-prev');
    const next = carousel.querySelector('.carousel-next');
    if (!track || !previous || !next) continue;
    const hint = carousel.parentElement?.querySelector('.carousel-hint') ?? null;
    const step = () => {
      const card = track.querySelector('figure');
      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
      return card ? card.getBoundingClientRect().width + gap : Math.round(track.clientWidth * 0.8);
    };
    const sync = () => {
      const scrollable = track.scrollWidth - track.clientWidth;
      const navigable = scrollable > 4;
      previous.hidden = !navigable;
      next.hidden = !navigable;
      if (hint) hint.hidden = !navigable;
      if (!navigable) return;
      previous.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft >= scrollable - 4;
    };
    previous.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    // Images settle the track width only once they decode.
    for (const image of track.querySelectorAll('img')) {
      if (!image.complete) image.addEventListener('load', sync, { once: true });
    }
    sync();
  }
}

function setupReviewPreview() {
  const dialog = $('#review-dialog');
  const image = $('#review-dialog-image');
  const caption = $('#review-dialog-caption');
  if (!dialog || !image || typeof dialog.showModal !== 'function') return;
  let opener;
  for (const link of document.querySelectorAll('.review-open')) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const thumbnail = link.querySelector('img');
      if (!thumbnail) return;
      event.preventDefault();
      opener = link;
      image.src = thumbnail.currentSrc || thumbnail.src;
      image.alt = thumbnail.alt;
      if (caption) caption.textContent = link.closest('figure')?.querySelector('figcaption')?.textContent || '';
      dialog.showModal();
    });
  }
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    image.alt = '';
    if (caption) caption.textContent = '';
    opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
}

function setupConfirmation() {
  const title = $('#confirmation-title');
  if (!title) return;
  const confirmation = readConfirmation();
  if (confirmation?.mode === 'live' && ready) {
    title.textContent = '¡Te has registrado con éxito!';
    $('#registration-status').textContent = '✓ Tu puesto ha sido reservado. Sigue estos pasos:';
    $('.registration-fallback').hidden = true;
    document.title = 'Inscripción confirmada · Entrenandog';
    tracker.confirmation(confirmation);
    const emailStatus = $('#email-status');
    if (emailStatus && confirmation.email_status) {
      emailStatus.hidden = false;
      emailStatus.textContent = confirmation.email_status === 'sent'
        ? 'Te enviamos la confirmación por correo con los detalles de la clase.'
        : ['queued', 'pending', 'processing'].includes(confirmation.email_status)
          ? 'Tu inscripción quedó guardada. Recibirás un correo con los detalles de la clase.'
          : 'Tu inscripción quedó guardada. Guarda la fecha y revisa los pasos de abajo.';
    }
  } else if (preview) {
    title.textContent = 'Prepara tu entrenamiento.';
    $('#registration-status').textContent = 'Vista previa del recorrido después de inscribirte';
  }
  const actionOptions = { pageType: 'confirmation',
    registro: confirmation?.mode === 'live' && ready ? confirmation.registro : null };
  const whatsapp = whatsappGroupUrl(WEBINAR.whatsappGroupUrl);
  const link = $('#whatsapp-link');
  if (link && whatsapp) {
    link.href = whatsapp; link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.removeAttribute('aria-disabled');
    $('#whatsapp-status').textContent = 'Se abrirá la invitación del grupo. Pulsa «Unirme al grupo» en WhatsApp para entrar.';
    link.addEventListener('click', () => tracker.action('whatsapp', actionOptions));
  } else if (link) {
    link.removeAttribute('href');
    link.setAttribute('aria-disabled', 'true');
    $('#whatsapp-status').textContent = 'El enlace del grupo estará disponible aquí.';
  }
  const keyword = WEBINAR.instagramKeyword;
  const instagramStatus = $('#instagram-status');
  const copyKeyword = async () => {
    try {
      await navigator.clipboard.writeText(keyword);
      const message = `Mensaje copiado: ${keyword} Abre el chat de Instagram, pégalo y pulsa Enviar.`;
      if (instagramStatus) instagramStatus.textContent = message;
      feedback(message);
    } catch {
      const message = `En el chat de @entre.nandog, escribe ${keyword} y pulsa Enviar.`;
      if (instagramStatus) instagramStatus.textContent = message;
      feedback(message);
    }
  };
  $('#instagram-link')?.addEventListener('click', () => {
    tracker.action('instagram', actionOptions);
    void copyKeyword();
  });
  const meetingUrl = confirmation?.mode === 'live' && ready ? googleMeetUrl(confirmation.meeting_url) : null;
  const calendarDescription = 'Entrenamiento gratuito en vivo por Google Meet con Camila y Kala. 12:00 Chile continental y Argentina / 09:00 CDMX / 10:00 Colombia / 16:00 España peninsular.';
  const calendarLink = $('#google-calendar-link');
  if (calendarLink) {
    calendarLink.href = googleCalendarTemplateUrl(confirmation?.mode === 'live' && ready ? confirmation.google_calendar_url : '')
      || googleCalendarUrl({ title: `Entrenandog · ${WEBINAR.title}`, startIso: WEBINAR.startIso,
        durationMinutes: WEBINAR.durationMinutes, description: calendarDescription,
        meetingUrl: meetingUrl || '', url: WEBINAR.confirmationUrl });
    calendarLink.addEventListener('click', () => tracker.action('google_calendar', actionOptions));
  }
  const meetLink = $('#meet-link');
  if (meetLink && meetingUrl) { meetLink.href = meetingUrl; meetLink.hidden = false; }
  $('#calendar-download')?.addEventListener('click', () => {
    const ics = calendarIcs({ title: `Entrenandog · ${WEBINAR.title}`, startIso: WEBINAR.startIso,
      durationMinutes: WEBINAR.durationMinutes, uid: `${WEBINAR.activityId}-2027@entrenandog.cl`,
      description: [calendarDescription, meetingUrl ? `Google Meet: ${meetingUrl}` : '', WEBINAR.confirmationUrl].filter(Boolean).join('\n\n'),
      location: meetingUrl || 'Google Meet', url: meetingUrl || WEBINAR.confirmationUrl });
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'clase-entrenandog-9-enero-2027.ics';
    document.body.append(anchor); anchor.click(); anchor.remove();
    tracker.action('calendar', actionOptions);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    feedback('Se descargó la fecha para añadirla a tu calendario.');
  });
}

const pixelSend = initializePixel();
let trackingStorage = null;
if (pixelSend) { try { trackingStorage = sessionStorage; } catch { /* Instance-local deduplication remains available. */ } }
const tracker = createWebinarTracker({ enabled: Boolean(pixelSend), send: pixelSend,
  activityId: WEBINAR.activityId, storage: trackingStorage });
tracker.pageView(form ? 'registration' : 'confirmation');
setupPreview();
setupVideos();
setupPhoneCountry();
setupRegistration();
setupRegistrationDialog();
setupCountdown();
setupCarousels();
setupReviewPreview();
setupConfirmation();
