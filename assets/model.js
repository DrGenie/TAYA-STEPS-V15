(function () {
  'use strict';

  const data = window.TAYA_MODEL_DATA;
  const allowedModelStatuses = ['SIMULATED DATA ONLY', 'APPROVED STUDY MODEL'];
  const allowedServiceStatuses = ['SIMULATED DATA ONLY', 'APPROVED STUDY SCENARIO'];
  if (!data || allowedModelStatuses.indexOf(data.modelStatus) === -1 || allowedServiceStatuses.indexOf(data.serviceStatus) === -1) {
    throw new Error('TAYA-STEPS model or service data are missing or have an unrecognised governance status.');
  }

  const MODEL_VERSION = data.modelVersion;
  const SCENARIO_VERSION = data.scenarioVersion;
  const attributes = data.attributes;
  const serviceOptions = data.serviceOptions;
  const scenarios = data.scenarios;
  const candidateTasks = data.candidateTasks;
  const validationTasks = data.validationTasks;
  const simulatedNationalDyads = data.illustrativeNationalDceDyads || null;
  const modelPurpose = data.purpose || '';
  const SIMULATED_COEFFICIENT_SE = data.uncertainty.coefficientStandardError;
  const SIMULATED_DRAWS = data.uncertainty.draws;

  const groupModels = data.groupModels || {
    adolescent: { label: 'Young people', outcomeLabel: 'Predicted adolescent support', latentClasses: data.latentClasses, optOutBenchmark: data.optOutBenchmark },
    parent: { label: 'Parents and carers', outcomeLabel: 'Predicted parent/carer endorsement', latentClasses: data.parentLatentClasses || data.latentClasses, optOutBenchmark: data.parentOptOutBenchmark || data.optOutBenchmark }
  };

  function normaliseRole(role) {
    return role === 'parent' || role === 'parent-carer' ? 'parent' : 'adolescent';
  }

  function group(role) {
    return groupModels[normaliseRole(role)];
  }

  function classesFor(role) {
    return group(role).latentClasses;
  }

  function optOutFor(role) {
    return group(role).optOutBenchmark.classUtilities;
  }

  function utilityForClass(values, cls) {
    return Object.keys(attributes).reduce(function (sum, attr) {
      return sum + cls.coefficients[attr][values[attr]];
    }, 0);
  }

  function logistic(x) {
    if (x > 35) return 1;
    if (x < -35) return 0;
    return 1 / (1 + Math.exp(-x));
  }

  function normalise(probabilities, role) {
    const classes = classesFor(role);
    const total = probabilities.reduce(function (sum, value) { return sum + value; }, 0);
    if (!Number.isFinite(total) || total <= 0) return classes.map(function (cls) { return cls.prior; });
    return probabilities.map(function (value) { return value / total; });
  }

  function prior(role) {
    return classesFor(role).map(function (cls) { return cls.prior; });
  }

  function taskProbabilityA(task, classIndex, role) {
    const cls = classesFor(role)[classIndex];
    return logistic(utilityForClass(task.a, cls) - utilityForClass(task.b, cls));
  }

  function answerLikelihood(answer, pA) {
    if (answer === 'a') return Math.max(0.02, pA);
    if (answer === 'b') return Math.max(0.02, 1 - pA);
    if (answer === 'same') {
      const distance = Math.abs(pA - 0.5);
      return Math.max(0.05, Math.exp(-Math.pow(distance / 0.18, 2)));
    }
    if (answer === 'unsure') return 1;
    return 1;
  }

  function updatePosterior(posterior, task, answer, role) {
    if (answer === 'unsure') return posterior.slice();
    return normalise(posterior.map(function (weight, classIndex) {
      return weight * answerLikelihood(answer, taskProbabilityA(task, classIndex, role));
    }), role);
  }

  function taskDiscrimination(task, posterior, role) {
    const classes = classesFor(role);
    const probs = classes.map(function (_cls, i) { return taskProbabilityA(task, i, role); });
    const mean = probs.reduce(function (sum, p, i) { return sum + p * posterior[i]; }, 0);
    const variance = probs.reduce(function (sum, p, i) { return sum + posterior[i] * Math.pow(p - mean, 2); }, 0);
    const balance = 1 - Math.abs(mean - 0.5) * 1.4;
    return variance * Math.max(0.25, balance);
  }

  function selectNextTask(posterior, usedTaskIds, role) {
    const unused = candidateTasks.filter(function (task) { return usedTaskIds.indexOf(task.id) === -1; });
    if (!unused.length) return null;
    return unused.slice().sort(function (x, y) {
      return taskDiscrimination(y, posterior, role) - taskDiscrimination(x, posterior, role);
    })[0];
  }

  function posteriorCoefficient(posterior, attr, level, role) {
    return classesFor(role).reduce(function (sum, cls, index) {
      return sum + posterior[index] * cls.coefficients[attr][level];
    }, 0);
  }

  function posteriorUtility(values, posterior, role) {
    return Object.keys(attributes).reduce(function (sum, attr) {
      return sum + posteriorCoefficient(posterior, attr, values[attr], role);
    }, 0);
  }

  function attributeImportance(posterior, role) {
    const rows = Object.keys(attributes).map(function (attr) {
      const scores = Object.keys(attributes[attr].levels).map(function (level) {
        return posteriorCoefficient(posterior, attr, level, role);
      });
      const range = Math.max.apply(null, scores) - Math.min.apply(null, scores);
      return { attr: attr, label: attributes[attr].label, short: attributes[attr].short, raw: range };
    });
    const total = rows.reduce(function (sum, row) { return sum + row.raw; }, 0) || 1;
    const scaled = rows.map(function (row, index) {
      const exact = (row.raw / total) * 100;
      return Object.assign({}, row, { exactPercent: exact, percent: Math.floor(exact), _index: index, _remainder: exact - Math.floor(exact) });
    });
    let remaining = 100 - scaled.reduce(function (sum, row) { return sum + row.percent; }, 0);
    scaled.slice().sort(function (a,b) { return b._remainder - a._remainder || a._index - b._index; }).forEach(function (row) {
      if (remaining > 0) { scaled[row._index].percent += 1; remaining -= 1; }
    });
    return scaled.map(function (row) { delete row._index; delete row._remainder; return row; }).sort(function (a, b) { return b.percent - a.percent; });
  }

  function populationLevelSummary(role) {
    const populationPosterior = prior(role);
    return Object.keys(attributes).map(function (attr) {
      const levels = Object.keys(attributes[attr].levels).map(function (level) {
        return { level: level, label: attributes[attr].levels[level], score: posteriorCoefficient(populationPosterior, attr, level, role) };
      }).sort(function (a, b) { return b.score - a.score; });
      return { attr: attr, label: attributes[attr].label, short: attributes[attr].short, preferred: levels[0], leastPreferred: levels[levels.length - 1], levels: levels };
    });
  }

  function classPosteriorRows(posterior, role) {
    return classesFor(role).map(function (cls, index) {
      return { id: cls.id, label: cls.label, probability: posterior[index] };
    }).sort(function (a, b) { return b.probability - a.probability; });
  }

  function populationSummary(role) {
    const r = normaliseRole(role);
    return {
      role: r,
      groupLabel: group(r).label,
      outcomeLabel: group(r).outcomeLabel,
      dyads: simulatedNationalDyads,
      purpose: modelPurpose,
      attributeImportance: attributeImportance(prior(r), r),
      levelSummary: populationLevelSummary(r),
      classShares: classPosteriorRows(prior(r), r)
    };
  }

  function populationComparison() {
    const youth = populationSummary('adolescent');
    const parent = populationSummary('parent');
    const youthMap = {}; youth.attributeImportance.forEach(function (x) { youthMap[x.attr] = x.percent; });
    const parentMap = {}; parent.attributeImportance.forEach(function (x) { parentMap[x.attr] = x.percent; });
    return Object.keys(attributes).map(function (attr) {
      return { attr: attr, label: attributes[attr].short, adolescent: youthMap[attr], parent: parentMap[attr], gap: Math.abs(youthMap[attr] - parentMap[attr]) };
    }).sort(function (a, b) { return b.gap - a.gap; });
  }

  function predictedSupport(values, role, posterior) {
    const r = normaliseRole(role);
    const weights = posterior || prior(r);
    const classes = classesFor(r);
    const opt = optOutFor(r);
    return classes.reduce(function (sum, cls, index) {
      return sum + weights[index] * logistic(utilityForClass(values, cls) - opt[index]);
    }, 0);
  }

  function segmentSupport(values, role) {
    const r = normaliseRole(role);
    const classes = classesFor(r);
    const opt = optOutFor(r);
    return classes.map(function (cls, index) {
      return { id: cls.id, label: cls.label, share: cls.prior, support: logistic(utilityForClass(values, cls) - opt[index]) };
    }).sort(function (a, b) { return b.support - a.support; });
  }

  function seededRandom(seed) {
    let value = seed >>> 0;
    return function () {
      value = (1664525 * value + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function normalDraw(random) {
    const u1 = Math.max(1e-12, random());
    const u2 = Math.max(1e-12, random());
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }

  function quantile(values, q) {
    const sorted = values.slice().sort(function (a, b) { return a - b; });
    if (!sorted.length) return null;
    const pos = (sorted.length - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;
    return sorted[base + 1] == null ? sorted[base] : sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }

  function predictedSupportUncertainty(values, role, posterior, draws) {
    const r = normaliseRole(role);
    const classes = classesFor(r);
    const weights = posterior || prior(r);
    const opt = optOutFor(r);
    const n = draws || SIMULATED_DRAWS;
    const results = [];
    for (let draw = 0; draw < n; draw += 1) {
      const random = seededRandom((r === 'parent' ? 41032026 : 31032026) + draw * 104729);
      let support = 0;
      classes.forEach(function (cls, index) {
        let u = 0;
        Object.keys(attributes).forEach(function (attr) {
          u += cls.coefficients[attr][values[attr]] + SIMULATED_COEFFICIENT_SE * normalDraw(random);
        });
        const optDraw = opt[index] + SIMULATED_COEFFICIENT_SE * normalDraw(random);
        support += weights[index] * logistic(u - optDraw);
      });
      results.push(support);
    }
    return { mean: predictedSupport(values, r, weights), lower: quantile(results, 0.025), upper: quantile(results, 0.975), draws: n };
  }

  function configurationEffects(values, role) {
    const base = predictedSupport(values, role);
    return Object.keys(attributes).map(function (attr) {
      const alternatives = Object.keys(attributes[attr].levels).filter(function (level) { return level !== values[attr]; }).map(function (level) {
        const changed = Object.assign({}, values); changed[attr] = level;
        const support = predictedSupport(changed, role);
        return { level: level, label: attributes[attr].levels[level], support: support, delta: support - base };
      }).sort(function (a, b) { return b.delta - a.delta; });
      return { attr: attr, label: attributes[attr].short, current: values[attr], currentLabel: attributes[attr].levels[values[attr]], base: base, bestAlternative: alternatives[0], alternatives: alternatives };
    }).sort(function (a, b) { return (b.bestAlternative ? b.bestAlternative.delta : -99) - (a.bestAlternative ? a.bestAlternative.delta : -99); });
  }

  function configurationDrivers(values, role) {
    const r = normaliseRole(role);
    const pop = prior(r);
    return Object.keys(attributes).map(function (attr) {
      const current = posteriorCoefficient(pop, attr, values[attr], r);
      const levels = Object.keys(attributes[attr].levels).map(function (level) { return posteriorCoefficient(pop, attr, level, r); });
      const min = Math.min.apply(null, levels);
      const max = Math.max.apply(null, levels);
      return { attr: attr, label: attributes[attr].short, currentLabel: attributes[attr].levels[values[attr]], contribution: current - min, range: max - min, relative: max === min ? 0 : (current - min) / (max - min) };
    }).sort(function (a, b) { return b.contribution - a.contribution; });
  }

  function allConfigurations() {
    const keys = Object.keys(attributes);
    const out = [];
    function walk(index, current) {
      if (index === keys.length) { out.push(Object.assign({}, current)); return; }
      const attr = keys[index];
      Object.keys(attributes[attr].levels).forEach(function (level) { current[attr] = level; walk(index + 1, current); });
    }
    walk(0, {});
    return out;
  }

  const configurationUniverse = allConfigurations();

  function matchesConstraints(values, constraints) {
    if (!constraints) return true;
    return Object.keys(constraints).every(function (attr) { return !constraints[attr] || constraints[attr] === 'any' || values[attr] === constraints[attr]; });
  }

  function configurationName(values) {
    return [attributes.wait.levels[values.wait], attributes.mode.levels[values.mode], attributes.support.levels[values.support]].join(' · ');
  }

  function optimiseConfigurations(constraints) {
    const candidates = configurationUniverse.filter(function (values) { return matchesConstraints(values, constraints); }).map(function (values) {
      const youth = predictedSupport(values, 'adolescent');
      const parent = predictedSupport(values, 'parent');
      return { values: values, youth: youth, parent: parent, minimum: Math.min(youth, parent), gap: Math.abs(youth - parent), name: configurationName(values) };
    });
    const youthBest = candidates.slice().sort(function (a, b) { return b.youth - a.youth; })[0] || null;
    const parentBest = candidates.slice().sort(function (a, b) { return b.parent - a.parent; })[0] || null;
    const balanced = candidates.slice().sort(function (a, b) { return b.minimum - a.minimum || a.gap - b.gap; })[0] || null;
    const concordant = candidates.slice().sort(function (a, b) { return a.gap - b.gap || b.minimum - a.minimum; })[0] || null;
    return { count: candidates.length, youthBest: youthBest, parentBest: parentBest, balanced: balanced, concordant: concordant };
  }

  function compareConfigurations(a, b) {
    const ya = predictedSupportUncertainty(a, 'adolescent');
    const yb = predictedSupportUncertainty(b, 'adolescent');
    const pa = predictedSupportUncertainty(a, 'parent');
    const pb = predictedSupportUncertainty(b, 'parent');
    return {
      a: { youth: ya, parent: pa },
      b: { youth: yb, parent: pb },
      change: { youth: yb.mean - ya.mean, parent: pb.mean - pa.mean },
      changedAttributes: Object.keys(attributes).filter(function (attr) { return a[attr] !== b[attr]; })
    };
  }

  function getScenario(scenarioId) {
    return scenarios.find(function (scenario) { return scenario.id === scenarioId; }) || scenarios[0];
  }

  function feasibleServices(scenarioId, filter) {
    const scenario = getScenario(scenarioId);
    let options = serviceOptions.filter(function (option) {
      const entry = scenario.availability[option.id];
      return entry && entry.available;
    });
    if (filter && filter.attr && filter.level) {
      options = options.filter(function (option) { return option.values[filter.attr] === filter.level; });
    }
    return options;
  }

  function normalisedEntropy(shares) {
    if (shares.length <= 1) return 0;
    const entropy = shares.reduce(function (sum, p) { return p > 0 ? sum - p * Math.log(p) : sum; }, 0);
    return entropy / Math.log(shares.length);
  }

  function rankingStrength(scored) {
    if (scored.length < 2) return { code: 'single', label: 'Only one option is available', detail: 'The active service menu contains only one option after filtering.', utilityGap: null, shareGap: null, entropy: 0 };
    const utilityGap = scored[0].utility - scored[1].utility;
    const shareGap = scored[0].choiceShare - scored[1].choiceShare;
    const entropy = normalisedEntropy(scored.map(function (x) { return x.choiceShare; }));
    if (utilityGap < 0.18 || shareGap < 0.06) return { code: 'close', label: 'Two options are very close', detail: 'Your answers do not strongly separate the first two options in this simulated model.', utilityGap: utilityGap, shareGap: shareGap, entropy: entropy };
    if (utilityGap >= 0.55 && shareGap >= 0.14) return { code: 'clearer', label: 'One option stands out more clearly', detail: 'Your answers separate the first-ranked option more strongly from the alternatives in this simulated model.', utilityGap: utilityGap, shareGap: shareGap, entropy: entropy };
    return { code: 'moderate', label: 'There is a leading option, with alternatives still worth comparing', detail: 'The first-ranked option leads, but the alternatives still have meaningful preference support in this simulated model.', utilityGap: utilityGap, shareGap: shareGap, entropy: entropy };
  }

  function rankServices(posterior, scenarioId, filter, role) {
    const options = feasibleServices(scenarioId, filter);
    if (!options.length) return [];
    const scored = options.map(function (option) { return Object.assign({}, option, { utility: posteriorUtility(option.values, posterior, role) }); });
    const maxU = Math.max.apply(null, scored.map(function (x) { return x.utility; }));
    const exp = scored.map(function (x) { return Math.exp(x.utility - maxU); });
    const total = exp.reduce(function (sum, x) { return sum + x; }, 0) || 1;
    scored.forEach(function (item, index) { item.choiceShare = exp[index] / total; });
    scored.sort(function (a, b) { return b.utility - a.utility; });
    scored.forEach(function (item, index) { item.rank = index + 1; });
    const strength = rankingStrength(scored);
    scored.forEach(function (item) { item.rankingStrength = strength; });
    return scored;
  }

  function bestLevelForAttribute(posterior, attr, role) {
    return Object.keys(attributes[attr].levels).map(function (level) {
      return { level: level, score: posteriorCoefficient(posterior, attr, level, role) };
    }).sort(function (a, b) { return b.score - a.score; })[0];
  }

  function optionExplanation(option, posterior, comparisonOptions, role) {
    const pool = comparisonOptions && comparisonOptions.length ? comparisonOptions : serviceOptions;
    const importance = attributeImportance(posterior, role);
    const importanceMap = {}; importance.forEach(function (x) { importanceMap[x.attr] = x.percent; });
    const contributions = Object.keys(attributes).map(function (attr) {
      const own = posteriorCoefficient(posterior, attr, option.values[attr], role);
      const mean = pool.reduce(function (sum, candidate) { return sum + posteriorCoefficient(posterior, attr, candidate.values[attr], role); }, 0) / pool.length;
      const best = bestLevelForAttribute(posterior, attr, role);
      return { attr: attr, difference: own - mean, importance: importanceMap[attr], text: attributes[attr].levels[option.values[attr]], bestLevel: best.level, bestText: attributes[attr].levels[best.level] };
    });
    const reasons = contributions.filter(function (x) { return x.difference > 0.05; }).sort(function (a, b) { return (b.difference * b.importance) - (a.difference * a.importance); }).slice(0, 3);
    const tradeoffs = contributions.filter(function (x) { return option.values[x.attr] !== x.bestLevel; }).sort(function (a, b) { return b.importance - a.importance; }).slice(0, 2);
    return { reasons: reasons, tradeoffs: tradeoffs };
  }

  function compareProfiles(a, b) {
    const aImp = attributeImportance(a, 'adolescent');
    const bImp = attributeImportance(b, 'parent');
    const aMap = {}; aImp.forEach(function (x) { aMap[x.attr] = x.percent; });
    const bMap = {}; bImp.forEach(function (x) { bMap[x.attr] = x.percent; });
    return Object.keys(attributes).map(function (attr) { return { attr: attr, label: attributes[attr].short, adolescent: aMap[attr], parent: bMap[attr], difference: Math.abs(aMap[attr] - bMap[attr]) }; }).sort(function (x, y) { return y.difference - x.difference; });
  }

  function serviceFeatureRows(option) {
    return Object.keys(attributes).map(function (attr) { return { attr: attr, label: attributes[attr].short, value: option.values[attr], text: attributes[attr].levels[option.values[attr]] }; });
  }

  function differentAttributes(task) {
    return Object.keys(attributes).filter(function (attr) { return task.a[attr] !== task.b[attr]; });
  }

  function predictTask(posterior, task, role) {
    const pA = classesFor(role).reduce(function (sum, _cls, index) { return sum + posterior[index] * taskProbabilityA(task, index, role); }, 0);
    return { pA: pA, pB: 1 - pA, predicted: Math.abs(pA - 0.5) < 0.05 ? 'same' : (pA > 0.5 ? 'a' : 'b') };
  }

  function validationSummary(profile, role) {
    const directional = profile.validationAnswers.filter(function (x) { return x.answer === 'a' || x.answer === 'b'; });
    const predicted = directional.map(function (x) {
      const task = validationTasks.find(function (t) { return t.id === x.taskId; });
      const prediction = x.prediction || predictTask(profile.posterior, task, role);
      const chosenProbability = x.answer === 'a' ? prediction.pA : prediction.pB;
      return Object.assign({}, x, { chosenProbability: chosenProbability, correct: prediction.predicted === x.answer });
    });
    const accuracy = predicted.length ? predicted.filter(function (x) { return x.correct; }).length / predicted.length : null;
    const meanChosenProbability = predicted.length ? predicted.reduce(function (sum, x) { return sum + x.chosenProbability; }, 0) / predicted.length : null;
    const brier = predicted.length ? predicted.reduce(function (sum, x) { const y = x.answer === 'a' ? 1 : 0; return sum + Math.pow((x.prediction ? x.prediction.pA : 0.5) - y, 2); }, 0) / predicted.length : null;
    const logLoss = predicted.length ? predicted.reduce(function (sum, x) { return sum - Math.log(Math.max(1e-8, x.chosenProbability)); }, 0) / predicted.length : null;
    const total = profile.validationAnswers.length;
    const same = profile.validationAnswers.filter(function (x) { return x.answer === 'same'; }).length;
    const unsure = profile.validationAnswers.filter(function (x) { return x.answer === 'unsure'; }).length;
    const matches = predicted.filter(function (x) { return x.correct; }).length;
    return { directionalN: predicted.length, accuracy: accuracy, meanChosenProbability: meanChosenProbability, brier: brier, logLoss: logLoss, total: total, evaluable: predicted.length, matches: matches, agreement: accuracy, same: same, unsure: unsure, brierScore: brier };
  }

  function buildParameterDraw(random, role) {
    return classesFor(role).map(function (cls) {
      const coefficients = {};
      Object.keys(attributes).forEach(function (attr) {
        coefficients[attr] = {};
        Object.keys(attributes[attr].levels).forEach(function (level) { coefficients[attr][level] = cls.coefficients[attr][level] + SIMULATED_COEFFICIENT_SE * normalDraw(random); });
      });
      return coefficients;
    });
  }

  function drawnPosteriorUtility(values, posterior, parameterDraw, role) {
    return classesFor(role).reduce(function (total, _cls, classIndex) {
      let classUtility = 0;
      Object.keys(attributes).forEach(function (attr) { classUtility += parameterDraw[classIndex][attr][values[attr]]; });
      return total + posterior[classIndex] * classUtility;
    }, 0);
  }

  function rankingUncertainty(posterior, scenarioId, filter, role) {
    const r = normaliseRole(role);
    const options = feasibleServices(scenarioId, filter);
    if (!options.length) return { draws: SIMULATED_DRAWS, rows: [], optOutFirstShare: 1, clearTop: false, noClearFit: true };
    const counts = {}; const topTwoCounts = {};
    options.forEach(function (option) { counts[option.id] = 0; topTwoCounts[option.id] = 0; });
    let optOutFirst = 0;
    const opt = optOutFor(r);
    for (let draw = 0; draw < SIMULATED_DRAWS; draw += 1) {
      const random = seededRandom((r === 'parent' ? 46082026 : 26082026) + draw * 104729);
      const parameterDraw = buildParameterDraw(random, r);
      const scored = options.map(function (option) { return { id: option.id, utility: drawnPosteriorUtility(option.values, posterior, parameterDraw, r) }; });
      const optOutUtility = classesFor(r).reduce(function (sum, _cls, classIndex) { return sum + posterior[classIndex] * (opt[classIndex] + SIMULATED_COEFFICIENT_SE * normalDraw(random)); }, 0);
      scored.push({ id: '__none__', utility: optOutUtility });
      scored.sort(function (a, b) { return b.utility - a.utility; });
      if (scored[0].id === '__none__') optOutFirst += 1; else counts[scored[0].id] += 1;
      scored.slice(0, 2).forEach(function (row) { if (row.id !== '__none__') topTwoCounts[row.id] += 1; });
    }
    const rows = options.map(function (option) { return { id: option.id, name: option.name, firstShare: counts[option.id] / SIMULATED_DRAWS, topTwoShare: topTwoCounts[option.id] / SIMULATED_DRAWS }; }).sort(function (a, b) { return b.firstShare - a.firstShare; });
    const optOutFirstShare = optOutFirst / SIMULATED_DRAWS;
    return { draws: SIMULATED_DRAWS, rows: rows, optOutFirstShare: optOutFirstShare, clearTop: rows.length > 0 && rows[0].firstShare >= 0.70 && (rows.length < 2 || rows[0].firstShare - rows[1].firstShare >= 0.25), noClearFit: optOutFirstShare >= 0.35 || (rows.length > 1 && rows[0].firstShare < 0.45) };
  }

  window.TAYA_MODEL = Object.freeze({
    MODEL_VERSION: MODEL_VERSION,
    SCENARIO_VERSION: SCENARIO_VERSION,
    MODEL_DATA_STATUS: data.modelStatus,
    SERVICE_DATA_STATUS: data.serviceStatus,
    attributes: attributes,
    groupModels: groupModels,
    latentClasses: classesFor('adolescent'),
    parentLatentClasses: classesFor('parent'),
    serviceOptions: serviceOptions,
    scenarios: scenarios,
    candidateTasks: candidateTasks,
    validationTasks: validationTasks,
    normaliseRole: normaliseRole,
    prior: prior,
    updatePosterior: updatePosterior,
    selectNextTask: selectNextTask,
    taskDiscrimination: taskDiscrimination,
    taskProbabilityA: taskProbabilityA,
    posteriorUtility: posteriorUtility,
    posteriorCoefficient: posteriorCoefficient,
    bestLevelForAttribute: bestLevelForAttribute,
    attributeImportance: attributeImportance,
    populationSummary: populationSummary,
    populationComparison: populationComparison,
    predictedSupport: predictedSupport,
    predictedSupportUncertainty: predictedSupportUncertainty,
    segmentSupport: segmentSupport,
    configurationEffects: configurationEffects,
    configurationDrivers: configurationDrivers,
    optimiseConfigurations: optimiseConfigurations,
    compareConfigurations: compareConfigurations,
    allConfigurations: function () { return configurationUniverse.map(function (x) { return Object.assign({}, x); }); },
    getScenario: getScenario,
    feasibleServices: feasibleServices,
    rankServices: rankServices,
    rankingStrength: rankingStrength,
    optionExplanation: optionExplanation,
    compareProfiles: compareProfiles,
    serviceFeatureRows: serviceFeatureRows,
    differentAttributes: differentAttributes,
    predictTask: predictTask,
    validationSummary: validationSummary,
    rankingUncertainty: rankingUncertainty,
    SIMULATED_DRAWS: SIMULATED_DRAWS,
    SIMULATED_COEFFICIENT_SE: SIMULATED_COEFFICIENT_SE,
    classPosteriorRows: classPosteriorRows,
    simulatedNationalDyads: simulatedNationalDyads
  });
}());
