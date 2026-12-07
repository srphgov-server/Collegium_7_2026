import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function createAppsScriptHarness() {
  const sheets = new Map();
  let lockAcquired = 0;
  let lockReleased = 0;

  function makeSheet(name) {
    const data = [];
    const formats = [];
    const sheetObj = {
      getName: () => name,
      getLastRow: () => data.length,
      getLastColumn: () => (data[0] ? data[0].length : 0),
      setFrozenRows: () => {},
      deleteRow: (rowIndex) => {
        data.splice(rowIndex - 1, 1);
        formats.splice(rowIndex - 1, 1);
      },
      insertColumnAfter: (colIndex) => {
        for (let r = 0; r < data.length; r++) {
          data[r].splice(colIndex, 0, '');
        }
        for (let r = 0; r < formats.length; r++) {
          if (formats[r]) formats[r].splice(colIndex, 0, '');
        }
      },
      getRange: (row, col, numRows = 1, numCols = 1) => ({
        setNumberFormat: (fmt) => {
          for (let r = 0; r < numRows; r++) {
            const idx = row - 1 + r;
            formats[idx] = formats[idx] || [];
            for (let c = 0; c < numCols; c++) {
              formats[idx][col - 1 + c] = fmt;
            }
          }
        },
        setFontWeight: () => {},
        setBackground: () => {},
        setFontColor: () => {},
        setValue: (val) => {
          const idx = row - 1;
          data[idx] = data[idx] || [];
          data[idx][col - 1] = val;
        },
        setValues: (matrix) => {
          for (let r = 0; r < matrix.length; r++) {
            const idx = row - 1 + r;
            data[idx] = data[idx] || [];
            for (let c = 0; c < matrix[r].length; c++) {
              data[idx][col - 1 + c] = matrix[r][c];
            }
          }
        },
        getValues: () => {
          const out = [];
          for (let r = 0; r < numRows; r++) {
            const idx = row - 1 + r;
            const src = data[idx] || [];
            const rowSlice = [];
            for (let c = 0; c < numCols; c++) {
              rowSlice.push(src[col - 1 + c] ?? '');
            }
            out.push(rowSlice);
          }
          return out;
        },
      }),
      _rawData: data,
      _rawFormats: formats,
    };
    return sheetObj;
  }

  const context = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (name) => sheets.get(name) || null,
        insertSheet: (name) => {
          const s = makeSheet(name);
          sheets.set(name, s);
          return s;
        },
      }),
      getUi: () => ({
        createMenu: () => ({ addItem: () => ({ addToUi: () => {} }) }),
        alert: () => {},
      }),
    },
    LockService: {
      getScriptLock: () => ({
        waitLock: () => {
          lockAcquired += 1;
        },
        releaseLock: () => {
          lockReleased += 1;
        },
      }),
    },
    ContentService: {
      MimeType: { JSON: 'JSON' },
      createTextOutput: (txt) => ({
        _txt: txt,
        setMimeType: () => ({ getContent: () => txt }),
      }),
    },
    Session: {
      getScriptTimeZone: () => 'UTC',
    },
    Utilities: {
      formatDate: (date) => {
        const y = date.getUTCFullYear();
        const m = String(date.getUTCMonth() + 1).padStart(2, '0');
        const d = String(date.getUTCDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
      },
    },
  };

  vm.createContext(context);
  const code = fs.readFileSync(new URL('../backend/Code.gs', import.meta.url), 'utf8');
  vm.runInContext(code, context, { filename: 'Code.gs' });

  return {
    context,
    sheets,
    getLockStats: () => ({ lockAcquired, lockReleased }),
  };
}

function parseOutput(output) {
  return JSON.parse(output.getContent());
}

test('backend/Code.gs handles health, create, list, get, update, delete, and lock release', () => {
  const { context, sheets, getLockStats } = createAppsScriptHarness();

  const health = parseOutput(context.doGet({ parameter: { action: 'health' } }));
  assert.equal(health.ok, true);
  assert.equal(health.sheetName, 'Registrations');
  assert.equal(health.totalRecords, 0);

  // Missing medical_council_number when Have -> validation failure
  const badCreate = parseOutput(
    context.doPost({
      postData: {
        contents: JSON.stringify({
          action: 'create',
          data: {
            first_name: 'Sovann',
            last_name: 'Lim',
            date_of_birth: '1992-04-01',
            role: 'Doctor',
            gender: 'Male',
            medical_certificate: 'Have',
            medical_council_number: '',
            organization: 'Siem Reap Referral Hospital',
            phone_number: '012 111 222',
          },
        }),
      },
    })
  );
  assert.equal(badCreate.ok, false);
  assert.ok(badCreate.errors.medical_council_number);

  // Valid create with Have
  const created = parseOutput(
    context.doPost({
      postData: {
        contents: JSON.stringify({
          action: 'create',
          data: {
            first_name: 'Sovann',
            last_name: 'Lim',
            date_of_birth: '1992-04-01',
            role: 'Doctor',
            gender: 'Male',
            medical_certificate: 'Have',
            medical_council_number: 'MC-1001',
            organization: 'Siem Reap Referral Hospital',
            phone_number: '012 111 222',
            other: 'Emergency Dept',
          },
        }),
      },
    })
  );
  assert.equal(created.ok, true);
  assert.equal(created.record.id, 'REG-0001');

  // Verify plain-text number format applied to preserve leading zeros (phone_number is now col K -> index 10)
  const sheet = sheets.get('Registrations');
  assert.equal(sheet._rawFormats[1][10], '@');

  // List & Get
  const listRes = parseOutput(context.doGet({ parameter: { action: 'list' } }));
  assert.equal(listRes.ok, true);
  assert.equal(listRes.records.length, 1);

  const getRes = parseOutput(context.doGet({ parameter: { action: 'get', id: 'REG-0001' } }));
  assert.equal(getRes.ok, true);
  assert.equal(getRes.record.first_name, 'Sovann');

  // Private Hospital without organization_name -> validation failure
  const badPrivateUpdate = parseOutput(
    context.doPost({
      postData: {
        contents: JSON.stringify({
          action: 'update',
          id: 'REG-0001',
          data: {
            first_name: 'Sovann',
            last_name: 'Lim',
            date_of_birth: '1992-04-01',
            role: 'Employee',
            gender: 'Male',
            medical_certificate: 'No have',
            organization: 'Private Hospital',
            organization_name: '',
            phone_number: '012 111 222',
          },
        }),
      },
    })
  );
  assert.equal(badPrivateUpdate.ok, false);
  assert.ok(badPrivateUpdate.errors.organization_name);

  // Update switching certificate to No have clears council number, and Private Hospital stores organization_name
  const updateRes = parseOutput(
    context.doPost({
      postData: {
        contents: JSON.stringify({
          action: 'update',
          id: 'REG-0001',
          data: {
            first_name: 'Sovann',
            last_name: 'Lim',
            date_of_birth: '1992-04-01',
            role: 'Employee',
            gender: 'Male',
            medical_certificate: 'No have',
            medical_council_number: 'MC-1001',
            organization: 'Private Hospital',
            organization_name: 'Angkor Royal Hospital',
            phone_number: '012 111 222',
            other: '',
          },
        }),
      },
    })
  );
  assert.equal(updateRes.ok, true);
  assert.equal(updateRes.record.role, 'Employee');
  assert.equal(updateRes.record.medical_council_number, '');
  assert.equal(updateRes.record.organization_name, 'Angkor Royal Hospital');

  // Delete
  const delRes = parseOutput(
    context.doPost({
      postData: { contents: JSON.stringify({ action: 'delete', id: 'REG-0001' }) },
    })
  );
  assert.equal(delRes.ok, true);
  assert.equal(parseOutput(context.doGet({ parameter: { action: 'list' } })).records.length, 0);

  const locks = getLockStats();
  assert.equal(locks.lockAcquired, locks.lockReleased);
});

test('backend/Code.gs upgrades legacy 13-column sheet to include organization_name cleanly', () => {
  const { context, sheets } = createAppsScriptHarness();
  const legacySheet = context.SpreadsheetApp.getActiveSpreadsheet().insertSheet('Registrations');
  legacySheet._rawData.push(
    [
      'id',
      'first_name',
      'last_name',
      'date_of_birth',
      'role',
      'gender',
      'medical_certificate',
      'medical_council_number',
      'organization',
      'phone_number',
      'other',
      'created_at',
      'updated_at',
    ],
    [
      'REG-0001',
      'Dara',
      'Pov',
      '1990-01-01',
      'Doctor',
      'Male',
      'Have',
      'MC-01',
      'Siem Reap Referral Hospital',
      '012 555 666',
      'OPD',
      '2026-12-07T00:00:00Z',
      '2026-12-07T00:00:00Z',
    ]
  );

  const listRes = parseOutput(context.doGet({ parameter: { action: 'list' } }));
  assert.equal(listRes.ok, true);
  assert.equal(listRes.records.length, 1);
  assert.equal(listRes.records[0].organization_name, '');
  assert.equal(listRes.records[0].phone_number, '012 555 666');
  assert.equal(listRes.records[0].other, 'OPD');
  assert.equal(sheets.get('Registrations')._rawData[0][9], 'organization_name');
});

test('all DOM element IDs referenced in app.js and ui.js exist in index.html', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const appJs = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const uiJs = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8');

  const idRegex = /getElementById\(['"]([^'"]+)['"]\)/g;
  const missingIds = [];

  for (const src of [appJs, uiJs]) {
    let match;
    while ((match = idRegex.exec(src)) !== null) {
      const id = match[1];
      if (!html.includes(`id="${id}"`)) {
        missingIds.push(id);
      }
    }
  }

  assert.deepEqual(missingIds, []);
  assert.ok(html.includes('id="view-register"'));
  assert.ok(html.includes('id="view-directory"'));
  assert.ok(html.includes('id="view-analytics"'));
  assert.equal(html.includes('id="view-setup"'), false);
  assert.equal(html.includes('data-tab="setup"'), false);
});
