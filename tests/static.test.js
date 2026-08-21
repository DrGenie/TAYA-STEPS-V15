const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'assets/app.js'), 'utf8');
const model = fs.readFileSync(path.join(root, 'assets/model.js'), 'utf8');
const matcher = fs.readFileSync(path.join(root, 'assets/service-matcher.js'), 'utf8');

const localRefs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(ref => !ref.startsWith('#') && !ref.startsWith('http') && !ref.startsWith('mailto:'));
for (const ref of localRefs) assert.ok(fs.existsSync(path.join(root, ref.split('?')[0])), `Missing local asset: ${ref}`);

for (const required of [
  'assets/config.js','assets/model-data.js','assets/model.js','assets/trusted-services-data.js','assets/public-resources.js','assets/service-matcher.js','assets/research.js','assets/app.js','assets/styles.css',
  'data/research-record.schema.json','data/simulated-dce.json','data/service-scenarios.json','data/trusted-services.json','data/models/taya-sim-dce.json',
  'README.md','POPULATION-SIMULATOR.md','V15-IMPLEMENTATION-MAP.md','REAL-WORLD-USE.md','TRUSTED-SERVICE-MATCHING.md','VALUE-CASE.md','PUBLIC-IMPLEMENTATION-ROADMAP.md','METHODS.md','SIMULATED-DCE-RESULTS.md','FEASIBILITY-EVALUATION.md','RESEARCH-ANALYSIS-PLAN.md','STUDY-MODE-CONTRACT.md','ACCESSIBILITY.md','DATA-AND-SECURITY.md','DEPLOYMENT.md','TEAM-DEMO-GUIDE.md','SOURCES.md'
]) assert.ok(fs.existsSync(path.join(root, required)), `Missing required file: ${required}`);

assert.ok(html.includes('quick-exit-action'));
assert.ok(html.includes('status-message'));
assert.ok(!html.includes('<div id="app" aria-live='));

const phrases = [
  'Find a way into early anxiety support that feels more workable',
  'Choose where to start',
  'Find support that fits me',
  'Design a support pathway',
  'National Preference &amp; Service Design Simulator',
  'Predicted adolescent support',
  'Predicted parent/carer endorsement',
  'Where adolescent and parent/carer preferences differ',
  'Compare two designs',
  'Improve a service under constraints',
  'Highest support across both groups',
  'Who is this configuration more or less likely to work for?',
  'Population preferences compared with your profile',
  'How closely do published service features resemble this design?',
  'Service design gap',
  'Three connected engines',
  'The public navigator uses five adaptive choices. Hold-out validation tasks are reserved for evaluation mode.',
  'None of these feels right for me',
  'I am not ready to choose yet',
  'I want to talk about the options before deciding',
  'Trusted Australian pathways that may fit your preferences',
  'Your TAYA-STEPS support summary'
];
for (const phrase of phrases) assert.ok(app.includes(phrase), `Expected V15 product text not found: ${phrase}`);

assert.ok(model.includes('groupModels'), 'Separate group models must be implemented.');
assert.ok(model.includes('predictedSupportUncertainty'), 'Population uncertainty must be implemented.');
assert.ok(model.includes('optimiseConfigurations'), 'Configuration optimisation must be implemented.');
assert.ok(model.includes('compareConfigurations'), 'Design comparison must be implemented.');
assert.ok(model.includes('segmentSupport'), 'Segment-specific predicted support must be implemented.');
assert.ok(matcher.includes('configurationMatches'), 'Configured pathway matching to trusted services must be implemented.');
assert.ok(app.includes('evaluationMode()'), 'Public and evaluation preference flows must be separated.');
assert.ok(app.includes('state.filters[role]'));
assert.ok(app.includes('randomFlip'));
assert.ok(app.includes('shuffledValidationOrder'));
assert.ok(app.includes("document.getElementById('must-attr')"));
assert.ok(app.includes("document.getElementById('must-level')"));

const proposalTerm = ['gr','ant'].join('');
assert.ok(!new RegExp('\\b' + proposalTerm + '\\b', 'i').test(app), 'Public application source contains proposal-specific wording.');
const draftingTerm = ['share','able'].join('');
assert.ok(!new RegExp(draftingTerm, 'i').test(app), 'Public application source contains drafting-oriented distribution wording.');

assert.ok(app.includes('R.saveActionPlan'));
assert.ok(app.includes('renderPublicSupportResources'));
assert.ok(app.includes('renderClinicalPathway'));
assert.ok(app.includes('shareSupportSummary'));
assert.ok(app.includes('familyConversationPrompts'));
assert.ok(app.includes('serviceInfoCheckedLabel'));
assert.ok(app.includes('localFinderAdvice'));
console.log('static tests passed');
