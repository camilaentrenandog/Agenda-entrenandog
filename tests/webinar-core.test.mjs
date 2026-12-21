import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REGISTRATION_OPTIONS, validateRegistration, isQualifiedContext,
  createSubmissionSession, getCountdown, calendarIcs, googleCalendarUrl, googleCalendarTemplateUrl, googleMeetUrl, youtubeEmbedUrl,
} from '../webinar/core.mjs';

const validInput = {
  nombre: '  María López  ', telefono: ' +56 (9) 1234-5678 ',
  email: '  MARIA@EXAMPLE.COM ', etapa_perro: 'concern_with_help', website: '',
};
const START = '2027-01-09T15:00:00Z';
const unfold = ics => ics.replace(/\r\n[ \t]/g, '');

test('registration options preserve the four approved labels and qualified contexts', () => {
  assert.deepEqual(REGISTRATION_OPTIONS, [
    { value: 'concern_with_help', label: 'Tiene algo que me preocupa y ya busqué ayuda antes.' },
    { value: 'concern_no_help', label: 'Tiene algo que me preocupa, pero todavía no busco ayuda.' },
    { value: 'learning', label: 'Quiero aprender a entenderlo mejor, no tengo un problema puntual.' },
    { value: 'no_dog', label: 'Todavía no tengo perro.' },
  ]);
  assert.deepEqual(REGISTRATION_OPTIONS.map(option => isQualifiedContext(option.value)), [true, true, false, false]);
  assert.equal(isQualifiedContext('CONCERN_WITH_HELP'), false);
  assert.equal(isQualifiedContext('anything'), false);
});

test('validation accepts real name accents, formatted WhatsApp and all four contexts', () => {
  for (const option of REGISTRATION_OPTIONS) {
    assert.deepEqual(validateRegistration({ ...validInput, etapa_perro: option.value }), { valid: true, errors: {} });
  }
  assert.equal(validateRegistration({ ...validInput, nombre: 'N'.repeat(100) }).valid, true);
  for (const telefono of ['1234567', '+123456789012345', '+56 9 1234.5678']) {
    assert.equal(validateRegistration({ ...validInput, telefono }).valid, true);
  }
});

test('validation reports missing fields and rejects invalid lengths, phone characters and contexts', () => {
  const missing = validateRegistration();
  assert.equal(missing.valid, false);
  assert.deepEqual(Object.keys(missing.errors), ['nombre', 'telefono', 'email', 'etapa_perro']);
  assert.ok(validateRegistration({ ...validInput, nombre: 'N'.repeat(101) }).errors.nombre);
  assert.ok(validateRegistration({ ...validInput, nombre: 'María\nLópez' }).errors.nombre);
  for (const telefono of ['123456', '1234567890123456', '+56ext912345678', '56+912345678', '++56912345678', '+56/912345678']) {
    assert.ok(validateRegistration({ ...validInput, telefono }).errors.telefono, telefono);
  }
  for (const email of ['persona', 'a@@example.com', 'a b@example.com', `${'a'.repeat(243)}@example.com`]) {
    assert.ok(validateRegistration({ ...validInput, email }).errors.email, email);
  }
  assert.equal(validateRegistration({ ...validInput, email: `${'a'.repeat(242)}@example.com` }).valid, true);
  assert.ok(validateRegistration({ ...validInput, etapa_perro: 'concern' }).errors.etapa_perro);
});

test('a submission normalizes fields and preserves ID and date across equivalent retries', () => {
  let time = Date.parse('2026-12-20T20:00:00Z');
  let calls = 0;
  const session = createSubmissionSession({ activityId: 'webinar-9-enero', now: () => time, uuid: () => `submission-${++calls}` });
  time += 5000;
  const first = session.build(validInput);
  assert.deepEqual(first, {
    form_type: 'webinar', activity_id: 'webinar-9-enero', nombre: 'María López',
    telefono: '+56912345678', email: 'maria@example.com', etapa_perro: 'concern_with_help', website: '',
    submission_id: 'submission-1', submitted_at: '2026-12-20T20:00:05.000Z', ms: 5000,
  });
  first.nombre = 'caller mutation';
  time += 9000;
  const retry = session.build({ ...validInput, nombre: 'María López', email: 'maria@example.com', telefono: '+56912345678' });
  assert.equal(retry.nombre, 'María López');
  assert.equal(retry.submission_id, 'submission-1');
  assert.equal(retry.submitted_at, '2026-12-20T20:00:05.000Z');
  assert.equal(retry.ms, 14000);
  assert.equal(calls, 1);
});

test('changed normalized data gets a new pair even with a fixed or backward clock', () => {
  let time = Date.parse('2026-12-20T20:00:00Z');
  let calls = 0;
  const session = createSubmissionSession({ activityId: 'webinar-9-enero', now: () => time, uuid: () => `submission-${++calls}` });
  const first = session.build(validInput);
  const changed = session.build({ ...validInput, etapa_perro: 'learning' });
  time -= 60000;
  const third = session.build({ ...validInput, email: 'another@example.com' });
  const fourth = session.build(validInput);
  assert.equal(changed.submission_id, 'submission-2');
  assert.equal(Date.parse(changed.submitted_at), Date.parse(first.submitted_at) + 1);
  assert.equal(Date.parse(third.submitted_at), Date.parse(changed.submitted_at) + 1);
  assert.equal(Date.parse(fourth.submitted_at), Date.parse(third.submitted_at) + 1);
  assert.equal(third.ms, 0);
  assert.equal(fourth.submission_id, 'submission-4');
});

test('UUID failures or collisions fall back to distinct, backend-compatible event IDs', () => {
  const options = { activityId: 'webinar-9-enero', now: () => Date.parse(START) };
  const fallback = createSubmissionSession({ ...options, uuid: () => { throw new Error('unavailable'); } });
  const first = fallback.build(validInput);
  const second = fallback.build({ ...validInput, nombre: 'Otro nombre' });
  assert.match(first.submission_id, /^[A-Za-z0-9][A-Za-z0-9._:-]{7,199}$/);
  assert.notEqual(first.submission_id, second.submission_id);
  assert.equal(fallback.build({ ...validInput, nombre: 'Otro nombre' }).submission_id, second.submission_id);
  const collision = createSubmissionSession({ ...options, uuid: () => 'same-uuid' });
  assert.notEqual(collision.build(validInput).submission_id, collision.build({ ...validInput, website: 'bot' }).submission_id);
  assert.throws(() => createSubmissionSession({ activityId: '' }), TypeError);
  assert.throws(() => createSubmissionSession({ ...options, now: () => NaN }), TypeError);
});

test('countdown is based on the real event instant and stops at zero', () => {
  assert.deepEqual(getCountdown(START, Date.parse(START) - 90061000), { days: 1, hours: 1, minutes: 1, seconds: 1, expired: false });
  assert.deepEqual(getCountdown(START, Date.parse(START) - 1), { days: 0, hours: 0, minutes: 0, seconds: 1, expired: false });
  for (const time of [Date.parse(START), Date.parse(START) + 864000000]) {
    assert.deepEqual(getCountdown(START, time), { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true });
  }
  assert.throws(() => getCountdown('2027-01-09T15:00:00', 0), TypeError);
  assert.throws(() => getCountdown('invalid', 0), TypeError);
});

test('the default calendar is deterministic, uses UTC, and ends 90 minutes later', () => {
  const config = { title: 'Webinar Entrenandog', startIso: START, uid: 'webinar-9-enero@entrenandog.cl' };
  const ics = calendarIcs(config);
  assert.equal(ics, calendarIcs(config));
  for (const line of ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'UID:webinar-9-enero@entrenandog.cl',
    'DTSTAMP:20270109T150000Z', 'DTSTART:20270109T150000Z', 'DTEND:20270109T163000Z', 'END:VEVENT', 'END:VCALENDAR']) {
    assert.ok(ics.split('\r\n').includes(line), line);
  }
  assert.ok(ics.endsWith('\r\n'));
  assert.doesNotMatch(ics.replaceAll('\r\n', ''), /[\r\n]/);
  assert.doesNotMatch(ics, /TZID|ATTENDEE|example\.com/);
  assert.match(calendarIcs({ title: 'Otro', startIso: START }), /UID:webinar-20270109T150000Z@entrenandog\.cl/);
});

test('a second calendar escapes TEXT and folds long Unicode content by UTF-8 bytes', () => {
  const title = 'Camila, Kala; vínculo \\ aprendizaje';
  const description = 'Línea uno\r\nLínea dos; observa, comprende \\ practica. 🐕'.repeat(8);
  const ics = calendarIcs({ title, startIso: '2027-01-09T12:00:00-03:00', durationMinutes: 120,
    description, url: 'https://entrenandog.cl/webinar/', uid: 'webinar-enero-2027@entrenandog.cl' });
  assert.match(ics, /DTSTART:20270109T150000Z\r\nDTEND:20270109T170000Z/);
  const logical = unfold(ics);
  assert.ok(logical.includes('SUMMARY:Camila\\, Kala\\; vínculo \\\\ aprendizaje'));
  assert.ok(logical.includes('DESCRIPTION:Línea uno\\nLínea dos\\; observa\\, comprende \\\\ practica. 🐕'));
  assert.ok(logical.includes('URL:https://entrenandog.cl/webinar/'));
  assert.ok(ics.includes('\r\n '));
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line, 'utf8') <= 75);
  assert.equal(new TextDecoder('utf-8', { fatal: true }).decode(new TextEncoder().encode(ics)), ics);
  assert.throws(() => calendarIcs({ title: 'Evento', startIso: START, durationMinutes: 0 }), TypeError);
  assert.throws(() => calendarIcs({ title: 'Evento', startIso: START, uid: 'x\r\nATTENDEE:bad' }), TypeError);
  assert.throws(() => calendarIcs({ title: 'Evento', startIso: START, url: 'javascript:alert(1)' }), TypeError);
});

test('January 9 UTC event maps to the confirmed Santiago, Madrid and Mexico City times', () => {
  const event = new Date(START);
  for (const [timeZone, expectedHour] of [['UTC', '15'], ['America/Santiago', '12'], ['Europe/Madrid', '16'], ['America/Mexico_City', '09']]) {
    const formatter = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const parts = Object.fromEntries(formatter.formatToParts(event).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
    assert.deepEqual(parts, { day: '09', month: '01', year: '2027', hour: expectedHour, minute: '00' }, timeZone);
  }
  assert.equal(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Santiago', weekday: 'long' }).format(event), 'Saturday');
});

test('YouTube URLs and IDs produce only the canonical HTTPS privacy embed', () => {
  const id = 'aB1_cD2-eF3';
  const expected = `https://www.youtube-nocookie.com/embed/${id}`;
  for (const input of [id, ` https://youtu.be/${id}?t=30 `, `https://www.youtube.com/watch?v=${id}&feature=share`,
    `http://youtube.com/embed/${id}`, `https://m.youtube.com/shorts/${id}`, `https://youtube.com/live/${id}/`,
    `https://www.youtube-nocookie.com/embed/${id}`]) {
    assert.equal(youtubeEmbedUrl(input), expected, input);
  }
});

test('YouTube parser rejects spoofing, userinfo, unsafe schemes and ambiguous or malformed IDs', () => {
  const id = 'aB1_cD2-eF3';
  for (const input of ['', ' ', null, {}, 'short', 'aB1_cD2-eF34', `javascript:${id}`, `data:text/html,${id}`,
    `https://youtube.com.evil.test/watch?v=${id}`, `https://evil.test/youtu.be/${id}`, `https://youtube.com@evil.test/watch?v=${id}`,
    `https://evil@youtube.com/watch?v=${id}`, `https://@youtube.com/watch?v=${id}`, `https://youtube.com:444/watch?v=${id}`, `https://youtube.com./watch?v=${id}`,
    `https://youtu.be/${id}/extra`, `https://www.youtube.com/watch?v=${id}&v=otherId1234`,
    `https://youtube.com/watch?v=${id}%0A`, `https://you\ntube.com/watch?v=${id}`, `//youtube.com/watch?v=${id}`]) {
    assert.equal(youtubeEmbedUrl(input), null, String(input));
  }
});

test('Google Calendar draft preserves the class instant, Meet platform and confirmation page', () => {
  const config = { title: 'Entrenandog · La clase', startIso: START, durationMinutes: 90,
    description: 'Clase gratis con Camila y Kala.', url: 'https://entrenandog.cl/webinar/confirmacion.html' };
  const fallback = new URL(googleCalendarUrl(config));
  assert.equal(fallback.origin, 'https://calendar.google.com');
  assert.equal(fallback.pathname, '/calendar/render');
  assert.equal(fallback.searchParams.get('action'), 'TEMPLATE');
  assert.equal(fallback.searchParams.get('dates'), '20270109T150000Z/20270109T163000Z');
  assert.equal(fallback.searchParams.get('location'), 'Google Meet');
  assert.ok(fallback.searchParams.get('details').includes(config.url));
  assert.equal(fallback.searchParams.has('add'), false);
  assert.equal(googleCalendarTemplateUrl(fallback.href), fallback.href);

  const meet = 'https://meet.google.com/abc-defg-hij';
  const ready = new URL(googleCalendarUrl({ ...config, meetingUrl: meet }));
  assert.equal(ready.searchParams.get('location'), meet);
  assert.ok(ready.searchParams.get('details').includes(meet));
  const ics = calendarIcs({ ...config, location: meet, url: meet });
  assert.ok(ics.includes(`LOCATION:${meet}\r\n`));
  assert.ok(ics.includes(`URL:${meet}\r\n`));
  assert.doesNotMatch(ics, /ATTENDEE|ORGANIZER|example\.com/);
  assert.throws(() => googleCalendarUrl({ ...config, meetingUrl: 'javascript:alert(1)' }), TypeError);
  assert.throws(() => googleCalendarUrl({ ...config, url: 'http://entrenandog.cl/' }), TypeError);
});

test('server Calendar and Meet links cannot redirect to another service or add guests', () => {
  const meet = 'https://meet.google.com/abc-defg-hij';
  assert.equal(googleMeetUrl(meet), meet);
  for (const value of [undefined, '', 'http://meet.google.com/abc-defg-hij',
    'https://meet.google.com.evil.test/abc-defg-hij', 'https://meet.google.com/abc-defg-hij?authuser=person@example.com',
    'https://person@meet.google.com/abc-defg-hij', 'https://meet.google.com/not-a-real-code']) {
    assert.equal(googleMeetUrl(value), null, String(value));
  }
  const link = googleCalendarUrl({ title: 'La clase', startIso: START });
  for (const value of ['', null, link.replace('calendar.google.com', 'calendar.google.com.evil.test'),
    link.replace('https:', 'javascript:'), link.replace('https://', 'https://person@'),
    link.replace('https://', 'https://@'), link.replace('TEMPLATE', 'DELETE'),
    `${link}&add=person%40example.com`, `${link}&action=TEMPLATE`, `${link}#private`]) {
    assert.equal(googleCalendarTemplateUrl(value), null, String(value));
  }
});
