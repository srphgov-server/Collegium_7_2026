import test from 'node:test';
import assert from 'node:assert/strict';

import { APP_CONFIG, FIELD_OPTIONS, REGISTRATION_COLUMNS } from '../js/config.js';
import {
  calculateAge,
  findPotentialDuplicate,
  formatDateDisplay,
  generateNextId,
  normalizeRegistrationInput,
  validateRegistration,
} from '../js/validators.js';
import { escapeCsvCell, recordsToCsv, recordsToJson } from '../js/export.js';

const REFERENCE_DATE = new Date('2026-12-05T10:00:00Z');

function makeValidRecord(overrides = {}) {
  return {
    first_name: 'Sokha',
    last_name: 'Chan',
    date_of_birth: '1990-05-14',
    role: 'Doctor',
    gender: 'Female',
    medical_certificate: 'Have',
    medical_council_number: 'MC-2026-881',
    organization: 'Siem Reap Referral Hospital',
    phone_number: '012 345 678',
    other: 'Internal Medicine',
    ...overrides,
  };
}

test('schema constants match expected dropdown options and columns', () => {
  assert.deepEqual(FIELD_OPTIONS.roles, [
    'Doctor',
    'Specialist Doctor',
    'Professor',
    'Nurse',
    'Employee',
  ]);
  assert.deepEqual(FIELD_OPTIONS.genders, ['Male', 'Female']);
  assert.deepEqual(FIELD_OPTIONS.medicalCertificates, ['Have', 'No have']);
  assert.deepEqual(FIELD_OPTIONS.organizations, [
    'Siem Reap Referral Hospital',
    'Private Hospital',
  ]);
  assert.equal(REGISTRATION_COLUMNS[0], 'id');
  assert.ok(REGISTRATION_COLUMNS.includes('medical_council_number'));
  assert.ok(REGISTRATION_COLUMNS.includes('organization_name'));
});

test('validateRegistration accepts complete record when medical_certificate is Have', () => {
  const result = validateRegistration(makeValidRecord(), REFERENCE_DATE);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.data.medical_council_number, 'MC-2026-881');
});

test('validateRegistration requires medical_council_number when medical_certificate is Have', () => {
  const result = validateRegistration(
    makeValidRecord({ medical_certificate: 'Have', medical_council_number: '   ' }),
    REFERENCE_DATE
  );
  assert.equal(result.valid, false);
  assert.ok(result.errors.medical_council_number);
  assert.ok(result.errors.medical_council_number.includes('Medical License'));
});

test('normalizeRegistrationInput accepts medical_license alias into medical_certificate', () => {
  const normalized = normalizeRegistrationInput({
    ...makeValidRecord(),
    medical_certificate: undefined,
    medical_license: 'have',
  });
  assert.equal(normalized.medical_certificate, 'Have');
});

test('validateRegistration does not require and clears medical_council_number when No have', () => {
  const result = validateRegistration(
    makeValidRecord({
      medical_certificate: 'No have',
      medical_council_number: 'STALE-999',
    }),
    REFERENCE_DATE
  );
  assert.equal(result.valid, true);
  assert.equal(result.data.medical_council_number, '');
});

test('validateRegistration requires organization_name when organization is Private Hospital and clears otherwise', () => {
  const missingOrgName = validateRegistration(
    makeValidRecord({ organization: 'Private Hospital', organization_name: '  ' }),
    REFERENCE_DATE
  );
  assert.equal(missingOrgName.valid, false);
  assert.equal(missingOrgName.errorCodes.organization_name, 'org_name_required');

  const validPrivate = validateRegistration(
    makeValidRecord({
      organization: 'Private Hospital',
      organization_name: 'Neak Tep Hospital',
    }),
    REFERENCE_DATE
  );
  assert.equal(validPrivate.valid, true);
  assert.equal(validPrivate.data.organization_name, 'Neak Tep Hospital');

  const clearedReferral = validateRegistration(
    makeValidRecord({
      organization: 'Siem Reap Referral Hospital',
      organization_name: 'SHOULD-BE-CLEARED',
    }),
    REFERENCE_DATE
  );
  assert.equal(clearedReferral.valid, true);
  assert.equal(clearedReferral.data.organization_name, '');
});

test('normalizeRegistrationInput maps legacy field variants cleanly', () => {
  const normalized = normalizeRegistrationInput({
    first_name: '  Dara ',
    last_name: ' Pov ',
    date_of_birst: '1985-11-20',
    role: 'Profesor',
    gender: 'Male',
    medical_certificate: 'have',
    'medical _council_number': ' MC-445 ',
    organization: 'Private Hospital',
    phone_number: '+855 12 999 888',
  });

  assert.equal(normalized.first_name, 'Dara');
  assert.equal(normalized.date_of_birth, '1985-11-20');
  assert.equal(normalized.role, 'Professor');
  assert.equal(normalized.medical_certificate, 'Have');
  assert.equal(normalized.medical_council_number, 'MC-445');
});

test('validateRegistration rejects invalid calendar dates, future dates, and bad phone numbers', () => {
  const badCalendar = validateRegistration(
    makeValidRecord({ date_of_birth: '2025-02-30' }),
    REFERENCE_DATE
  );
  assert.equal(badCalendar.valid, false);
  assert.ok(badCalendar.errors.date_of_birth);

  const futureDob = validateRegistration(
    makeValidRecord({ date_of_birth: '2027-01-01' }),
    REFERENCE_DATE
  );
  assert.equal(futureDob.valid, false);
  assert.ok(futureDob.errors.date_of_birth);

  const shortPhone = validateRegistration(
    makeValidRecord({ phone_number: '12345' }),
    REFERENCE_DATE
  );
  assert.equal(shortPhone.valid, false);
  assert.ok(shortPhone.errors.phone_number);
});

test('generateNextId increments monotonically without reusing deleted gaps', () => {
  assert.equal(generateNextId([], APP_CONFIG.idPrefix), 'REG-0001');
  assert.equal(
    generateNextId([{ id: 'REG-0001' }, { id: 'REG-0004' }, { id: 'REG-0002' }]),
    'REG-0005'
  );
});

test('findPotentialDuplicate detects matching Cambodian phone formats and identity while respecting excludeId', () => {
  const existing = [
    {
      id: 'REG-0001',
      first_name: 'Sokha',
      last_name: 'Chan',
      date_of_birth: '1990-05-14',
      phone_number: '012 345 678',
    },
  ];

  const dupByPhone = findPotentialDuplicate(
    makeValidRecord({ first_name: 'Other', phone_number: '+855 12 345 678' }),
    existing
  );
  assert.equal(dupByPhone?.reason, 'phone');

  const dupByIdentity = findPotentialDuplicate(
    makeValidRecord({ phone_number: '099 111 222' }),
    existing
  );
  assert.equal(dupByIdentity?.reason, 'identity');

  const excludedSelf = findPotentialDuplicate(makeValidRecord(), existing, 'REG-0001');
  assert.equal(excludedSelf, null);
});

test('calculateAge and formatDateDisplay compute expected results', () => {
  assert.equal(calculateAge('1990-05-14', REFERENCE_DATE), 36);
  assert.equal(calculateAge('1990-12-20', REFERENCE_DATE), 35);
  assert.equal(formatDateDisplay('1990-05-14'), '14 May 1990');
});

test('CSV and JSON export produce RFC-4180 escaped output with UTF-8 BOM', () => {
  const records = [
    {
      id: 'REG-0001',
      ...makeValidRecord({ other: 'Ward A, "Room 2"' }),
      created_at: '2026-12-05T12:00:00Z',
      updated_at: '2026-12-05T12:00:00Z',
    },
  ];
  const csv = recordsToCsv(records);
  assert.ok(csv.startsWith('\uFEFFid,first_name,last_name,'));
  assert.ok(csv.includes('"Ward A, ""Room 2"""'));
  assert.equal(escapeCsvCell('plain'), 'plain');

  const parsedJson = JSON.parse(recordsToJson(records));
  assert.equal(parsedJson.length, 1);
  assert.equal(parsedJson[0].id, 'REG-0001');
});
