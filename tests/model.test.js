const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const dataCode = fs.readFileSync('assets/model-data.js', 'utf8');
const code = fs.readFileSync('assets/model.js', 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(dataCode, sandbox);
vm.runInContext(code, sandbox);
const M = sandbox.window.TAYA_MODEL;

function approx(a, b, tol = 1e-10) { assert.ok(Math.abs(a - b) <= tol, `Expected ${a} to be within ${tol} of ${b}`); }

assert.strictEqual(M.MODEL_VERSION, 'SIM-DCE-2026.15');
assert.strictEqual(M.latentClasses.length, 4);
assert.strictEqual(M.parentLatentClasses.length, 4);
assert.strictEqual(M.validationTasks.length, 3);
assert.strictEqual(M.candidateTasks.length, 12);
assert.strictEqual(M.SIMULATED_DRAWS, 400);

const youthNational = M.populationSummary('adolescent');
const parentNational = M.populationSummary('parent');
assert.strictEqual(youthNational.dyads, 1500);
assert.strictEqual(parentNational.dyads, 1500);
assert.strictEqual(youthNational.attributeImportance.length, 6);
assert.strictEqual(parentNational.attributeImportance.length, 6);
assert.strictEqual(youthNational.classShares.length, 4);
assert.strictEqual(parentNational.classShares.length, 4);
assert.notDeepStrictEqual(youthNational.classShares.map(x => x.label), parentNational.classShares.map(x => x.label));
assert.strictEqual(youthNational.attributeImportance.reduce((sum, row) => sum + row.percent, 0), 100);
assert.strictEqual(parentNational.attributeImportance.reduce((sum, row) => sum + row.percent, 0), 100);
assert.strictEqual(youthNational.levelSummary.find(row => row.attr === 'wait').preferred.level, 'one_week');
assert.strictEqual(youthNational.levelSummary.find(row => row.attr === 'cost').preferred.level, 'zero');

const youthPrior = M.prior('adolescent');
const parentPrior = M.prior('parent');
approx(youthPrior.reduce((a,b)=>a+b,0),1);
approx(parentPrior.reduce((a,b)=>a+b,0),1);
assert.notDeepStrictEqual(Array.from(youthPrior), Array.from(parentPrior));

const first = M.selectNextTask(youthPrior, [], 'adolescent');
assert.ok(first && first.id);
const updatedA = M.updatePosterior(youthPrior, first, 'a', 'adolescent');
approx(updatedA.reduce((a,b)=>a+b,0),1);
assert.notDeepStrictEqual(Array.from(updatedA), Array.from(youthPrior));
const parentUpdated = M.updatePosterior(parentPrior, first, 'a', 'parent');
approx(parentUpdated.reduce((a,b)=>a+b,0),1);
assert.notDeepStrictEqual(Array.from(parentUpdated), Array.from(parentPrior));
assert.deepStrictEqual(Array.from(M.updatePosterior(youthPrior, first, 'unsure', 'adolescent')), Array.from(youthPrior));

const config = { wait:'one_week', mode:'choice', support:'brief_weekly', parent:'youth_choice', continuity:'same', cost:'zero' };
const youthSupport = M.predictedSupport(config, 'adolescent');
const parentEndorsement = M.predictedSupport(config, 'parent');
assert.ok(youthSupport > 0 && youthSupport < 1);
assert.ok(parentEndorsement > 0 && parentEndorsement < 1);
assert.notStrictEqual(youthSupport, parentEndorsement);

const youthUncertainty = M.predictedSupportUncertainty(config, 'adolescent');
const parentUncertainty = M.predictedSupportUncertainty(config, 'parent');
for (const x of [youthUncertainty,parentUncertainty]) {
  assert.ok(x.lower >= 0 && x.upper <= 1);
  assert.ok(x.lower <= x.mean && x.mean <= x.upper);
  assert.strictEqual(x.draws, 400);
}

const youthSegments = M.segmentSupport(config, 'adolescent');
const parentSegments = M.segmentSupport(config, 'parent');
assert.strictEqual(youthSegments.length,4);
assert.strictEqual(parentSegments.length,4);
assert.ok(youthSegments.every(x => x.support >= 0 && x.support <= 1));

const effects = M.configurationEffects(config, 'adolescent');
assert.strictEqual(effects.length,6);
assert.ok(effects.every(x => Array.isArray(x.alternatives)));
const drivers = M.configurationDrivers(config, 'parent');
assert.strictEqual(drivers.length,6);

assert.strictEqual(M.allConfigurations().length,486);
const opt = M.optimiseConfigurations({ wait:'any', mode:'any', support:'any', parent:'any', continuity:'any', cost:'any' });
assert.strictEqual(opt.count,486);
for (const key of ['youthBest','parentBest','balanced','concordant']) assert.ok(opt[key] && opt[key].values);
assert.ok(opt.balanced.minimum <= opt.balanced.youth + 1e-12 && opt.balanced.minimum <= opt.balanced.parent + 1e-12);

const configB = { wait:'two_weeks', mode:'in_person', support:'structured', parent:'first_review', continuity:'same', cost:'twenty' };
const comparison = M.compareConfigurations(config,configB);
assert.ok(Number.isFinite(comparison.change.youth));
assert.ok(Number.isFinite(comparison.change.parent));
assert.ok(Array.isArray(comparison.changedAttributes));

assert.strictEqual(M.feasibleServices('balanced').length,5);
const rankingYouth = M.rankServices(updatedA,'balanced',null,'adolescent');
const rankingParent = M.rankServices(parentUpdated,'balanced',null,'parent');
assert.strictEqual(rankingYouth.length,5);
assert.strictEqual(rankingParent.length,5);
approx(rankingYouth.reduce((s,x)=>s+x.choiceShare,0),1,1e-9);
approx(rankingParent.reduce((s,x)=>s+x.choiceShare,0),1,1e-9);

const validationProfile = {
  validationAnswers: [
    { answer:'a', prediction:{ predicted:'a', pA:0.75, pB:0.25 } },
    { answer:'b', prediction:{ predicted:'a', pA:0.60, pB:0.40 } },
    { answer:'unsure', prediction:{ predicted:'b', pA:0.20, pB:0.80 } }
  ]
};
const summary = M.validationSummary(validationProfile,'adolescent');
assert.strictEqual(summary.total,3);
assert.strictEqual(summary.evaluable,2);
assert.strictEqual(summary.matches,1);
approx(summary.agreement,0.5);
assert.strictEqual(summary.unsure,1);
assert.ok(Number.isFinite(summary.brierScore));
assert.ok(Number.isFinite(summary.logLoss));

const dyadComparison = M.compareProfiles(youthPrior,parentPrior);
assert.strictEqual(dyadComparison.length,6);
assert.ok(dyadComparison.every(row => Number.isFinite(row.difference)));
console.log('model tests passed');
