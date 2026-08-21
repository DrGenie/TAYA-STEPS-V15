const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync('assets/research.js', 'utf8');

function buildSandbox(search, config, fetchImpl) {
  const sandbox = {
    window: {
      location: { search },
      TAYA_CONFIG: config,
      TAYA_MODEL: { MODEL_VERSION: 'SIM-DCE-2026.15', SCENARIO_VERSION: 'SIM-SVC-2026.15' }
    },
    URLSearchParams,
    Math,
    Date,
    JSON,
    console,
    fetch: fetchImpl
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return sandbox;
}

(async function () {
  const demo = buildSandbox('', { build: 'V15', defaultMode: 'demo', dataMode: 'local-export', studyEndpoint: null, study: { endpoint: null } });
  const R = demo.window.TAYA_RESEARCH;

  let record = R.getRecord();
  assert.strictEqual(record.build, 'V15');
  assert.strictEqual(record.deploymentMode, 'demo');
  assert.strictEqual(record.participantMode, 'adolescent-first');
  assert.ok(record.sessionId.startsWith('SESSION-'));
  assert.ok(record.dyadId.startsWith('DYAD-'));
  assert.ok(Array.isArray(record.events));

  const initialEvents = record.events.length;
  R.log('unit_test_event', { answer: 'unsure' });
  record = R.getRecord();
  assert.strictEqual(record.events.length, initialEvents + 1);
  R.setScenario('digital_first');
  assert.strictEqual(R.getRecord().activeScenarioId, 'digital_first');
  R.saveSharedDecision({ decisionType: 'none', optionId: null, reason: 'none' });
  R.saveFeedback({ easy_use: 5, confidence: 4 });
  R.saveActionPlan({ action: 'practitioner', followUpDate: '2026-09-01', resourceId: 'healthdirect-gp', note: 'Ask about video appointments' });
  R.complete();
  record = R.getRecord();
  assert.strictEqual(record.sharedDecision.decisionType, 'none');
  assert.strictEqual(record.feedback.easy_use, 5);
  assert.strictEqual(record.actionPlan.action, 'practitioner');
  assert.strictEqual(record.actionPlan.followUpDate, '2026-09-01');
  assert.ok(record.completedAt);
  assert.strictEqual(record.transport.endpointConfigured, false);

  let captured = null;
  const studyConfig = {
    build: 'V15',
    defaultMode: 'demo',
    dataMode: 'secure-submit',
    studyEndpoint: null,
    study: {
      endpoint: 'https://research.example.invalid/taya',
      roleParameter: 'role',
      tokenParameter: 'study_token',
      tokenHeader: 'X-TAYA-Study-Token'
    }
  };
  const token = 'OPAQUE-ROLE-TOKEN-123';
  const study = buildSandbox('?mode=study&role=young-person&study_token=' + token, studyConfig, async function (url, options) {
    captured = { url, options };
    return { ok: true, status: 201 };
  });
  const SR = study.window.TAYA_RESEARCH;
  const studyRecord = SR.getRecord();
  assert.strictEqual(studyRecord.deploymentMode, 'study');
  assert.strictEqual(studyRecord.participantMode, 'independent-young-person');
  assert.strictEqual(studyRecord.dyadId, null);
  SR.saveRoleDecision({ role: 'adolescent', decisionType: 'not_ready', optionId: null });
  assert.strictEqual(SR.getRecord().roleDecision.decisionType, 'not_ready');
  assert.ok(!JSON.stringify(studyRecord).includes(token), 'Opaque study token must not be copied into the research record.');
  const result = await SR.submit();
  assert.strictEqual(result.ok, true);
  assert.strictEqual(captured.url, studyConfig.study.endpoint);
  assert.strictEqual(captured.options.headers['X-TAYA-Study-Token'], token);
  assert.ok(!captured.options.body.includes(token));
  assert.strictEqual(captured.options.referrerPolicy, 'no-referrer');

  console.log('research record tests passed');
})().catch(function (error) {
  console.error(error);
  process.exit(1);
});
