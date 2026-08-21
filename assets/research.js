(function () {
  'use strict';

  function randomId(prefix) {
    const suffix = (window.crypto && window.crypto.randomUUID)
      ? window.crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
    return prefix + '-' + suffix.toUpperCase();
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  const initialParams = new URLSearchParams(window.location.search);
  const deploymentMode = initialParams.get('mode') || window.TAYA_CONFIG.defaultMode || 'demo';
  const configuredRoleParameter = (window.TAYA_CONFIG.study && window.TAYA_CONFIG.study.roleParameter) || 'role';
  const configuredRole = initialParams.get(configuredRoleParameter);

  const record = {
    schemaVersion: 'TAYA-STEPS-RESEARCH-1.2',
    build: window.TAYA_CONFIG.build,
    modelVersion: window.TAYA_MODEL.MODEL_VERSION,
    scenarioVersion: window.TAYA_MODEL.SCENARIO_VERSION,
    trustedServiceDataVersion: window.TAYA_CONFIG.trustedServiceDataVersion || null,
    sessionId: randomId('SESSION'),
    dyadId: deploymentMode === 'study' ? null : randomId('DYAD'),
    createdAt: new Date().toISOString(),
    completedAt: null,
    discardedAt: null,
    activeScenarioId: 'balanced',
    participantMode: configuredRole ? 'independent-' + configuredRole : 'adolescent-first',
    deploymentMode: deploymentMode,
    events: [],
    adolescent: null,
    parent: null,
    roleDecision: null,
    sharedDecision: null,
    feedback: null,
    actionPlan: null,
    transport: {
      mode: window.TAYA_CONFIG.dataMode,
      endpointConfigured: Boolean((window.TAYA_CONFIG.study && window.TAYA_CONFIG.study.endpoint) || window.TAYA_CONFIG.studyEndpoint),
      submitted: false,
      submittedAt: null
    }
  };

  function log(type, payload) {
    record.events.push({
      seq: record.events.length + 1,
      at: new Date().toISOString(),
      type: type,
      payload: clone(payload || {})
    });
  }

  function setScenario(scenarioId) {
    record.activeScenarioId = scenarioId;
    log('scenario_selected', { scenarioId: scenarioId });
  }

  function saveProfile(role, profile) {
    const compact = {
      posterior: profile.posterior.slice(),
      answers: clone(profile.answers || []),
      validationAnswers: clone(profile.validationAnswers || []),
      completed: Boolean(profile.completed),
      validationCompleted: Boolean(profile.validationCompleted),
      recommendationSnapshot: clone(profile.recommendationSnapshot || null),
      validationOrder: clone(profile.validationOrder || [])
    };
    if (role === 'parent') record.parent = compact;
    else record.adolescent = compact;
  }

  function saveRoleDecision(value) {
    record.roleDecision = clone(value);
    log('role_decision_saved', value);
  }

  function saveSharedDecision(value) {
    record.sharedDecision = clone(value);
    log('shared_decision_saved', value);
  }

  function saveFeedback(value) {
    record.feedback = clone(value);
    log('feedback_saved', value);
  }

  function saveActionPlan(value) {
    record.actionPlan = clone(value);
    log('action_plan_saved', value);
  }

  function complete() {
    record.completedAt = new Date().toISOString();
    log('session_completed', {});
  }

  function getRecord() {
    return clone(record);
  }

  function download(filename) {
    const blob = new Blob([JSON.stringify(getRecord(), null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || ('taya-steps-' + record.sessionId.toLowerCase() + '.json');
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function submit() {
    const endpoint = (window.TAYA_CONFIG.study && window.TAYA_CONFIG.study.endpoint) || window.TAYA_CONFIG.studyEndpoint;
    if (!endpoint) {
      return { ok: false, reason: 'No study endpoint is configured in this public demonstration.' };
    }
    const headers = { 'Content-Type': 'application/json' };
    const study = window.TAYA_CONFIG.study || {};
    const params = new URLSearchParams(window.location.search);
    const token = params.get(study.tokenParameter || 'study_token');
    if (record.deploymentMode === 'study' && token && study.tokenHeader) headers[study.tokenHeader] = token;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(getRecord()),
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer'
    });
    if (!response.ok) {
      return { ok: false, reason: 'The configured study endpoint returned HTTP ' + response.status + '.' };
    }
    record.transport.submitted = true;
    record.transport.submittedAt = new Date().toISOString();
    log('record_submitted', { status: response.status });
    return { ok: true };
  }

  function discardLocalSession() {
    record.discardedAt = new Date().toISOString();
    record.events = [];
    record.adolescent = null;
    record.parent = null;
    record.roleDecision = null;
    record.sharedDecision = null;
    record.feedback = null;
    record.actionPlan = null;
    record.completedAt = null;
    record.transport.submitted = false;
    record.transport.submittedAt = null;
  }

  function resetForNewSession() {
    record.sessionId = randomId('SESSION');
    record.dyadId = record.deploymentMode === 'study' ? null : randomId('DYAD');
    record.createdAt = new Date().toISOString();
    record.completedAt = null;
    record.discardedAt = null;
    record.events = [];
    record.adolescent = null;
    record.parent = null;
    record.roleDecision = null;
    record.sharedDecision = null;
    record.feedback = null;
    record.actionPlan = null;
    record.transport.submitted = false;
    record.transport.submittedAt = null;
    log('new_session_started', { build: window.TAYA_CONFIG.build });
  }

  log('session_started', { build: window.TAYA_CONFIG.build, dataMode: window.TAYA_CONFIG.dataMode });

  window.TAYA_RESEARCH = {
    log: log,
    setScenario: setScenario,
    saveProfile: saveProfile,
    saveRoleDecision: saveRoleDecision,
    saveSharedDecision: saveSharedDecision,
    saveFeedback: saveFeedback,
    saveActionPlan: saveActionPlan,
    complete: complete,
    getRecord: getRecord,
    download: download,
    submit: submit,
    discardLocalSession: discardLocalSession,
    resetForNewSession: resetForNewSession
  };
}());
