/**
 * Collegium 7 2026 - Google Apps Script Backend for Google Sheets Database
 *
 * Deployment Instructions:
 * 1. Create a Google Sheet (e.g., "Collegium 7 2026 Registrations").
 * 2. Open Extensions -> Apps Script.
 * 3. Replace the default code in Code.gs with this entire file and save.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 * 5. Set "Execute as": Me, and "Who has access": Anyone.
 * 6. Click Deploy, authorize permissions, and copy the Web App URL (/exec).
 * 7. Paste the Web App URL into `APP_CONFIG.googleScriptUrl` in `js/config.js`.
 */

const SHEET_NAME = 'Registrations';
const ID_PREFIX = 'REG';
const HEADERS = [
  'id',
  'first_name',
  'last_name',
  'date_of_birth',
  'role',
  'gender',
  'medical_certificate',
  'medical_council_number',
  'organization',
  'organization_name',
  'phone_number',
  'other',
  'created_at',
  'updated_at',
];

const VALID_ROLES = ['Doctor', 'Specialist Doctor', 'Professor', 'Nurse', 'Employee'];
const VALID_GENDERS = ['Male', 'Female'];
const VALID_CERTIFICATES = ['Have', 'No have'];
const VALID_ORGANIZATIONS = ['Siem Reap Referral Hospital', 'Private Hospital'];

/**
 * Adds a custom helper menu when the spreadsheet is opened directly.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Registration DB')
    .addItem('Initialize / Format Sheet', 'initializeSheetMenu')
    .addToUi();
}

function initializeSheetMenu() {
  const sheet = ensureSheet_();
  SpreadsheetApp.getUi().alert(
    'Ready: "' + sheet.getName() + '" sheet has ' + Math.max(0, sheet.getLastRow() - 1) + ' record(s).'
  );
}

/**
 * Handles GET requests: health check, list all records, or get single record by ID.
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = String(params.action || 'health').toLowerCase();
    const sheet = ensureSheet_();

    if (action === 'health') {
      return jsonResponse_({
        ok: true,
        service: 'Collegium 7 Registration API',
        sheetName: sheet.getName(),
        headers: HEADERS,
        totalRecords: Math.max(0, sheet.getLastRow() - 1),
        timestamp: new Date().toISOString(),
      });
    }

    if (action === 'list') {
      const records = readAllRecords_(sheet);
      return jsonResponse_({
        ok: true,
        records: records,
        total: records.length,
        timestamp: new Date().toISOString(),
      });
    }

    if (action === 'get') {
      const targetId = String(params.id || '').trim();
      if (!targetId) {
        return jsonResponse_({ ok: false, error: 'Missing required parameter: id' });
      }
      const records = readAllRecords_(sheet);
      const found = records.find(function (row) {
        return row.id === targetId;
      });
      if (!found) {
        return jsonResponse_({ ok: false, error: 'Record not found: ' + targetId });
      }
      return jsonResponse_({ ok: true, record: found });
    }

    return jsonResponse_({ ok: false, error: 'Unsupported GET action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

/**
 * Handles POST requests (using text/plain JSON body to avoid CORS preflight from static hosts).
 * Supported actions: create, update, delete, bulk_create.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const payload = parseRequestBody_(e);
    const action = String(payload.action || '').toLowerCase();
    const sheet = ensureSheet_();

    if (action === 'create') {
      const normalized = normalizePayload_(payload.data || {});
      const validation = validatePayload_(normalized);
      if (!validation.valid) {
        return jsonResponse_({
          ok: false,
          error: 'Validation failed',
          errors: validation.errors,
        });
      }

      const existing = readAllRecords_(sheet);
      const now = new Date().toISOString();
      const newRecord = Object.assign({}, normalized, {
        id: generateNextId_(existing),
        created_at: now,
        updated_at: now,
      });

      appendRecordRow_(sheet, newRecord);
      return jsonResponse_({ ok: true, record: newRecord });
    }

    if (action === 'bulk_create') {
      const items = Array.isArray(payload.data) ? payload.data : [];
      if (items.length === 0) {
        return jsonResponse_({ ok: true, created: [], skipped: 0 });
      }

      const existing = readAllRecords_(sheet);
      const created = [];
      let skipped = 0;

      items.forEach(function (item) {
        const normalized = normalizePayload_(item || {});
        const validation = validatePayload_(normalized);
        if (!validation.valid) {
          skipped++;
          return;
        }
        const now = new Date().toISOString();
        const combinedExisting = existing.concat(created);
        const newRecord = Object.assign({}, normalized, {
          id: generateNextId_(combinedExisting),
          created_at: item.created_at ? String(item.created_at) : now,
          updated_at: now,
        });
        appendRecordRow_(sheet, newRecord);
        created.push(newRecord);
      });

      return jsonResponse_({ ok: true, created: created, skipped: skipped });
    }

    if (action === 'update') {
      const targetId = String(payload.id || (payload.data && payload.data.id) || '').trim();
      if (!targetId) {
        return jsonResponse_({ ok: false, error: 'Missing required record id for update.' });
      }

      const rowIndex = findRowIndexById_(sheet, targetId);
      if (rowIndex === -1) {
        return jsonResponse_({ ok: false, error: 'Record not found: ' + targetId });
      }

      const normalized = normalizePayload_(payload.data || {});
      const validation = validatePayload_(normalized);
      if (!validation.valid) {
        return jsonResponse_({
          ok: false,
          error: 'Validation failed',
          errors: validation.errors,
        });
      }

      const currentRow = readRowAsObject_(sheet, rowIndex);
      const updatedRecord = Object.assign({}, normalized, {
        id: targetId,
        created_at: currentRow.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      writeRecordRow_(sheet, rowIndex, updatedRecord);
      return jsonResponse_({ ok: true, record: updatedRecord });
    }

    if (action === 'delete') {
      const targetId = String(payload.id || '').trim();
      if (!targetId) {
        return jsonResponse_({ ok: false, error: 'Missing required record id for delete.' });
      }

      const rowIndex = findRowIndexById_(sheet, targetId);
      if (rowIndex === -1) {
        return jsonResponse_({ ok: false, error: 'Record not found: ' + targetId });
      }

      sheet.deleteRow(rowIndex);
      return jsonResponse_({ ok: true, deletedId: targetId });
    }

    return jsonResponse_({ ok: false, error: 'Unsupported POST action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_ignored) {}
  }
}

/**
 * Ensures the target sheet exists with properly formatted headers.
 */
function ensureSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  const lastCol = sheet.getLastColumn();
  if (sheet.getLastRow() === 0 || lastCol === 0) {
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setValues([HEADERS]);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#0f4c81');
    headerRange.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    return sheet;
  }

  // Upgrade legacy 13-column sheets by inserting organization_name right after organization
  const currentHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h || '').trim();
  });
  if (currentHeaders.indexOf('organization_name') === -1) {
    const orgIdx = currentHeaders.indexOf('organization');
    if (orgIdx !== -1) {
      sheet.insertColumnAfter(orgIdx + 1);
      const newHeaderCell = sheet.getRange(1, orgIdx + 2, 1, 1);
      newHeaderCell.setValue('organization_name');
      newHeaderCell.setFontWeight('bold');
      newHeaderCell.setBackground('#0f4c81');
      newHeaderCell.setFontColor('#ffffff');
    }
  }
  return sheet;
}

function readAllRecords_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return [];
  }

  const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const tz = Session.getScriptTimeZone() || 'Asia/Phnom_Penh';
  const records = [];

  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    if (!row[0] && !row[1] && !row[2]) {
      continue;
    }
    records.push(rowArrayToObject_(row, tz));
  }
  return records;
}

function readRowAsObject_(sheet, rowIndex) {
  const row = sheet.getRange(rowIndex, 1, 1, HEADERS.length).getValues()[0];
  const tz = Session.getScriptTimeZone() || 'Asia/Phnom_Penh';
  return rowArrayToObject_(row, tz);
}

function rowArrayToObject_(row, tz) {
  var obj = {};
  for (var c = 0; c < HEADERS.length; c++) {
    var key = HEADERS[c];
    var val = row[c];
    if (val instanceof Date) {
      if (key === 'date_of_birth') {
        obj[key] = Utilities.formatDate(val, tz, 'yyyy-MM-dd');
      } else {
        obj[key] = val.toISOString();
      }
    } else {
      obj[key] = val === null || val === undefined ? '' : String(val);
    }
  }
  return obj;
}

function appendRecordRow_(sheet, record) {
  const targetRow = sheet.getLastRow() + 1;
  writeRecordRow_(sheet, targetRow, record);
}

function writeRecordRow_(sheet, rowIndex, record) {
  const range = sheet.getRange(rowIndex, 1, 1, HEADERS.length);
  // Set plain text format so phone leading zeros and ISO dates are never coerced
  range.setNumberFormat('@');
  const rowValues = HEADERS.map(function (key) {
    return record[key] !== undefined && record[key] !== null ? String(record[key]) : '';
  });
  range.setValues([rowValues]);
}

function findRowIndexById_(sheet, targetId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return -1;
  }
  const idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < idValues.length; i++) {
    if (String(idValues[i][0]).trim() === targetId) {
      return i + 2;
    }
  }
  return -1;
}

function generateNextId_(records) {
  var maxNum = 0;
  var pattern = new RegExp('^' + ID_PREFIX + '-(\\d+)$', 'i');
  records.forEach(function (rec) {
    var match = pattern.exec(String(rec.id || '').trim());
    if (match) {
      var num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  });
  var next = String(maxNum + 1);
  while (next.length < 4) {
    next = '0' + next;
  }
  return ID_PREFIX + '-' + next;
}

function normalizePayload_(raw) {
  var roleVal = String(raw.role || '').trim();
  if (roleVal.toLowerCase() === 'profesor') {
    roleVal = 'Professor';
  }
  var certVal = String(raw.medical_certificate || raw.medical_license || '').trim();
  if (certVal.toLowerCase() === 'have') {
    certVal = 'Have';
  } else if (certVal.toLowerCase() === 'no have') {
    certVal = 'No have';
  }

  var orgVal = String(raw.organization || '').trim();
  var orgNameVal = orgVal === 'Private Hospital' ? String(raw.organization_name || '').trim() : '';

  return {
    first_name: String(raw.first_name || '').trim(),
    last_name: String(raw.last_name || '').trim(),
    date_of_birth: String(raw.date_of_birth || '').trim(),
    role: roleVal,
    gender: String(raw.gender || '').trim(),
    medical_certificate: certVal,
    medical_council_number: certVal === 'Have' ? String(raw.medical_council_number || '').trim() : '',
    organization: orgVal,
    organization_name: orgNameVal,
    phone_number: String(raw.phone_number || '').trim(),
    other: String(raw.other || '').trim(),
  };
}

function validatePayload_(data) {
  var errors = {};
  if (!data.first_name) {
    errors.first_name = 'First name is required.';
  } else if (data.first_name.length > 100) {
    errors.first_name = 'First name must be 100 characters or fewer.';
  }

  if (!data.last_name) {
    errors.last_name = 'Last name is required.';
  } else if (data.last_name.length > 100) {
    errors.last_name = 'Last name must be 100 characters or fewer.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date_of_birth)) {
    errors.date_of_birth = 'Valid date of birth (YYYY-MM-DD) is required.';
  } else {
    var parts = data.date_of_birth.split('-');
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    var parsed = new Date(Date.UTC(y, m - 1, d));
    var tz = Session.getScriptTimeZone() || 'Asia/Phnom_Penh';
    var todayIso = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
    if (
      parsed.getUTCFullYear() !== y ||
      parsed.getUTCMonth() !== m - 1 ||
      parsed.getUTCDate() !== d
    ) {
      errors.date_of_birth = 'Enter a valid calendar date.';
    } else if (data.date_of_birth < '1900-01-01' || data.date_of_birth > todayIso) {
      errors.date_of_birth = 'Date of birth must be between 1900-01-01 and today.';
    }
  }

  if (VALID_ROLES.indexOf(data.role) === -1) {
    errors.role = 'Invalid role selection.';
  }
  if (VALID_GENDERS.indexOf(data.gender) === -1) {
    errors.gender = 'Invalid gender selection.';
  }
  if (VALID_CERTIFICATES.indexOf(data.medical_certificate) === -1) {
    errors.medical_certificate = 'Medical license selection is required.';
  }
  if (data.medical_certificate === 'Have') {
    if (!data.medical_council_number) {
      errors.medical_council_number = 'Medical council number is required when medical license is Have.';
    } else if (data.medical_council_number.length < 2 || data.medical_council_number.length > 50) {
      errors.medical_council_number = 'Medical council number must be 2-50 characters.';
    }
  }
  if (VALID_ORGANIZATIONS.indexOf(data.organization) === -1) {
    errors.organization = 'Invalid organization selection.';
  }
  if (data.organization === 'Private Hospital') {
    if (!data.organization_name) {
      errors.organization_name = 'Organization name is required when organization is Private Hospital.';
    } else if (data.organization_name.length < 2 || data.organization_name.length > 150) {
      errors.organization_name = 'Organization name must be 2-150 characters.';
    }
  }
  var digits = data.phone_number.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    errors.phone_number = 'Valid phone number (7-15 digits) is required.';
  }
  if (data.other.length > 500) {
    errors.other = 'Additional notes must be 500 characters or fewer.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors: errors,
  };
}

function parseRequestBody_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    throw new Error('Empty request body.');
  }
  return JSON.parse(e.postData.contents);
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
