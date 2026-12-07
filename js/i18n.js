import { APP_CONFIG } from './config.js';

export const TRANSLATIONS = Object.freeze({
  en: {
    pageTitle: 'Collegium 7 · 2026 — Registration Portal',
    brandTitle: 'Collegium 7 · 2026',
    brandSubtitle: 'Medical & Staff Registration Portal',
    footerLeft: 'Collegium 7 · 2026 Registration System',
    footerRight: 'Bootstrap 5 · Google Sheets Database · GitHub Pages Ready',

    // Navigation & Connection
    navRegister: 'Register',
    navDirectory: 'Directory',
    navAnalytics: 'Analytics',
    navSetup: 'Sheet Setup',
    connSheets: 'Google Sheets',
    connLocal: 'Local Mode',
    connTitle: 'Database connection status',
    syncBtnTitle: 'Sync local records to Google Sheets',
    themeToggleLabel: 'Toggle light or dark theme',
    langSwitchLabel: 'Switch language',

    // Local Banner
    localBannerHtml:
      '<strong>Running in Local Browser Mode.</strong> Records are saved in this browser until you connect your Google Sheet Web App URL.',
    localBannerBtn: 'Connect Google Sheets',

    // Registration Form
    registerHeading: 'Participant Registration',
    registerSubheadingHtml:
      'Complete all required fields (<span class="text-danger">*</span>). Registration ID is automatically assigned.',
    autoIdLabel: 'Auto Registration ID',
    clearFormBtn: 'Clear Form',
    submitRegisterBtn: 'Submit Registration',
    savingSpinner: 'Saving...',

    // Form Sections & Fields
    secPersonal: 'Personal Information',
    secProfessional: 'Professional & Credential Details',
    secAdditional: 'Additional Information',
    fieldFirstName: 'First Name',
    phFirstName: 'Enter first name',
    fieldLastName: 'Last Name',
    phLastName: 'Enter last name',
    fieldDob: 'Date of Birth',
    fieldGender: 'Gender',
    phGender: 'Select gender...',
    fieldPhone: 'Phone Number',
    phPhone: 'e.g., 012 345 678',
    fieldRole: 'Role',
    phRole: 'Select role...',
    fieldOrganization: 'Organization',
    phOrganization: 'Select organization...',
    fieldMedCert: 'Medical Certificate',
    phMedCert: 'Select status...',
    fieldCouncilNumber: 'Medical Council Number',
    phCouncilNumber: 'Enter Medical Council registration #',
    badgeRequired: 'Required',
    badgeNotRequired: 'Not Required',
    badgeConditional: 'Conditional',
    councilHelpHave: 'Required because Medical Certificate is set to "Have".',
    councilHelpNoHave: 'Not required because Medical Certificate is set to "No have".',
    councilHelpDefault: 'Select "Have" under Medical Certificate to enable and require this field.',
    fieldOther: 'Other',
    optionalLabel: '(Optional)',
    phOther: 'Optional notes, private hospital name, department, or remarks',

    // Canonical Option Display Labels
    options: {
      role: {
        Doctor: 'Doctor',
        'Specialist Doctor': 'Specialist Doctor',
        Professor: 'Professor',
        Nurse: 'Nurse',
        Employee: 'Employee',
      },
      gender: {
        Male: 'Male',
        Female: 'Female',
      },
      medical_certificate: {
        Have: 'Have',
        'No have': 'No have',
      },
      organization: {
        'Siem Reap Referral Hospital': 'Siem Reap Referral Hospital',
        'Private Hospital': 'Private Hospital',
      },
    },

    // Validation Errors
    errors: {
      first_name_required: 'First name is required.',
      first_name_max: 'First name must be 100 characters or fewer.',
      last_name_required: 'Last name is required.',
      last_name_max: 'Last name must be 100 characters or fewer.',
      dob_required: 'Date of birth is required.',
      dob_invalid: 'Enter a valid calendar date (YYYY-MM-DD).',
      dob_min: 'Date of birth must be on or after 1900-01-01.',
      dob_future: 'Date of birth cannot be in the future.',
      role_invalid: 'Please select a valid role.',
      gender_invalid: 'Please select a valid gender.',
      cert_invalid: 'Please select medical certificate status.',
      council_required: 'Medical council number is required when Medical Certificate is "Have".',
      council_length: 'Medical council number must be 2–50 characters.',
      council_format:
        'Medical council number may contain letters, numbers, spaces, hyphens, slashes, or dots.',
      org_invalid: 'Please select an organization.',
      phone_required: 'Phone number is required.',
      phone_chars: 'Phone number contains invalid characters.',
      phone_digits: 'Phone number must contain between 7 and 15 digits.',
      other_max: 'Additional notes must be 500 characters or fewer.',
    },

    // KPI Cards
    kpiTotal: 'Total Registered',
    kpiTotalSub: 'All participants',
    kpiDoctors: 'Doctors & Professors',
    kpiDoctorsSub: '{nurse} Nurse · {employee} Employee',
    kpiCert: 'Medical Certificate',
    kpiCertSub: '{without} without certificate',
    kpiOrg: 'Organizations',
    kpiOrgSub: 'SR Referral / Private',

    // Directory
    searchLabel: 'Search Records',
    searchPh: 'ID, name, phone, council #, notes...',
    filterRoleLabel: 'Role',
    filterAllRoles: 'All Roles',
    filterOrgLabel: 'Organization',
    filterAllOrgs: 'All Organizations',
    filterCertLabel: 'Certificate',
    filterAllCerts: 'All Statuses',
    filterGenderLabel: 'Gender',
    filterAllGenders: 'All Genders',
    resetFiltersBtn: 'Reset filters',
    refreshBtn: 'Refresh',
    exportBtn: 'Export',
    exportCsvBtn: 'Export CSV (Excel)',
    exportJsonBtn: 'Export JSON',
    printDirectoryBtn: 'Print Directory',
    newRegBtn: 'New Registration',
    selectedCount: '{count} selected',
    exportSelectedBtn: 'Export Selected',
    clearSelectionBtn: 'Clear',
    loadingRecords: 'Loading registrations...',
    emptyNoRecordsTitle: 'No Registrations Yet',
    emptyNoRecordsDesc: 'Submit the registration form to add the first participant record.',
    emptyNoRecordsBtn: 'Register Participant',
    emptyNoMatchTitle: 'No Matching Records',
    emptyNoMatchDesc: 'Try adjusting your search query or clearing active filter criteria.',
    emptyNoMatchBtn: 'Reset All Filters',
    thId: 'ID',
    thFullName: 'Full Name',
    thDob: 'Date of Birth',
    thRole: 'Role',
    thGender: 'Gender',
    thMedCert: 'Medical Certificate',
    thOrg: 'Organization',
    thPhone: 'Phone',
    thActions: 'Actions',
    rowsLabel: 'Rows:',
    summaryTotal: '{total} total record(s)',
    summaryMatching: '{matched} matching of {total} record(s)',
    paginationRange: 'Showing {start}–{end} of {total}',
    yearsShort: 'yrs',
    yearsOld: '{age} years old',
    dobShort: 'DOB',
    certLabelColon: 'Certificate:',
    otherLabelColon: 'Other:',
    btnView: 'View',
    btnEdit: 'Edit',
    btnDelete: 'Delete',
    titleViewDetails: 'View details',

    // Analytics
    analyticsRoleTitle: 'Participants by Role',
    analyticsOrgTitle: 'Participants by Organization',
    analyticsCertTitle: 'Medical Certificate Status',
    analyticsGenderTitle: 'Gender Distribution',
    analyticsLatestTitle: 'Latest Registrations',
    analyticsNoRecords: 'No registrations recorded yet.',
    thParticipant: 'Participant',
    thRecorded: 'Recorded',

    // Setup Tab
    setupTitle: 'Google Sheets Database',
    setupBadgeLocal: 'Local Mode',
    setupBadgeConfig: 'Connected (config.js)',
    setupBadgeBrowser: 'Connected (Browser)',
    setupDesc:
      'Connect this app to your Google Sheet using a Google Apps Script Web App URL. Once connected, every registration, update, and deletion is stored directly in your Google Sheet.',
    setupUrlLabel: 'Google Apps Script Web App URL',
    setupUrlHelpHtml:
      'Saved in your browser for testing. For public GitHub Pages hosting, also paste it into <code>js/config.js</code>.',
    testConnBtn: 'Test Connection',
    saveConnBtn: 'Save & Connect',
    useLocalBtn: 'Use Local Mode',
    syncNoticeHtml:
      '<strong id="localSyncCountLabel">{count} local record(s)</strong> found in browser storage. Push them to your Google Sheet now.',
    syncNowBtn: 'Sync to Sheet',
    guideTitle: 'Apps Script & GitHub Guide',
    copyCodeBtn: 'Copy Code.gs',
    downloadBtn: 'Download',
    guideStepsHtml: `
      <li>Create a new Google Sheet in Google Drive and open <strong>Extensions &rarr; Apps Script</strong>.</li>
      <li>Click <strong>Copy Code.gs</strong> above, replace the code in Apps Script, and save.</li>
      <li>Click <strong>Deploy &rarr; New deployment &rarr; Web app</strong>. Set <em>Execute as: Me</em> and <em>Who has access: Anyone</em>.</li>
      <li>Authorize the script, copy the <code>/exec</code> Web App URL, and connect it on the left.</li>
      <li>For GitHub hosting: set <code>googleScriptUrl</code> in <code>js/config.js</code>, push to GitHub, and enable GitHub Pages (workflow included in <code>.github/workflows/pages.yml</code>).</li>
    `,
    testingConnMsg: 'Testing connection to Google Apps Script...',
    connSuccessMsg: 'Connected! Sheet "{sheet}" has {count} record(s).',
    connFailMsg: 'Connection test failed.',
    urlSavedMsg: 'Google Sheets URL saved. Loading records...',
    switchedLocalMsg: 'Switched to Local Browser Mode.',

    // Details & Modals
    detailId: 'Registration ID',
    detailFullName: 'Full Name',
    detailDob: 'Date of Birth',
    detailGender: 'Gender',
    detailRole: 'Role',
    detailOrg: 'Organization',
    detailMedCert: 'Medical Certificate',
    detailCouncilNo: 'Medical Council Number',
    detailCouncilNotReq: 'Not Required (No have)',
    detailPhone: 'Phone Number',
    detailOther: 'Other / Remarks',
    detailCreatedAt: 'Registered At',
    detailUpdatedAt: 'Last Updated',
    modalSuccessTitle: 'Registration Submitted',
    savedToSheets: 'Saved to Google Sheets Database.',
    savedToLocal: 'Saved to Local Browser Storage.',
    btnPrintSlip: 'Print Slip',
    btnViewDirectory: 'View Directory',
    btnRegisterAnother: 'Register Another',
    modalViewTitleDefault: 'Registration Details',
    btnEditRecord: 'Edit Record',
    btnClose: 'Close',
    modalEditTitle: 'Edit Registration',
    recordIdPrefix: 'Record ID:',
    btnCancel: 'Cancel',
    btnSaveChanges: 'Save Changes',
    updatingSpinner: 'Updating...',
    modalDeleteTitle: 'Delete Registration',
    deletePrompt: 'Are you sure you want to permanently delete this registration?',
    btnDeletePerm: 'Delete Permanently',
    deletingSpinner: 'Deleting...',
    modalDupTitle: 'Possible Duplicate Found',
    dupPhoneReason: 'The phone number <strong>{phone}</strong> is already registered.',
    dupIdentityReason: 'A participant with the same full name and date of birth already exists.',
    btnDupReview: 'Go Back & Review',
    btnDupProceed: 'Submit Anyway',
    slipSubtitle: 'Registration Slip',
    slipPrintedOn: 'Printed on',

    // Toasts
    toastCheckFieldsTitle: 'Check Form Fields',
    toastCheckFieldsMsg: 'Please complete all required fields correctly.',
    toastClearedTitle: 'Cleared',
    toastClearedMsg: 'Form inputs reset.',
    toastRegErrorTitle: 'Registration Error',
    toastRegErrorMsg: 'Unable to save registration.',
    toastUpdatedTitle: 'Updated',
    toastUpdatedMsg: 'Record {id} updated successfully.',
    toastUpdateFailTitle: 'Update Failed',
    toastUpdateFailMsg: 'Unable to update registration.',
    toastDeletedTitle: 'Deleted',
    toastDeletedMsg: 'Registration {id} removed.',
    toastDeleteFailTitle: 'Delete Failed',
    toastDeleteFailMsg: 'Unable to delete registration.',
    toastLoadFailTitle: 'Load Failed',
    toastLoadFailMsg: 'Could not load records from Google Sheets.',
    toastExportCsvTitle: 'Exported CSV',
    toastExportSelectedTitle: 'Exported Selected',
    toastExportJsonTitle: 'Exported JSON',
    toastExportCountMsg: 'Downloaded {count} record(s).',
    toastExportSelectedMsg: 'Downloaded {count} selected record(s).',
    toastSheetsConnectedTitle: 'Google Sheets Connected',
    toastSheetsConnectedMsg: 'All registrations now sync directly with your Google Sheet.',
    toastLocalActiveTitle: 'Local Mode Active',
    toastLocalActiveMsg: 'Using browser local storage.',
    toastDisconnectedTitle: 'Disconnected',
    toastDisconnectedMsg: 'Switched back to Local Browser Mode.',
    toastSyncCompleteTitle: 'Sync Complete',
    toastSyncCompleteMsg: 'Uploaded {count} local record(s) to Google Sheets.',
    toastSyncFailTitle: 'Sync Failed',
    toastSyncFailMsg: 'Unable to sync local records.',
    toastCopyUnavailableTitle: 'Unavailable',
    toastCopyUnavailableMsg: 'Serve the app over HTTP or open backend/Code.gs directly.',
    toastCopiedTitle: 'Copied Code.gs',
    toastCopiedMsg: 'Google Apps Script backend copied to clipboard.',
    toastCopyFailTitle: 'Copy Failed',
    toastCopyFailMsg: 'Clipboard access was blocked by browser.',
  },
  km: {
    pageTitle: 'Collegium 7 · ២០២៦ — ប្រព័ន្ធចុះឈ្មោះ',
    brandTitle: 'Collegium 7 · 2026',
    brandSubtitle: 'ប្រព័ន្ធចុះឈ្មោះមន្ត្រីសុខាភិបាល និងបុគ្គលិក',
    footerLeft: 'ប្រព័ន្ធចុះឈ្មោះ Collegium 7 · 2026',
    footerRight: 'Bootstrap 5 · មូលដ្ឋានទិន្នន័យ Google Sheets · GitHub Pages',

    // Navigation & Connection
    navRegister: 'ចុះឈ្មោះ',
    navDirectory: 'បញ្ជីឈ្មោះ',
    navAnalytics: 'ស្ថិតិ និងវិភាគ',
    navSetup: 'ភ្ជាប់ Sheet',
    connSheets: 'Google Sheets',
    connLocal: 'ទិន្នន័យក្នុងកម្មវិធី',
    connTitle: 'ស្ថានភាពការភ្ជាប់មូលដ្ឋានទិន្នន័យ',
    syncBtnTitle: 'បញ្ជូនទិន្នន័យក្នុងកម្មវិធីទៅ Google Sheets',
    themeToggleLabel: 'ប្ដូរពន្លឺ ឬងងឹត',
    langSwitchLabel: 'ប្ដូរភាសា',

    // Local Banner
    localBannerHtml:
      '<strong>កំពុងដំណើរការក្នុងកម្មវិធីរុករក (Local Mode)។</strong> ទិន្នន័យត្រូវបានរក្សាទុកក្នុងកម្មវិធីរុករកនេះ រហូតដល់អ្នកភ្ជាប់តំណ Google Sheet Web App URL។',
    localBannerBtn: 'ភ្ជាប់ Google Sheets',

    // Registration Form
    registerHeading: 'ទម្រង់ចុះឈ្មោះអ្នកចូលរួម',
    registerSubheadingHtml:
      'សូមបំពេញគ្រប់ប្រអប់ដែលចាំបាច់ (<span class="text-danger">*</span>)។ លេខសម្គាល់ចុះឈ្មោះត្រូវបានបង្កើតដោយស្វ័យប្រវត្តិ។',
    autoIdLabel: 'លេខសម្គាល់ស្វ័យប្រវត្តិ',
    clearFormBtn: 'សម្អាតទម្រង់',
    submitRegisterBtn: 'ដាក់ស្នើចុះឈ្មោះ',
    savingSpinner: 'កំពុងរក្សាទុក...',

    // Form Sections & Fields
    secPersonal: 'ព័ត៌មានផ្ទាល់ខ្លួន',
    secProfessional: 'ព័ត៌មានវិជ្ជាជីវៈ និងវិញ្ញាបនបត្រ',
    secAdditional: 'ព័ត៌មានបន្ថែម',
    fieldFirstName: 'នាមខ្លួន',
    phFirstName: 'បញ្ចូលនាមខ្លួន',
    fieldLastName: 'នាមត្រកូល',
    phLastName: 'បញ្ចូលនាមត្រកូល',
    fieldDob: 'ថ្ងៃខែឆ្នាំកំណើត',
    fieldGender: 'ភេទ',
    phGender: 'ជ្រើសរើសភេទ...',
    fieldPhone: 'លេខទូរស័ព្ទ',
    phPhone: 'ឧ. 012 345 678',
    fieldRole: 'តួនាទី',
    phRole: 'ជ្រើសរើសតួនាទី...',
    fieldOrganization: 'អង្គភាព / មន្ទីរពេទ្យ',
    phOrganization: 'ជ្រើសរើសអង្គភាព...',
    fieldMedCert: 'វិញ្ញាបនបត្រវេជ្ជសាស្ត្រ',
    phMedCert: 'ជ្រើសរើសស្ថានភាព...',
    fieldCouncilNumber: 'លេខចុះបញ្ជីគណៈវិជ្ជាជីវៈ',
    phCouncilNumber: 'បញ្ចូលលេខចុះបញ្ជីគណៈគ្រូពេទ្យ',
    badgeRequired: 'ចាំបាច់',
    badgeNotRequired: 'មិនចាំបាច់',
    badgeConditional: 'តាមលក្ខខណ្ឌ',
    councilHelpHave: 'ចាំបាច់ត្រូវបំពេញ ព្រោះវិញ្ញាបនបត្រវេជ្ជសាស្ត្រត្រូវបានជ្រើសរើស "មាន"។',
    councilHelpNoHave: 'មិនចាំបាច់បំពេញទេ ព្រោះវិញ្ញាបនបត្រវេជ្ជសាស្ត្រត្រូវបានជ្រើសរើស "មិនមាន"។',
    councilHelpDefault: 'ជ្រើសរើស "មាន" ក្នុងវិញ្ញាបនបត្រវេជ្ជសាស្ត្រ ដើម្បីបើក និងបំពេញប្រអប់នេះ។',
    fieldOther: 'ផ្សេងៗ',
    optionalLabel: '(ស្រេចចិត្ត)',
    phOther: 'កំណត់ចំណាំបន្ថែម ឈ្មោះមន្ទីរពេទ្យឯកជន ផ្នែក ឬផ្សេងៗ',

    // Canonical Option Display Labels
    options: {
      role: {
        Doctor: 'វេជ្ជបណ្ឌិត',
        'Specialist Doctor': 'វេជ្ជបណ្ឌិតឯកទេស',
        Professor: 'សាស្ត្រាចារ្យ',
        Nurse: 'គិលានុបដ្ឋាក / គិលានុបដ្ឋាយិកា',
        Employee: 'បុគ្គលិក',
      },
      gender: {
        Male: 'ប្រុស',
        Female: 'ស្រី',
      },
      medical_certificate: {
        Have: 'មាន',
        'No have': 'មិនមាន',
      },
      organization: {
        'Siem Reap Referral Hospital': 'មន្ទីរពេទ្យបង្អែកខេត្តសៀមរាប',
        'Private Hospital': 'មន្ទីរពេទ្យឯកជន',
      },
    },

    // Validation Errors
    errors: {
      first_name_required: 'សូមបញ្ចូលនាមខ្លួន។',
      first_name_max: 'នាមខ្លួនមិនត្រូវលើសពី 100 តួអក្សរឡើយ។',
      last_name_required: 'សូមបញ្ចូលនាមត្រកូល។',
      last_name_max: 'នាមត្រកូលមិនត្រូវលើសពី 100 តួអក្សរឡើយ។',
      dob_required: 'សូមបញ្ចូលថ្ងៃខែឆ្នាំកំណើត។',
      dob_invalid: 'សូមបញ្ចូលថ្ងៃខែឆ្នាំកំណើតឱ្យបានត្រឹមត្រូវ (YYYY-MM-DD)។',
      dob_min: 'ថ្ងៃខែឆ្នាំកំណើតត្រូវតែចាប់ពី 1900-01-01 ឡើងទៅ។',
      dob_future: 'ថ្ងៃខែឆ្នាំកំណើតមិនអាចនៅពេលអនាគតបានទេ។',
      role_invalid: 'សូមជ្រើសរើសតួនាទីឱ្យបានត្រឹមត្រូវ។',
      gender_invalid: 'សូមជ្រើសរើសភេទឱ្យបានត្រឹមត្រូវ។',
      cert_invalid: 'សូមជ្រើសរើសស្ថានភាពវិញ្ញាបនបត្រវេជ្ជសាស្ត្រ។',
      council_required: 'តម្រូវឱ្យបញ្ចូលលេខចុះបញ្ជីគណៈវិជ្ជាជីវៈ នៅពេលវិញ្ញាបនបត្រវេជ្ជសាស្ត្រគឺ "មាន"។',
      council_length: 'លេខចុះបញ្ជីគណៈវិជ្ជាជីវៈត្រូវមានពី 2 ដល់ 50 តួអក្សរ។',
      council_format:
        'លេខចុះបញ្ជីអាចមានអក្សរ លេខ ដកឃ្លា សញ្ញាត្រេ (-) ស្លាស (/) ឬចុច (.)។',
      org_invalid: 'សូមជ្រើសរើសអង្គភាព ឬមន្ទីរពេទ្យ។',
      phone_required: 'សូមបញ្ចូលលេខទូរស័ព្ទ។',
      phone_chars: 'លេខទូរស័ព្ទមានតួអក្សរមិនត្រឹមត្រូវ។',
      phone_digits: 'លេខទូរស័ព្ទត្រូវមានពី 7 ដល់ 15 ខ្ទង់។',
      other_max: 'កំណត់ចំណាំផ្សេងៗមិនត្រូវលើសពី 500 តួអក្សរឡើយ។',
    },

    // KPI Cards
    kpiTotal: 'អ្នកចុះឈ្មោះសរុប',
    kpiTotalSub: 'អ្នកចូលរួមទាំងអស់',
    kpiDoctors: 'វេជ្ជបណ្ឌិត និងសាស្ត្រាចារ្យ',
    kpiDoctorsSub: 'គិលានុបដ្ឋាក {nurse} · បុគ្គលិក {employee}',
    kpiCert: 'វិញ្ញាបនបត្រវេជ្ជសាស្ត្រ',
    kpiCertSub: 'មិនមានវិញ្ញាបនបត្រ {without} នាក់',
    kpiOrg: 'អង្គភាព',
    kpiOrgSub: 'បង្អែកខេត្ត / ឯកជន',

    // Directory
    searchLabel: 'ស្វែងរកទិន្នន័យ',
    searchPh: 'លេខសម្គាល់ ឈ្មោះ ទូរស័ព្ទ លេខគណៈគ្រូពេទ្យ...',
    filterRoleLabel: 'តួនាទី',
    filterAllRoles: 'គ្រប់តួនាទី',
    filterOrgLabel: 'អង្គភាព',
    filterAllOrgs: 'គ្រប់អង្គភាព',
    filterCertLabel: 'វិញ្ញាបនបត្រ',
    filterAllCerts: 'គ្រប់ស្ថានភាព',
    filterGenderLabel: 'ភេទ',
    filterAllGenders: 'គ្រប់ភេទ',
    resetFiltersBtn: 'កំណត់តម្រងឡើងវិញ',
    refreshBtn: 'ធ្វើបច្ចុប្បន្នភាព',
    exportBtn: 'នាំចេញ',
    exportCsvBtn: 'នាំចេញ CSV (Excel)',
    exportJsonBtn: 'នាំចេញ JSON',
    printDirectoryBtn: 'បោះពុម្ពបញ្ជី',
    newRegBtn: 'ចុះឈ្មោះថ្មី',
    selectedCount: 'បានជ្រើសរើស {count}',
    exportSelectedBtn: 'នាំចេញដែលបានជ្រើស',
    clearSelectionBtn: 'សម្អាត',
    loadingRecords: 'កំពុងផ្ទុកទិន្នន័យ...',
    emptyNoRecordsTitle: 'មិនទាន់មានទិន្នន័យចុះឈ្មោះនៅឡើយទេ',
    emptyNoRecordsDesc: 'សូមដាក់ស្នើទម្រង់ចុះឈ្មោះ ដើម្បីបន្ថែមអ្នកចូលរួមដំបូង។',
    emptyNoRecordsBtn: 'ចុះឈ្មោះអ្នកចូលរួម',
    emptyNoMatchTitle: 'មិនមានទិន្នន័យត្រូវនឹងការស្វែងរក',
    emptyNoMatchDesc: 'សូមសាកល្បងកែប្រែពាក្យស្វែងរក ឬកំណត់តម្រងឡើងវិញ។',
    emptyNoMatchBtn: 'កំណត់តម្រងឡើងវិញ',
    thId: 'លេខសម្គាល់',
    thFullName: 'ឈ្មោះពេញ',
    thDob: 'ថ្ងៃខែឆ្នាំកំណើត',
    thRole: 'តួនាទី',
    thGender: 'ភេទ',
    thMedCert: 'វិញ្ញាបនបត្រវេជ្ជសាស្ត្រ',
    thOrg: 'អង្គភាព',
    thPhone: 'ទូរស័ព្ទ',
    thActions: 'សកម្មភាព',
    rowsLabel: 'ជួរ៖',
    summaryTotal: 'ទិន្នន័យសរុប {total}',
    summaryMatching: 'ត្រូវនឹង {matched} ក្នុងចំណោម {total}',
    paginationRange: 'បង្ហាញ {start}–{end} នៃ {total}',
    yearsShort: 'ឆ្នាំ',
    yearsOld: 'អាយុ {age} ឆ្នាំ',
    dobShort: 'ថ្ងៃកំណើត',
    certLabelColon: 'វិញ្ញាបនបត្រ៖',
    otherLabelColon: 'ផ្សេងៗ៖',
    btnView: 'មើល',
    btnEdit: 'កែប្រែ',
    btnDelete: 'លុប',
    titleViewDetails: 'មើលព័ត៌មានលម្អិត',

    // Analytics
    analyticsRoleTitle: 'អ្នកចូលរួមតាមតួនាទី',
    analyticsOrgTitle: 'អ្នកចូលរួមតាមអង្គភាព',
    analyticsCertTitle: 'ស្ថានភាពវិញ្ញាបនបត្រវេជ្ជសាស្ត្រ',
    analyticsGenderTitle: 'ការបែងចែកតាមភេទ',
    analyticsLatestTitle: 'ការចុះឈ្មោះថ្មីៗបំផុត',
    analyticsNoRecords: 'មិនទាន់មានការចុះឈ្មោះនៅឡើយទេ។',
    thParticipant: 'អ្នកចូលរួម',
    thRecorded: 'បានកត់ត្រា',

    // Setup Tab
    setupTitle: 'មូលដ្ឋានទិន្នន័យ Google Sheets',
    setupBadgeLocal: 'Local Mode',
    setupBadgeConfig: 'បានភ្ជាប់ (config.js)',
    setupBadgeBrowser: 'បានភ្ជាប់ (Browser)',
    setupDesc:
      'ភ្ជាប់កម្មវិធីនេះទៅ Google Sheet របស់អ្នកតាមរយៈ Google Apps Script Web App URL។ នៅពេលភ្ជាប់រួច រាល់ការចុះឈ្មោះ ការកែប្រែ និងការលុបនឹងត្រូវបានរក្សាទុកផ្ទាល់ក្នុង Google Sheet របស់អ្នក។',
    setupUrlLabel: 'តំណ Google Apps Script Web App URL',
    setupUrlHelpHtml:
      'រក្សាទុកក្នុងកម្មវិធីរុករកសម្រាប់សាកល្បង។ សម្រាប់ការបង្ហោះលើ GitHub Pages សូមដាក់តំណនេះក្នុង <code>js/config.js</code> ផងដែរ។',
    testConnBtn: 'សាកល្បងការភ្ជាប់',
    saveConnBtn: 'រក្សាទុក និងភ្ជាប់',
    useLocalBtn: 'ប្រើទិន្នន័យក្នុងកម្មវិធី',
    syncNoticeHtml:
      'រកឃើញ <strong id="localSyncCountLabel">{count} ទិន្នន័យក្នុងកម្មវិធី</strong>។ បញ្ជូនពួកវាទៅ Google Sheet របស់អ្នកឥឡូវនេះ។',
    syncNowBtn: 'បញ្ជូនទៅ Sheet',
    guideTitle: 'មគ្គុទ្ទេសក៍ Apps Script និង GitHub',
    copyCodeBtn: 'ចម្លង Code.gs',
    downloadBtn: 'ទាញយក',
    guideStepsHtml: `
      <li>បង្កើត Google Sheet ថ្មីក្នុង Google Drive ហើយបើក <strong>Extensions &rarr; Apps Script</strong>។</li>
      <li>ចុច <strong>ចម្លង Code.gs</strong> ខាងលើ ជំនួសកូដក្នុង Apps Script រួចរក្សាទុក។</li>
      <li>ចុច <strong>Deploy &rarr; New deployment &rarr; Web app</strong>។ កំណត់ <em>Execute as: Me</em> និង <em>Who has access: Anyone</em>។</li>
      <li>អនុញ្ញាតសិទ្ធិ ចម្លងតំណ <code>/exec</code> Web App URL រួចភ្ជាប់នៅខាងឆ្វេង។</li>
      <li>សម្រាប់ GitHub hosting៖ កំណត់ <code>googleScriptUrl</code> ក្នុង <code>js/config.js</code> រួច push ទៅ GitHub និងបើក GitHub Pages។</li>
    `,
    testingConnMsg: 'កំពុងសាកល្បងការភ្ជាប់ទៅ Google Apps Script...',
    connSuccessMsg: 'ភ្ជាប់ជោគជ័យ! Sheet "{sheet}" មាន {count} ទិន្នន័យ។',
    connFailMsg: 'ការសាកល្បងភ្ជាប់បានបរាជ័យ។',
    urlSavedMsg: 'បានរក្សាទុក Google Sheets URL។ កំពុងផ្ទុកទិន្នន័យ...',
    switchedLocalMsg: 'បានប្ដូរទៅ Local Browser Mode។',

    // Details & Modals
    detailId: 'លេខសម្គាល់ចុះឈ្មោះ',
    detailFullName: 'ឈ្មោះពេញ',
    detailDob: 'ថ្ងៃខែឆ្នាំកំណើត',
    detailGender: 'ភេទ',
    detailRole: 'តួនាទី',
    detailOrg: 'អង្គភាព',
    detailMedCert: 'វិញ្ញាបនបត្រវេជ្ជសាស្ត្រ',
    detailCouncilNo: 'លេខចុះបញ្ជីគណៈវិជ្ជាជីវៈ',
    detailCouncilNotReq: 'មិនចាំបាច់ (មិនមាន)',
    detailPhone: 'លេខទូរស័ព្ទ',
    detailOther: 'ផ្សេងៗ / កំណត់ចំណាំ',
    detailCreatedAt: 'ចុះឈ្មោះនៅ',
    detailUpdatedAt: 'កែប្រែចុងក្រោយ',
    modalSuccessTitle: 'ការចុះឈ្មោះទទួលបានជោគជ័យ',
    savedToSheets: 'បានរក្សាទុកទៅក្នុងមូលដ្ឋានទិន្នន័យ Google Sheets។',
    savedToLocal: 'បានរក្សាទុកក្នុងកម្មវិធីរុករក (Local Storage)។',
    btnPrintSlip: 'បោះពុម្ពបង្កាន់ដៃ',
    btnViewDirectory: 'មើលបញ្ជីឈ្មោះ',
    btnRegisterAnother: 'ចុះឈ្មោះបន្ថែម',
    modalViewTitleDefault: 'ព័ត៌មានលម្អិតការចុះឈ្មោះ',
    btnEditRecord: 'កែប្រែទិន្នន័យ',
    btnClose: 'បិទ',
    modalEditTitle: 'កែប្រែព័ត៌មានចុះឈ្មោះ',
    recordIdPrefix: 'លេខសម្គាល់៖',
    btnCancel: 'បោះបង់',
    btnSaveChanges: 'រក្សាទុកការកែប្រែ',
    updatingSpinner: 'កំពុងកែប្រែ...',
    modalDeleteTitle: 'លុបទិន្នន័យចុះឈ្មោះ',
    deletePrompt: 'តើអ្នកប្រាកដជាចង់លុបទិន្នន័យចុះឈ្មោះនេះជាអចិន្ត្រៃយ៍មែនទេ?',
    btnDeletePerm: 'លុបជាអចិន្ត្រៃយ៍',
    deletingSpinner: 'កំពុងលុប...',
    modalDupTitle: 'រកឃើញទិន្នន័យអាចស្ទួន',
    dupPhoneReason: 'លេខទូរស័ព្ទ <strong>{phone}</strong> ត្រូវបានចុះឈ្មោះរួចហើយ។',
    dupIdentityReason: 'អ្នកចូលរួមដែលមានឈ្មោះពេញ និងថ្ងៃខែឆ្នាំកំណើតដូចគ្នា មានរួចហើយ។',
    btnDupReview: 'ត្រឡប់ទៅពិនិត្យវិញ',
    btnDupProceed: 'បន្តដាក់ស្នើ',
    slipSubtitle: 'បង្កាន់ដៃបញ្ជាក់ការចុះឈ្មោះ',
    slipPrintedOn: 'បោះពុម្ពនៅ',

    // Toasts
    toastCheckFieldsTitle: 'សូមពិនិត្យប្រអប់ទិន្នន័យ',
    toastCheckFieldsMsg: 'សូមបំពេញគ្រប់ប្រអប់ដែលចាំបាច់ឱ្យបានត្រឹមត្រូវ។',
    toastClearedTitle: 'បានសម្អាត',
    toastClearedMsg: 'បានកំណត់ទម្រង់ឡើងវិញ។',
    toastRegErrorTitle: 'កំហុសក្នុងការចុះឈ្មោះ',
    toastRegErrorMsg: 'មិនអាចរក្សាទុកការចុះឈ្មោះបានទេ។',
    toastUpdatedTitle: 'បានកែប្រែ',
    toastUpdatedMsg: 'ទិន្នន័យ {id} ត្រូវបានកែប្រែដោយជោគជ័យ។',
    toastUpdateFailTitle: 'កែប្រែបរាជ័យ',
    toastUpdateFailMsg: 'មិនអាចកែប្រែទិន្នន័យបានទេ។',
    toastDeletedTitle: 'បានលុប',
    toastDeletedMsg: 'ទិន្នន័យ {id} ត្រូវបានលុបចេញ។',
    toastDeleteFailTitle: 'លុបបរាជ័យ',
    toastDeleteFailMsg: 'មិនអាចលុបទិន្នន័យបានទេ។',
    toastLoadFailTitle: 'ផ្ទុកទិន្នន័យបរាជ័យ',
    toastLoadFailMsg: 'មិនអាចទាញយកទិន្នន័យពី Google Sheets បានទេ។',
    toastExportCsvTitle: 'បាននាំចេញ CSV',
    toastExportSelectedTitle: 'បាននាំចេញទិន្នន័យដែលជ្រើស',
    toastExportJsonTitle: 'បាននាំចេញ JSON',
    toastExportCountMsg: 'បានទាញយកទិន្នន័យចំនួន {count}។',
    toastExportSelectedMsg: 'បានទាញយកទិន្នន័យដែលជ្រើសចំនួន {count}។',
    toastSheetsConnectedTitle: 'បានភ្ជាប់ Google Sheets',
    toastSheetsConnectedMsg: 'រាល់ការចុះឈ្មោះឥឡូវនេះភ្ជាប់ផ្ទាល់ទៅ Google Sheet របស់អ្នក។',
    toastLocalActiveTitle: 'Local Mode កំពុងដំណើរការ',
    toastLocalActiveMsg: 'កំពុងប្រើទិន្នន័យក្នុងកម្មវិធីរុករក។',
    toastDisconnectedTitle: 'បានផ្តាច់ការភ្ជាប់',
    toastDisconnectedMsg: 'បានត្រឡប់ទៅ Local Browser Mode វិញ។',
    toastSyncCompleteTitle: 'បញ្ជូនទិន្នន័យជោគជ័យ',
    toastSyncCompleteMsg: 'បានបញ្ជូនទិន្នន័យចំនួន {count} ទៅ Google Sheets។',
    toastSyncFailTitle: 'បញ្ជូនទិន្នន័យបរាជ័យ',
    toastSyncFailMsg: 'មិនអាចបញ្ជូនទិន្នន័យក្នុងកម្មវិធីទៅ Google Sheets បានទេ។',
    toastCopyUnavailableTitle: 'មិនអាចប្រើបាន',
    toastCopyUnavailableMsg: 'សូមបើកកម្មវិធីតាម HTTP ឬបើកឯកសារ backend/Code.gs ដោយផ្ទាល់។',
    toastCopiedTitle: 'បានចម្លង Code.gs',
    toastCopiedMsg: 'បានចម្លងកូដ Google Apps Script ទៅកាន់ក្ដារតម្បៀតខ្ទាស់។',
    toastCopyFailTitle: 'ចម្លងបរាជ័យ',
    toastCopyFailMsg: 'កម្មវិធីរុករកបានបិទសិទ្ធិចម្លងទិន្នន័យ។',
  },
});

let currentLanguage = APP_CONFIG.defaultLanguage || 'en';

/**
 * Normalizes a language code to a supported locale ('en' or 'km').
 * @param {string} lang
 * @returns {'en' | 'km'}
 */
export function normalizeLanguage(lang) {
  return lang === 'km' ? 'km' : 'en';
}

/**
 * Gets the active language code.
 * @returns {'en' | 'km'}
 */
export function getCurrentLanguage() {
  return currentLanguage;
}

/**
 * Sets the active language code.
 * @param {string} lang
 * @returns {'en' | 'km'}
 */
export function setCurrentLanguage(lang) {
  currentLanguage = normalizeLanguage(lang);
  return currentLanguage;
}

/**
 * Translates a dictionary key with optional `{placeholder}` interpolation.
 * @param {string} key
 * @param {Record<string, string | number>} [params]
 * @param {'en' | 'km'} [lang]
 * @returns {string}
 */
export function t(key, params = {}, lang = currentLanguage) {
  const locale = normalizeLanguage(lang);
  const dict = TRANSLATIONS[locale] || TRANSLATIONS.en;
  let template = dict[key] ?? TRANSLATIONS.en[key] ?? key;

  if (typeof template !== 'string') {
    return String(template);
  }

  for (const [paramKey, paramValue] of Object.entries(params)) {
    template = template.replaceAll(`{${paramKey}}`, String(paramValue));
  }
  return template;
}

/**
 * Returns the localized display label for a canonical schema option value.
 * Underlying database values remain untouched.
 * @param {'role' | 'gender' | 'medical_certificate' | 'organization'} field
 * @param {string} value
 * @param {'en' | 'km'} [lang]
 * @returns {string}
 */
export function translateOption(field, value, lang = currentLanguage) {
  if (!value) return '—';
  const locale = normalizeLanguage(lang);
  const fieldMap = TRANSLATIONS[locale]?.options?.[field];
  return fieldMap?.[value] || value;
}

/**
 * Translates a validation error code (or falls back to raw error message).
 * @param {string | undefined} errorCode
 * @param {string | undefined} fallback
 * @param {'en' | 'km'} [lang]
 * @returns {string}
 */
export function translateValidationError(errorCode, fallback = '', lang = currentLanguage) {
  if (!errorCode) return fallback || '';
  const locale = normalizeLanguage(lang);
  return TRANSLATIONS[locale]?.errors?.[errorCode] || fallback || errorCode;
}
