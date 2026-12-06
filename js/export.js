import { REGISTRATION_COLUMNS } from './config.js';

/**
 * Escapes a single cell value for RFC-4180 CSV compatibility.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Converts registration records into UTF-8 BOM CSV text for clean Excel import.
 * @param {Array<Record<string, unknown>>} records
 * @returns {string}
 */
export function recordsToCsv(records = []) {
  const headerLine = REGISTRATION_COLUMNS.map(escapeCsvCell).join(',');
  const rows = records.map((record) =>
    REGISTRATION_COLUMNS.map((column) => escapeCsvCell(record?.[column] ?? '')).join(',')
  );
  return `\uFEFF${[headerLine, ...rows].join('\r\n')}`;
}

/**
 * Formats registration records into readable JSON export content.
 * @param {Array<Record<string, unknown>>} records
 * @returns {string}
 */
export function recordsToJson(records = []) {
  return JSON.stringify(records, null, 2);
}

/**
 * Triggers a browser file download for generated text content.
 * @param {string} content
 * @param {string} filename
 * @param {string} mimeType
 */
export function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
