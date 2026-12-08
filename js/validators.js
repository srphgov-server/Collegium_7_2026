import { APP_CONFIG, FIELD_OPTIONS } from './config.js';

const NAME_MAX_LENGTH = 100;
const COUNCIL_MAX_LENGTH = 50;
const ORG_NAME_MAX_LENGTH = 150;
const OTHER_MAX_LENGTH = 500;
const MIN_DOB = '1900-01-01';

/**
 * Formats a Date object as local YYYY-MM-DD without timezone drift.
 * @param {Date} date
 * @returns {string}
 */
export function toIsoDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Normalizes raw form or imported registration fields into canonical schema keys.
 * @param {Record<string, unknown>} raw
 * @returns {Record<string, string>}
 */
export function normalizeRegistrationInput(raw = {}) {
  const str = (val) => (val === null || val === undefined ? '' : String(val).trim());

  let role = str(raw.role);
  if (role.toLowerCase() === 'profesor') {
    role = 'Professor';
  }

  let cert = str(raw.medical_certificate ?? raw.medical_license);
  if (cert.toLowerCase() === 'have') {
    cert = 'Have';
  } else if (cert.toLowerCase() === 'no have') {
    cert = 'No have';
  }

  const dob = str(raw.date_of_birth ?? raw.date_of_birst);
  const rawCouncil = str(raw.medical_council_number ?? raw['medical _council_number']);
  const councilNumber = cert === 'Have' ? rawCouncil : '';
  const organization = str(raw.organization);
  const rawOrgName = str(raw.organization_name);
  const organizationName = organization === 'Private Hospital' ? rawOrgName : '';

  return {
    first_name: str(raw.first_name),
    last_name: str(raw.last_name),
    date_of_birth: dob,
    role,
    gender: str(raw.gender),
    medical_certificate: cert,
    medical_council_number: councilNumber,
    organization,
    organization_name: organizationName,
    phone_number: str(raw.phone_number),
    other: str(raw.other),
  };
}

/**
 * Checks whether a YYYY-MM-DD string represents an actual calendar date.
 * @param {string} dateStr
 * @returns {boolean}
 */
export function isValidCalendarDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

/**
 * Validates normalized registration input against all schema and conditional rules.
 * @param {Record<string, unknown>} raw
 * @param {Date} [referenceDate]
 * @returns {{ valid: boolean, data: Record<string, string>, errors: Record<string, string> }}
 */
export function validateRegistration(raw, referenceDate = new Date()) {
  const data = normalizeRegistrationInput(raw);
  const errors = {};
  const errorCodes = {};
  const todayIso = toIsoDateString(referenceDate);

  const setError = (field, code, message) => {
    errors[field] = message;
    errorCodes[field] = code;
  };

  if (!data.first_name) {
    setError('first_name', 'first_name_required', 'First name is required.');
  } else if (data.first_name.length > NAME_MAX_LENGTH) {
    setError(
      'first_name',
      'first_name_max',
      `First name must be ${NAME_MAX_LENGTH} characters or fewer.`
    );
  }

  if (!data.last_name) {
    setError('last_name', 'last_name_required', 'Last name is required.');
  } else if (data.last_name.length > NAME_MAX_LENGTH) {
    setError(
      'last_name',
      'last_name_max',
      `Last name must be ${NAME_MAX_LENGTH} characters or fewer.`
    );
  }

  if (!data.date_of_birth) {
    setError('date_of_birth', 'dob_required', 'Date of birth is required.');
  } else if (!isValidCalendarDate(data.date_of_birth)) {
    setError('date_of_birth', 'dob_invalid', 'Enter a valid calendar date (YYYY-MM-DD).');
  } else if (data.date_of_birth < MIN_DOB) {
    setError(
      'date_of_birth',
      'dob_min',
      `Date of birth must be on or after ${MIN_DOB}.`
    );
  } else if (data.date_of_birth > todayIso) {
    setError('date_of_birth', 'dob_future', 'Date of birth cannot be in the future.');
  }

  if (!FIELD_OPTIONS.roles.includes(data.role)) {
    setError('role', 'role_invalid', 'Please select a valid role.');
  }

  if (!FIELD_OPTIONS.genders.includes(data.gender)) {
    setError('gender', 'gender_invalid', 'Please select a valid gender.');
  }

  if (!FIELD_OPTIONS.medicalCertificates.includes(data.medical_certificate)) {
    setError(
      'medical_certificate',
      'cert_invalid',
      'Please select medical license status.'
    );
  }

  if (data.medical_certificate === 'Have') {
    if (!data.medical_council_number) {
      setError(
        'medical_council_number',
        'council_required',
        'Medical council number is required when Medical License is "Have".'
      );
    } else if (data.medical_council_number.length < 2 || data.medical_council_number.length > COUNCIL_MAX_LENGTH) {
      setError(
        'medical_council_number',
        'council_length',
        `Medical council number must be 2–${COUNCIL_MAX_LENGTH} characters.`
      );
    } else if (!/^[A-Za-z0-9\-/.\s]+$/.test(data.medical_council_number)) {
      setError(
        'medical_council_number',
        'council_format',
        'Medical council number may contain letters, numbers, spaces, hyphens, slashes, or dots.'
      );
    }
  }

  if (!FIELD_OPTIONS.organizations.includes(data.organization)) {
    setError('organization', 'org_invalid', 'Please select an organization.');
  }

  if (data.organization === 'Private Hospital') {
    if (!data.organization_name) {
      setError(
        'organization_name',
        'org_name_required',
        'Organization name is required when Organization is "Private Hospital".'
      );
    } else if (data.organization_name.length < 2 || data.organization_name.length > ORG_NAME_MAX_LENGTH) {
      setError(
        'organization_name',
        'org_name_length',
        `Organization name must be 2–${ORG_NAME_MAX_LENGTH} characters.`
      );
    }
  }

  if (!data.phone_number) {
    setError('phone_number', 'phone_required', 'Phone number is required.');
  } else if (!/^[+\d\s\-().]+$/.test(data.phone_number)) {
    setError('phone_number', 'phone_chars', 'Phone number contains invalid characters.');
  } else {
    const digits = data.phone_number.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      setError(
        'phone_number',
        'phone_digits',
        'Phone number must contain between 7 and 15 digits.'
      );
    }
  }

  if (data.other.length > OTHER_MAX_LENGTH) {
    setError(
      'other',
      'other_max',
      `Additional notes must be ${OTHER_MAX_LENGTH} characters or fewer.`
    );
  }

  return {
    valid: Object.keys(errors).length === 0,
    data,
    errors,
    errorCodes,
  };
}

/**
 * Generates the next sequential registration ID (e.g. REG-0001) without reusing deleted gaps.
 * @param {Array<{ id?: string }>} existingRecords
 * @param {string} [prefix]
 * @returns {string}
 */
export function generateNextId(existingRecords = [], prefix = APP_CONFIG.idPrefix) {
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`^${escaped}-(\\d+)$`, 'i');
  let maxNumber = 0;

  for (const record of existingRecords) {
    const match = pattern.exec(String(record?.id || '').trim());
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  }

  return `${prefix}-${String(maxNumber + 1).padStart(4, '0')}`;
}

/**
 * Normalizes a phone string to digits for duplicate comparison.
 * Strips Cambodian +855 leading country code to compare with local 0-prefixed form.
 * @param {string} phone
 * @returns {string}
 */
export function normalizePhoneForComparison(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('855') && digits.length >= 11) {
    return `0${digits.slice(3)}`;
  }
  return digits;
}

/**
 * Checks whether a candidate registration matches an existing phone or identity record.
 * @param {Record<string, string>} candidate
 * @param {Array<Record<string, string>>} existingRecords
 * @param {string | null} [excludeId]
 * @returns {{ match: Record<string, string>, reason: 'phone' | 'identity' } | null}
 */
export function findPotentialDuplicate(candidate, existingRecords = [], excludeId = null) {
  const targetPhone = normalizePhoneForComparison(candidate.phone_number);
  const targetFirst = String(candidate.first_name || '').trim().toLowerCase();
  const targetLast = String(candidate.last_name || '').trim().toLowerCase();
  const targetDob = String(candidate.date_of_birth || '').trim();

  for (const existing of existingRecords) {
    if (excludeId && existing.id === excludeId) {
      continue;
    }
    const existingPhone = normalizePhoneForComparison(existing.phone_number);
    if (targetPhone && existingPhone && targetPhone === existingPhone) {
      return { match: existing, reason: 'phone' };
    }
    if (
      targetFirst &&
      targetLast &&
      targetDob &&
      String(existing.first_name || '').trim().toLowerCase() === targetFirst &&
      String(existing.last_name || '').trim().toLowerCase() === targetLast &&
      String(existing.date_of_birth || '').trim() === targetDob
    ) {
      return { match: existing, reason: 'identity' };
    }
  }

  return null;
}

/**
 * Computes age in whole years from a YYYY-MM-DD date string.
 * @param {string} dobStr
 * @param {Date} [referenceDate]
 * @returns {number | null}
 */
export function calculateAge(dobStr, referenceDate = new Date()) {
  if (!isValidCalendarDate(dobStr)) {
    return null;
  }
  const [year, month, day] = dobStr.split('-').map(Number);
  let age = referenceDate.getFullYear() - year;
  const monthDiff = referenceDate.getMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < day)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

/**
 * Formats YYYY-MM-DD as DD MMM YYYY for display.
 * @param {string} dobStr
 * @returns {string}
 */
export function formatDateDisplay(dobStr, lang = 'en') {
  if (!isValidCalendarDate(dobStr)) {
    return dobStr || '—';
  }
  const [year, month, day] = dobStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const intlLocale = lang === 'km' ? 'km-KH-u-nu-latn' : 'en-GB';
  return new Intl.DateTimeFormat(intlLocale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Formats an ISO timestamp into a readable local date & time string.
 * @param {string} isoStr
 * @param {'en' | 'km'} [lang]
 * @returns {string}
 */
export function formatTimestampDisplay(isoStr, lang = 'en') {
  if (!isoStr) {
    return '—';
  }
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) {
    return isoStr;
  }
  const intlLocale = lang === 'km' ? 'km-KH-u-nu-latn' : 'en-GB';
  return new Intl.DateTimeFormat(intlLocale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}
