import test from 'node:test';
import assert from 'node:assert/strict';
import { publicationIssues, saveRegistration, whatsappGroupUrl, whatsappChatUrl } from '../webinar/transport.mjs';
import { WEBINAR } from '../webinar/content.mjs';

const endpoint = 'https://script.google.com/macros/s/test-script-id/exec';
const payload = { submission_id: 'submission-123', email: 'person@example.com' };
const ok = result => ({ ok: true, json: async () => result });

test('publication requires the confirmation video and a group invitation distinct from the contact chat', () => {
  assert.equal(WEBINAR.mode, 'preview');
  assert.equal(WEBINAR.trackingEnabled, false);
  assert.equal(Object.hasOwn(WEBINAR, 'registrationVideo'), false);
  assert.deepEqual(publicationIssues(WEBINAR), []);
  assert.deepEqual(publicationIssues({ ...WEBINAR, confirmationVideo: '', whatsappGroupUrl: '' }),
    ['video de confirmación', 'grupo de WhatsApp']);
  assert.deepEqual(publicationIssues({ ...WEBINAR, confirmationVideo: 'aB1_cD2-eF3',
    whatsappGroupUrl: 'https://chat.whatsapp.com/abcdefghijklmnopqrstuv' }), []);
  assert.deepEqual(publicationIssues({ ...WEBINAR, confirmationVideo: 'aB1_cD2-eF3',
    whatsappGroupUrl: WEBINAR.whatsappUrl }), ['grupo de WhatsApp']);
});

test('WhatsApp group addresses accept only a real HTTPS group link shape', () => {
  const url = 'https://chat.whatsapp.com/abcdefghijklmnopqrstuv';
  assert.equal(whatsappGroupUrl(url), url);
  for (const input of ['', 'https://wa.me/56912345678', 'javascript:alert(1)',
    'https://chat.whatsapp.com.evil.test/abcdefghijklmnopqrstuv',
    'https://@chat.whatsapp.com/abcdefghijklmnopqrstuv',
    'https://person@chat.whatsapp.com/abcdefghijklmnopqrstuv',
    'https://chat.whatsapp.com/short', 'http://chat.whatsapp.com/abcdefghijklmnopqrstuv']) {
    assert.equal(whatsappGroupUrl(input), null, input);
  }
});

test('the business contact remains separate from the group invitation with a neutral draft', () => {
  const parsed = new URL(whatsappChatUrl(WEBINAR.whatsappUrl));
  assert.equal(parsed.hostname, 'wa.me');
  assert.equal(parsed.pathname, '/56982091817');
  assert.equal(parsed.searchParams.get('text'), 'Hola, quiero recibir la información de la clase de Entrenandog del 9 de enero.');
  assert.equal(whatsappChatUrl('https://wa.me/56982091817'), 'https://wa.me/56982091817');
  for (const value of ['', 'http://wa.me/56982091817', 'https://wa.me.evil.test/56982091817',
    'https://person@wa.me/56982091817', 'https://@wa.me/56982091817', 'https://wa.me/+56982091817',
    'https://wa.me/056982091817', 'https://wa.me/123', 'https://wa.me/56982091817?text=a&text=b',
    'https://wa.me/56982091817?email=person@example.com']) assert.equal(whatsappChatUrl(value), null, value);
});

test('a saved acknowledgment must match the stable submitted ID, including a recovered duplicate', async () => {
  const requests = [];
  const fetchImpl = async (url, options) => {
    requests.push({ url, options });
    return ok({ ok: true, registro: payload.submission_id, qualified: true, duplicate: true });
  };
  const saved = await saveRegistration(payload, { endpoint, fetchImpl });
  assert.deepEqual(saved, { registro: payload.submission_id, qualified: true, duplicate: true });
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, endpoint);
  assert.equal(requests[0].options.method, 'POST');
  assert.equal(requests[0].options.credentials, 'omit');
  assert.equal(requests[0].options.headers['Content-Type'], 'text/plain;charset=UTF-8');
  assert.deepEqual(JSON.parse(requests[0].options.body), payload);
});

test('HTTP 200, a swallowed honeypot, a server validation failure or a wrong ID cannot become success', async () => {
  for (const result of [{}, { ok: true }, { ok: false, error: 'No guardado' },
    { ok: true, registro: 'another-submission' }]) {
    await assert.rejects(saveRegistration(payload, { endpoint, fetchImpl: async () => ok(result) }));
  }
  await assert.rejects(saveRegistration(payload, { endpoint, fetchImpl: async () => ({ ok: false }) }));
  await assert.rejects(saveRegistration(payload, { endpoint, fetchImpl: async () => ({ ok: true,
    json: async () => { throw new SyntaxError(); } }) }));
  const saved = await saveRegistration(payload, { endpoint,
    fetchImpl: async () => ok({ ok: true, registro: payload.submission_id, qualified: 'true' }) });
  assert.equal(saved.qualified, false);
});

test('bad endpoint never sends personal data, and network failure remains retryable', async () => {
  let calls = 0;
  await assert.rejects(saveRegistration(payload, { endpoint: 'https://evil.test/exec', fetchImpl: async () => { calls++; } }));
  assert.equal(calls, 0);
  await assert.rejects(saveRegistration(payload, { endpoint, fetchImpl: async () => { throw new TypeError('offline'); } }), /conexión/);
  await assert.rejects(saveRegistration(payload, { endpoint, timeoutMs: 5, fetchImpl: async (url, { signal }) =>
    new Promise((resolve, reject) => signal.addEventListener('abort', () => {
      const error = new Error(); error.name = 'AbortError'; reject(error);
    }, { once: true })) }), /Pulsa de nuevo/);
});

test('automation acknowledgment preserves only validated meeting, calendar and email status fields', async () => {
  const meeting_url = 'https://meet.google.com/abc-defg-hij';
  const google_calendar_url = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=La+clase&dates=20270109T150000Z%2F20270109T163000Z&location=Google+Meet';
  const receipt = await saveRegistration(payload, { endpoint, fetchImpl: async () => ok({
    ok: true, registro: payload.submission_id, qualified: true, meeting_url, google_calendar_url,
    email_status: 'queued', email: payload.email, nombre: 'Private name', token: 'private-token',
  }) });
  assert.deepEqual(receipt, { registro: payload.submission_id, qualified: true, duplicate: false,
    meeting_url, google_calendar_url, email_status: 'queued' });
  assert.doesNotMatch(JSON.stringify(receipt), /person@example|Private name|private-token/);
  const invalid = await saveRegistration(payload, { endpoint, fetchImpl: async () => ok({
    ok: true, registro: payload.submission_id, meeting_url: 'https://evil.test/meeting',
    google_calendar_url: `${google_calendar_url}&add=private%40example.com`, email_status: true,
  }) });
  assert.deepEqual(invalid, { registro: payload.submission_id, qualified: false, duplicate: false });
});
