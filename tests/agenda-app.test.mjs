import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../easy-vsl-asesoria.js', import.meta.url), 'utf8');
const script = new vm.Script(source, { filename: 'easy-vsl-asesoria.js' });
const zone = 'America/Santiago';
const date = '2026-12-23';
const slot = { start: '2026-12-24T01:40:00.000Z', end: '2026-12-24T02:10:00.000Z' };
const alternate = { start: '2026-12-24T02:00:00.000Z', end: '2026-12-24T02:30:00.000Z' };
const availability = (slots, day = date) => ({ ok: true, date: day, time_zone: zone, slots });
const meet = 'https://meet.google.com/aaa-bbbb-ccc';

function calendarDraft(app, dates) {
  const link = new URL(app.get('booking-calendar-link').href);
  assert.equal(link.origin, 'https://calendar.google.com');
  assert.equal(link.pathname, '/calendar/render');
  assert.equal(link.searchParams.get('action'), 'TEMPLATE');
  assert.equal(link.searchParams.get('dates'), dates);
  assert.equal(link.searchParams.get('ctz'), zone);
  assert.equal(link.searchParams.has('add'), false);
  return link.searchParams;
}

class Element {
  constructor() {
    this.children = [];
    this.listeners = new Map();
    this.attributes = new Map();
    this.dataset = {};
    this.value = '';
    this.textContent = '';
    this.hidden = false;
    this.disabled = false;
    this.title = { focus() {} };
  }

  addEventListener(type, listener) { this.listeners.set(type, listener); }
  dispatch(type, target = this) {
    return this.listeners.get(type)?.({ target, preventDefault() {} });
  }
  append(...elements) { this.children.push(...elements); }
  replaceChildren(...elements) { this.children = elements; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  querySelector(selector) {
    return selector === '.step-title' ? this.title : this.children[0]?.children[0];
  }
  querySelectorAll() { return []; }
  checkValidity() { return true; }
  contains() { return false; }
  focus() { this.focused = true; }
}

function startApp(handle, { preview = false, now = '2026-12-24T01:30:00.000Z' } = {}) {
  const ids = [
    'evaluation-form', 'next-step', 'previous-step', 'step-counter', 'step-label', 'form-error', 'tutor-phone',
    'booking-form', 'booking-fields', 'booking-title', 'booking-preview-note', 'booking-navigation',
    'booking-prev-month', 'booking-next-month', 'booking-month-label', 'booking-days', 'booking-day-heading',
    'booking-slots', 'booking-status',
    'booking-error', 'booking-retry', 'booking-back', 'booking-confirm', 'booking-success',
    'booking-success-title', 'booking-when', 'booking-calendar-link',
  ];
  const elements = new Map(ids.map(id => [id, new Element()]));
  const get = id => elements.get(id);
  const steps = Array.from({ length: 5 }, (_, index) => Object.assign(new Element(), { dataset: { stepLabel: 'Paso ' + (index + 1) } }));
  const fields = [
    { name: 'nombre', type: 'text', value: 'Tutor de prueba' },
    { name: 'email', type: 'email', value: 'tutor@example.invalid' },
    { name: 'ayuda_previa', type: 'radio', value: 'si', checked: true },
  ];
  get('evaluation-form').querySelectorAll = selector => {
    if (selector === '[data-form-step]') return steps;
    if (selector === 'input[name], textarea[name], select[name]') return fields;
    return [];
  };
  get('booking-form').hidden = true;
  get('booking-success').hidden = true;
  get('booking-calendar-link').hidden = true;
  const calls = [];
  const leads = [];
  const retryDelays = [];
  let sequence = 0;
  const context = vm.createContext({
    URL, URLSearchParams,
    Date: class extends Date {
      constructor(...args) { super(...(args.length ? args : [now])); }
      static now() { return Date.parse(now); }
    },
    document: {
      querySelector: selector => get(selector.slice(1)),
      querySelectorAll: () => [],
      createElement: () => new Element(),
    },
    window: {
      location: { search: preview ? '?vista=agenda' : '' },
      crypto: { randomUUID: () => 'record-' + ++sequence },
      fbq: (...args) => leads.push(args),
    },
    setTimeout: (callback, delay) => {
      retryDelays.push(delay);
      queueMicrotask(callback);
    },
    fetch: async (url, options = {}) => {
      const call = {
        url: new URL(url),
        payload: options.body ? JSON.parse(options.body) : null,
        options,
      };
      calls.push(call);
      const data = await handle(call);
      return { ok: true, json: async () => data };
    },
  });
  script.runInContext(context);

  const getDay = day => get('booking-days').children.find(button => button.dataset.date === day);
  return {
    get, fields, calls, leads, retryDelays,
    finishForm: async () => {
      for (let step = 0; step < steps.length; ++step) await get('next-step').dispatch('click');
      await new Promise(resolve => setImmediate(resolve));
    },
    choose: async start => {
      const input = get('booking-slots').children.map(choice => choice.children[0]).find(radio => radio.value === start);
      assert.ok(input, 'slot is rendered');
      input.checked = true;
      await get('booking-slots').dispatch('change', input);
    },
    book: () => get('booking-form').dispatch('submit'),
    getDay,
    selectedDay: () => get('booking-days').children.find(button => button.getAttribute('aria-pressed') === 'true')?.dataset.date,
    setDate: day => {
      const button = getDay(day);
      assert.ok(button, 'requested date is rendered in the current month');
      return get('booking-days').dispatch('click', button);
    },
  };
}

test('the public VSL has its own booking view and no third-party scheduler script', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html + source, /calendly/i);
  assert.match(html, /id="booking-form"[^>]*hidden/);
  assert.match(html, /id="booking-days"/);
  assert.match(html, /id="booking-slots"[^>]*aria-labelledby="booking-day-heading"/);
  assert.match(html, /id="booking-success"[^>]*hidden/);
  assert.match(html, /id="booking-calendar-link"[^>]*>Añadir a mi calendario<\/a>/);
});

test('preview shows read-only availability immediately and never submits or loads Meta', async () => {
  const app = startApp(call => {
    assert.equal(call.payload, null, 'preview must never send data');
    assert.equal(call.url.searchParams.get('action'), 'agenda_slots');
    const requested = call.url.searchParams.get('date');
    return availability(requested === date ? [slot] : [], requested);
  }, { preview: true });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(app.get('evaluation-form').hidden, true);
  assert.equal(app.get('booking-form').hidden, false);
  assert.equal(app.get('booking-fields').disabled, false);
  assert.equal(app.get('booking-navigation').hidden, true);
  assert.equal(app.get('booking-preview-note').hidden, false);
  assert.equal(app.get('booking-slots').children[0].children[1].textContent, '22:40');
  await app.choose(slot.start);
  assert.equal(app.get('booking-confirm').disabled, true);
  await app.book();
  await app.setDate('2026-12-24');
  await app.book();
  await app.get('evaluation-form').dispatch('submit');
  await app.get('booking-back').dispatch('click');
  assert.equal(app.calls.length, 2);
  assert.equal(app.leads.length, 0);
  assert.equal(app.get('booking-success').hidden, true);
  assert.equal(app.get('booking-calendar-link').hidden, true);
  assert.equal(app.get('booking-calendar-link').href, undefined);

  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const pixel = html.match(/<!-- Meta Pixel Code -->\s*<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => vm.runInNewContext(pixel, {
    URLSearchParams, window: { location: { search: '?vista=agenda' } },
  }), 'preview skips the entire Pixel script, including PageView');
});

test('calendar navigates month boundaries and disables Sundays and dates outside the booking window', async () => {
  const app = startApp(call => availability([], call.url.searchParams.get('date')), { preview: true });
  await new Promise(resolve => setImmediate(resolve));
  assert.match(app.get('booking-month-label').textContent, /diciembre de 2026/i);
  assert.equal(app.selectedDay(), date);
  assert.equal(app.getDay(date).getAttribute('aria-current'), 'date');
  assert.equal(app.getDay('2026-12-22').disabled, true);
  assert.equal(app.getDay('2026-12-27').disabled, true);
  assert.equal(app.get('booking-prev-month').disabled, true);
  await app.setDate('2026-12-22');
  await app.setDate('2026-12-27');
  await app.get('booking-prev-month').dispatch('click');
  assert.equal(app.calls.length, 1, 'disabled controls do not query availability');

  await app.get('booking-next-month').dispatch('click');
  assert.match(app.get('booking-month-label').textContent, /enero de 2027/i);
  assert.equal(app.selectedDay(), '2027-01-01');
  assert.equal(app.getDay('2026-12-31').disabled, true, 'spillover dates stay disabled');
  assert.equal(app.get('booking-prev-month').disabled, false);
  assert.equal(app.get('booking-next-month').disabled, true);
  assert.equal(app.getDay('2027-01-05').disabled, false, 'day 13 is included');
  assert.equal(app.getDay('2027-01-06').disabled, true, 'day 14 is excluded');
  await app.setDate('2027-01-06');
  await app.get('booking-next-month').dispatch('click');
  assert.equal(app.calls.length, 2);
  await app.setDate('2027-01-05');
  assert.equal(app.selectedDay(), '2027-01-05');
  assert.match(app.get('booking-day-heading').textContent, /martes, 5/i);
  await app.get('booking-prev-month').dispatch('click');
  assert.equal(app.selectedDay(), date);
  assert.deepEqual(app.calls.map(call => call.url.searchParams.get('date')), [
    date, '2027-01-01', '2027-01-05', date,
  ]);
});

test('opening the calendar on Sunday selects Monday in the Santiago time zone', async () => {
  const app = startApp(call => availability([], call.url.searchParams.get('date')), {
    preview: true,
    now: '2026-12-28T01:30:00.000Z',
  });
  await new Promise(resolve => setImmediate(resolve));
  const sunday = app.getDay('2026-12-27');
  assert.equal(sunday.getAttribute('aria-current'), 'date');
  assert.equal(sunday.disabled, true);
  assert.equal(app.selectedDay(), '2026-12-28');
  assert.equal(app.calls[0].url.searchParams.get('date'), '2026-12-28');
});

test('the form opens local-time availability and sends exactly one Meta Lead after the booking acknowledgment', async () => {
  let confirm;
  const response = new Promise(resolve => { confirm = resolve; });
  const app = startApp(call => {
    if (!call.payload) return availability([slot]);
    if (call.payload.action === 'agenda_book') return response;
    return { ok: true, booking_token: 'session-a' };
  });
  await app.finishForm();
  assert.equal(app.get('booking-form').hidden, false);
  assert.equal(app.selectedDay(), date, 'Santiago is still on the previous calendar day');
  assert.equal(app.calls[0].payload.origen, 'landing-agenda');
  assert.equal(app.calls[1].url.searchParams.get('action'), 'agenda_slots');
  assert.equal(app.calls[1].url.searchParams.get('date'), date);
  assert.equal(app.get('booking-slots').children[0].children[1].textContent, '22:40');
  assert.equal(app.get('booking-confirm').hidden, true);
  assert.equal(app.leads.length, 0);

  await app.choose(slot.start);
  assert.equal(app.get('booking-confirm').hidden, false);
  const submit = app.book();
  await app.book();
  assert.equal(app.leads.length, 0);
  assert.equal(app.get('booking-success').hidden, true);
  assert.equal(app.get('booking-calendar-link').href, undefined);
  assert.equal(app.calls.length, 3);
  assert.deepEqual(app.calls[2].payload, { action: 'agenda_book', booking_token: 'session-a', slot_start: slot.start, request_id: 'record-2' });
  assert.equal(app.calls[2].options.headers, undefined, 'POST must not introduce a CORS preflight');
  confirm({ ok: true, booking: { ...slot, time_zone: zone, meet_url: meet } });
  await submit;
  assert.equal(app.get('booking-success').hidden, false);
  assert.equal(app.get('booking-calendar-link').hidden, false);
  assert.match(app.get('booking-when').textContent, /22:40 a 23:10/);
  const draft = calendarDraft(app, '20261224T014000Z/20261224T021000Z');
  assert.ok(draft.get('details')?.includes(meet));
  assert.equal(app.leads.length, 1);
  assert.equal(app.leads[0][1], 'Lead');
  assert.equal(app.leads[0][3].eventID, 'edog-lead-agenda-record-1');
});

test('availability and selection are ready while the contact submission is still pending', async () => {
  let confirmRegistration;
  const registration = new Promise(resolve => { confirmRegistration = resolve; });
  const app = startApp(call => {
    if (!call.payload) return availability([slot]);
    if (call.payload.action !== 'agenda_book') return registration;
    return { ok: true, booking: { ...slot, time_zone: zone, meet_url: 'https://meet.google.com/aaa-bbbb-ccc' } };
  });
  const save = app.finishForm();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(app.get('evaluation-form').hidden, true);
  assert.equal(app.get('booking-form').hidden, false);
  assert.equal(app.get('booking-fields').disabled, false);
  assert.equal(app.get('booking-slots').children.length, 1);
  assert.equal(app.get('booking-confirm').hidden, true);
  assert.equal(app.calls.length, 2);
  await app.choose(slot.start);
  assert.equal(app.get('booking-confirm').hidden, false);
  assert.equal(app.get('booking-confirm').disabled, false);
  const booking = app.book();
  assert.equal(app.get('booking-confirm').disabled, true);
  assert.equal(app.calls.length, 2, 'no booking request before the registration acknowledgement');
  assert.equal(app.leads.length, 0);
  confirmRegistration({ ok: true, booking_token: 'saved-session' });
  await Promise.all([save, booking]);
  assert.deepEqual(app.calls[2].payload, {
    action: 'agenda_book', booking_token: 'saved-session', slot_start: slot.start, request_id: 'record-2',
  });
  assert.equal(app.get('booking-success').hidden, false);
  assert.equal(app.leads.length, 1);
});

test('definitive conflicts refresh availability and unsafe Meet URLs stay out of the calendar draft', async () => {
  let lookups = 0;
  let bookings = 0;
  const app = startApp(call => {
    if (!call.payload) return availability(++lookups === 1 ? [slot] : [alternate]);
    if (call.payload.action !== 'agenda_book') return { ok: true, booking_token: 'session-b' };
    if (++bookings === 1) return { ok: false, code: 'SLOT_UNAVAILABLE' };
    return { ok: true, booking: { ...alternate, time_zone: zone, meet_url: 'https://example.invalid/fake-meet' } };
  });
  await app.finishForm();
  await app.choose(slot.start);
  await app.book();
  assert.equal(lookups, 2);
  assert.match(app.get('booking-error').textContent, /ocupar/);
  assert.equal(app.get('booking-confirm').hidden, true);
  assert.deepEqual(app.retryDelays, []);
  assert.equal(app.leads.length, 0);
  await app.choose(alternate.start);
  await app.book();

  const sentBookings = app.calls.filter(call => call.payload?.action === 'agenda_book');
  assert.equal(sentBookings.length, 2);
  assert.notEqual(sentBookings[0].payload.request_id, sentBookings[1].payload.request_id);
  assert.equal(app.get('booking-success').hidden, false);
  const draft = calendarDraft(app, '20261224T020000Z/20261224T023000Z');
  assert.doesNotMatch(draft.get('details') || '', /example\.invalid/);
  assert.equal(draft.has('location'), false);
  assert.equal(app.leads.length, 1);
});

test('transient booking failures retry automatically with the same identity and emit one Lead on success', async () => {
  let bookings = 0;
  const app = startApp(call => {
    if (!call.payload) return availability([slot]);
    if (call.payload.action !== 'agenda_book') return { ok: true, booking_token: 'retry-session' };
    assert.equal(app.leads.length, 0, 'no event before Calendar acknowledgement');
    bookings += 1;
    if (bookings === 2) throw new TypeError('Failed to fetch');
    if (bookings < 4) return { ok: false, code: 'BOOKING_SYNC_PENDING' };
    return { ok: true, booking: { ...slot, time_zone: zone, meet_url: 'https://meet.google.com/aaa-bbbb-ccc' } };
  });
  await app.finishForm();
  await app.choose(slot.start);
  await app.book();
  const requests = app.calls.filter(call => call.payload?.action === 'agenda_book');
  assert.equal(requests.length, 4);
  for (const request of requests) assert.deepEqual(request.payload, requests[0].payload);
  assert.deepEqual(app.retryDelays, [700, 1600, 3200]);
  assert.equal(app.get('booking-error').hidden, true);
  assert.equal(app.get('booking-success').hidden, false);
  assert.equal(app.leads.length, 1);
});

test('returning to the form preserves answers and submit ID, and old availability cannot override a newer date', async () => {
  let delayed;
  const next = '2026-12-24';
  const after = '2026-12-25';
  const app = startApp(call => {
    if (call.payload) return { ok: true, booking_token: 'session-retained' };
    const day = call.url.searchParams.get('date');
    if (day === next) return new Promise(resolve => { delayed = resolve; });
    return availability(day === date ? [slot] : [], day);
  });
  await app.finishForm();
  await app.get('booking-back').dispatch('click');
  assert.equal(app.get('evaluation-form').hidden, false);
  assert.equal(app.fields[0].value, 'Tutor de prueba');
  await app.get('next-step').dispatch('click');
  const submissions = app.calls.filter(call => call.payload);
  assert.equal(submissions[0].payload.submission_id, submissions[1].payload.submission_id);
  assert.equal(submissions[0].payload.submitted_at, submissions[1].payload.submitted_at);

  const slow = app.setDate(next);
  await app.setDate(after);
  delayed(availability([], next));
  await slow;
  assert.equal(app.selectedDay(), after);
  assert.match(app.get('booking-status').textContent, /No hay horarios/);
  assert.equal(app.leads.length, 0);
});

test('a response without a booking token leaves the submitted information editable', async () => {
  const app = startApp(call => call.payload ? ({ ok: true }) : availability([slot]));
  await app.finishForm();
  assert.equal(app.get('evaluation-form').hidden, false);
  assert.equal(app.get('booking-form').hidden, true);
  assert.equal(app.fields[1].value, 'tutor@example.invalid');
  assert.match(app.get('form-error').textContent, /habilitar la reserva/);
  assert.equal(app.calls.filter(call => call.payload).length, 1);
  assert.equal(app.leads.length, 0);
});

test('after the automatic retries, manual recovery renews the expired token without changing the reservation identity', async () => {
  let submissions = 0;
  let bookings = 0;
  const app = startApp(call => {
    if (!call.payload) return availability([alternate]);
    if (call.payload.action !== 'agenda_book') {
      return { ok: true, booking_token: 'session-' + ++submissions };
    }
    if (++bookings <= 4) return { ok: false, code: 'BOOKING_SYNC_PENDING' };
    if (bookings === 5) return { ok: false, code: 'BOOKING_TOKEN_INVALID' };
    return { ok: true, booking: { ...slot, time_zone: zone, meet_url: 'https://meet.google.com/aaa-bbbb-ccc' } };
  });
  await app.finishForm();
  await app.choose(alternate.start);
  await app.book();
  assert.equal(bookings, 4);
  assert.deepEqual(app.retryDelays, [700, 1600, 3200]);
  assert.equal(app.get('booking-back').disabled, true);
  assert.equal(app.get('booking-fields').disabled, true);
  assert.equal(app.get('booking-confirm').disabled, false);
  assert.equal(app.get('booking-confirm').textContent, 'Confirmar horario');
  assert.doesNotMatch(app.get('booking-error').textContent, /verifica/i);
  assert.equal(app.get('booking-success').hidden, true);
  assert.equal(app.leads.length, 0);
  await app.book();

  const formRequests = app.calls.filter(call => call.payload && !call.payload.action);
  assert.equal(formRequests.length, 2);
  assert.deepEqual(formRequests[0].payload, formRequests[1].payload);
  const sentBookings = app.calls.filter(call => call.payload?.action === 'agenda_book');
  assert.deepEqual(sentBookings.map(call => call.payload.booking_token), [
    'session-1', 'session-1', 'session-1', 'session-1', 'session-1', 'session-2',
  ]);
  assert.equal(new Set(sentBookings.map(call => call.payload.request_id)).size, 1);
  assert.deepEqual(app.retryDelays, [700, 1600, 3200]);
  assert.equal(app.get('booking-success-title').textContent, 'Ya tienes una cita confirmada');
  assert.match(app.get('booking-when').textContent, /22:40 a 23:10/);
  calendarDraft(app, '20261224T014000Z/20261224T021000Z');
  assert.equal(app.leads.length, 1);
  assert.equal(app.leads[0][3].eventID, 'edog-lead-agenda-record-1');
});
