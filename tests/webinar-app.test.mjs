import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import * as core from '../webinar/core.mjs';
import * as transport from '../webinar/transport.mjs';
import * as phone from '../webinar/phone-countries.mjs';
import { createWebinarTracker } from '../webinar/tracking.mjs';
import { WEBINAR } from '../webinar/content.mjs';

// Execute the actual browser entry point, replacing only browser/network boundaries.
// This is not a rendering test: no browser, real CRM writes or Meta requests occur.
const source = (await readFile(new URL('../webinar/app.js', import.meta.url), 'utf8'))
  .replace(/^import[\s\S]*?;\n/gm, '');
const script = new vm.Script(source, { filename: 'webinar/app.js' });
const storageKey = `entrenandog-confirmation:${WEBINAR.activityId}`;
const registrationCalls = calls => calls.filter(call => call[1] === 'CompleteRegistration');

class Element {
  constructor(value = '') {
    this.value = value;
    this.children = [];
    this.attributes = new Map();
    this.listeners = new Map();
    this.textContent = '';
    this.hidden = false;
    this.disabled = false;
  }
  get options() { return this.children; }
  setAttribute(name, value) { this.attributes.set(name, value); }
  removeAttribute(name) { this.attributes.delete(name); }
  addEventListener(type, callback) {
    this.listeners.set(type, [...(this.listeners.get(type) || []), callback]);
  }
  async dispatch(type) {
    const event = { preventDefault() {}, target: this };
    for (const callback of this.listeners.get(type) || []) await callback(event);
  }
  replaceChildren(...children) { this.children = children; }
  append(...children) { this.children.push(...children); }
  focus() { this.focused = true; }
}

function memoryStorage() {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value) };
}

function loadApp({ confirmation = false, storage = memoryStorage(), calls = [],
  fetchImpl = async () => { throw new Error('Unexpected network request'); },
  pixel = (...args) => calls.push(args), mode = 'live', clipboard } = {}) {
  const elements = new Map();
  let fields;
  if (confirmation) {
    for (const id of ['#confirmation-title', '#registration-status', '.registration-fallback', '#instagram-link', '#instagram-status']) {
      elements.set(id, new Element());
    }
  } else {
    fields = { nombre: new Element('Test tutor'), telefono: new Element('9 1234 5678'),
      email: new Element('test@example.com'), etapa_perro: new Element('learning'), website: new Element('') };
    fields.etapa_perro.children = core.REGISTRATION_OPTIONS.map(option => new Element(option.value));
    const form = new Element();
    form.fields = fields;
    form.elements = { namedItem: name => fields[name] };
    elements.set('#webinar-form', form);
    elements.set('#phone-country', new Element('CL'));
    elements.set('#register-submit', new Element());
    elements.set('#form-error', new Element());
  }
  const navigations = [];
  const window = { fbq: pixel, location: { hash: '', assign: url => navigations.push(url) },
    addEventListener() {} };
  const document = { title: '', querySelector: selector => elements.get(selector) ?? null,
    querySelectorAll: () => [], createElement: () => new Element(),
    createTextNode: text => ({ textContent: text }),
    head: { append() { throw new Error('External script insertion is forbidden in this test'); } } };
  const context = vm.createContext({ ...core, ...phone,
    publicationIssues: transport.publicationIssues, whatsappGroupUrl: transport.whatsappGroupUrl,
    saveRegistration: (payload, options) => transport.saveRegistration(payload, { ...options, fetchImpl }),
    createWebinarTracker, WEBINAR: { ...WEBINAR, mode, trackingEnabled: true,
      startIso: '2050-01-09T15:00:00Z' }, document, window, sessionStorage: storage,
    FormData: class {
      constructor(form) { this.entries = Object.entries(form.fields).map(([name, field]) => [name, field.value]); }
      [Symbol.iterator]() { return this.entries[Symbol.iterator](); }
    },
    setTimeout, clearTimeout, setInterval, clearInterval, URL, Blob, navigator: { clipboard } });
  script.runInContext(context);
  return { elements, fields, calls, storage, navigations, document };
}

test('each selected stage emits one registration after the matching CRM ACK and survives confirmation/reload', async () => {
  for (const option of core.REGISTRATION_OPTIONS) {
    let acknowledge;
    let submitted;
    const response = new Promise(resolve => { acknowledge = resolve; });
    const app = loadApp({ fetchImpl: async (url, request) => {
      submitted = JSON.parse(request.body);
      return response;
    } });
    app.fields.etapa_perro.value = option.value;
    const submission = app.elements.get('#webinar-form').dispatch('submit');
    assert.equal(registrationCalls(app.calls).length, 0, 'no conversion before ACK');
    assert.equal(app.storage.getItem(storageKey), null);
    assert.deepEqual(app.navigations, []);
    acknowledge({ ok: true, json: async () => ({ ok: true, registro: submitted.submission_id, qualified: true }) });
    await submission;
    const registered = registrationCalls(app.calls);
    assert.equal(registered.length, 1);
    assert.equal(registered[0][2].etapa_perro, option.value);
    assert.equal(registered[0][2].page_type, 'registration');
    assert.equal(submitted.telefono, '+56912345678');
    assert.equal(Object.hasOwn(submitted, 'phone-country'), false);
    const receipt = JSON.parse(app.storage.getItem(storageKey));
    assert.equal(receipt.etapa_perro, option.value);
    assert.equal(Object.hasOwn(receipt, 'qualified'), false);
    assert.deepEqual(app.navigations, ['./confirmacion.html']);
    const confirmed = loadApp({ confirmation: true, storage: app.storage, calls: app.calls });
    assert.equal(confirmed.elements.get('#confirmation-title').textContent, '¡Te has registrado con éxito!');
    loadApp({ confirmation: true, storage: app.storage, calls: app.calls });
    assert.equal(registrationCalls(app.calls).length, 1, 'confirmation and reload never duplicate registration');
    assert.equal(app.calls.filter(call => call[1] === 'WebinarConfirmationViewed').length, 1);
    assert.equal(app.calls.some(call => call[1] === 'Lead'), false);
  }
});

test('failed or mismatched ACK never stores a receipt, redirects or emits a registration', async () => {
  for (const result of [{ ok: false }, { ok: true, registro: 'another-submission' }]) {
    const app = loadApp({ fetchImpl: async () => ({ ok: true, json: async () => result }) });
    await app.elements.get('#webinar-form').dispatch('submit');
    assert.equal(app.storage.getItem(storageKey), null);
    assert.equal(registrationCalls(app.calls).length, 0);
    assert.equal(app.calls.some(call => call[1] === 'Lead'), false);
    assert.deepEqual(app.navigations, []);
    assert.equal(app.elements.get('#register-submit').disabled, false);
    assert.match(app.elements.get('#form-error').textContent, /guardar tu inscripción/);
  }
});

test('changing stage or phone country sends no registration; a pasted international phone is not prefixed twice', async () => {
  let submitted;
  const app = loadApp({ fetchImpl: async (url, request) => {
    submitted = JSON.parse(request.body);
    return { ok: true, json: async () => ({ ok: true, registro: submitted.submission_id }) };
  } });
  const country = app.elements.get('#phone-country');
  assert.deepEqual(country.options.slice(0, 5).map(option => option.value), ['CL', 'AR', 'MX', 'CO', 'ES']);
  assert.match(country.options[0].textContent, /Chile.*\+56/);
  assert.ok(country.options.length > 200);
  country.value = 'AR';
  await country.dispatch('change');
  for (const option of core.REGISTRATION_OPTIONS) {
    app.fields.etapa_perro.value = option.value;
    await app.fields.etapa_perro.dispatch('change');
  }
  assert.equal(registrationCalls(app.calls).length, 0);
  assert.equal(submitted, undefined);
  app.fields.telefono.value = '+52 55 1234 5678';
  await app.elements.get('#webinar-form').dispatch('submit');
  assert.equal(submitted.telefono, '+525512345678');
  assert.equal(registrationCalls(app.calls).length, 1);
});

test('confirmation recovers a registration when its first Pixel attempt failed, retaining the exact selected stage', async () => {
  const calls = [];
  const app = loadApp({ calls, pixel: (...args) => {
    if (args[1] === 'CompleteRegistration') throw new Error('temporarily unavailable');
    calls.push(args);
  }, fetchImpl: async (url, request) => ({ ok: true,
    json: async () => ({ ok: true, registro: JSON.parse(request.body).submission_id, qualified: true }) }) });
  app.fields.etapa_perro.value = 'concern_no_help';
  await app.elements.get('#webinar-form').dispatch('submit');
  assert.equal(registrationCalls(calls).length, 0);
  assert.deepEqual(app.navigations, ['./confirmacion.html']);
  loadApp({ confirmation: true, storage: app.storage, calls });
  assert.equal(registrationCalls(calls).length, 1);
  assert.equal(registrationCalls(calls)[0][2].etapa_perro, 'concern_no_help');
  assert.equal(registrationCalls(calls)[0][2].page_type, 'confirmation');
  assert.equal(calls.some(call => call[1] === 'Lead'), false);
});

test('Pixel disables automatic collection before initialization and direct confirmation cannot claim a registration', () => {
  const app = loadApp({ confirmation: true });
  assert.deepEqual(app.calls.slice(0, 2), [
    ['set', 'autoConfig', false, WEBINAR.pixelId], ['init', WEBINAR.pixelId],
  ]);
  assert.equal(registrationCalls(app.calls).length, 0);
  assert.equal(app.calls.some(call => call[1] === 'WebinarConfirmationViewed'), false);
  assert.notEqual(app.elements.get('#confirmation-title').textContent, '¡Te has registrado con éxito!');
});

test('confirmation copies LISTO and records an Instagram click without claiming the DM was sent', async () => {
  const copied = [];
  const app = loadApp({ confirmation: true, clipboard: { writeText: async text => copied.push(text) } });
  await app.elements.get('#instagram-link').dispatch('click');
  await new Promise(setImmediate); // The UI listener intentionally does not await the clipboard promise.
  assert.deepEqual(copied, ['LISTO']);
  assert.equal(app.elements.get('#instagram-status').textContent,
    'Mensaje copiado: LISTO Abre el chat de Instagram, pégalo y pulsa Enviar.');
  const clicks = app.calls.filter(call => call[1] === 'WebinarInstagramClick');
  assert.equal(clicks.length, 1);
  assert.equal(clicks[0][2].keyword, 'LISTO');
  assert.equal(clicks[0][2].destination, 'instagram_dm');
  assert.equal(registrationCalls(app.calls).length, 0);
  assert.equal(app.calls.some(call => /MessageSent|Lead/.test(call[1])), false);
});

test('blocked or unavailable clipboard still instructs the person to send LISTO manually', async () => {
  for (const clipboard of [undefined, { writeText: async () => { throw new Error('clipboard unavailable'); } }]) {
    const app = loadApp({ confirmation: true, clipboard });
    await app.elements.get('#instagram-link').dispatch('click');
    await new Promise(setImmediate);
    assert.equal(app.elements.get('#instagram-status').textContent,
      'En el chat de @entre.nandog, escribe LISTO y pulsa Enviar.');
    assert.equal(app.calls.filter(call => call[1] === 'WebinarInstagramClick').length, 1);
    assert.equal(registrationCalls(app.calls).length, 0);
  }
});
