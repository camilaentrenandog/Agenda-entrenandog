import test from 'node:test';
import assert from 'node:assert/strict';
import { createWebinarTracker } from '../webinar/tracking.mjs';
import { REGISTRATION_OPTIONS } from '../webinar/core.mjs';

const activityId = 'webinar-9-enero';
const registro = 'registration-1234';
const makeStorage = () => {
  const records = new Map();
  return { getItem: key => records.get(key) ?? null,
    setItem: (key, value) => records.set(key, value) };
};

function tracker(options = {}) {
  const calls = [];
  const instance = createWebinarTracker({ enabled: true, activityId,
    send: (...args) => calls.push(args), uuid: () => 'instance-1234', ...options });
  return { instance, calls };
}

test('disabled tracking never calls the sink, touches storage or requests an identity', () => {
  let touched = 0;
  const forbidden = () => { touched++; throw new Error('must stay disabled'); };
  const instance = createWebinarTracker({ activityId, send: forbidden, uuid: forbidden,
    storage: { getItem: forbidden, setItem: forbidden } });
  assert.equal(instance.pageView('registration'), false);
  assert.equal(instance.registration({ registro, qualified: true }), false);
  assert.equal(instance.confirmation({ registro, qualified: true }), false);
  assert.equal(instance.registration(null), false);
  assert.equal(instance.confirmation(null), false);
  assert.equal(instance.action('instagram', null), false);
  for (const kind of ['whatsapp', 'instagram', 'calendar']) assert.equal(instance.action(kind), false);
  assert.equal(touched, 0);
});

test('PageView is once per page instance; reloads remain real page views', () => {
  const storage = makeStorage();
  const first = tracker({ storage });
  assert.equal(first.instance.pageView('registration'), true);
  assert.equal(first.instance.pageView('registration'), false);
  assert.equal(first.instance.pageView('confirmation'), false);
  assert.equal(first.calls.length, 1);
  assert.deepEqual(first.calls[0].slice(0, 3), ['track', 'PageView', {
    content_name: activityId, event_slug: activityId, funnel_type: 'webinar',
    page_type: 'registration', step: 'page_view',
  }]);
  const reload = tracker({ storage, uuid: () => 'instance-5678' });
  assert.equal(reload.instance.pageView('confirmation'), true);
  assert.notEqual(reload.calls[0][3].eventID, first.calls[0][3].eventID);
});

test('all acknowledgments emit only CompleteRegistration regardless of internal qualification', () => {
  const { instance, calls } = tracker();
  for (const [index, qualified] of [true, false, 'true', 1, undefined].entries()) {
    instance.registration({ registro: `${registro}-${index}`, qualified }, 'registration');
  }
  assert.equal(calls.filter(call => call[1] === 'CompleteRegistration').length, 5);
  assert.equal(calls.length, 5);
  assert.equal(calls.some(call => call[1] === 'Lead'), false);
  for (const call of calls.filter(call => call[1] === 'CompleteRegistration')) {
    assert.equal(call[2].status, true);
    assert.equal(call[2].page_type, 'registration');
  }
});

test('each dog-stage choice becomes a parameter on the same registration event', () => {
  const { instance, calls } = tracker();
  for (const [index, option] of REGISTRATION_OPTIONS.entries()) {
    assert.equal(instance.registration({ registro: `${registro}-${index}`, etapa_perro: option.value,
      qualified: true }, 'registration'), true);
  }
  assert.deepEqual(calls.map(call => call[2].etapa_perro), [
    'concern_with_help', 'concern_no_help', 'learning', 'no_dog',
  ]);
  assert.equal(calls.every(call => call[0] === 'track' && call[1] === 'CompleteRegistration'), true);
  assert.equal(calls.every(call => !Object.hasOwn(call[2], 'qualified')), true);
});

test('registration answer parameters reject free text, arbitrary fields and personal data', () => {
  const { instance, calls } = tracker();
  const answers = ['private@example.com', 'Tiene algo que me preocupa', { value: 'learning' },
    ['learning'], ' learning ', '', null, undefined];
  for (const [index, etapa_perro] of answers.entries()) {
    instance.registration({ registro: `${registro}-${index}`, etapa_perro, email: 'private@example.com',
      nombre: 'A Private Name', telefono: '+56912345678', qualification_level: 'needs_help' });
  }
  assert.equal(calls.length, answers.length);
  assert.equal(calls.every(call => !Object.hasOwn(call[2], 'etapa_perro')), true);
  assert.doesNotMatch(JSON.stringify(calls), /private@example|A Private Name|56912345678|needs_help|Tiene algo/);
});

test('confirmed registrations deduplicate across pages and reloads while distinct registrations stay separate', () => {
  const storage = makeStorage();
  const first = tracker({ storage });
  assert.equal(first.instance.registration({ registro, etapa_perro: 'concern_with_help', qualified: true }, 'registration'), true);
  assert.deepEqual(first.calls.map(call => call[1]), ['CompleteRegistration']);
  assert.equal(first.calls[0][2].etapa_perro, 'concern_with_help');
  const confirmation = tracker({ storage });
  assert.equal(confirmation.instance.confirmation({ registro, etapa_perro: 'concern_with_help', qualified: true }), true);
  assert.deepEqual(confirmation.calls.map(call => call[1]), ['WebinarConfirmationViewed']);
  assert.equal(confirmation.instance.confirmation({ registro, qualified: true }), false);
  const reload = tracker({ storage });
  assert.equal(reload.instance.confirmation({ registro, qualified: true }), false);
  assert.equal(reload.calls.length, 0);
  assert.equal(reload.instance.confirmation({ registro: 'registration-5678', etapa_perro: 'no_dog', qualified: true }), true);
  assert.deepEqual(reload.calls.map(call => call[1]), ['CompleteRegistration', 'WebinarConfirmationViewed']);
  assert.equal(reload.calls[0][2].etapa_perro, 'no_dog');
  const ids = [...first.calls, ...confirmation.calls, ...reload.calls].map(call => call[3].eventID);
  assert.equal(new Set(ids).size, 4);
});

test('direct confirmed entry retains the selected answer and sends registration then confirmation', () => {
  const { instance, calls } = tracker();
  instance.confirmation({ registro, etapa_perro: 'learning', qualified: true });
  assert.deepEqual(calls.map(call => [call[0], call[1]]), [
    ['track', 'CompleteRegistration'], ['trackCustom', 'WebinarConfirmationViewed'],
  ]);
  assert.equal(calls[0][2].etapa_perro, 'learning');
  assert.equal(calls[1][2].step, 'confirmation_viewed');
  assert.equal(calls[1][2].page_type, 'confirmation');
  assert.equal(Object.hasOwn(calls[1][2], 'etapa_perro'), false);
});

test('a throwing sink never escapes, never marks the event sent and permits a stable-ID retry', () => {
  const storage = makeStorage();
  const attempts = [];
  let fail = true;
  const { instance } = tracker({ storage, send: (...args) => {
    attempts.push(args);
    if (fail) throw new Error('tracker blocked');
  } });
  assert.equal(instance.registration({ registro, qualified: false }), false);
  fail = false;
  assert.equal(instance.registration({ registro, qualified: false }), true);
  assert.equal(instance.registration({ registro, qualified: false }), false);
  assert.equal(attempts.length, 2);
  assert.equal(attempts[0][3].eventID, attempts[1][3].eventID);
  const reload = tracker({ storage });
  assert.equal(reload.instance.registration({ registro, qualified: false }), false);
});

test('blocked storage still deduplicates events in memory and never prevents the caller continuing', () => {
  const storage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  const { instance, calls } = tracker({ storage });
  assert.equal(instance.confirmation({ registro, qualified: true }), true);
  assert.equal(instance.confirmation({ registro, qualified: true }), false);
  assert.equal(instance.action('whatsapp', { registro }), true);
  assert.equal(instance.action('whatsapp', { registro }), false);
  assert.equal(calls.length, 3);
});

test('button events use fixed action properties; arbitrary input and personal data never reach the sink', () => {
  const { instance, calls } = tracker();
  const options = { pageType: 'confirmation', registro, email: 'private@example.com',
    name: 'A Private Name', phone: '+56912345678', destination: 'https://private.test/?email=private@example.com',
    keyword: 'SECRET', utm_campaign: 'untrusted' };
  for (const kind of ['whatsapp', 'instagram', 'calendar']) instance.action(kind, options);
  assert.deepEqual(calls.map(call => call[1]), ['WebinarWhatsAppClick', 'WebinarInstagramClick', 'WebinarCalendarDownload']);
  assert.deepEqual(calls.map(call => call[2].destination), ['whatsapp_group', 'instagram_dm', 'calendar']);
  assert.deepEqual(calls.map(call => call[2].keyword), [undefined, 'READY', undefined]);
  assert.deepEqual(calls.map(call => call[2].step), ['whatsapp_click', 'instagram_click', 'calendar_download']);
  assert.equal(calls.every(call => call[0] === 'trackCustom'), true);
  assert.doesNotMatch(JSON.stringify(calls), /private@example|A Private Name|56912345678|private\.test|SECRET|untrusted/);
  assert.doesNotMatch(JSON.stringify(calls), /Joined|MessageSent/);
});

test('anonymous actions share one lazy instance identity, with one event per kind', () => {
  let identities = 0;
  const { instance, calls } = tracker({ uuid: () => `instance-${++identities}-1234` });
  assert.equal(identities, 0);
  assert.equal(instance.action('whatsapp'), true);
  assert.equal(instance.action('whatsapp'), false);
  assert.equal(instance.action('instagram'), true);
  assert.equal(instance.action('calendar'), true);
  assert.equal(identities, 1);
  assert.equal(new Set(calls.map(call => call[3].eventID)).size, 3);
  for (const call of calls) assert.match(call[3].eventID, /instance:instance-1-1234/);
});

test('known registration action markers survive reloads and remain scoped to the event and registration', () => {
  const storage = makeStorage();
  const first = tracker({ storage });
  first.instance.action('whatsapp', { registro });
  const reload = tracker({ storage });
  assert.equal(reload.instance.action('whatsapp', { registro }), false);
  assert.equal(reload.instance.action('instagram', { registro }), true);
  assert.equal(reload.instance.action('whatsapp', { registro: 'registration-5678' }), true);
  const otherEvent = tracker({ storage, activityId: 'webinar-febrero' });
  assert.equal(otherEvent.instance.action('whatsapp', { registro }), true);
  assert.equal(new Set([...first.calls, ...reload.calls, ...otherEvent.calls].map(call => call[3].eventID)).size, 4);
});

test('malformed registration identities, page types and action names cannot become conversion events', () => {
  let identities = 0;
  const { instance, calls } = tracker({ uuid: () => { identities++; return 'instance-1234'; } });
  for (const invalid of ['', 'short', 1234, 'x'.repeat(201), 'person@example.com', 'bad identifier']) {
    assert.equal(instance.registration({ registro: invalid, qualified: true }), false);
    assert.equal(instance.confirmation({ registro: invalid, qualified: true }), false);
    assert.equal(instance.action('instagram', { registro: invalid }), false);
  }
  assert.equal(instance.pageView('person@example.com'), false);
  assert.equal(instance.registration(null), false);
  assert.equal(instance.confirmation(null), false);
  assert.equal(instance.registration({ registro }, 'private-page'), false);
  assert.equal(instance.action('toString'), false);
  assert.equal(instance.action('unknown'), false);
  assert.equal(instance.action('whatsapp', { pageType: 'private-page' }), false);
  assert.equal(calls.length, 0);
  assert.equal(identities, 0);
});

test('unavailable UUID generation safely falls back without exposing invalid identity values', () => {
  for (const uuid of [() => { throw new Error('unavailable'); }, () => 'private@example.com', () => undefined]) {
    const { instance, calls } = tracker({ uuid });
    assert.equal(instance.action('instagram'), true);
    assert.equal(instance.action('instagram'), false);
    assert.match(calls[0][3].eventID, /instance:anonymous-/);
    assert.doesNotMatch(calls[0][3].eventID, /private@example/);
  }
});

test('Google Calendar click is distinct from an ICS download and does not claim an event was saved', () => {
  const { instance, calls } = tracker();
  assert.equal(instance.action('google_calendar', { registro }), true);
  assert.equal(instance.action('google_calendar', { registro }), false);
  assert.equal(instance.action('calendar', { registro }), true);
  assert.deepEqual(calls.map(call => call[1]), ['WebinarGoogleCalendarClick', 'WebinarCalendarDownload']);
  assert.equal(calls[0][2].destination, 'google_calendar');
  assert.equal(calls[0][2].step, 'google_calendar_click');
  assert.doesNotMatch(JSON.stringify(calls), /CalendarSaved|CalendarBooked|Appointment/);
});
