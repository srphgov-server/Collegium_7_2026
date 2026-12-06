import test from 'node:test';
import assert from 'node:assert/strict';

// Minimal in-memory localStorage mock before importing storage.js
const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
  clear: () => store.clear(),
};

const {
  createRegistration,
  deleteRegistration,
  getActiveScriptConfig,
  isValidGoogleScriptUrl,
  listRegistrations,
  readLocalRecords,
  saveScriptUrl,
  syncLocalRecordsToSheets,
  testGoogleSheetsConnection,
  updateRegistration,
} = await import('../js/storage.js');

function samplePayload(overrides = {}) {
  return {
    first_name: 'Vannak',
    last_name: 'Keo',
    date_of_birth: '1988-03-10',
    role: 'Specialist Doctor',
    gender: 'Male',
    medical_certificate: 'Have',
    medical_council_number: 'MC-7788',
    organization: 'Siem Reap Referral Hospital',
    phone_number: '017 222 333',
    other: '',
    ...overrides,
  };
}

test('localStorage CRUD lifecycle works with auto ID and conditional council field', async () => {
  localStorage.clear();
  assert.equal(getActiveScriptConfig().source, 'none');

  const created = await createRegistration(samplePayload());
  assert.equal(created.mode, 'local');
  assert.equal(created.record.id, 'REG-0001');

  const createdNoCert = await createRegistration(
    samplePayload({
      first_name: 'Bopha',
      medical_certificate: 'No have',
      medical_council_number: 'SHOULD-CLEAR',
      phone_number: '012 888 999',
    })
  );
  assert.equal(createdNoCert.record.id, 'REG-0002');
  assert.equal(createdNoCert.record.medical_council_number, '');

  const listed = await listRegistrations();
  assert.equal(listed.records.length, 2);

  const updated = await updateRegistration('REG-0001', samplePayload({ role: 'Professor' }));
  assert.equal(updated.record.role, 'Professor');

  await deleteRegistration('REG-0001');
  const afterDelete = await listRegistrations();
  assert.equal(afterDelete.records.length, 1);
  assert.equal(afterDelete.records[0].id, 'REG-0002');
});

test('isValidGoogleScriptUrl validates expected Apps Script endpoints', () => {
  assert.equal(
    isValidGoogleScriptUrl('https://script.google.com/macros/s/AKfycb123456/exec'),
    true
  );
  assert.equal(isValidGoogleScriptUrl('https://evil.example.com/exec'), false);
  assert.equal(isValidGoogleScriptUrl('not-a-url'), false);
});

test('Google Sheets adapter uses text/plain POST and syncs local records cleanly', async () => {
  localStorage.clear();
  await createRegistration(samplePayload());
  assert.equal(readLocalRecords().length, 1);

  const scriptUrl = 'https://script.google.com/macros/s/AKfycbTestDeploy/exec';
  saveScriptUrl(scriptUrl);

  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url, init });
    if (String(url).includes('action=health')) {
      return new Response(
        JSON.stringify({ ok: true, sheetName: 'Registrations', totalRecords: 0 }),
        { status: 200 }
      );
    }
    if (String(url).includes('action=list')) {
      return new Response(
        JSON.stringify({ ok: true, records: [{ id: 'REG-0001', ...samplePayload() }] }),
        { status: 200 }
      );
    }
    const body = JSON.parse(init.body);
    if (body.action === 'bulk_create') {
      return new Response(
        JSON.stringify({ ok: true, created: body.data, skipped: 0 }),
        { status: 200 }
      );
    }
    if (body.action === 'create') {
      return new Response(
        JSON.stringify({ ok: true, record: { id: 'REG-0002', ...body.data } }),
        { status: 200 }
      );
    }
    return new Response(JSON.stringify({ ok: false, error: 'Unknown' }), { status: 400 });
  };

  try {
    const health = await testGoogleSheetsConnection(scriptUrl);
    assert.equal(health.ok, true);

    const syncRes = await syncLocalRecordsToSheets();
    assert.equal(syncRes.syncedCount, 1);
    assert.equal(readLocalRecords().length, 0);

    const remoteCreated = await createRegistration(samplePayload({ phone_number: '011 444 555' }));
    assert.equal(remoteCreated.mode, 'sheets');
    assert.equal(remoteCreated.record.id, 'REG-0002');

    const postCall = calls.find((c) => c.init?.method === 'POST');
    assert.equal(postCall.init.headers['Content-Type'], 'text/plain;charset=utf-8');

    const listed = await listRegistrations();
    assert.equal(listed.mode, 'sheets');
    assert.equal(listed.records.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
