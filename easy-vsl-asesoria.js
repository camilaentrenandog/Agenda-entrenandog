(() => {
  const form = document.querySelector('#evaluation-form');
  if (!form) return;
  const previewMode = new URLSearchParams(window.location.search).get('vista') === 'agenda';

  const steps = [...form.querySelectorAll('[data-form-step]')];
  const next = document.querySelector('#next-step');
  const previous = document.querySelector('#previous-step');
  const counter = document.querySelector('#step-counter');
  const label = document.querySelector('#step-label');
  const error = document.querySelector('#form-error');
  const phone = document.querySelector('#tutor-phone');
  const bookingForm = document.querySelector('#booking-form');
  const bookingFields = document.querySelector('#booking-fields');
  const bookingTitle = document.querySelector('#booking-title');
  const bookingPreviewNote = document.querySelector('#booking-preview-note');
  const bookingNavigation = document.querySelector('#booking-navigation');
  const bookingPrevMonth = document.querySelector('#booking-prev-month');
  const bookingNextMonth = document.querySelector('#booking-next-month');
  const bookingMonthLabel = document.querySelector('#booking-month-label');
  const bookingDays = document.querySelector('#booking-days');
  const bookingDayHeading = document.querySelector('#booking-day-heading');
  const bookingSlots = document.querySelector('#booking-slots');
  const bookingStatus = document.querySelector('#booking-status');
  const bookingError = document.querySelector('#booking-error');
  const bookingRetry = document.querySelector('#booking-retry');
  const bookingBack = document.querySelector('#booking-back');
  const bookingConfirm = document.querySelector('#booking-confirm');
  const bookingSuccess = document.querySelector('#booking-success');
  const bookingSuccessTitle = document.querySelector('#booking-success-title');
  const bookingWhen = document.querySelector('#booking-when');
  const bookingCalendarLink = document.querySelector('#booking-calendar-link');
  const timeZone = 'America/Santiago';
  const dayParts = new Intl.DateTimeFormat('en', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  const dayLabel = new Intl.DateTimeFormat('es-CL', { timeZone, dateStyle: 'full' });
  const hourLabel = new Intl.DateTimeFormat('es-CL', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const calendarMonthLabel = new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const calendarWeekday = new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', weekday: 'long' });
  const calendarDayLabel = new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', dateStyle: 'full' });
  const dayMs = 86400000;
  // The Calendar service offers 14 days including today, Monday through Saturday.
  const bookingWindowDays = 14;
  let current = 0;
  let submitting = false;

  function clearError() {
    error.hidden = true;
    error.textContent = '';
    form.querySelectorAll('[aria-invalid]').forEach(field => {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-errormessage');
    });
  }

  function showStep(index, focus = true) {
    current = Math.max(0, Math.min(index, steps.length - 1));
    clearError();
    form.hidden = false;
    steps.forEach((step, position) => {
      step.hidden = position !== current;
      step.disabled = position !== current;
    });
    counter.textContent = `Paso ${current + 1} de ${steps.length}`;
    label.textContent = steps[current].dataset.stepLabel;
    previous.hidden = current === 0;
    previous.disabled = current === 0;
    next.disabled = false;
    next.innerHTML = current === steps.length - 1
      ? 'Enviar y elegir horario <span aria-hidden="true">→</span>'
      : 'Siguiente <span aria-hidden="true">→</span>';
    if (focus) steps[current].querySelector('.step-title').focus({ preventScroll: true });
  }

  function validateStep() {
    clearError();
    const controls = [...steps[current].querySelectorAll('input, textarea')];
    controls.forEach(field => {
      field.setCustomValidity('');
      if (field.required && !['radio', 'checkbox'].includes(field.type) && !field.value.trim()) {
        field.setCustomValidity('Completa este campo para continuar.');
      }
    });
    if (steps[current].contains(phone) && phone.value.trim()) {
      const digits = phone.value.replace(/\D/g, '');
      if (!/^[+\d\s().-]+$/.test(phone.value) || digits.length < 7 || digits.length > 15) {
        phone.setCustomValidity('Escribe un teléfono válido, incluyendo el código de país.');
      }
    }
    const invalid = controls.find(field => !field.checkValidity());
    if (!invalid) return true;
    let message = invalid.validationMessage;
    if (invalid.type === 'radio') message = 'Selecciona la opción que mejor describe tu situación.';
    else if (invalid.validity.typeMismatch) message = 'Revisa el formato de tu correo electrónico.';
    else if (invalid.validity.valueMissing) message = 'Completa este campo para continuar.';
    error.textContent = message;
    error.hidden = false;
    invalid.setAttribute('aria-invalid', 'true');
    invalid.setAttribute('aria-errormessage', 'form-error');
    invalid.focus();
    return false;
  }

  const CRM = 'https://script.google.com/macros/s/AKfycbwi3vx0pI7359ygvN1M6Eu9ItIA_Dsi6mbUScy42HDQqw3kbWzsB4wD9F_yYjpnU4CF/exec';
  const abierto = Date.now();
  let datosEnviados = null;
  let lastSubmission = null;
  let pendingRegistration = null;
  let bookingToken = '';
  let slotRequestVersion = 0;
  let calendarToday = '';
  let firstBookingDay = '';
  let lastBookingDay = '';
  let visibleMonth = '';
  let selectedDate = '';
  let selectedSlot = '';
  let bookingInFlight = false;
  let bookingUncertain = false;
  const availableSlots = new Map();
  const bookingRequests = new Map();

  function recolectarDatos() {
    // FormData ignora los campos deshabilitados, y acá todos los pasos menos el
    // actual lo están: hay que recorrer los campos a mano o se envía solo el último paso.
    const datos = {};
    form.querySelectorAll('input[name], textarea[name], select[name]').forEach(campo => {
      if (campo.type === 'checkbox' || campo.type === 'radio') {
        if (campo.checked) datos[campo.name] = campo.value || 'on';
      } else {
        datos[campo.name] = campo.value;
      }
    });
    datos.origen = 'landing-agenda';
    return datos;
  }

  function makeId() {
    if (typeof window.crypto?.randomUUID === 'function') return window.crypto.randomUUID();
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }

  async function request(url, options) {
    const response = await fetch(url, options);
    const body = await response.json();
    if (!response.ok || body?.ok !== true) {
      throw Object.assign(new Error(body?.error || 'No se pudo completar la solicitud.'), { code: body?.code });
    }
    return body;
  }

  function post(datos) {
    // Se envía como texto plano a propósito: evita el preflight CORS que
    // Apps Script no responde.
    return request(CRM, { method: 'POST', body: JSON.stringify(datos) });
  }

  function avisarClientePotencial() {
    if (typeof window.fbq !== 'function' || !datosEnviados) return;
    window.fbq('track', 'Lead', {
      landing: 'landing-agenda',
      busco_ayuda_antes: datosEnviados.ayuda_previa || '',
      contexto: datosEnviados.contexto || '',
      comportamiento: datosEnviados.comportamiento || '',
      compromiso: datosEnviados.compromiso || ''
    }, { eventID: 'edog-lead-agenda-' + datosEnviados.submission_id });
  }

  function santiagoDate(date) {
    const parts = Object.fromEntries(dayParts.formatToParts(date).map(({ type, value }) => [type, value]));
    return parts.year + '-' + parts.month + '-' + parts.day;
  }

  // Calendar days are civil dates in Santiago. Use UTC only to move between those date labels.
  function offsetDay(date, days) {
    return new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);
  }

  function offsetMonth(date, months = 0) {
    const day = new Date(date);
    return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + months, 1)).toISOString().slice(0, 10);
  }

  function isSunday(date) {
    return new Date(date).getUTCDay() === 0;
  }

  function isBookableDay(date) {
    return date >= firstBookingDay && date <= lastBookingDay && !isSunday(date);
  }

  function renderCalendar(focusSelected) {
    bookingMonthLabel.textContent = calendarMonthLabel.format(new Date(visibleMonth));
    bookingPrevMonth.disabled = visibleMonth <= offsetMonth(firstBookingDay);
    bookingNextMonth.disabled = visibleMonth >= offsetMonth(lastBookingDay);
    const followingMonth = offsetMonth(visibleMonth, 1);
    const gridStart = offsetDay(visibleMonth, -new Date(visibleMonth).getUTCDay());
    const dayCount = Math.ceil((Date.parse(followingMonth) - Date.parse(gridStart)) / (7 * dayMs)) * 7;
    let selectedButton;
    const days = Array.from({ length: dayCount }, (_, index) => {
      const date = offsetDay(gridStart, index);
      const outside = date < visibleMonth || date >= followingMonth;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = outside ? 'booking-day booking-day--outside' : 'booking-day';
      button.textContent = String(new Date(date).getUTCDate());
      button.dataset.date = date;
      button.setAttribute('aria-label', calendarDayLabel.format(new Date(date)));
      button.setAttribute('aria-pressed', String(date === selectedDate));
      if (date === calendarToday) button.setAttribute('aria-current', 'date');
      if (date === selectedDate) selectedButton = button;
      button.disabled = outside || !isBookableDay(date);
      return button;
    });
    bookingDays.replaceChildren(...days);
    if (focusSelected) selectedButton?.focus({ preventScroll: true });
  }

  function chooseDate(date, focusSelected = false) {
    if (!date || !isBookableDay(date) || bookingForm.hidden || bookingFields.disabled) return;
    selectedDate = date;
    visibleMonth = offsetMonth(date);
    const day = new Date(date);
    bookingDayHeading.textContent = calendarWeekday.format(day) + ', ' + day.getUTCDate();
    renderCalendar(focusSelected);
    return loadSlots();
  }

  function changeMonth(direction) {
    if (direction < 0 ? bookingPrevMonth.disabled : bookingNextMonth.disabled) return;
    const month = offsetMonth(visibleMonth, direction);
    const firstDay = month < firstBookingDay ? firstBookingDay : month;
    const day = isSunday(firstDay) ? offsetDay(firstDay, 1) : firstDay;
    const atBoundary = direction < 0 ? month === offsetMonth(firstBookingDay) : month === offsetMonth(lastBookingDay);
    return chooseDate(day, atBoundary);
  }

  function showBookingError(message = '') {
    bookingError.textContent = message;
    bookingError.hidden = !message;
  }

  function updateBookingControls() {
    const timeChosen = availableSlots.has(selectedSlot);
    bookingFields.disabled = !previewMode && (bookingInFlight || bookingUncertain);
    bookingBack.disabled = submitting || bookingInFlight || bookingUncertain;
    bookingConfirm.hidden = previewMode || !timeChosen;
    bookingConfirm.disabled = bookingConfirm.hidden || bookingInFlight || (!bookingToken && !submitting);
    bookingConfirm.textContent = bookingInFlight ? 'Confirmando…' : 'Confirmar horario';
  }

  function renderSlots(slots, date) {
    const validSlots = slots.filter(slot => {
      if (typeof slot?.start !== 'string' || typeof slot?.end !== 'string') return false;
      const start = new Date(slot.start);
      return Number.isFinite(start.getTime()) && santiagoDate(start) === date && start < new Date(slot.end);
    }).sort((a, b) => Date.parse(a.start) - Date.parse(b.start));

    for (const slot of validSlots) {
      if (availableSlots.has(slot.start)) continue;
      availableSlots.set(slot.start, slot);
      const text = document.createElement('span');
      text.textContent = hourLabel.format(new Date(slot.start));
      const choice = document.createElement('label');
      choice.className = 'radio-option booking-slot';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'slot_start';
      radio.value = slot.start;
      choice.append(radio, text);
      bookingSlots.append(choice);
    }
    const count = availableSlots.size;
    bookingStatus.textContent = count === 0 ? 'No hay horarios disponibles para este día. Prueba otra fecha.'
      : count === 1 ? 'Un horario disponible.' : count + ' horarios disponibles.';
  }

  async function loadSlots({ preserveError = false } = {}) {
    if (bookingForm.hidden || bookingInFlight || bookingUncertain) return;
    const version = ++slotRequestVersion;
    const date = selectedDate;
    selectedSlot = '';
    availableSlots.clear();
    bookingSlots.replaceChildren();
    bookingSlots.scrollTop = 0;
    bookingRetry.hidden = true;
    if (!preserveError) showBookingError();
    updateBookingControls();
    bookingStatus.textContent = 'Buscando horarios…';
    const url = new URL(CRM);
    url.searchParams.set('action', 'agenda_slots');
    url.searchParams.set('date', date);
    try {
      const result = await request(url, { cache: 'no-store' });
      if (version !== slotRequestVersion) return;
      if (result.time_zone !== timeZone || result.date !== date || !Array.isArray(result.slots)) throw new Error();
      renderSlots(result.slots, date);
      if (preserveError && availableSlots.size) bookingSlots.querySelector('input')?.focus();
    } catch {
      if (version !== slotRequestVersion) return;
      bookingStatus.textContent = 'No pudimos consultar los horarios.';
      bookingRetry.hidden = false;
    }
  }

  function showBooking() {
    calendarToday = santiagoDate(new Date());
    firstBookingDay = isSunday(calendarToday) ? offsetDay(calendarToday, 1) : calendarToday;
    const windowEnd = offsetDay(calendarToday, bookingWindowDays - 1);
    lastBookingDay = isSunday(windowEnd) ? offsetDay(windowEnd, -1) : windowEnd;
    form.hidden = true;
    bookingForm.hidden = false;
    counter.textContent = previewMode ? 'Consulta de disponibilidad' : 'Agenda tu asesoría';
    label.textContent = 'Fecha y horario';
    bookingTitle.focus();
    updateBookingControls();
    return chooseDate(isBookableDay(selectedDate) ? selectedDate : firstBookingDay);
  }

  function meetUrl(value) {
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && url.hostname === 'meet.google.com' && !url.username && !url.password) return url.href;
    } catch {
      // Una reserva confirmada puede llegar sin enlace de Meet.
    }
    return '';
  }

  function calendarUrl(booking) {
    const dates = [booking.start, booking.end].map(value => new Date(value).toISOString().replace(/[-:]|\.\d{3}/g, ''));
    const url = new URL('https://calendar.google.com/calendar/render');
    url.searchParams.set('action', 'TEMPLATE');
    url.searchParams.set('text', 'Asesoría 1 a 1 · Entrenandog');
    url.searchParams.set('dates', dates.join('/'));
    url.searchParams.set('ctz', timeZone);
    const meet = meetUrl(booking.meet_url);
    if (meet) url.searchParams.set('details', 'Enlace de Google Meet: ' + meet);
    return url.href;
  }

  async function reserveSlot(start, requestId) {
    const send = () => post({ action: 'agenda_book', booking_token: bookingToken, slot_start: start, request_id: requestId });
    try {
      return await send();
    } catch (failure) {
      if (failure.code !== 'BOOKING_TOKEN_INVALID' || !datosEnviados) throw failure;
      const refreshed = await post(datosEnviados);
      if (typeof refreshed.booking_token !== 'string' || !refreshed.booking_token.trim()) throw failure;
      bookingToken = refreshed.booking_token;
      return send();
    }
  }

  async function confirmWithRetry(start, requestId) {
    for (const delay of [700, 1600, 3200]) {
      try {
        return await reserveSlot(start, requestId);
      } catch (failure) {
        if (failure.code && failure.code !== 'BOOKING_SYNC_PENDING') throw failure;
      }
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    return reserveSlot(start, requestId);
  }

  async function confirmBooking(event) {
    event.preventDefault();
    if (previewMode) return;
    const slot = availableSlots.get(selectedSlot);
    if (!slot || bookingInFlight || bookingForm.hidden || (!bookingToken && !submitting)) return;
    let requestId = bookingRequests.get(slot.start);
    if (!requestId) {
      requestId = makeId();
      bookingRequests.set(slot.start, requestId);
    }
    bookingInFlight = true;
    showBookingError();
    updateBookingControls();
    try {
      if (!(await pendingRegistration)) {
        bookingInFlight = false;
        updateBookingControls();
        return;
      }
      const result = await confirmWithRetry(slot.start, requestId);
      const booking = result.booking;
      if (!booking || booking.time_zone !== timeZone
          || !(Date.parse(booking.end) > Date.parse(booking.start))) throw new Error();
      const start = new Date(booking.start);
      if (start.getTime() !== Date.parse(slot.start)) bookingSuccessTitle.textContent = 'Ya tienes una cita confirmada';
      bookingWhen.textContent = dayLabel.format(start) + ' · ' + hourLabel.format(start) + ' a '
        + hourLabel.format(new Date(booking.end)) + ' · hora de Santiago de Chile.';
      bookingCalendarLink.href = calendarUrl(booking);
      bookingCalendarLink.hidden = false;
      bookingForm.hidden = true;
      bookingSuccess.hidden = false;
      counter.textContent = 'Reserva confirmada';
      label.textContent = '';
      bookingSuccessTitle.focus();
    } catch (failure) {
      bookingInFlight = false;
      const previouslyUncertain = bookingUncertain;
      bookingUncertain = false;
      if (failure.code === 'SLOT_UNAVAILABLE') {
        showBookingError('Ese horario se acaba de ocupar. Elige otro.');
        return loadSlots({ preserveError: true });
      }
      if (failure.code === 'BOOKING_TOKEN_INVALID' && !previouslyUncertain) {
        bookingToken = '';
        showBookingError('Tu sesión para reservar venció. Vuelve a tus datos y envía la solicitud de nuevo.');
      } else if (failure.code === 'BOOKING_UNAVAILABLE' && !previouslyUncertain) {
        showBookingError('La agenda no está disponible por ahora. Puedes volver a intentar con este horario.');
      } else {
        bookingUncertain = true;
        showBookingError('La confirmación está tardando más de lo habitual.');
      }
      updateBookingControls();
      return;
    }
    avisarClientePotencial();
  }

  function advance() {
    if (previewMode || submitting || form.hidden || !validateStep()) return;
    if (current < steps.length - 1) {
      showStep(current + 1);
      return;
    }
    submitting = true;
    steps[current].disabled = true;
    next.disabled = true;
    previous.disabled = true;
    next.textContent = 'Enviando…';
    const datos = recolectarDatos();
    const fingerprint = JSON.stringify(datos);
    if (fingerprint !== lastSubmission?.fingerprint) {
      lastSubmission = { fingerprint, submission_id: makeId(), submitted_at: new Date().toISOString() };
      bookingRequests.clear();
    }
    datos.ms = Date.now() - abierto;
    datos.submission_id = lastSubmission.submission_id;
    datos.submitted_at = lastSubmission.submitted_at;
    bookingToken = '';
    pendingRegistration = saveRegistration(datos);
    showBooking();
    return pendingRegistration;
  }

  async function saveRegistration(datos) {
    try {
      const result = await post(datos);
      if (typeof result.booking_token !== 'string' || !result.booking_token.trim()) {
        throw new Error('No pudimos habilitar la reserva. Tus respuestas siguen aquí. Inténtalo de nuevo.');
      }
      bookingToken = result.booking_token;
      datosEnviados = datos;
      counter.textContent = 'Solicitud recibida';
      return true;
    } catch (fallo) {
      ++slotRequestVersion;
      bookingForm.hidden = true;
      showStep(steps.length - 1);
      error.textContent = fallo.message && fallo.message !== 'Failed to fetch'
        ? fallo.message
        : 'No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo otra vez.';
      error.hidden = false;
      next.innerHTML = 'Reintentar <span aria-hidden="true">→</span>';
      return false;
    } finally {
      submitting = false;
      steps[current].disabled = false;
      next.disabled = false;
      previous.disabled = current === 0;
      updateBookingControls();
    }
  }

  next.addEventListener('click', advance);
  previous.addEventListener('click', () => showStep(current - 1));
  form.addEventListener('submit', event => { event.preventDefault(); advance(); });
  form.addEventListener('input', event => {
    if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
    clearError();
  });
  form.addEventListener('change', clearError);
  bookingPrevMonth.addEventListener('click', () => changeMonth(-1));
  bookingNextMonth.addEventListener('click', () => changeMonth(1));
  bookingDays.addEventListener('click', event => {
    const day = event.target.dataset?.date;
    if (!event.target.disabled && day && day !== selectedDate) return chooseDate(day, true);
  });
  bookingRetry.addEventListener('click', () => loadSlots());
  bookingSlots.addEventListener('change', event => {
    if (event.target.name !== 'slot_start' || bookingInFlight || bookingUncertain) return;
    selectedSlot = event.target.value;
    showBookingError();
    updateBookingControls();
  });
  bookingBack.addEventListener('click', () => {
    if (previewMode || submitting || bookingInFlight || bookingUncertain) return;
    ++slotRequestVersion;
    bookingForm.hidden = true;
    showStep(steps.length - 1);
  });
  bookingForm.addEventListener('submit', confirmBooking);
  if (previewMode) {
    bookingTitle.textContent = 'Vista previa de la agenda';
    bookingPreviewNote.hidden = false;
    bookingNavigation.hidden = true;
    showBooking();
  } else {
    showStep(0, false);
  }
})();

// El reproductor de YouTube se carga solo al hacer clic: el hero no paga su peso al abrir.
document.querySelectorAll('[data-video]').forEach(portada => portada.addEventListener('click', () => {
  const marco = document.createElement('iframe');
  marco.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(portada.dataset.video)}?autoplay=1&rel=0`;
  marco.title = portada.getAttribute('aria-label');
  marco.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  marco.allowFullscreen = true;
  portada.replaceWith(marco);
}));
