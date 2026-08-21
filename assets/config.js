window.TAYA_CONFIG = Object.freeze({
  build: 'V15',
  releaseDate: '2026-08-21',
  trustedServiceDataVersion: 'AUS-PUBLIC-SVC-2026-08-20',
  defaultMode: 'demo',
  dataMode: 'local-export',
  studyEndpoint: null,
  allowResearcherView: true,
  allowResearchExport: true,
  quickExitUrl: 'https://www.google.com/',
  study: Object.freeze({
    enabled: false,
    approvedEthicsReference: null,
    participantInformationVersion: null,
    consentVersion: null,
    endpoint: null,
    scenarioId: null,
    tokenParameter: 'study_token',
    roleParameter: 'role',
    tokenHeader: 'X-TAYA-Study-Token',
    allowedRoles: Object.freeze(['young-person', 'parent-carer'])
  })
});
