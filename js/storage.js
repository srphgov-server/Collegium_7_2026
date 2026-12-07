import { APP_CONFIG } from './config.js';
import { generateNextId, validateRegistration } from './validators.js';

const REQUEST_TIMEOUT_MS = 20000;

/**
 * Validates whether a URL looks like a deployed Google Apps Script Web App endpoint.
 * @param {string} url
 * @returns {boolean}
 */
export function isValidGoogleScriptUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    const isGoogleAppsScript =
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'script.google.com' || parsed.hostname === 'script.googleusercontent.com') &&
      parsed.pathname.includes('/macros/');
    const isLocalTest =
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    return isGoogleAppsScript || isLocalTest;
  } catch {
    return false;
  }
}

/**
 * Executes a fetch request with a timeout and safe JSON parsing.
 * Uses text/plain on POST so Google Apps Script does not fail on CORS preflight.
 * @param {string} url
 * @param {RequestInit} [options]
 * @returns {Promise<Record<string, any>>}
 */
async function fetchJsonWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      redirect: 'follow',
      signal: controller.signal,
    });

    const text = await response.text();
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error(
        `Unexpected response from server (HTTP ${response.status}). Make sure the Apps Script Web App is deployed with access set to "Anyone".`
      );
    }

    if (!response.ok || payload?.ok === false) {
      const error = new Error(payload?.error || `Request failed with status ${response.status}`);
      if (payload?.errors) {
        error.fieldErrors = payload.errors;
      }
      throw error;
    }

    return payload;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out while contacting Google Sheets. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Reads locally saved records from browser localStorage.
 * @returns {Array<Record<string, string>>}
 */
export function readLocalRecords() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.storageKeys.records);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Writes records to browser localStorage.
 * @param {Array<Record<string, string>>} records
 */
export function writeLocalRecords(records) {
  localStorage.setItem(APP_CONFIG.storageKeys.records, JSON.stringify(records));
}

/**
 * Returns the active Google Apps Script URL (saved in browser or hardcoded in config.js).
 * @returns {{ url: string, source: 'localStorage' | 'config' | 'none' }}
 */
export function getActiveScriptConfig() {
  const saved = String(localStorage.getItem(APP_CONFIG.storageKeys.scriptUrl) || '').trim();
  if (saved) {
    return { url: saved, source: 'localStorage' };
  }
  const fromConfig = String(APP_CONFIG.googleScriptUrl || '').trim();
  if (fromConfig) {
    return { url: fromConfig, source: 'config' };
  }
  return { url: '', source: 'none' };
}

/**
 * Persists or clears the user-configured Google Apps Script URL in localStorage.
 * @param {string} url
 */
export function saveScriptUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) {
    localStorage.removeItem(APP_CONFIG.storageKeys.scriptUrl);
    return;
  }
  if (!isValidGoogleScriptUrl(trimmed)) {
    throw new Error(
      'Enter a valid Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec).'
    );
  }
  localStorage.setItem(APP_CONFIG.storageKeys.scriptUrl, trimmed);
}

/**
 * Tests connectivity against a Google Apps Script Web App URL.
 * @param {string} url
 * @returns {Promise<Record<string, any>>}
 */
export async function testGoogleSheetsConnection(url) {
  const trimmed = String(url || '').trim();
  if (!isValidGoogleScriptUrl(trimmed)) {
    throw new Error(
      'Invalid URL. Expected a Google Apps Script Web App URL starting with https://script.google.com/macros/.'
    );
  }
  const separator = trimmed.includes('?') ? '&' : '?';
  return fetchJsonWithTimeout(`${trimmed}${separator}action=health`, {
    method: 'GET',
  });
}

/**
 * Fetches all registration records from the active storage backend (Google Sheets or LocalStorage).
 * @returns {Promise<{ mode: 'sheets' | 'local', records: Array<Record<string, string>> }>}
 */
export async function listRegistrations() {
  const { url } = getActiveScriptConfig();
  if (!url) {
    return { mode: 'local', records: readLocalRecords() };
  }

  const separator = url.includes('?') ? '&' : '?';
  const payload = await fetchJsonWithTimeout(`${url}${separator}action=list`, {
    method: 'GET',
  });
  return {
    mode: 'sheets',
    records: Array.isArray(payload.records) ? payload.records : [],
  };
}

/**
 * Creates a new registration record in Google Sheets (or LocalStorage if unconfigured).
 * @param {Record<string, unknown>} rawInput
 * @returns {Promise<{ mode: 'sheets' | 'local', record: Record<string, string> }>}
 */
export async function createRegistration(rawInput) {
  const validation = validateRegistration(rawInput);
  if (!validation.valid) {
    const error = new Error('Please fix the highlighted form errors.');
    error.fieldErrors = validation.errors;
    error.errorCodes = validation.errorCodes;
    throw error;
  }

  const { url } = getActiveScriptConfig();
  if (!url) {
    const existing = readLocalRecords();
    const now = new Date().toISOString();
    const record = {
      id: generateNextId(existing),
      ...validation.data,
      created_at: now,
      updated_at: now,
    };
    writeLocalRecords([...existing, record]);
    return { mode: 'local', record };
  }

  const payload = await fetchJsonWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'create', data: validation.data }),
  });

  return { mode: 'sheets', record: payload.record };
}

/**
 * Updates an existing registration record by ID.
 * @param {string} id
 * @param {Record<string, unknown>} rawInput
 * @returns {Promise<{ mode: 'sheets' | 'local', record: Record<string, string> }>}
 */
export async function updateRegistration(id, rawInput) {
  const targetId = String(id || '').trim();
  if (!targetId) {
    throw new Error('Missing registration ID.');
  }

  const validation = validateRegistration(rawInput);
  if (!validation.valid) {
    const error = new Error('Please fix the highlighted form errors.');
    error.fieldErrors = validation.errors;
    error.errorCodes = validation.errorCodes;
    throw error;
  }

  const { url } = getActiveScriptConfig();
  if (!url) {
    const existing = readLocalRecords();
    const index = existing.findIndex((item) => item.id === targetId);
    if (index === -1) {
      throw new Error(`Registration ${targetId} not found.`);
    }
    const updated = {
      ...existing[index],
      ...validation.data,
      id: targetId,
      updated_at: new Date().toISOString(),
    };
    const next = [...existing];
    next[index] = updated;
    writeLocalRecords(next);
    return { mode: 'local', record: updated };
  }

  const payload = await fetchJsonWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'update', id: targetId, data: validation.data }),
  });

  return { mode: 'sheets', record: payload.record };
}

/**
 * Deletes a registration record by ID.
 * @param {string} id
 * @returns {Promise<{ mode: 'sheets' | 'local', deletedId: string }>}
 */
export async function deleteRegistration(id) {
  const targetId = String(id || '').trim();
  if (!targetId) {
    throw new Error('Missing registration ID.');
  }

  const { url } = getActiveScriptConfig();
  if (!url) {
    const existing = readLocalRecords();
    const filtered = existing.filter((item) => item.id !== targetId);
    if (filtered.length === existing.length) {
      throw new Error(`Registration ${targetId} not found.`);
    }
    writeLocalRecords(filtered);
    return { mode: 'local', deletedId: targetId };
  }

  await fetchJsonWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'delete', id: targetId }),
  });

  return { mode: 'sheets', deletedId: targetId };
}

/**
 * Uploads any records saved locally in browser storage into the connected Google Sheet.
 * @returns {Promise<{ syncedCount: number, skippedCount: number }>}
 */
export async function syncLocalRecordsToSheets() {
  const { url } = getActiveScriptConfig();
  if (!url) {
    throw new Error('Connect a Google Apps Script Web App URL before syncing.');
  }
  const localRecords = readLocalRecords();
  if (localRecords.length === 0) {
    return { syncedCount: 0, skippedCount: 0 };
  }

  const payload = await fetchJsonWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'bulk_create', data: localRecords }),
  });

  writeLocalRecords([]);
  return {
    syncedCount: Array.isArray(payload.created) ? payload.created.length : localRecords.length,
    skippedCount: Number(payload.skipped || 0),
  };
}
