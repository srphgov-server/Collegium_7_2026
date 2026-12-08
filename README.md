# Collegium 7 · 2026 — Registration App

A complete, responsive Bootstrap 5 registration application with a **Google Sheets** database backend (via Google Apps Script) and ready-to-deploy **GitHub Pages** hosting.

## Features

- **Bilingual UI (Khmer & English)**: Instant `EN` / `ខ្មែរ` language switcher in the top navbar (persisted in `localStorage`) translating labels, dropdown display text, validation messages, analytics, modals, and printable slips while keeping canonical database values consistent in Google Sheets.
- **Responsive Multi-Platform UI (Bootstrap 5.3)**: Clean desktop sortable table, adaptive mobile cards, light/dark theme toggle, and print-ready registration slips and directory reports.
- **Complete Schema & Conditional Validation**:
  - `id` — Auto-assigned sequentially (`REG-0001`, `REG-0002`, ...) using atomic server locks in Google Apps Script.
  - `first_name`, `last_name`, `date_of_birth`
  - `role` — Dropdown: `Doctor`, `Specialist Doctor`, `Professor`, `Nurse`, `Employee`
  - `gender` — Dropdown: `Male`, `Female`
  - `medical_certificate` (displayed as **Medical License**) — Dropdown: `Have`, `No have`
  - `medical_council_number` — Required **only** when **Medical License** (`medical_certificate`) is `Have`; disabled and not required when `No have`.
  - `organization` — Dropdown: `Siem Reap Referral Hospital`, `Private Hospital`
  - `organization_name` — Required **only** when `organization` is `Private Hospital`; disabled and not required for `Siem Reap Referral Hospital`.
  - `phone_number`, `other` (optional remarks up to 500 characters)
- **Full CRUD & Directory Tools**: Create, View Details, Edit, Delete with confirmation modal, live search, multi-criteria filtering, column sorting, pagination, duplicate detection warning, CSV (UTF-8 BOM for Excel) & JSON export, and printing.
- **Google Sheets + Local Fallback**: Works immediately in Local Browser Mode during setup and offers 1-click sync to push locally entered records into your connected Google Sheet.

## Project Structure

```
├── index.html                    # Main Bootstrap 5 application UI
├── css/styles.css                # Custom styles, responsive helpers & print layout
├── js/
│   ├── config.js                 # App config, schema options, Google Script URL
│   ├── i18n.js                   # English & Khmer dictionary and translation helpers
│   ├── validators.js             # Input normalization, conditional validation, ID gen
│   ├── storage.js                # Google Sheets & localStorage persistence + sync
│   ├── ui.js                     # Reusable form controller, table/card & modal renderers
│   ├── export.js                 # CSV (UTF-8 BOM) and JSON exporters
│   └── app.js                    # Application controller & state management
├── backend/
│   └── Code.gs                   # Google Apps Script backend for Google Sheets
├── tests/
│   ├── validators.test.mjs       # Validation, ID, duplicate, and export unit tests
│   ├── storage.test.mjs          # Local & Google Sheets adapter integration tests
│   ├── codegs.test.mjs           # Apps Script VM harness & DOM ID integrity tests
│   └── i18n.test.mjs             # English/Khmer key parity & template coverage tests
└── .github/workflows/pages.yml   # GitHub Pages deployment workflow
```

## Setup Step 1: Google Sheets Database

1. Create a new Google Sheet in Google Drive.
2. Open **Extensions → Apps Script**.
3. Copy the contents of [`backend/Code.gs`](backend/Code.gs) into the Apps Script editor (replacing any existing code) and save.
4. Click **Deploy → New deployment**.
5. Choose **Select type → Web app**:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
6. Click **Deploy**, authorize the script when prompted, and copy the **Web app URL** (ends with `/exec`).
7. Paste the URL into `APP_CONFIG.googleScriptUrl` inside [`js/config.js`](js/config.js) so the app and GitHub Pages visitors connect directly to your Google Sheet.

## Setup Step 2: Host on GitHub Pages

1. Ensure `APP_CONFIG.googleScriptUrl` in [`js/config.js`](js/config.js) is set to your `/exec` URL.
2. Push this repository to GitHub (`main` or `master` branch):
   ```
   git add .
   git commit -m "Initial registration app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**:
   - Under **Build and deployment → Source**, select **GitHub Actions** (uses `.github/workflows/pages.yml`) or **Deploy from a branch (`main` / `root`)**.
4. Once published, open `https://<your-username>.github.io/<your-repo>/`.

## Running Tests & Local Preview

Run the unit test suite with Node.js (v18+):

```bash
npm test
```

Serve locally for browser testing:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.
