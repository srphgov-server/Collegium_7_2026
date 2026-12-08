import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { FIELD_OPTIONS } from '../js/config.js';
import {
  TRANSLATIONS,
  getCurrentLanguage,
  normalizeLanguage,
  setCurrentLanguage,
  t,
  translateOption,
  translateValidationError,
} from '../js/i18n.js';
import { formatDateDisplay, validateRegistration } from '../js/validators.js';

function collectLeafKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectLeafKeys(v, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

test('English and Khmer translation dictionaries have identical keys', () => {
  const enKeys = collectLeafKeys(TRANSLATIONS.en);
  const kmKeys = collectLeafKeys(TRANSLATIONS.km);
  assert.deepEqual(kmKeys, enKeys);
});

test('every canonical schema option has both English and Khmer labels', () => {
  const mapping = [
    ['role', FIELD_OPTIONS.roles],
    ['gender', FIELD_OPTIONS.genders],
    ['medical_certificate', FIELD_OPTIONS.medicalCertificates],
    ['organization', FIELD_OPTIONS.organizations],
  ];

  for (const [fieldKey, options] of mapping) {
    for (const val of options) {
      const enLabel = translateOption(fieldKey, val, 'en');
      const kmLabel = translateOption(fieldKey, val, 'km');
      assert.ok(enLabel && enLabel !== '—', `Missing EN label for ${fieldKey}:${val}`);
      assert.ok(kmLabel && kmLabel !== '—', `Missing KM label for ${fieldKey}:${val}`);
      assert.notEqual(kmLabel, enLabel, `Expected Khmer translation for ${fieldKey}:${val}`);
    }
  }
});

test('all validation errorCodes translate cleanly to both English and Khmer', () => {
  const invalidCases = [
    {},
    {
      first_name: 'A'.repeat(101),
      last_name: 'B'.repeat(101),
      date_of_birth: '2025-02-30',
      role: 'Unknown',
      gender: 'Unknown',
      medical_certificate: 'Have',
      medical_council_number: '',
      organization: 'Unknown',
      phone_number: '123',
      other: 'X'.repeat(501),
    },
    {
      first_name: 'Sokha',
      last_name: 'Chan',
      date_of_birth: '1899-01-01',
      role: 'Doctor',
      gender: 'Female',
      medical_certificate: 'Have',
      medical_council_number: 'A',
      organization: 'Private Hospital',
      organization_name: '',
      phone_number: 'abc12345',
    },
    {
      first_name: 'Sokha',
      last_name: 'Chan',
      date_of_birth: '2099-01-01',
      role: 'Doctor',
      gender: 'Female',
      medical_certificate: 'Have',
      medical_council_number: 'MC@INVALID',
      organization: 'Private Hospital',
      organization_name: 'X',
      phone_number: '012 345 678',
    },
  ];

  for (const sample of invalidCases) {
    const res = validateRegistration(sample, new Date('2026-12-07T00:00:00Z'));
    assert.equal(res.valid, false);
    for (const [field, code] of Object.entries(res.errorCodes)) {
      const enMsg = translateValidationError(code, res.errors[field], 'en');
      const kmMsg = translateValidationError(code, res.errors[field], 'km');
      assert.ok(enMsg.length > 0, `Missing EN error text for ${code}`);
      assert.ok(kmMsg.length > 0, `Missing KM error text for ${code}`);
      assert.notEqual(kmMsg, enMsg, `Expected Khmer error text for ${code}`);
    }
  }
});

test('all data-i18n attributes in index.html and ui.js exist in both locales', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const uiJs = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8');

  const attrRegex = /data-(?:i18n(?:-html|-placeholder|-title)?|form-i18n|form-ph)=["']([^"']+)["']/g;
  const missing = [];

  for (const src of [html, uiJs]) {
    let match;
    while ((match = attrRegex.exec(src)) !== null) {
      const key = match[1];
      if (typeof TRANSLATIONS.en[key] !== 'string') {
        missing.push(`en:${key}`);
      }
      if (typeof TRANSLATIONS.km[key] !== 'string') {
        missing.push(`km:${key}`);
      }
    }
  }

  assert.deepEqual(missing, []);
});

test('language switching helper, interpolation, and Khmer date formatting work properly', () => {
  assert.equal(normalizeLanguage('km'), 'km');
  assert.equal(normalizeLanguage('fr'), 'en');

  assert.equal(t('fieldMedCert', {}, 'en'), 'Medical License');
  assert.equal(t('thMedCert', {}, 'en'), 'Medical License');
  assert.equal(t('analyticsCertTitle', {}, 'en'), 'Medical License Status');
  assert.equal(t('fieldMedCert', {}, 'km'), 'អាជ្ញាបណ្ណវេជ្ជសាស្ត្រ');

  setCurrentLanguage('km');
  assert.equal(getCurrentLanguage(), 'km');
  assert.equal(t('toastUpdatedMsg', { id: 'REG-0007' }), 'ទិន្នន័យ REG-0007 ត្រូវបានកែប្រែដោយជោគជ័យ។');

  const kmDate = formatDateDisplay('1990-05-14', 'km');
  assert.ok(kmDate.includes('1990') && kmDate !== '14 May 1990');

  setCurrentLanguage('en');
  assert.equal(getCurrentLanguage(), 'en');
  assert.equal(formatDateDisplay('1990-05-14', 'en'), '14 May 1990');
});
