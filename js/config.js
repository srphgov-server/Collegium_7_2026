/**
 * Centralized application configuration and registration schema constants.
 * To deploy for all users on GitHub Pages, paste your deployed Google Apps Script
 * Web App URL into `googleScriptUrl` below before pushing to GitHub.
 */

export const APP_CONFIG = Object.freeze({
  appName: 'Collegium 7 · 2026',
  appSubtitle: 'Medical & Staff Registration Portal',
  /**
   * Paste your Google Apps Script Web App URL here (ends with /exec) to connect
   * all visitors directly to your Google Sheet database on GitHub Pages.
   * Example: 'https://script.google.com/macros/s/AKfycb.../exec'
   */
  googleScriptUrl: 'https://script.google.com/macros/s/AKfycbyQfQGhOsx8jMF3OAaje_eqfTC5xlWNZcR0c7jC90yX25rrN0B8SINT9zEGTtuge3KC/exec',
  idPrefix: 'REG',
  sheetName: 'Registrations',
  rowsPerPageOptions: [10, 25, 50, 100],
  defaultRowsPerPage: 10,
  defaultLanguage: 'en',
  supportedLanguages: Object.freeze(['en', 'km']),
  storageKeys: Object.freeze({
    records: 'collegium7_registrations_v1',
    scriptUrl: 'collegium7_google_script_url_v1',
    theme: 'collegium7_theme_v1',
    language: 'collegium7_lang_v1',
  }),
});

export const FIELD_OPTIONS = Object.freeze({
  roles: Object.freeze([
    'Doctor',
    'Specialist Doctor',
    'Professor',
    'Nurse',
    'Employee',
  ]),
  genders: Object.freeze(['Male', 'Female']),
  medicalCertificates: Object.freeze(['Have', 'No have']),
  organizations: Object.freeze([
    'Siem Reap Referral Hospital',
    'Private Hospital',
  ]),
});

export const REGISTRATION_COLUMNS = Object.freeze([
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
]);
