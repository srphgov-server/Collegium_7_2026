import { FIELD_OPTIONS } from './config.js';
import {
  calculateAge,
  formatDateDisplay,
  formatTimestampDisplay,
  toIsoDateString,
} from './validators.js';

/**
 * Escapes untrusted strings for safe HTML interpolation.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Populates a <select> element with string options while preserving its initial default option.
 * @param {HTMLSelectElement} selectEl
 * @param {readonly string[]} options
 */
export function populateSelectOptions(selectEl, options) {
  const firstOption = selectEl.querySelector('option[value=""]');
  selectEl.innerHTML = '';
  if (firstOption) {
    selectEl.appendChild(firstOption);
  }
  for (const item of options) {
    const opt = document.createElement('option');
    opt.value = item;
    opt.textContent = item;
    selectEl.appendChild(opt);
  }
}

/**
 * Toggles a submit button between normal and loading states.
 * @param {HTMLButtonElement} button
 * @param {boolean} isLoading
 */
export function setButtonLoading(button, isLoading) {
  if (!button) return;
  button.disabled = isLoading;
  const label = button.querySelector('.submit-label');
  const spinner = button.querySelector('.submit-spinner');
  if (label) label.classList.toggle('d-none', isLoading);
  if (spinner) spinner.classList.toggle('d-none', !isLoading);
}

/**
 * Displays a non-blocking Bootstrap toast notification.
 * @param {{ title: string, message: string, variant?: 'success' | 'danger' | 'warning' | 'info' }} opts
 */
export function showToast({ title, message, variant = 'info' }) {
  const container = document.getElementById('toastContainer');
  if (!container || !window.bootstrap) return;

  const iconMap = {
    success: 'bi-check-circle-fill text-success',
    danger: 'bi-exclamation-octagon-fill text-danger',
    warning: 'bi-exclamation-triangle-fill text-warning',
    info: 'bi-info-circle-fill text-primary',
  };

  const toastEl = document.createElement('div');
  toastEl.className = 'toast border-0 shadow';
  toastEl.setAttribute('role', 'alert');
  toastEl.setAttribute('aria-live', 'assertive');
  toastEl.setAttribute('aria-atomic', 'true');
  toastEl.innerHTML = `
    <div class="toast-header">
      <i class="bi ${iconMap[variant] || iconMap.info} me-2"></i>
      <strong class="me-auto">${escapeHtml(title)}</strong>
      <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
    <div class="toast-body small">${escapeHtml(message)}</div>
  `;

  container.appendChild(toastEl);
  const toastInstance = new window.bootstrap.Toast(toastEl, { delay: 4200 });
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  toastInstance.show();
}

/**
 * Builds reusable registration form markup and manages its conditional field behavior & validation UI.
 * Used identically for both New Registration and Edit Modal without duplicating markup.
 * @param {{ container: HTMLElement, prefix: string, onFieldValidate?: (fieldName: string, values: Record<string, string>) => string | null }} config
 */
export function createRegistrationFormController({ container, prefix, onFieldValidate }) {
  const fieldNames = [
    'first_name',
    'last_name',
    'date_of_birth',
    'gender',
    'phone_number',
    'role',
    'organization',
    'medical_certificate',
    'medical_council_number',
    'other',
  ];

  const todayIso = toIsoDateString();
  const buildOptionsHtml = (options, placeholder) =>
    `<option value="">${escapeHtml(placeholder)}</option>` +
    options.map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join('');

  container.innerHTML = `
    <div class="mb-4">
      <div class="form-section-title">
        <i class="bi bi-person-vcard me-1"></i>Personal Information
      </div>
      <div class="row g-3">
        <div class="col-12 col-md-6">
          <label for="${prefix}_first_name" class="form-label fw-semibold">
            First Name <span class="text-danger">*</span>
          </label>
          <input
            type="text"
            class="form-control"
            id="${prefix}_first_name"
            name="first_name"
            maxlength="100"
            autocomplete="given-name"
            placeholder="Enter first name"
            required
          />
          <div class="invalid-feedback" data-error-for="first_name"></div>
        </div>

        <div class="col-12 col-md-6">
          <label for="${prefix}_last_name" class="form-label fw-semibold">
            Last Name <span class="text-danger">*</span>
          </label>
          <input
            type="text"
            class="form-control"
            id="${prefix}_last_name"
            name="last_name"
            maxlength="100"
            autocomplete="family-name"
            placeholder="Enter last name"
            required
          />
          <div class="invalid-feedback" data-error-for="last_name"></div>
        </div>

        <div class="col-12 col-md-4">
          <label for="${prefix}_date_of_birth" class="form-label fw-semibold">
            Date of Birth <span class="text-danger">*</span>
          </label>
          <input
            type="date"
            class="form-control"
            id="${prefix}_date_of_birth"
            name="date_of_birth"
            min="1900-01-01"
            max="${todayIso}"
            required
          />
          <div class="invalid-feedback" data-error-for="date_of_birth"></div>
        </div>

        <div class="col-12 col-md-4">
          <label for="${prefix}_gender" class="form-label fw-semibold">
            Gender <span class="text-danger">*</span>
          </label>
          <select class="form-select" id="${prefix}_gender" name="gender" required>
            ${buildOptionsHtml(FIELD_OPTIONS.genders, 'Select gender...')}
          </select>
          <div class="invalid-feedback" data-error-for="gender"></div>
        </div>

        <div class="col-12 col-md-4">
          <label for="${prefix}_phone_number" class="form-label fw-semibold">
            Phone Number <span class="text-danger">*</span>
          </label>
          <input
            type="tel"
            inputmode="tel"
            class="form-control"
            id="${prefix}_phone_number"
            name="phone_number"
            maxlength="25"
            autocomplete="tel"
            placeholder="e.g., 012 345 678"
            required
          />
          <div class="invalid-feedback" data-error-for="phone_number"></div>
        </div>
      </div>
    </div>

    <div class="mb-4">
      <div class="form-section-title">
        <i class="bi bi-hospital me-1"></i>Professional &amp; Credential Details
      </div>
      <div class="row g-3">
        <div class="col-12 col-md-6">
          <label for="${prefix}_role" class="form-label fw-semibold">
            Role <span class="text-danger">*</span>
          </label>
          <select class="form-select" id="${prefix}_role" name="role" required>
            ${buildOptionsHtml(FIELD_OPTIONS.roles, 'Select role...')}
          </select>
          <div class="invalid-feedback" data-error-for="role"></div>
        </div>

        <div class="col-12 col-md-6">
          <label for="${prefix}_organization" class="form-label fw-semibold">
            Organization <span class="text-danger">*</span>
          </label>
          <select class="form-select" id="${prefix}_organization" name="organization" required>
            ${buildOptionsHtml(FIELD_OPTIONS.organizations, 'Select organization...')}
          </select>
          <div class="invalid-feedback" data-error-for="organization"></div>
        </div>

        <div class="col-12 col-md-5">
          <label for="${prefix}_medical_certificate" class="form-label fw-semibold">
            Medical Certificate <span class="text-danger">*</span>
          </label>
          <select
            class="form-select"
            id="${prefix}_medical_certificate"
            name="medical_certificate"
            required
          >
            ${buildOptionsHtml(FIELD_OPTIONS.medicalCertificates, 'Select status...')}
          </select>
          <div class="invalid-feedback" data-error-for="medical_certificate"></div>
        </div>

        <div class="col-12 col-md-7">
          <div class="p-3 border bg-body-tertiary council-field-box is-disabled-state" data-council-box>
            <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
              <label for="${prefix}_medical_council_number" class="form-label fw-semibold mb-0">
                Medical Council Number
                <span class="text-danger d-none" data-council-asterisk>*</span>
              </label>
              <span class="badge text-bg-secondary" data-council-badge>Not Required</span>
            </div>
            <input
              type="text"
              class="form-control"
              id="${prefix}_medical_council_number"
              name="medical_council_number"
              maxlength="50"
              placeholder="Enter Medical Council registration #"
              disabled
            />
            <div class="invalid-feedback" data-error-for="medical_council_number"></div>
            <div class="form-text mt-1" data-council-help>
              Select "Have" under Medical Certificate to enable and require this field.
            </div>
          </div>
        </div>
      </div>
    </div>

    <div>
      <div class="form-section-title">
        <i class="bi bi-card-text me-1"></i>Additional Information
      </div>
      <div class="row g-3">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center">
            <label for="${prefix}_other" class="form-label fw-semibold mb-1">
              Other <span class="text-body-secondary fw-normal small">(Optional)</span>
            </label>
            <span class="small text-body-secondary" data-other-counter>0 / 500</span>
          </div>
          <textarea
            class="form-control"
            id="${prefix}_other"
            name="other"
            maxlength="500"
            rows="3"
            placeholder="Optional notes, private hospital name, department, or remarks"
          ></textarea>
          <div class="invalid-feedback" data-error-for="other"></div>
        </div>
      </div>
    </div>
  `;

  const getFieldEl = (name) => container.querySelector(`[name="${name}"]`);
  const getErrorEl = (name) => container.querySelector(`[data-error-for="${name}"]`);
  const councilBox = container.querySelector('[data-council-box]');
  const councilBadge = container.querySelector('[data-council-badge]');
  const councilAsterisk = container.querySelector('[data-council-asterisk]');
  const councilHelp = container.querySelector('[data-council-help]');
  const otherCounter = container.querySelector('[data-other-counter]');
  const certEl = getFieldEl('medical_certificate');
  const councilEl = getFieldEl('medical_council_number');
  const otherEl = getFieldEl('other');

  function syncConditionalCouncilField() {
    const hasCert = certEl.value === 'Have';
    councilEl.disabled = !hasCert;
    councilEl.required = hasCert;
    councilBox.classList.toggle('is-disabled-state', !hasCert);
    councilBox.classList.toggle('border-primary', hasCert);
    councilAsterisk.classList.toggle('d-none', !hasCert);

    if (hasCert) {
      councilBadge.textContent = 'Required';
      councilBadge.className = 'badge text-bg-danger';
      councilHelp.textContent = 'Required because Medical Certificate is set to "Have".';
    } else {
      councilBadge.textContent = certEl.value === 'No have' ? 'Not Required' : 'Conditional';
      councilBadge.className = 'badge text-bg-secondary';
      councilHelp.textContent =
        certEl.value === 'No have'
          ? 'Not required because Medical Certificate is set to "No have".'
          : 'Select "Have" under Medical Certificate to enable and require this field.';
      clearFieldError('medical_council_number');
    }
  }

  function updateOtherCounter() {
    const length = otherEl.value.length;
    otherCounter.textContent = `${length} / 500`;
  }

  function clearFieldError(name) {
    const el = getFieldEl(name);
    const errEl = getErrorEl(name);
    if (el) el.classList.remove('is-invalid');
    if (errEl) errEl.textContent = '';
  }

  function setFieldError(name, message) {
    const el = getFieldEl(name);
    const errEl = getErrorEl(name);
    if (el) el.classList.add('is-invalid');
    if (errEl) errEl.textContent = message;
  }

  function getValues() {
    const data = {};
    for (const name of fieldNames) {
      data[name] = getFieldEl(name).value;
    }
    return data;
  }

  function setValues(record = {}) {
    for (const name of fieldNames) {
      getFieldEl(name).value = record[name] ?? '';
    }
    clearValidation();
    syncConditionalCouncilField();
    updateOtherCounter();
  }

  function clearValidation() {
    for (const name of fieldNames) {
      clearFieldError(name);
    }
  }

  function applyValidationErrors(errors = {}) {
    clearValidation();
    let firstInvalidEl = null;
    for (const [name, msg] of Object.entries(errors)) {
      setFieldError(name, msg);
      if (!firstInvalidEl) {
        firstInvalidEl = getFieldEl(name);
      }
    }
    if (firstInvalidEl && typeof firstInvalidEl.focus === 'function') {
      firstInvalidEl.focus();
    }
  }

  function reset() {
    for (const name of fieldNames) {
      getFieldEl(name).value = '';
    }
    clearValidation();
    syncConditionalCouncilField();
    updateOtherCounter();
  }

  // Event bindings
  certEl.addEventListener('change', () => {
    syncConditionalCouncilField();
    if (certEl.value === 'Have') {
      councilEl.focus();
    }
  });

  otherEl.addEventListener('input', updateOtherCounter);

  for (const name of fieldNames) {
    const el = getFieldEl(name);
    const eventName = el.tagName === 'SELECT' || el.type === 'date' ? 'change' : 'input';
    el.addEventListener(eventName, () => {
      if (el.classList.contains('is-invalid') && onFieldValidate) {
        const msg = onFieldValidate(name, getValues());
        if (msg) {
          setFieldError(name, msg);
        } else {
          clearFieldError(name);
        }
      } else {
        clearFieldError(name);
      }
    });
  }

  syncConditionalCouncilField();
  updateOtherCounter();

  return {
    getValues,
    setValues,
    reset,
    clearValidation,
    applyValidationErrors,
    syncConditionalCouncilField,
  };
}

/**
 * Returns semantic Bootstrap badge markup for a participant's role.
 * @param {string} role
 * @returns {string}
 */
export function renderRoleBadge(role) {
  const palette = {
    Doctor: 'text-bg-primary',
    'Specialist Doctor': 'text-bg-info',
    Professor: 'text-bg-dark',
    Nurse: 'text-bg-success',
    Employee: 'text-bg-secondary',
  };
  const cls = palette[role] || 'text-bg-secondary';
  return `<span class="badge ${cls}">${escapeHtml(role || '—')}</span>`;
}

/**
 * Renders Medical Certificate status and conditional Council Number.
 * @param {Record<string, string>} record
 * @returns {string}
 */
export function renderCertificateSummary(record) {
  if (record.medical_certificate === 'Have') {
    return `
      <div>
        <span class="badge text-bg-success-subtle text-success-emphasis border border-success-subtle">
          <i class="bi bi-patch-check-fill me-1"></i>Have
        </span>
        <div class="small text-body-secondary mt-1 font-monospace">
          #${escapeHtml(record.medical_council_number || '—')}
        </div>
      </div>
    `;
  }
  return `
    <span class="badge text-bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle">
      No have
    </span>
  `;
}

/**
 * Renders the 4 KPI summary cards into a target row element.
 * @param {HTMLElement} container
 * @param {Array<Record<string, string>>} records
 */
export function renderKpiCards(container, records) {
  const total = records.length;
  const doctorsCount = records.filter((r) =>
    ['Doctor', 'Specialist Doctor', 'Professor'].includes(r.role)
  ).length;
  const certCount = records.filter((r) => r.medical_certificate === 'Have').length;
  const certPct = total > 0 ? Math.round((certCount / total) * 100) : 0;
  const referralCount = records.filter(
    (r) => r.organization === 'Siem Reap Referral Hospital'
  ).length;
  const privateCount = records.filter((r) => r.organization === 'Private Hospital').length;

  const cards = [
    {
      label: 'Total Registered',
      value: String(total),
      sub: 'All participants',
      icon: 'bi-people-fill',
      iconCls: 'bg-primary-subtle text-primary',
    },
    {
      label: 'Doctors & Professors',
      value: String(doctorsCount),
      sub: `${records.filter((r) => r.role === 'Nurse').length} Nurse · ${records.filter((r) => r.role === 'Employee').length} Employee`,
      icon: 'bi-heart-pulse-fill',
      iconCls: 'bg-info-subtle text-info',
    },
    {
      label: 'Medical Certificate',
      value: `${certCount} (${certPct}%)`,
      sub: `${total - certCount} without certificate`,
      icon: 'bi-patch-check-fill',
      iconCls: 'bg-success-subtle text-success',
    },
    {
      label: 'Organizations',
      value: `${referralCount} / ${privateCount}`,
      sub: 'SR Referral / Private',
      icon: 'bi-building-fill',
      iconCls: 'bg-warning-subtle text-warning',
    },
  ];

  container.innerHTML = cards
    .map(
      (c) => `
      <div class="col-6 col-xl-3">
        <div class="kpi-card p-3 h-100 d-flex align-items-center gap-3">
          <div class="kpi-icon ${c.iconCls}">
            <i class="bi ${c.icon}"></i>
          </div>
          <div class="min-w-0">
            <div class="small text-body-secondary text-truncate">${escapeHtml(c.label)}</div>
            <div class="fs-4 fw-bold lh-sm">${escapeHtml(c.value)}</div>
            <div class="small text-body-secondary text-truncate">${escapeHtml(c.sub)}</div>
          </div>
        </div>
      </div>
    `
    )
    .join('');
}

/**
 * Renders desktop table rows for the current page of registrations.
 * @param {HTMLElement} tbody
 * @param {Array<Record<string, string>>} pageRecords
 * @param {Set<string>} selectedIds
 */
export function renderDirectoryTableRows(tbody, pageRecords, selectedIds) {
  tbody.innerHTML = pageRecords
    .map((rec) => {
      const fullName = `${rec.first_name || ''} ${rec.last_name || ''}`.trim();
      const age = calculateAge(rec.date_of_birth);
      const checked = selectedIds.has(rec.id) ? 'checked' : '';
      return `
        <tr data-record-id="${escapeHtml(rec.id)}">
          <td class="no-print">
            <input
              class="form-check-input row-select-checkbox"
              type="checkbox"
              value="${escapeHtml(rec.id)}"
              aria-label="Select ${escapeHtml(fullName)}"
              ${checked}
            />
          </td>
          <td><span class="id-pill">${escapeHtml(rec.id)}</span></td>
          <td>
            <div class="fw-semibold">${escapeHtml(fullName)}</div>
            ${rec.other ? `<div class="small text-body-secondary text-truncate" style="max-width: 200px">${escapeHtml(rec.other)}</div>` : ''}
          </td>
          <td class="text-nowrap">
            <div>${escapeHtml(formatDateDisplay(rec.date_of_birth))}</div>
            ${age !== null ? `<div class="small text-body-secondary">${age} yrs</div>` : ''}
          </td>
          <td>${renderRoleBadge(rec.role)}</td>
          <td>${escapeHtml(rec.gender)}</td>
          <td>${renderCertificateSummary(rec)}</td>
          <td><span class="small fw-medium">${escapeHtml(rec.organization)}</span></td>
          <td class="text-nowrap">
            <a href="tel:${escapeHtml(rec.phone_number)}" class="text-decoration-none">
              ${escapeHtml(rec.phone_number)}
            </a>
          </td>
          <td class="text-end text-nowrap no-print">
            <div class="btn-group btn-group-sm" role="group" aria-label="Actions for ${escapeHtml(fullName)}">
              <button type="button" class="btn btn-outline-secondary" data-action="view" data-id="${escapeHtml(rec.id)}" title="View details">
                <i class="bi bi-eye"></i>
              </button>
              <button type="button" class="btn btn-outline-primary" data-action="edit" data-id="${escapeHtml(rec.id)}" title="Edit">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="btn btn-outline-danger" data-action="delete" data-id="${escapeHtml(rec.id)}" title="Delete">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

/**
 * Renders responsive mobile registration cards for small screens.
 * @param {HTMLElement} container
 * @param {Array<Record<string, string>>} pageRecords
 * @param {Set<string>} selectedIds
 */
export function renderMobileCards(container, pageRecords, selectedIds) {
  container.innerHTML = pageRecords
    .map((rec) => {
      const fullName = `${rec.first_name || ''} ${rec.last_name || ''}`.trim();
      const checked = selectedIds.has(rec.id) ? 'checked' : '';
      return `
        <article class="mobile-record-card p-3" data-record-id="${escapeHtml(rec.id)}">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <div class="d-flex align-items-center gap-2">
              <input
                class="form-check-input row-select-checkbox mt-0"
                type="checkbox"
                value="${escapeHtml(rec.id)}"
                aria-label="Select ${escapeHtml(fullName)}"
                ${checked}
              />
              <span class="id-pill">${escapeHtml(rec.id)}</span>
            </div>
            ${renderRoleBadge(rec.role)}
          </div>

          <h3 class="h6 fw-bold mb-1">${escapeHtml(fullName)}</h3>
          <div class="small text-body-secondary mb-2">
            ${escapeHtml(rec.gender)} · DOB ${escapeHtml(formatDateDisplay(rec.date_of_birth))}
          </div>

          <div class="vstack gap-1 small mb-3">
            <div><i class="bi bi-building me-1 text-body-secondary"></i>${escapeHtml(rec.organization)}</div>
            <div>
              <i class="bi bi-telephone me-1 text-body-secondary"></i>
              <a href="tel:${escapeHtml(rec.phone_number)}" class="text-decoration-none">${escapeHtml(rec.phone_number)}</a>
            </div>
            <div class="d-flex align-items-center gap-2 mt-1">
              <span class="text-body-secondary">Certificate:</span>
              ${renderCertificateSummary(rec)}
            </div>
            ${rec.other ? `<div class="text-body-secondary mt-1"><strong>Other:</strong> ${escapeHtml(rec.other)}</div>` : ''}
          </div>

          <div class="d-flex gap-2 border-top pt-2">
            <button type="button" class="btn btn-sm btn-outline-secondary flex-fill" data-action="view" data-id="${escapeHtml(rec.id)}">
              <i class="bi bi-eye me-1"></i>View
            </button>
            <button type="button" class="btn btn-sm btn-outline-primary flex-fill" data-action="edit" data-id="${escapeHtml(rec.id)}">
              <i class="bi bi-pencil me-1"></i>Edit
            </button>
            <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${escapeHtml(rec.id)}" aria-label="Delete ${escapeHtml(fullName)}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

/**
 * Renders full participant details HTML for modals and print slips.
 * @param {Record<string, string>} record
 * @returns {string}
 */
export function renderRecordDetailsHtml(record) {
  const fullName = `${record.first_name || ''} ${record.last_name || ''}`.trim();
  const age = calculateAge(record.date_of_birth);
  const dobFormatted = formatDateDisplay(record.date_of_birth);
  const rows = [
    ['Registration ID', `<span class="id-pill">${escapeHtml(record.id)}</span>`],
    ['Full Name', `<strong>${escapeHtml(fullName)}</strong>`],
    ['Date of Birth', `${escapeHtml(dobFormatted)}${age !== null ? ` (${age} years old)` : ''}`],
    ['Gender', escapeHtml(record.gender)],
    ['Role', renderRoleBadge(record.role)],
    ['Organization', escapeHtml(record.organization)],
    ['Medical Certificate', escapeHtml(record.medical_certificate)],
    [
      'Medical Council Number',
      record.medical_certificate === 'Have'
        ? `<span class="font-monospace fw-semibold">${escapeHtml(record.medical_council_number || '—')}</span>`
        : '<span class="text-body-secondary">Not Required (No have)</span>',
    ],
    ['Phone Number', escapeHtml(record.phone_number)],
    ['Other / Remarks', record.other ? escapeHtml(record.other) : '<span class="text-body-secondary">—</span>'],
    ['Registered At', escapeHtml(formatTimestampDisplay(record.created_at))],
    ['Last Updated', escapeHtml(formatTimestampDisplay(record.updated_at))],
  ];

  return `
    <dl class="row mb-0 g-2">
      ${rows
        .map(
          ([label, valHtml]) => `
        <dt class="col-sm-4 text-body-secondary small">${escapeHtml(label)}</dt>
        <dd class="col-sm-8 mb-1">${valHtml}</dd>
      `
        )
        .join('')}
    </dl>
  `;
}

/**
 * Renders real-time analytics breakdowns based on live registration records.
 * @param {HTMLElement} container
 * @param {Array<Record<string, string>>} records
 */
export function renderAnalyticsBreakdowns(container, records) {
  const total = records.length;

  const renderProgressGroup = (title, icon, items, barClassFn) => {
    const rowsHtml = items
      .map((item) => {
        const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
        return `
          <div>
            <div class="d-flex justify-content-between small mb-1">
              <span class="fw-medium">${escapeHtml(item.label)}</span>
              <span class="text-body-secondary">${item.count} (${pct}%)</span>
            </div>
            <div class="progress" style="height: 10px" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-bar ${barClassFn(item.label)}" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="col-12 col-lg-6">
        <div class="app-card p-3 p-md-4 h-100">
          <h2 class="h6 fw-bold mb-3">
            <i class="bi ${icon} me-2 text-primary"></i>${escapeHtml(title)}
          </h2>
          <div class="vstack gap-3">${rowsHtml}</div>
        </div>
      </div>
    `;
  };

  const countBy = (field, options) =>
    options.map((label) => ({
      label,
      count: records.filter((r) => r[field] === label).length,
    }));

  const roleCard = renderProgressGroup(
    'Participants by Role',
    'bi-person-badge',
    countBy('role', FIELD_OPTIONS.roles),
    () => 'bg-primary'
  );

  const orgCard = renderProgressGroup(
    'Participants by Organization',
    'bi-building',
    countBy('organization', FIELD_OPTIONS.organizations),
    (label) => (label === 'Siem Reap Referral Hospital' ? 'bg-info' : 'bg-warning')
  );

  const certCard = renderProgressGroup(
    'Medical Certificate Status',
    'bi-patch-check',
    countBy('medical_certificate', FIELD_OPTIONS.medicalCertificates),
    (label) => (label === 'Have' ? 'bg-success' : 'bg-secondary')
  );

  const genderCard = renderProgressGroup(
    'Gender Distribution',
    'bi-gender-ambiguous',
    countBy('gender', FIELD_OPTIONS.genders),
    (label) => (label === 'Male' ? 'bg-primary' : 'bg-danger')
  );

  const recentSorted = [...records]
    .sort((a, b) => String(b.created_at || b.id).localeCompare(String(a.created_at || a.id)))
    .slice(0, 5);

  const recentCard = `
    <div class="col-12">
      <div class="app-card p-3 p-md-4">
        <h2 class="h6 fw-bold mb-3">
          <i class="bi bi-clock-history me-2 text-primary"></i>Latest Registrations
        </h2>
        ${
          recentSorted.length === 0
            ? '<p class="text-body-secondary small mb-0">No registrations recorded yet.</p>'
            : `
          <div class="table-responsive">
            <table class="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Participant</th>
                  <th>Role</th>
                  <th>Organization</th>
                  <th>Medical Certificate</th>
                  <th>Recorded</th>
                </tr>
              </thead>
              <tbody>
                ${recentSorted
                  .map(
                    (rec) => `
                  <tr>
                    <td><span class="id-pill">${escapeHtml(rec.id)}</span></td>
                    <td class="fw-medium">${escapeHtml(`${rec.first_name} ${rec.last_name}`)}</td>
                    <td>${renderRoleBadge(rec.role)}</td>
                    <td class="small">${escapeHtml(rec.organization)}</td>
                    <td>${renderCertificateSummary(rec)}</td>
                    <td class="small text-body-secondary">${escapeHtml(formatTimestampDisplay(rec.created_at))}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `
        }
      </div>
    </div>
  `;

  container.innerHTML = roleCard + orgCard + certCard + genderCard + recentCard;
}
