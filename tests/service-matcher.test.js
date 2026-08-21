const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of ['assets/model-data.js','assets/model.js','assets/trusted-services-data.js','assets/public-resources.js','assets/service-matcher.js']) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox);
}
const M = sandbox.window.TAYA_MODEL;
const S = sandbox.window.TAYA_SERVICE_MATCHER;
const data = sandbox.window.TAYA_TRUSTED_SERVICE_DATA;

assert.strictEqual(data.status, 'PUBLIC SERVICE INFORMATION');
assert.strictEqual(data.dataVersion, 'AUS-PUBLIC-SVC-2026-08-20');
assert.strictEqual(data.verifiedDate, '2026-08-20');
assert.ok(data.services.length >= 9);
for (const id of ['kids-helpline','eheadspace','brave-self-help','headspace-centres','medicare-mental-health-finder','healthdirect-service-finder','reachout-parents-coaching']) {
  assert.ok(data.services.some(s => s.id === id), `Missing trusted resource ${id}`);
}

const profile = { posterior: M.prior('adolescent'), role: 'adolescent' };
const matches = S.matches(profile, null);
assert.strictEqual(matches.length, 4);
assert.ok(matches.every(m => Number.isFinite(m.score)));
assert.ok(matches.some(m => m.score > 0.2), 'Service matching scores must use individual attribute importance rather than collapse to zero.');
assert.ok(new Set(matches.map(m => m.score.toFixed(6))).size > 1, 'Trusted services should not all receive the same hidden ordering score.');
assert.ok(matches.every(m => m.topRows.length === 3));
assert.ok(matches.every(m => ['Strong published fit','Good published fit','Some good overlap','Worth checking'].includes(m.label)));

const kids = matches.find(m => m.service.id === 'kids-helpline');
assert.ok(kids);
const continuity = kids.rows.find(r => r.attr === 'continuity');
assert.ok(['strong','partial','unknown','none'].includes(continuity.status));

const serviceOption = M.serviceOptions[0];
const optionMatches = S.matches(profile, serviceOption);
assert.strictEqual(optionMatches.length, 4);
assert.ok(S.familyResources().length >= 2);
assert.ok(S.navigationResources().length >= 2);
const config = { wait:'one_week', mode:'choice', support:'brief_weekly', parent:'youth_choice', continuity:'same', cost:'zero' };
const configMatches = S.configurationMatches(config);
assert.strictEqual(configMatches.length,4);
assert.ok(configMatches.every(m => m.rows.length === 6));
assert.ok(configMatches.every(m => Number.isFinite(m.ordering)));
assert.ok(configMatches.some(m => m.counts.strong > 0));
console.log('trusted service matching tests passed');
