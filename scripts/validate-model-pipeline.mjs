import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const model = JSON.parse(fs.readFileSync(new URL('data/models/taya-sim-dce.json', root), 'utf8'));
const services = JSON.parse(fs.readFileSync(new URL('data/service-scenarios.json', root), 'utf8'));
const runtimeText = fs.readFileSync(new URL('assets/model-data.js', root), 'utf8');
const modelCore = fs.readFileSync(new URL('assets/model.js', root), 'utf8');

if (model.status !== 'SIMULATED DATA ONLY') throw new Error('Canonical model is not explicitly marked as simulated.');
if (services.status !== 'SIMULATED DATA ONLY') throw new Error('Service scenarios are not explicitly marked as simulated.');
if (!model.modelVersion || !services.scenarioVersion) throw new Error('Version metadata missing.');
if (!Array.isArray(model.latentClasses) || model.latentClasses.length !== 4) throw new Error('Unexpected latent-class structure.');
if (!Array.isArray(model.candidateTasks) || model.candidateTasks.length !== 12) throw new Error('Unexpected adaptive-task structure.');
if (!Array.isArray(model.validationTasks) || model.validationTasks.length !== 3) throw new Error('Unexpected validation-task structure.');
if (!model.uncertainty || model.uncertainty.status !== 'simulated') throw new Error('Uncertainty metadata missing.');
if (!model.optOutBenchmark || model.optOutBenchmark.status !== 'simulated') throw new Error('Opt-out benchmark metadata missing.');

if (!model.groupModels || !model.groupModels.adolescent || !model.groupModels.parent) throw new Error('Separate adolescent and parent/carer group models are missing.');
if (!Array.isArray(model.groupModels.parent.latentClasses) || model.groupModels.parent.latentClasses.length !== 4) throw new Error('Unexpected parent/carer latent-class structure.');
if (!model.parentOptOutBenchmark || model.parentOptOutBenchmark.status !== 'simulated') throw new Error('Parent/carer opt-out benchmark metadata missing.');

if (!runtimeText.includes(`\"modelVersion\": \"${model.modelVersion}\"`)) throw new Error('Generated runtime model version does not match canonical JSON.');
if (!runtimeText.includes(`\"scenarioVersion\": \"${services.scenarioVersion}\"`)) throw new Error('Generated runtime scenario version does not match service JSON.');
if (!modelCore.includes('window.TAYA_MODEL_DATA')) throw new Error('Runtime model core is not reading the generated model-data bundle.');
if (/const latentClasses\s*=\s*\[/.test(modelCore)) throw new Error('Latent classes are duplicated manually in model.js.');

console.log('Model pipeline validated:', model.modelVersion, '/', services.scenarioVersion);
