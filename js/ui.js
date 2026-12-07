import { FIELD_OPTIONS } from './config.js';
import {
  getCurrentLanguage,
  t,
  translateOption,
  translateValidationError,
} from './i18n.js';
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
 * Populates a <select> element with localized option labels while keeping canonical values.
 * Preserves the currently selected value when refreshing labels on language change.
 * @param {HTMLSelectElement} selectEl
 * @param {readonly string[]} options
 * @param {'role' | 'gender' | 'medical_certificate' | 'organization'} fieldKey
 * @param {string} [defaultOptionText]
 */
export function populateSelectOptions(selectEl, options, fieldKey, defaultOptionText) {
  const prevValue = selectEl.value;
  const firstOption = selectEl.querySelector('option[value=""]');
  selectEl.innerHTML = '';
  if (firstOption) {
    if (defaultOptionText) {
      firstOption.textContent = defaultOptionText;
    }
    selectEl.appendChild(firstOption);
  }
  for (const item of options) {
    const opt = document.createElement('option');
    opt.value = item;
    opt.textContent = fieldKey ? translateOption(fieldKey, item) : item;
    selectEl.appendChild(opt);
  }
  if (prevValue !== undefined) {
    selectEl.value = prevValue;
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
 * Builds reusable registration form markup and manages its conditional field behavior,
 * validation UI, and live language updates without losing user inputs.
 * @param {{ container: HTMLElement, prefix: string, onFieldValidate?: (fieldName: string, values: Record<string, string>) => { code?: string, message: string } | null }} config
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
    'organization_name',
    'medical_certificate',
    'medical_council_number',
    'other',
  ];

  const todayIso = toIsoDateString();
  const buildOptionsHtml = (options, placeholderKey, fieldKey) =>
    `<option value="">${escapeHtml(t(placeholderKey))}</option>` +
    options
      .map(
        (opt) =>
          `<option value="${escapeHtml(opt)}">${escapeHtml(translateOption(fieldKey, opt))}</option>`
      )
      .join('');

  container.innerHTML = `
    <div class="mb-4">
      <div class="form-section-title">
        <i class="bi bi-person-vcard me-1"></i><span data-form-i18n="secPersonal">${escapeHtml(t('secPersonal'))}</span>
      </div>
      <div class="row g-3">
        <div class="col-12 col-md-6">
          <label for="${prefix}_first_name" class="form-label fw-semibold">
            <span data-form-i18n="fieldFirstName">${escapeHtml(t('fieldFirstName'))}</span> <span class="text-danger">*</span>
          </label>
          <input
            type="text"
            class="form-control"
            id="${prefix}_first_name"
            name="first_name"
            maxlength="100"
            autocomplete="given-name"
            placeholder="${escapeHtml(t('phFirstName'))}"
            data-form-ph="phFirstName"
            required
          />
          <div class="invalid-feedback" data-error-for="first_name"></div>
        </div>

        <div class="col-12 col-md-6">
          <label for="${prefix}_last_name" class="form-label fw-semibold">
            <span data-form-i18n="fieldLastName">${escapeHtml(t('fieldLastName'))}</span> <span class="text-danger">*</span>
          </label>
          <input
            type="text"
            class="form-control"
            id="${prefix}_last_name"
            name="last_name"
            maxlength="100"
            autocomplete="family-name"
            placeholder="${escapeHtml(t('phLastName'))}"
            data-form-ph="phLastName"
            required
          />
          <div class="invalid-feedback" data-error-for="last_name"></div>
        </div>

        <div class="col-12 col-md-4">
          <label for="${prefix}_date_of_birth" class="form-label fw-semibold">
            <span data-form-i18n="fieldDob">${escapeHtml(t('fieldDob'))}</span> <span class="text-danger">*</span>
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
            <span data-form-i18n="fieldGender">${escapeHtml(t('fieldGender'))}</span> <span class="text-danger">*</span>
          </label>
          <select class="form-select" id="${prefix}_gender" name="gender" required>
            ${buildOptionsHtml(FIELD_OPTIONS.genders, 'phGender', 'gender')}
          </select>
          <div class="invalid-feedback" data-error-for="gender"></div>
        </div>

        <div class="col-12 col-md-4">
          <label for="${prefix}_phone_number" class="form-label fw-semibold">
            <span data-form-i18n="fieldPhone">${escapeHtml(t('fieldPhone'))}</span> <span class="text-danger">*</span>
          </label>
          <input
            type="tel"
            inputmode="tel"
            class="form-control"
            id="${prefix}_phone_number"
            name="phone_number"
            maxlength="25"
            autocomplete="tel"
            placeholder="${escapeHtml(t('phPhone'))}"
            data-form-ph="phPhone"
            required
          />
          <div class="invalid-feedback" data-error-for="phone_number"></div>
        </div>
      </div>
    </div>

    <div class="mb-4">
      <div class="form-section-title">
        <i class="bi bi-hospital me-1"></i><span data-form-i18n="secProfessional">${escapeHtml(t('secProfessional'))}</span>
      </div>
      <div class="row g-3">
        <div class="col-12">
          <label for="${prefix}_role" class="form-label fw-semibold">
            <span data-form-i18n="fieldRole">${escapeHtml(t('fieldRole'))}</span> <span class="text-danger">*</span>
          </label>
          <select class="form-select" id="${prefix}_role" name="role" required>
            ${buildOptionsHtml(FIELD_OPTIONS.roles, 'phRole', 'role')}
          </select>
          <div class="invalid-feedback" data-error-for="role"></div>
        </div>

        <div class="col-12 col-md-5">
          <label for="${prefix}_organization" class="form-label fw-semibold">
            <span data-form-i18n="fieldOrganization">${escapeHtml(t('fieldOrganization'))}</span> <span class="text-danger">*</span>
          </label>
          <select class="form-select" id="${prefix}_organization" name="organization" required>
            ${buildOptionsHtml(FIELD_OPTIONS.organizations, 'phOrganization', 'organization')}
          </select>
          <div class="invalid-feedback" data-error-for="organization"></div>
        </div>

        <div class="col-12 col-md-7">
          <div class="p-3 border bg-body-tertiary council-field-box is-disabled-state" data-cond-box="organization_name">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
              <label for="${prefix}_organization_name" class="form-label fw-semibold mb-0">
                <span data-form-i18n="fieldOrgName">${escapeHtml(t('fieldOrgName'))}</span>
                <span class="text-danger d-none" data-cond-asterisk="organization_name">*</span>
              </label>
              <span class="badge text-bg-secondary" data-cond-badge="organization_name">${escapeHtml(t('badgeNotRequired'))}</span>
            </div>
            <input
              type="text"
              class="form-control"
              id="${prefix}_organization_name"
              name="organization_name"
              maxlength="150"
              placeholder="${escapeHtml(t('phOrgName'))}"
              data-form-ph="phOrgName"
              disabled
            />
            <div class="invalid-feedback" data-error-for="organization_name"></div>
            <div class="form-text mt-1" data-cond-help="organization_name">
              ${escapeHtml(t('orgNameHelpDefault'))}
            </div>
          </div>
        </div>

        <div class="col-12 col-md-5">
          <label for="${prefix}_medical_certificate" class="form-label fw-semibold">
            <span data-form-i18n="fieldMedCert">${escapeHtml(t('fieldMedCert'))}</span> <span class="text-danger">*</span>
          </label>
          <select
            class="form-select"
            id="${prefix}_medical_certificate"
            name="medical_certificate"
            required
          >
            ${buildOptionsHtml(FIELD_OPTIONS.medicalCertificates, 'phMedCert', 'medical_certificate')}
          </select>
          <div class="invalid-feedback" data-error-for="medical_certificate"></div>
        </div>

        <div class="col-12 col-md-7">
          <div class="p-3 border bg-body-tertiary council-field-box is-disabled-state" data-cond-box="medical_council_number">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
              <label for="${prefix}_medical_council_number" class="form-label fw-semibold mb-0">
                <span data-form-i18n="fieldCouncilNumber">${escapeHtml(t('fieldCouncilNumber'))}</span>
                <span class="text-danger d-none" data-cond-asterisk="medical_council_number">*</span>
              </label>
              <span class="badge text-bg-secondary" data-cond-badge="medical_council_number">${escapeHtml(t('badgeNotRequired'))}</span>
            </div>
            <input
              type="text"
              class="form-control"
              id="${prefix}_medical_council_number"
              name="medical_council_number"
              maxlength="50"
              placeholder="${escapeHtml(t('phCouncilNumber'))}"
              data-form-ph="phCouncilNumber"
              disabled
            />
            <div class="invalid-feedback" data-error-for="medical_council_number"></div>
            <div class="form-text mt-1" data-cond-help="medical_council_number">
              ${escapeHtml(t('councilHelpDefault'))}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div>
      <div class="form-section-title">
        <i class="bi bi-card-text me-1"></i><span data-form-i18n="secAdditional">${escapeHtml(t('secAdditional'))}</span>
      </div>
      <div class="row g-3">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center">
            <label for="${prefix}_other" class="form-label fw-semibold mb-1">
              <span data-form-i18n="fieldOther">${escapeHtml(t('fieldOther'))}</span>
              <span class="text-body-secondary fw-normal small" data-form-i18n="optionalLabel">${escapeHtml(t('optionalLabel'))}</span>
            </label>
            <span class="small text-body-secondary" data-other-counter>0 / 500</span>
          </div>
          <textarea
            class="form-control"
            id="${prefix}_other"
            name="other"
            maxlength="500"
            rows="3"
            placeholder="${escapeHtml(t('phOther'))}"
            data-form-ph="phOther"
          ></textarea>
          <div class="invalid-feedback" data-error-for="other"></div>
        </div>
      </div>
    </div>
  `;

  const getFieldEl = (name) => container.querySelector(`[name="${name}"]`);
  const getErrorEl = (name) => container.querySelector(`[data-error-for="${name}"]`);
  const otherCounter = container.querySelector('[data-other-counter]');
  const otherEl = getFieldEl('other');
  const activeErrors = new Map();

  const conditionalSpecs = [
    {
      triggerName: 'organization',
      targetName: 'organization_name',
      activeValue: 'Private Hospital',
      inactiveValue: 'Siem Reap Referral Hospital',
      helpActive: 'orgNameHelpPrivate',
      helpInactive: 'orgNameHelpReferral',
      helpDefault: 'orgNameHelpDefault',
    },
    {
      triggerName: 'medical_certificate',
      targetName: 'medical_council_number',
      activeValue: 'Have',
      inactiveValue: 'No have',
      helpActive: 'councilHelpHave',
      helpInactive: 'councilHelpNoHave',
      helpDefault: 'councilHelpDefault',
    },
  ];

  function syncConditionalField(spec) {
    const triggerEl = getFieldEl(spec.triggerName);
    const targetEl = getFieldEl(spec.targetName);
    const boxEl = container.querySelector(`[data-cond-box="${spec.targetName}"]`);
    const badgeEl = container.querySelector(`[data-cond-badge="${spec.targetName}"]`);
    const asteriskEl = container.querySelector(`[data-cond-asterisk="${spec.targetName}"]`);
    const helpEl = container.querySelector(`[data-cond-help="${spec.targetName}"]`);

    const isRequired = triggerEl.value === spec.activeValue;
    targetEl.disabled = !isRequired;
    targetEl.required = isRequired;
    boxEl.classList.toggle('is-disabled-state', !isRequired);
    boxEl.classList.toggle('border-primary', isRequired);
    asteriskEl.classList.toggle('d-none', !isRequired);

    if (isRequired) {
      badgeEl.textContent = t('badgeRequired');
      badgeEl.className = 'badge text-bg-danger';
      helpEl.textContent = t(spec.helpActive);
    } else {
      const isInactive = triggerEl.value === spec.inactiveValue;
      badgeEl.textContent = isInactive ? t('badgeNotRequired') : t('badgeConditional');
      badgeEl.className = 'badge text-bg-secondary';
      helpEl.textContent = isInactive ? t(spec.helpInactive) : t(spec.helpDefault);
      clearFieldError(spec.targetName);
    }
  }

  function syncAllConditionalFields() {
    for (const spec of conditionalSpecs) {
      syncConditionalField(spec);
    }
  }

  function updateOtherCounter() {
    const length = otherEl.value.length;
    otherCounter.textContent = `${length} / 500`;
  }

  function clearFieldError(name) {
    activeErrors.delete(name);
    const el = getFieldEl(name);
    const errEl = getErrorEl(name);
    if (el) el.classList.remove('is-invalid');
    if (errEl) errEl.textContent = '';
  }

  function setFieldError(name, message, errorCode) {
    activeErrors.set(name, { code: errorCode, fallback: message });
    const el = getFieldEl(name);
    const errEl = getErrorEl(name);
    if (el) el.classList.add('is-invalid');
    if (errEl) errEl.textContent = translateValidationError(errorCode, message);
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
    syncAllConditionalFields();
    updateOtherCounter();
  }

  function clearValidation() {
    activeErrors.clear();
    for (const name of fieldNames) {
      clearFieldError(name);
    }
  }

  function applyValidationErrors(errors = {}, errorCodes = {}) {
    clearValidation();
    let firstInvalidEl = null;
    for (const [name, msg] of Object.entries(errors)) {
      setFieldError(name, msg, errorCodes[name]);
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
    syncAllConditionalFields();
    updateOtherCounter();
  }

  function updateLanguage() {
    container.querySelectorAll('[data-form-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.formI18n);
    });
    container.querySelectorAll('[data-form-ph]').forEach((el) => {
      el.placeholder = t(el.dataset.formPh);
    });

    populateSelectOptions(getFieldEl('gender'), FIELD_OPTIONS.genders, 'gender', t('phGender'));
    populateSelectOptions(getFieldEl('role'), FIELD_OPTIONS.roles, 'role', t('phRole'));
    populateSelectOptions(
      getFieldEl('organization'),
      FIELD_OPTIONS.organizations,
      'organization',
      t('phOrganization')
    );
    populateSelectOptions(
      getFieldEl('medical_certificate'),
      FIELD_OPTIONS.medicalCertificates,
      'medical_certificate',
      t('phMedCert')
    );

    syncAllConditionalFields();

    // Re-translate any currently visible validation messages
    for (const [name, errInfo] of activeErrors.entries()) {
      const errEl = getErrorEl(name);
      if (errEl) {
        errEl.textContent = translateValidationError(errInfo.code, errInfo.fallback);
      }
    }
  }

  // Event bindings for conditional fields
  for (const spec of conditionalSpecs) {
    const triggerEl = getFieldEl(spec.triggerName);
    const targetEl = getFieldEl(spec.targetName);
    triggerEl.addEventListener('change', () => {
      syncConditionalField(spec);
      if (triggerEl.value === spec.activeValue) {
        targetEl.focus();
      }
    });
  }

  otherEl.addEventListener('input', updateOtherCounter);

  for (const name of fieldNames) {
    const el = getFieldEl(name);
    const eventName = el.tagName === 'SELECT' || el.type === 'date' ? 'change' : 'input';
    el.addEventListener(eventName, () => {
      if (el.classList.contains('is-invalid') && onFieldValidate) {
        const result = onFieldValidate(name, getValues());
        if (result) {
          setFieldError(name, result.message, result.code);
        } else {
          clearFieldError(name);
        }
      } else {
        clearFieldError(name);
      }
    });
  }

  syncAllConditionalFields();
  updateOtherCounter();

  return {
    getValues,
    setValues,
    reset,
    clearValidation,
    applyValidationErrors,
    syncConditionalFields: syncAllConditionalFields,
    updateLanguage,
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
  const label = role ? translateOption('role', role) : '—';
  return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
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
          <i class="bi bi-patch-check-fill me-1"></i>${escapeHtml(translateOption('medical_certificate', 'Have'))}
        </span>
        <div class="small text-body-secondary mt-1 font-monospace">
          #${escapeHtml(record.medical_council_number || '—')}
        </div>
      </div>
    `;
  }
  return `
    <span class="badge text-bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle">
      ${escapeHtml(translateOption('medical_certificate', 'No have'))}
    </span>
  `;
}

/**
 * Renders Organization display label and Private Hospital custom name when provided.
 * @param {Record<string, string>} record
 * @returns {string}
 */
export function renderOrganizationSummary(record) {
  const orgLabel = translateOption('organization', record.organization);
  if (record.organization === 'Private Hospital' && record.organization_name) {
    return `
      <div>
        <div class="small fw-medium">${escapeHtml(orgLabel)}</div>
        <div class="small text-body-secondary">${escapeHtml(record.organization_name)}</div>
      </div>
    `;
  }
  return `<span class="small fw-medium">${escapeHtml(orgLabel)}</span>`;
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

  const nurseCount = records.filter((r) => r.role === 'Nurse').length;
  const employeeCount = records.filter((r) => r.role === 'Employee').length;

  const cards = [
    {
      label: t('kpiTotal'),
      value: String(total),
      sub: t('kpiTotalSub'),
      icon: 'bi-people-fill',
      iconCls: 'bg-primary-subtle text-primary',
    },
    {
      label: t('kpiDoctors'),
      value: String(doctorsCount),
      sub: t('kpiDoctorsSub', { nurse: nurseCount, employee: employeeCount }),
      icon: 'bi-heart-pulse-fill',
      iconCls: 'bg-info-subtle text-info',
    },
    {
      label: t('kpiCert'),
      value: `${certCount} (${certPct}%)`,
      sub: t('kpiCertSub', { without: total - certCount }),
      icon: 'bi-patch-check-fill',
      iconCls: 'bg-success-subtle text-success',
    },
    {
      label: t('kpiOrg'),
      value: `${referralCount} / ${privateCount}`,
      sub: t('kpiOrgSub'),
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
  const lang = getCurrentLanguage();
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
            <div>${escapeHtml(formatDateDisplay(rec.date_of_birth, lang))}</div>
            ${age !== null ? `<div class="small text-body-secondary">${age} ${escapeHtml(t('yearsShort'))}</div>` : ''}
          </td>
          <td>${renderRoleBadge(rec.role)}</td>
          <td>${escapeHtml(translateOption('gender', rec.gender))}</td>
          <td>${renderCertificateSummary(rec)}</td>
          <td>${renderOrganizationSummary(rec)}</td>
          <td class="text-nowrap">
            <a href="tel:${escapeHtml(rec.phone_number)}" class="text-decoration-none">
              ${escapeHtml(rec.phone_number)}
            </a>
          </td>
          <td class="text-end text-nowrap no-print">
            <div class="btn-group btn-group-sm" role="group" aria-label="Actions for ${escapeHtml(fullName)}">
              <button type="button" class="btn btn-outline-secondary" data-action="view" data-id="${escapeHtml(rec.id)}" title="${escapeHtml(t('titleViewDetails'))}">
                <i class="bi bi-eye"></i>
              </button>
              <button type="button" class="btn btn-outline-primary" data-action="edit" data-id="${escapeHtml(rec.id)}" title="${escapeHtml(t('btnEdit'))}">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="btn btn-outline-danger" data-action="delete" data-id="${escapeHtml(rec.id)}" title="${escapeHtml(t('btnDelete'))}">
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
  const lang = getCurrentLanguage();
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
            ${escapeHtml(translateOption('gender', rec.gender))} · ${escapeHtml(t('dobShort'))} ${escapeHtml(formatDateDisplay(rec.date_of_birth, lang))}
          </div>

          <div class="vstack gap-1 small mb-3">
            <div class="d-flex align-items-start gap-1"><i class="bi bi-building text-body-secondary"></i>${renderOrganizationSummary(rec)}</div>
            <div>
              <i class="bi bi-telephone me-1 text-body-secondary"></i>
              <a href="tel:${escapeHtml(rec.phone_number)}" class="text-decoration-none">${escapeHtml(rec.phone_number)}</a>
            </div>
            <div class="d-flex align-items-center gap-2 mt-1">
              <span class="text-body-secondary">${escapeHtml(t('certLabelColon'))}</span>
              ${renderCertificateSummary(rec)}
            </div>
            ${rec.other ? `<div class="text-body-secondary mt-1"><strong>${escapeHtml(t('otherLabelColon'))}</strong> ${escapeHtml(rec.other)}</div>` : ''}
          </div>

          <div class="d-flex gap-2 border-top pt-2">
            <button type="button" class="btn btn-sm btn-outline-secondary flex-fill" data-action="view" data-id="${escapeHtml(rec.id)}">
              <i class="bi bi-eye me-1"></i>${escapeHtml(t('btnView'))}
            </button>
            <button type="button" class="btn btn-sm btn-outline-primary flex-fill" data-action="edit" data-id="${escapeHtml(rec.id)}">
              <i class="bi bi-pencil me-1"></i>${escapeHtml(t('btnEdit'))}
            </button>
            <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${escapeHtml(rec.id)}" aria-label="${escapeHtml(t('btnDelete'))} ${escapeHtml(fullName)}">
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
  const lang = getCurrentLanguage();
  const fullName = `${record.first_name || ''} ${record.last_name || ''}`.trim();
  const age = calculateAge(record.date_of_birth);
  const dobFormatted = formatDateDisplay(record.date_of_birth, lang);
  const rows = [
    [t('detailId'), `<span class="id-pill">${escapeHtml(record.id)}</span>`],
    [t('detailFullName'), `<strong>${escapeHtml(fullName)}</strong>`],
    [
      t('detailDob'),
      `${escapeHtml(dobFormatted)}${age !== null ? ` (${escapeHtml(t('yearsOld', { age }))})` : ''}`,
    ],
    [t('detailGender'), escapeHtml(translateOption('gender', record.gender))],
    [t('detailRole'), renderRoleBadge(record.role)],
    [t('detailOrg'), escapeHtml(translateOption('organization', record.organization))],
    [
      t('detailOrgName'),
      record.organization === 'Private Hospital'
        ? `<strong>${escapeHtml(record.organization_name || '—')}</strong>`
        : `<span class="text-body-secondary">${escapeHtml(t('detailOrgNameNotReq'))}</span>`,
    ],
    [
      t('detailMedCert'),
      escapeHtml(translateOption('medical_certificate', record.medical_certificate)),
    ],
    [
      t('detailCouncilNo'),
      record.medical_certificate === 'Have'
        ? `<span class="font-monospace fw-semibold">${escapeHtml(record.medical_council_number || '—')}</span>`
        : `<span class="text-body-secondary">${escapeHtml(t('detailCouncilNotReq'))}</span>`,
    ],
    [t('detailPhone'), escapeHtml(record.phone_number)],
    [
      t('detailOther'),
      record.other ? escapeHtml(record.other) : '<span class="text-body-secondary">—</span>',
    ],
    [t('detailCreatedAt'), escapeHtml(formatTimestampDisplay(record.created_at, lang))],
    [t('detailUpdatedAt'), escapeHtml(formatTimestampDisplay(record.updated_at, lang))],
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
  const lang = getCurrentLanguage();
  const total = records.length;

  const renderProgressGroup = (title, icon, items, barClassFn) => {
    const rowsHtml = items
      .map((item) => {
        const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
        return `
          <div>
            <div class="d-flex justify-content-between small mb-1">
              <span class="fw-medium">${escapeHtml(item.displayLabel)}</span>
              <span class="text-body-secondary">${item.count} (${pct}%)</span>
            </div>
            <div class="progress" style="height: 10px" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-bar ${barClassFn(item.value)}" style="width: ${pct}%"></div>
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
    options.map((value) => ({
      value,
      displayLabel: translateOption(field, value),
      count: records.filter((r) => r[field] === value).length,
    }));

  const roleCard = renderProgressGroup(
    t('analyticsRoleTitle'),
    'bi-person-badge',
    countBy('role', FIELD_OPTIONS.roles),
    () => 'bg-primary'
  );

  const orgCard = renderProgressGroup(
    t('analyticsOrgTitle'),
    'bi-building',
    countBy('organization', FIELD_OPTIONS.organizations),
    (value) => (value === 'Siem Reap Referral Hospital' ? 'bg-info' : 'bg-warning')
  );

  const certCard = renderProgressGroup(
    t('analyticsCertTitle'),
    'bi-patch-check',
    countBy('medical_certificate', FIELD_OPTIONS.medicalCertificates),
    (value) => (value === 'Have' ? 'bg-success' : 'bg-secondary')
  );

  const genderCard = renderProgressGroup(
    t('analyticsGenderTitle'),
    'bi-gender-ambiguous',
    countBy('gender', FIELD_OPTIONS.genders),
    (value) => (value === 'Male' ? 'bg-primary' : 'bg-danger')
  );

  const recentSorted = [...records]
    .sort((a, b) => String(b.created_at || b.id).localeCompare(String(a.created_at || a.id)))
    .slice(0, 5);

  const recentCard = `
    <div class="col-12">
      <div class="app-card p-3 p-md-4">
        <h2 class="h6 fw-bold mb-3">
          <i class="bi bi-clock-history me-2 text-primary"></i>${escapeHtml(t('analyticsLatestTitle'))}
        </h2>
        ${
          recentSorted.length === 0
            ? `<p class="text-body-secondary small mb-0">${escapeHtml(t('analyticsNoRecords'))}</p>`
            : `
          <div class="table-responsive">
            <table class="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>${escapeHtml(t('thId'))}</th>
                  <th>${escapeHtml(t('thParticipant'))}</th>
                  <th>${escapeHtml(t('thRole'))}</th>
                  <th>${escapeHtml(t('thOrg'))}</th>
                  <th>${escapeHtml(t('thMedCert'))}</th>
                  <th>${escapeHtml(t('thRecorded'))}</th>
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
                    <td>${renderOrganizationSummary(rec)}</td>
                    <td>${renderCertificateSummary(rec)}</td>
                    <td class="small text-body-secondary">${escapeHtml(formatTimestampDisplay(rec.created_at, lang))}</td>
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
