import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const model = JSON.parse(fs.readFileSync(new URL('data/models/taya-sim-dce.json', root), 'utf8'));
const services = JSON.parse(fs.readFileSync(new URL('data/service-scenarios.json', root), 'utf8'));

const allowedModelStatuses = new Set(['SIMULATED DATA ONLY', 'APPROVED STUDY MODEL']);
const allowedServiceStatuses = new Set(['SIMULATED DATA ONLY', 'APPROVED STUDY SCENARIO']);
if (!allowedModelStatuses.has(model.status)) throw new Error('Unrecognised model data status.');
if (!allowedServiceStatuses.has(services.status)) throw new Error('Unrecognised service-scenario data status.');
if (model.build !== 'V15' || services.build !== 'V15') throw new Error('Build metadata mismatch.');
if (!Array.isArray(model.latentClasses) || !model.latentClasses.length) throw new Error('Latent classes are missing.');
if (!Array.isArray(model.candidateTasks) || !model.candidateTasks.length) throw new Error('Candidate tasks are missing.');
if (!Array.isArray(model.validationTasks) || !model.validationTasks.length) throw new Error('Validation tasks are missing.');
if (!Array.isArray(services.serviceOptions) || !services.serviceOptions.length) throw new Error('Service options are missing.');
if (!Array.isArray(services.scenarios) || !services.scenarios.length) throw new Error('Service scenarios are missing.');

const runtime = {
  build: 'V15',
  status: model.status === 'SIMULATED DATA ONLY' && services.status === 'SIMULATED DATA ONLY' ? 'SIMULATED DATA ONLY' : 'STUDY DATA',
  modelStatus: model.status,
  serviceStatus: services.status,
  modelVersion: model.modelVersion,
  scenarioVersion: services.scenarioVersion,
  purpose: model.purpose,
  illustrativeNationalDceDyads: model.illustrativeNationalDceDyads,
  attributes: model.attributes,
  latentClasses: model.latentClasses,
  parentLatentClasses: model.parentLatentClasses,
  groupModels: model.groupModels,
  candidateTasks: model.candidateTasks,
  validationTasks: model.validationTasks,
  uncertainty: model.uncertainty,
  optOutBenchmark: model.optOutBenchmark,
  parentOptOutBenchmark: model.parentOptOutBenchmark,
  serviceOptions: services.serviceOptions,
  scenarios: services.scenarios
};

const content = `(function () {\n  'use strict';\n  window.TAYA_MODEL_DATA = Object.freeze(${JSON.stringify(runtime, null, 2)});\n}());\n`;
fs.writeFileSync(new URL('assets/model-data.js', root), content);
console.log('Generated assets/model-data.js from versioned simulated source files.');
