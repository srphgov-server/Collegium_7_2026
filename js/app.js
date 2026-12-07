import { APP_CONFIG, FIELD_OPTIONS } from './config.js';
import { recordsToCsv, recordsToJson, triggerDownload } from './export.js';
import {
  getCurrentLanguage,
  normalizeLanguage,
  setCurrentLanguage,
  t,
  translateOption,
} from './i18n.js';
import {
  createRegistration,
  deleteRegistration,
  getActiveScriptConfig,
  listRegistrations,
  readLocalRecords,
  saveScriptUrl,
  syncLocalRecordsToSheets,
  testGoogleSheetsConnection,
  updateRegistration,
} from './storage.js';
import {
  createRegistrationFormController,
  escapeHtml,
  populateSelectOptions,
  renderAnalyticsBreakdowns,
  renderDirectoryTableRows,
  renderKpiCards,
  renderMobileCards,
  renderRecordDetailsHtml,
  setButtonLoading,
  showToast,
} from './ui.js';
import {
  findPotentialDuplicate,
  formatTimestampDisplay,
  generateNextId,
  validateRegistration,
} from './validators.js';

const state = {
  activeTab: 'register',
  mode: 'local',
  records: [],
  isLoading: false,
  search: '',
  filters: {
    role: '',
    organization: '',
    medical_certificate: '',
    gender: '',
  },
  sort: {
    field: 'id',
    direction: 'desc',
  },
  pagination: {
    page: 1,
    perPage: APP_CONFIG.defaultRowsPerPage,
  },
  selectedIds: new Set(),
  editingId: null,
  deletingId: null,
  viewingRecord: null,
  lastSuccessRecord: null,
  lastSuccessMode: 'local',
  pendingDuplicateAction: null,
  appsScriptSource: '',
};

// DOM references
const dom = {
  brandTitle: document.getElementById('brandTitle'),
  brandSubtitle: document.getElementById('brandSubtitle'),
  navTabs: document.querySelectorAll('#mainTabNav [data-tab]'),
  tabViews: {
    register: document.getElementById('view-register'),
    directory: document.getElementById('view-directory'),
    analytics: document.getElementById('view-analytics'),
    setup: document.getElementById('view-setup'),
  },
  navRecordCount: document.getElementById('navRecordCount'),
  connectionStatusBtn: document.getElementById('connectionStatusBtn'),
  connectionDot: document.getElementById('connectionDot'),
  connectionLabel: document.getElementById('connectionLabel'),
  syncHeaderBtn: document.getElementById('syncHeaderBtn'),
  syncHeaderCount: document.getElementById('syncHeaderCount'),
  localModeBanner: document.getElementById('localModeBanner'),
  openSetupFromBannerBtn: document.getElementById('openSetupFromBannerBtn'),
  langSwitcherBtns: document.querySelectorAll('#langSwitcher [data-lang]'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  themeToggleIcon: document.getElementById('themeToggleIcon'),

  // Register
  registerForm: document.getElementById('registerForm'),
  registerFieldsHost: document.getElementById('registerFieldsHost'),
  registerAutoIdPreview: document.getElementById('registerAutoIdPreview'),
  resetRegisterFormBtn: document.getElementById('resetRegisterFormBtn'),
  submitRegisterBtn: document.getElementById('submitRegisterBtn'),

  // Directory
  directoryKpiRow: document.getElementById('directoryKpiRow'),
  searchInput: document.getElementById('searchInput'),
  filterRole: document.getElementById('filterRole'),
  filterOrg: document.getElementById('filterOrg'),
  filterCert: document.getElementById('filterCert'),
  filterGender: document.getElementById('filterGender'),
  clearFiltersBtn: document.getElementById('clearFiltersBtn'),
  directoryFilterSummary: document.getElementById('directoryFilterSummary'),
  refreshRecordsBtn: document.getElementById('refreshRecordsBtn'),
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  printDirectoryBtn: document.getElementById('printDirectoryBtn'),
  goToRegisterBtn: document.getElementById('goToRegisterBtn'),
  bulkActionBar: document.getElementById('bulkActionBar'),
  bulkSelectedCount: document.getElementById('bulkSelectedCount'),
  exportSelectedCsvBtn: document.getElementById('exportSelectedCsvBtn'),
  clearSelectionBtn: document.getElementById('clearSelectionBtn'),
  directoryLoading: document.getElementById('directoryLoading'),
  directoryEmpty: document.getElementById('directoryEmpty'),
  emptyStateTitle: document.getElementById('emptyStateTitle'),
  emptyStateDesc: document.getElementById('emptyStateDesc'),
  emptyStateActionBtn: document.getElementById('emptyStateActionBtn'),
  desktopTableWrapper: document.getElementById('desktopTableWrapper'),
  directoryTableBody: document.getElementById('directoryTableBody'),
  mobileCardsContainer: document.getElementById('mobileCardsContainer'),
  selectAllRowsCheckbox: document.getElementById('selectAllRowsCheckbox'),
  rowsPerPageSelect: document.getElementById('rowsPerPageSelect'),
  paginationRangeText: document.getElementById('paginationRangeText'),
  paginationControls: document.getElementById('paginationControls'),
  paginationFooter: document.getElementById('paginationFooter'),

  // Analytics
  analyticsKpiRow: document.getElementById('analyticsKpiRow'),
  analyticsBreakdowns: document.getElementById('analyticsBreakdowns'),

  // Setup
  setupStatusBadge: document.getElementById('setupStatusBadge'),
  sheetConfigForm: document.getElementById('sheetConfigForm'),
  scriptUrlInput: document.getElementById('scriptUrlInput'),
  connectionTestResult: document.getElementById('connectionTestResult'),
  testConnectionBtn: document.getElementById('testConnectionBtn'),
  saveConnectionBtn: document.getElementById('saveConnectionBtn'),
  disconnectSheetsBtn: document.getElementById('disconnectSheetsBtn'),
  localSyncPanel: document.getElementById('localSyncPanel'),
  localSyncMessage: document.getElementById('localSyncMessage'),
  syncLocalNowBtn: document.getElementById('syncLocalNowBtn'),
  copyAppsScriptBtn: document.getElementById('copyAppsScriptBtn'),
  downloadAppsScriptBtn: document.getElementById('downloadAppsScriptBtn'),
  appsScriptPreview: document.getElementById('appsScriptPreview'),

  // Modals & Print
  printSlipArea: document.getElementById('printSlipArea'),
  registrationSuccessBody: document.getElementById('registrationSuccessBody'),
  printSuccessSlipBtn: document.getElementById('printSuccessSlipBtn'),
  successViewDirectoryBtn: document.getElementById('successViewDirectoryBtn'),
  viewRecordModalTitle: document.getElementById('viewRecordModalTitle'),
  viewRecordModalBody: document.getElementById('viewRecordModalBody'),
  viewModalPrintBtn: document.getElementById('viewModalPrintBtn'),
  viewModalEditBtn: document.getElementById('viewModalEditBtn'),
  editForm: document.getElementById('editForm'),
  editFieldsHost: document.getElementById('editFieldsHost'),
  editRecordIdBadge: document.getElementById('editRecordIdBadge'),
  saveEditBtn: document.getElementById('saveEditBtn'),
  deleteConfirmTargetInfo: document.getElementById('deleteConfirmTargetInfo'),
  confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
  duplicateWarningBody: document.getElementById('duplicateWarningBody'),
  proceedDuplicateBtn: document.getElementById('proceedDuplicateBtn'),
};

const modals = {
  success: new window.bootstrap.Modal(document.getElementById('registrationSuccessModal')),
  view: new window.bootstrap.Modal(document.getElementById('viewRecordModal')),
  edit: new window.bootstrap.Modal(document.getElementById('editRecordModal')),
  deleteConfirm: new window.bootstrap.Modal(document.getElementById('deleteConfirmModal')),
  duplicateWarning: new window.bootstrap.Modal(document.getElementById('duplicateWarningModal')),
};

const liveFieldValidator = (fieldName, values) => {
  const result = validateRegistration(values);
  if (!result.errors[fieldName]) return null;
  return {
    message: result.errors[fieldName],
    code: result.errorCodes[fieldName],
  };
};

const registerFormCtrl = createRegistrationFormController({
  container: dom.registerFieldsHost,
  prefix: 'reg',
  onFieldValidate: liveFieldValidator,
});

const editFormCtrl = createRegistrationFormController({
  container: dom.editFieldsHost,
  prefix: 'edit',
  onFieldValidate: liveFieldValidator,
});

/* ---------------- Language Management ---------------- */
function refreshFilterDropdowns() {
  populateSelectOptions(dom.filterRole, FIELD_OPTIONS.roles, 'role', t('filterAllRoles'));
  populateSelectOptions(
    dom.filterOrg,
    FIELD_OPTIONS.organizations,
    'organization',
    t('filterAllOrgs')
  );
  populateSelectOptions(
    dom.filterCert,
    FIELD_OPTIONS.medicalCertificates,
    'medical_certificate',
    t('filterAllCerts')
  );
  populateSelectOptions(dom.filterGender, FIELD_OPTIONS.genders, 'gender', t('filterAllGenders'));
}

function applyLanguage(lang, { persist = true } = {}) {
  const normalized = setCurrentLanguage(lang);
  document.documentElement.setAttribute('lang', normalized);
  document.title = t('pageTitle');
  if (persist) {
    localStorage.setItem(APP_CONFIG.storageKeys.language, normalized);
  }

  dom.langSwitcherBtns.forEach((btn) => {
    const active = btn.dataset.lang === normalized;
    btn.classList.toggle('btn-primary', active);
    btn.classList.toggle('btn-outline-secondary', !active);
    btn.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });

  refreshFilterDropdowns();
  registerFormCtrl.updateLanguage();
  editFormCtrl.updateLanguage();
  updateDerivedViews();

  // Refresh open dynamic modal content if visible
  if (state.viewingRecord && document.getElementById('viewRecordModal').classList.contains('show')) {
    dom.viewRecordModalBody.innerHTML = renderRecordDetailsHtml(state.viewingRecord);
  }
  if (
    state.lastSuccessRecord &&
    document.getElementById('registrationSuccessModal').classList.contains('show')
  ) {
    renderSuccessModalBody(state.lastSuccessRecord, state.lastSuccessMode);
  }
}

function initLanguage() {
  const saved = localStorage.getItem(APP_CONFIG.storageKeys.language);
  applyLanguage(normalizeLanguage(saved), { persist: false });
}

/* ---------------- Theme Management ---------------- */
function applyTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-bs-theme', normalized);
  localStorage.setItem(APP_CONFIG.storageKeys.theme, normalized);
  dom.themeToggleIcon.className = normalized === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
}

function initTheme() {
  const saved = localStorage.getItem(APP_CONFIG.storageKeys.theme);
  if (saved) {
    applyTheme(saved);
    return;
  }
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');
}

/* ---------------- Tab Routing ---------------- */
function switchTab(tabName, updateHash = true) {
  const target = dom.tabViews[tabName] ? tabName : 'register';
  state.activeTab = target;

  dom.navTabs.forEach((btn) => {
    const active = btn.dataset.tab === target;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  Object.entries(dom.tabViews).forEach(([key, section]) => {
    section.classList.toggle('d-none', key !== target);
  });

  if (updateHash) {
    history.replaceState(null, '', `#${target}`);
  }

  // Collapse mobile menu if open
  const collapseEl = document.getElementById('mainNavCollapse');
  if (collapseEl && collapseEl.classList.contains('show')) {
    window.bootstrap.Collapse.getOrCreateInstance(collapseEl).hide();
  }

  if (target === 'directory') {
    renderDirectory();
  } else if (target === 'analytics') {
    renderAnalytics();
  }
}

/* ---------------- Connection Status & Sync ---------------- */
function updateConnectionIndicators() {
  const { url, source } = getActiveScriptConfig();
  const isConnected = Boolean(url);
  const localCount = readLocalRecords().length;

  dom.connectionDot.className = `status-dot ${isConnected ? 'bg-success' : 'bg-warning'}`;
  dom.connectionLabel.textContent = isConnected ? t('connSheets') : t('connLocal');
  dom.localModeBanner.classList.toggle('d-none', isConnected);

  dom.setupStatusBadge.textContent = isConnected
    ? source === 'config'
      ? t('setupBadgeConfig')
      : t('setupBadgeBrowser')
    : t('setupBadgeLocal');
  dom.setupStatusBadge.className = `badge ${isConnected ? 'text-bg-success' : 'text-bg-secondary'}`;

  dom.disconnectSheetsBtn.classList.toggle('d-none', source !== 'localStorage');
  if (url && !dom.scriptUrlInput.value) {
    dom.scriptUrlInput.value = url;
  }

  const showSync = isConnected && localCount > 0;
  dom.syncHeaderBtn.classList.toggle('d-none', !showSync);
  dom.syncHeaderBtn.classList.toggle('d-flex', showSync);
  dom.syncHeaderCount.textContent = String(localCount);

  dom.localSyncPanel.classList.toggle('d-none', !showSync);
  dom.localSyncMessage.innerHTML = t('syncNoticeHtml', { count: localCount });
}

/* ---------------- Data Loading ---------------- */
async function loadRecords({ silent = false } = {}) {
  state.isLoading = true;
  if (state.activeTab === 'directory') {
    renderDirectory();
  }

  try {
    const result = await listRegistrations();
    state.mode = result.mode;
    state.records = result.records;
    // Prune stale selections
    const validIds = new Set(state.records.map((r) => r.id));
    state.selectedIds.forEach((id) => {
      if (!validIds.has(id)) state.selectedIds.delete(id);
    });
  } catch (err) {
    if (!silent) {
      showToast({
        title: t('toastLoadFailTitle'),
        message: err.message || t('toastLoadFailMsg'),
        variant: 'danger',
      });
    }
  } finally {
    state.isLoading = false;
    updateDerivedViews();
  }
}

function updateDerivedViews() {
  dom.navRecordCount.textContent = String(state.records.length);
  dom.registerAutoIdPreview.textContent = generateNextId(state.records);
  updateConnectionIndicators();

  if (state.activeTab === 'directory') {
    renderDirectory();
  } else if (state.activeTab === 'analytics') {
    renderAnalytics();
  }
}

/* ---------------- Filtering, Sorting & Pagination ---------------- */
function getFilteredAndSortedRecords() {
  const query = state.search.trim().toLowerCase();

  const filtered = state.records.filter((rec) => {
    if (state.filters.role && rec.role !== state.filters.role) return false;
    if (state.filters.organization && rec.organization !== state.filters.organization) return false;
    if (
      state.filters.medical_certificate &&
      rec.medical_certificate !== state.filters.medical_certificate
    ) {
      return false;
    }
    if (state.filters.gender && rec.gender !== state.filters.gender) return false;

    if (query) {
      const haystack = [
        rec.id,
        rec.first_name,
        rec.last_name,
        `${rec.first_name} ${rec.last_name}`,
        rec.phone_number,
        rec.medical_council_number,
        rec.role,
        translateOption('role', rec.role, 'km'),
        rec.organization,
        translateOption('organization', rec.organization, 'km'),
        rec.other,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const { field, direction } = state.sort;
  const multiplier = direction === 'asc' ? 1 : -1;

  filtered.sort((a, b) => {
    const valA =
      field === 'first_name'
        ? `${a.first_name || ''} ${a.last_name || ''}`.trim().toLowerCase()
        : String(a[field] || '').toLowerCase();
    const valB =
      field === 'first_name'
        ? `${b.first_name || ''} ${b.last_name || ''}`.trim().toLowerCase()
        : String(b[field] || '').toLowerCase();
    return valA.localeCompare(valB, undefined, { numeric: true }) * multiplier;
  });

  return filtered;
}

function hasActiveFilters() {
  return Boolean(
    state.search.trim() ||
      state.filters.role ||
      state.filters.organization ||
      state.filters.medical_certificate ||
      state.filters.gender
  );
}

function renderDirectory() {
  renderKpiCards(dom.directoryKpiRow, state.records);

  const filtered = getFilteredAndSortedRecords();
  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / state.pagination.perPage));
  if (state.pagination.page > totalPages) {
    state.pagination.page = totalPages;
  }

  const startIdx = (state.pagination.page - 1) * state.pagination.perPage;
  const pageRecords = filtered.slice(startIdx, startIdx + state.pagination.perPage);

  dom.clearFiltersBtn.classList.toggle('d-none', !hasActiveFilters());
  dom.directoryFilterSummary.textContent =
    totalFiltered === state.records.length
      ? t('summaryTotal', { total: totalFiltered })
      : t('summaryMatching', { matched: totalFiltered, total: state.records.length });

  // Bulk bar
  const selectedCount = state.selectedIds.size;
  dom.bulkActionBar.classList.toggle('d-none', selectedCount === 0);
  dom.bulkActionBar.classList.toggle('d-flex', selectedCount > 0);
  dom.bulkSelectedCount.textContent = t('selectedCount', { count: selectedCount });

  // Loading / Empty / Data toggles
  dom.directoryLoading.classList.toggle('d-none', !state.isLoading);

  if (state.isLoading) {
    dom.directoryEmpty.classList.add('d-none');
    dom.desktopTableWrapper.classList.add('d-none');
    dom.mobileCardsContainer.classList.add('d-none');
    dom.paginationFooter.classList.add('d-none');
    return;
  }

  if (totalFiltered === 0) {
    dom.directoryEmpty.classList.remove('d-none');
    dom.desktopTableWrapper.classList.add('d-none');
    dom.mobileCardsContainer.classList.add('d-none');
    dom.paginationFooter.classList.add('d-none');

    if (state.records.length === 0) {
      dom.emptyStateTitle.textContent = t('emptyNoRecordsTitle');
      dom.emptyStateDesc.textContent = t('emptyNoRecordsDesc');
      dom.emptyStateActionBtn.innerHTML = `<i class="bi bi-person-plus me-1"></i>${escapeHtml(t('emptyNoRecordsBtn'))}`;
      dom.emptyStateActionBtn.dataset.emptyMode = 'register';
    } else {
      dom.emptyStateTitle.textContent = t('emptyNoMatchTitle');
      dom.emptyStateDesc.textContent = t('emptyNoMatchDesc');
      dom.emptyStateActionBtn.innerHTML = `<i class="bi bi-arrow-counterclockwise me-1"></i>${escapeHtml(t('emptyNoMatchBtn'))}`;
      dom.emptyStateActionBtn.dataset.emptyMode = 'clear';
    }
    return;
  }

  dom.directoryEmpty.classList.add('d-none');
  dom.desktopTableWrapper.classList.remove('d-none');
  dom.mobileCardsContainer.classList.remove('d-none');
  dom.paginationFooter.classList.remove('d-none');

  renderDirectoryTableRows(dom.directoryTableBody, pageRecords, state.selectedIds);
  renderMobileCards(dom.mobileCardsContainer, pageRecords, state.selectedIds);

  // Sync header select-all checkbox
  const allPageSelected =
    pageRecords.length > 0 && pageRecords.every((r) => state.selectedIds.has(r.id));
  dom.selectAllRowsCheckbox.checked = allPageSelected;
  dom.selectAllRowsCheckbox.indeterminate =
    !allPageSelected && pageRecords.some((r) => state.selectedIds.has(r.id));

  // Pagination controls
  const rangeStart = startIdx + 1;
  const rangeEnd = startIdx + pageRecords.length;
  dom.paginationRangeText.textContent = t('paginationRange', {
    start: rangeStart,
    end: rangeEnd,
    total: totalFiltered,
  });
  renderPaginationControls(totalPages);
}

function renderPaginationControls(totalPages) {
  const current = state.pagination.page;
  const items = [];

  items.push(`
    <li class="page-item ${current <= 1 ? 'disabled' : ''}">
      <button class="page-link" type="button" data-page="${current - 1}" aria-label="Previous">&laquo;</button>
    </li>
  `);

  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - current) <= 1) {
      items.push(`
        <li class="page-item ${p === current ? 'active' : ''}">
          <button class="page-link" type="button" data-page="${p}">${p}</button>
        </li>
      `);
    } else if (Math.abs(p - current) === 2) {
      items.push('<li class="page-item disabled"><span class="page-link">&hellip;</span></li>');
    }
  }

  items.push(`
    <li class="page-item ${current >= totalPages ? 'disabled' : ''}">
      <button class="page-link" type="button" data-page="${current + 1}" aria-label="Next">&raquo;</button>
    </li>
  `);

  dom.paginationControls.innerHTML = items.join('');
}

function renderAnalytics() {
  renderKpiCards(dom.analyticsKpiRow, state.records);
  renderAnalyticsBreakdowns(dom.analyticsBreakdowns, state.records);
}

/* ---------------- Print Slip Helper ---------------- */
function printRegistrationSlip(record) {
  if (!record) return;
  const lang = getCurrentLanguage();
  dom.printSlipArea.innerHTML = `
    <div class="border rounded p-4">
      <div class="d-flex justify-content-between align-items-start border-bottom pb-3 mb-4">
        <div>
          <h1 class="h4 fw-bold mb-1">${escapeHtml(APP_CONFIG.appName)}</h1>
          <div class="text-muted">${escapeHtml(t('brandSubtitle'))} — ${escapeHtml(t('slipSubtitle'))}</div>
        </div>
        <div class="text-end">
          <div class="small text-muted">${escapeHtml(t('detailId'))}</div>
          <div class="fs-5 fw-bold font-monospace">${escapeHtml(record.id)}</div>
        </div>
      </div>
      ${renderRecordDetailsHtml(record)}
      <div class="border-top mt-4 pt-3 small text-muted d-flex justify-content-between">
        <span>${escapeHtml(t('slipPrintedOn'))} ${escapeHtml(formatTimestampDisplay(new Date().toISOString(), lang))}</span>
        <span>${escapeHtml(translateOption('organization', record.organization, lang))}</span>
      </div>
    </div>
  `;

  document.body.classList.add('printing-slip');
  const cleanup = () => document.body.classList.remove('printing-slip');
  window.addEventListener('afterprint', cleanup, { once: true });
  setTimeout(cleanup, 1500);
  window.print();
}

function renderSuccessModalBody(record, mode) {
  dom.registrationSuccessBody.innerHTML = `
    <p class="small text-body-secondary mb-3">
      ${escapeHtml(mode === 'sheets' ? t('savedToSheets') : t('savedToLocal'))}
    </p>
    <div class="p-3 rounded bg-body-tertiary border">
      ${renderRecordDetailsHtml(record)}
    </div>
  `;
}

/* ---------------- Submit Handlers (Create & Edit) ---------------- */
async function performCreateRegistration(rawValues) {
  setButtonLoading(dom.submitRegisterBtn, true);
  try {
    const result = await createRegistration(rawValues);
    state.records.push(result.record);
    state.lastSuccessRecord = result.record;
    state.lastSuccessMode = result.mode;
    registerFormCtrl.reset();
    updateDerivedViews();

    renderSuccessModalBody(result.record, result.mode);
    modals.success.show();
  } catch (err) {
    if (err.fieldErrors) {
      registerFormCtrl.applyValidationErrors(err.fieldErrors, err.errorCodes);
    }
    showToast({
      title: t('toastRegErrorTitle'),
      message: err.message || t('toastRegErrorMsg'),
      variant: 'danger',
    });
  } finally {
    setButtonLoading(dom.submitRegisterBtn, false);
  }
}

async function performUpdateRegistration(id, rawValues) {
  setButtonLoading(dom.saveEditBtn, true);
  try {
    const result = await updateRegistration(id, rawValues);
    const idx = state.records.findIndex((r) => r.id === id);
    if (idx !== -1) {
      state.records[idx] = result.record;
    }
    modals.edit.hide();
    updateDerivedViews();
    showToast({
      title: t('toastUpdatedTitle'),
      message: t('toastUpdatedMsg', { id: result.record.id }),
      variant: 'success',
    });
  } catch (err) {
    if (err.fieldErrors) {
      editFormCtrl.applyValidationErrors(err.fieldErrors, err.errorCodes);
    }
    showToast({
      title: t('toastUpdateFailTitle'),
      message: err.message || t('toastUpdateFailMsg'),
      variant: 'danger',
    });
  } finally {
    setButtonLoading(dom.saveEditBtn, false);
  }
}

function showDuplicateWarning(dupInfo, onProceed) {
  const existing = dupInfo.match;
  const reasonLabel =
    dupInfo.reason === 'phone'
      ? t('dupPhoneReason', { phone: escapeHtml(existing.phone_number) })
      : t('dupIdentityReason');

  dom.duplicateWarningBody.innerHTML = `
    <p class="small mb-3">${reasonLabel}</p>
    <div class="p-3 rounded bg-body-tertiary border small">
      <div><strong>${escapeHtml(t('thId'))}:</strong> <span class="id-pill">${escapeHtml(existing.id)}</span></div>
      <div class="mt-1"><strong>${escapeHtml(t('thFullName'))}:</strong> ${escapeHtml(`${existing.first_name} ${existing.last_name}`)}</div>
      <div><strong>${escapeHtml(t('thRole'))}:</strong> ${escapeHtml(translateOption('role', existing.role))} · ${escapeHtml(translateOption('organization', existing.organization))}</div>
      <div><strong>${escapeHtml(t('thPhone'))}:</strong> ${escapeHtml(existing.phone_number)}</div>
    </div>
  `;
  state.pendingDuplicateAction = onProceed;
  modals.duplicateWarning.show();
}

/* ---------------- Record Action Dispatchers ---------------- */
function openViewModal(id) {
  const record = state.records.find((r) => r.id === id);
  if (!record) return;
  state.viewingRecord = record;
  dom.viewRecordModalTitle.textContent = `${record.first_name} ${record.last_name} (${record.id})`;
  dom.viewRecordModalBody.innerHTML = renderRecordDetailsHtml(record);
  modals.view.show();
}

function openEditModal(id) {
  const record = state.records.find((r) => r.id === id);
  if (!record) return;
  state.editingId = id;
  dom.editRecordIdBadge.textContent = record.id;
  editFormCtrl.setValues(record);
  modals.edit.show();
}

function openDeleteModal(id) {
  const record = state.records.find((r) => r.id === id);
  if (!record) return;
  state.deletingId = id;
  dom.deleteConfirmTargetInfo.innerHTML = `
    <div><span class="id-pill">${escapeHtml(record.id)}</span></div>
    <div class="fw-bold mt-2">${escapeHtml(`${record.first_name} ${record.last_name}`)}</div>
    <div class="small text-body-secondary">${escapeHtml(translateOption('role', record.role))} · ${escapeHtml(translateOption('organization', record.organization))}</div>
  `;
  modals.deleteConfirm.show();
}

/* ---------------- Apps Script Preview Loader ---------------- */
async function loadAppsScriptPreview() {
  try {
    const res = await fetch('./backend/Code.gs');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();
    state.appsScriptSource = text;
    dom.appsScriptPreview.textContent = text;
  } catch {
    dom.appsScriptPreview.textContent =
      'Open backend/Code.gs in the repository to copy the Google Apps Script code.';
  }
}

/* ---------------- Event Listeners ---------------- */
function bindEvents() {
  dom.brandTitle.textContent = APP_CONFIG.appName;
  dom.rowsPerPageSelect.value = String(state.pagination.perPage);

  dom.langSwitcherBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  dom.themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-bs-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  dom.navTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  dom.connectionStatusBtn.addEventListener('click', () => switchTab('setup'));
  dom.openSetupFromBannerBtn.addEventListener('click', () => switchTab('setup'));
  dom.goToRegisterBtn.addEventListener('click', () => switchTab('register'));

  // Create Form Submit
  dom.registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rawValues = registerFormCtrl.getValues();
    const validation = validateRegistration(rawValues);
    if (!validation.valid) {
      registerFormCtrl.applyValidationErrors(validation.errors, validation.errorCodes);
      showToast({
        title: t('toastCheckFieldsTitle'),
        message: t('toastCheckFieldsMsg'),
        variant: 'warning',
      });
      return;
    }

    const dup = findPotentialDuplicate(validation.data, state.records);
    if (dup) {
      showDuplicateWarning(dup, () => performCreateRegistration(validation.data));
      return;
    }

    await performCreateRegistration(validation.data);
  });

  dom.resetRegisterFormBtn.addEventListener('click', () => {
    registerFormCtrl.reset();
    showToast({ title: t('toastClearedTitle'), message: t('toastClearedMsg'), variant: 'info' });
  });

  // Edit Form Submit
  dom.editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.editingId) return;
    const rawValues = editFormCtrl.getValues();
    const validation = validateRegistration(rawValues);
    if (!validation.valid) {
      editFormCtrl.applyValidationErrors(validation.errors, validation.errorCodes);
      return;
    }

    const dup = findPotentialDuplicate(validation.data, state.records, state.editingId);
    if (dup) {
      showDuplicateWarning(dup, () => performUpdateRegistration(state.editingId, validation.data));
      return;
    }

    await performUpdateRegistration(state.editingId, validation.data);
  });

  // Duplicate Warning Proceed
  dom.proceedDuplicateBtn.addEventListener('click', () => {
    const action = state.pendingDuplicateAction;
    state.pendingDuplicateAction = null;
    const dupModalEl = document.getElementById('duplicateWarningModal');
    dupModalEl.addEventListener(
      'hidden.bs.modal',
      async () => {
        if (typeof action === 'function') {
          await action();
        }
      },
      { once: true }
    );
    modals.duplicateWarning.hide();
  });

  // Delete Confirmation
  dom.confirmDeleteBtn.addEventListener('click', async () => {
    if (!state.deletingId) return;
    const targetId = state.deletingId;
    setButtonLoading(dom.confirmDeleteBtn, true);
    try {
      await deleteRegistration(targetId);
      state.records = state.records.filter((r) => r.id !== targetId);
      state.selectedIds.delete(targetId);
      state.deletingId = null;
      modals.deleteConfirm.hide();
      updateDerivedViews();
      showToast({
        title: t('toastDeletedTitle'),
        message: t('toastDeletedMsg', { id: targetId }),
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: t('toastDeleteFailTitle'),
        message: err.message || t('toastDeleteFailMsg'),
        variant: 'danger',
      });
    } finally {
      setButtonLoading(dom.confirmDeleteBtn, false);
    }
  });

  // Success & View Modal Actions
  dom.printSuccessSlipBtn.addEventListener('click', () => {
    printRegistrationSlip(state.lastSuccessRecord);
  });
  dom.successViewDirectoryBtn.addEventListener('click', () => {
    modals.success.hide();
    switchTab('directory');
  });
  dom.viewModalPrintBtn.addEventListener('click', () => {
    printRegistrationSlip(state.viewingRecord);
  });
  dom.viewModalEditBtn.addEventListener('click', () => {
    if (!state.viewingRecord) return;
    const targetId = state.viewingRecord.id;
    const viewModalEl = document.getElementById('viewRecordModal');
    viewModalEl.addEventListener(
      'hidden.bs.modal',
      () => openEditModal(targetId),
      { once: true }
    );
    modals.view.hide();
  });

  // Directory Search, Filters & Sort
  dom.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    state.pagination.page = 1;
    renderDirectory();
  });

  const bindFilter = (el, key) => {
    el.addEventListener('change', (e) => {
      state.filters[key] = e.target.value;
      state.pagination.page = 1;
      renderDirectory();
    });
  };
  bindFilter(dom.filterRole, 'role');
  bindFilter(dom.filterOrg, 'organization');
  bindFilter(dom.filterCert, 'medical_certificate');
  bindFilter(dom.filterGender, 'gender');

  const clearAllFilters = () => {
    state.search = '';
    state.filters = { role: '', organization: '', medical_certificate: '', gender: '' };
    state.pagination.page = 1;
    dom.searchInput.value = '';
    dom.filterRole.value = '';
    dom.filterOrg.value = '';
    dom.filterCert.value = '';
    dom.filterGender.value = '';
    renderDirectory();
  };

  dom.clearFiltersBtn.addEventListener('click', clearAllFilters);
  dom.emptyStateActionBtn.addEventListener('click', () => {
    if (dom.emptyStateActionBtn.dataset.emptyMode === 'clear') {
      clearAllFilters();
    } else {
      switchTab('register');
    }
  });

  document.querySelectorAll('.sortable-th').forEach((th) => {
    th.addEventListener('click', () => {
      const sortField = th.dataset.sort;
      if (state.sort.field === sortField) {
        state.sort.direction = state.sort.direction === 'asc' ? 'desc' : 'asc';
      } else {
        state.sort.field = sortField;
        state.sort.direction = 'asc';
      }
      renderDirectory();
    });
  });

  // Row Actions & Selection (delegated for both desktop table and mobile cards)
  const handleDirectoryClick = (e) => {
    const actionBtn = e.target.closest('[data-action]');
    if (!actionBtn) return;
    const { action, id } = actionBtn.dataset;
    if (action === 'view') openViewModal(id);
    if (action === 'edit') openEditModal(id);
    if (action === 'delete') openDeleteModal(id);
  };

  const handleRowSelection = (e) => {
    const cb = e.target.closest('.row-select-checkbox');
    if (!cb) return;
    if (cb.checked) {
      state.selectedIds.add(cb.value);
    } else {
      state.selectedIds.delete(cb.value);
    }
    renderDirectory();
  };

  dom.directoryTableBody.addEventListener('click', handleDirectoryClick);
  dom.mobileCardsContainer.addEventListener('click', handleDirectoryClick);
  dom.directoryTableBody.addEventListener('change', handleRowSelection);
  dom.mobileCardsContainer.addEventListener('change', handleRowSelection);

  dom.selectAllRowsCheckbox.addEventListener('change', (e) => {
    const filtered = getFilteredAndSortedRecords();
    const startIdx = (state.pagination.page - 1) * state.pagination.perPage;
    const pageRecords = filtered.slice(startIdx, startIdx + state.pagination.perPage);
    if (e.target.checked) {
      pageRecords.forEach((r) => state.selectedIds.add(r.id));
    } else {
      pageRecords.forEach((r) => state.selectedIds.delete(r.id));
    }
    renderDirectory();
  });

  dom.clearSelectionBtn.addEventListener('click', () => {
    state.selectedIds.clear();
    renderDirectory();
  });

  // Pagination
  dom.rowsPerPageSelect.addEventListener('change', (e) => {
    state.pagination.perPage = Number(e.target.value) || APP_CONFIG.defaultRowsPerPage;
    state.pagination.page = 1;
    renderDirectory();
  });

  dom.paginationControls.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-page]');
    if (!btn || btn.closest('.disabled')) return;
    const nextPage = Number(btn.dataset.page);
    if (Number.isFinite(nextPage) && nextPage >= 1) {
      state.pagination.page = nextPage;
      renderDirectory();
    }
  });

  // Refresh, Export & Print
  dom.refreshRecordsBtn.addEventListener('click', () => loadRecords());

  dom.exportCsvBtn.addEventListener('click', () => {
    const rows = getFilteredAndSortedRecords();
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownload(recordsToCsv(rows), `registrations-${stamp}.csv`, 'text/csv;charset=utf-8;');
    showToast({
      title: t('toastExportCsvTitle'),
      message: t('toastExportCountMsg', { count: rows.length }),
      variant: 'success',
    });
  });

  dom.exportSelectedCsvBtn.addEventListener('click', () => {
    const rows = state.records.filter((r) => state.selectedIds.has(r.id));
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownload(recordsToCsv(rows), `registrations-selected-${stamp}.csv`, 'text/csv;charset=utf-8;');
    showToast({
      title: t('toastExportSelectedTitle'),
      message: t('toastExportSelectedMsg', { count: rows.length }),
      variant: 'success',
    });
  });

  dom.exportJsonBtn.addEventListener('click', () => {
    const rows = getFilteredAndSortedRecords();
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownload(recordsToJson(rows), `registrations-${stamp}.json`, 'application/json;charset=utf-8;');
    showToast({
      title: t('toastExportJsonTitle'),
      message: t('toastExportCountMsg', { count: rows.length }),
      variant: 'success',
    });
  });

  dom.printDirectoryBtn.addEventListener('click', () => {
    document.body.classList.remove('printing-slip');
    window.print();
  });

  // Google Sheets Setup Actions
  dom.testConnectionBtn.addEventListener('click', async () => {
    const url = dom.scriptUrlInput.value.trim();
    dom.testConnectionBtn.disabled = true;
    dom.connectionTestResult.className = 'alert alert-info small mb-0';
    dom.connectionTestResult.textContent = t('testingConnMsg');

    try {
      const info = await testGoogleSheetsConnection(url);
      dom.connectionTestResult.className = 'alert alert-success small mb-0';
      dom.connectionTestResult.textContent = t('connSuccessMsg', {
        sheet: info.sheetName,
        count: info.totalRecords ?? 0,
      });
    } catch (err) {
      dom.connectionTestResult.className = 'alert alert-danger small mb-0';
      dom.connectionTestResult.textContent = err.message || t('connFailMsg');
    } finally {
      dom.testConnectionBtn.disabled = false;
    }
  });

  dom.sheetConfigForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = dom.scriptUrlInput.value.trim();
    try {
      saveScriptUrl(url);
      dom.connectionTestResult.className = 'alert alert-success small mb-0';
      dom.connectionTestResult.textContent = url ? t('urlSavedMsg') : t('switchedLocalMsg');
      await loadRecords();
      showToast({
        title: url ? t('toastSheetsConnectedTitle') : t('toastLocalActiveTitle'),
        message: url ? t('toastSheetsConnectedMsg') : t('toastLocalActiveMsg'),
        variant: 'success',
      });
    } catch (err) {
      dom.connectionTestResult.className = 'alert alert-danger small mb-0';
      dom.connectionTestResult.textContent = err.message;
    }
  });

  dom.disconnectSheetsBtn.addEventListener('click', async () => {
    saveScriptUrl('');
    dom.scriptUrlInput.value = APP_CONFIG.googleScriptUrl || '';
    dom.connectionTestResult.className = 'd-none';
    await loadRecords();
    showToast({
      title: t('toastDisconnectedTitle'),
      message: t('toastDisconnectedMsg'),
      variant: 'info',
    });
  });

  const handleSyncLocal = async () => {
    dom.syncLocalNowBtn.disabled = true;
    try {
      const res = await syncLocalRecordsToSheets();
      await loadRecords({ silent: true });
      showToast({
        title: t('toastSyncCompleteTitle'),
        message: t('toastSyncCompleteMsg', { count: res.syncedCount }),
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: t('toastSyncFailTitle'),
        message: err.message || t('toastSyncFailMsg'),
        variant: 'danger',
      });
    } finally {
      dom.syncLocalNowBtn.disabled = false;
    }
  };

  dom.syncLocalNowBtn.addEventListener('click', handleSyncLocal);
  dom.syncHeaderBtn.addEventListener('click', () => switchTab('setup'));

  dom.copyAppsScriptBtn.addEventListener('click', async () => {
    if (!state.appsScriptSource) {
      showToast({
        title: t('toastCopyUnavailableTitle'),
        message: t('toastCopyUnavailableMsg'),
        variant: 'warning',
      });
      return;
    }
    try {
      await navigator.clipboard.writeText(state.appsScriptSource);
      showToast({
        title: t('toastCopiedTitle'),
        message: t('toastCopiedMsg'),
        variant: 'success',
      });
    } catch {
      showToast({
        title: t('toastCopyFailTitle'),
        message: t('toastCopyFailMsg'),
        variant: 'warning',
      });
    }
  });

  dom.downloadAppsScriptBtn.addEventListener('click', () => {
    if (!state.appsScriptSource) return;
    triggerDownload(state.appsScriptSource, 'Code.gs', 'text/plain;charset=utf-8;');
  });
}

/* ---------------- Bootstrap ---------------- */
async function init() {
  initTheme();
  bindEvents();
  initLanguage();

  const initialHash = window.location.hash.replace('#', '');
  if (dom.tabViews[initialHash]) {
    switchTab(initialHash, false);
  } else {
    switchTab('register', false);
  }

  updateConnectionIndicators();
  await Promise.all([loadRecords({ silent: true }), loadAppsScriptPreview()]);
}

init();
