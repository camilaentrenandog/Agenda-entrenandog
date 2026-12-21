import test from 'node:test';
import assert from 'node:assert/strict';
import { phoneCountryOptions, dialCodeForCountry, buildInternationalPhone } from '../webinar/phone-countries.mjs';
import { createSubmissionSession, validateRegistration } from '../webinar/core.mjs';

const registration = { nombre: 'María', email: 'maria@example.com', etapa_perro: 'learning' };

test('country choices prioritize the five webinar countries and support shared calling codes', () => {
  const choices = phoneCountryOptions();
  assert.equal(choices.length, 245);
  assert.deepEqual(choices.slice(0, 5).map(({ iso2 }) => iso2), ['CL', 'AR', 'MX', 'CO', 'ES']);
  assert.deepEqual(choices.slice(0, 5).map(({ dialCode }) => dialCode), ['56', '54', '52', '57', '34']);
  assert.equal(new Set(choices.map(({ iso2 }) => iso2)).size, choices.length);
  assert.match(choices[0].label, /🇨🇱 Chile \(\+56\)/);
  assert.equal(dialCodeForCountry('US'), '1');
  assert.equal(dialCodeForCountry('CA'), '1');
  assert.equal(dialCodeForCountry('GB'), '44');
  assert.equal(dialCodeForCountry(''), '');
  assert.equal(dialCodeForCountry('constructor'), '');
});

test('national number receives the selected dial code before CRM normalization', () => {
  for (const [iso2, number, expected] of [
    ['CL', '9 1234 5678', '+56912345678'],
    ['AR', '9 11 2345 6789', '+5491123456789'],
    ['MX', '55 1234 5678', '+525512345678'],
    ['CO', '300 123 4567', '+573001234567'],
    ['ES', '612 345 678', '+34612345678'],
  ]) {
    const result = buildInternationalPhone(number, dialCodeForCountry(iso2));
    assert.equal(result.error, '');
    const input = { ...registration, telefono: result.telefono };
    assert.equal(validateRegistration(input).valid, true);
    assert.equal(createSubmissionSession({ activityId: 'webinar' }).build(input).telefono, expected);
  }
});

test('pasted international numbers preserve their own code despite the selector', () => {
  for (const dialCode of ['56', '54', '']) {
    assert.deepEqual(buildInternationalPhone('  +34 612 345 678  ', dialCode), {
      telefono: '+34 612 345 678', error: '',
    });
  }
});

test('Other country requires an international +number and blank input stays invalid', () => {
  assert.match(buildInternationalPhone('612345678', '').error, /número completo con \+/);
  const empty = buildInternationalPhone('', '56');
  assert.deepEqual(empty, { telefono: '', error: '' });
  assert.ok(validateRegistration({ ...registration, telefono: empty.telefono }).errors.telefono);
});

test('invalid codes, characters and excessive combined length are rejected', () => {
  for (const code of ['056', '1234', '+56', 'abc', 56]) {
    assert.match(buildInternationalPhone('912345678', code).error, /código de país válido/);
  }
  for (const raw of ['123456789012345', '9 ext123456', '++56912345678']) {
    const result = buildInternationalPhone(raw, '56');
    assert.ok(validateRegistration({ ...registration, telefono: result.telefono }).errors.telefono);
  }
});
