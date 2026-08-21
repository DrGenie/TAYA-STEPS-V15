import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync(new URL('../data/trusted-services.json', import.meta.url), 'utf8'));
if (data.status !== 'PUBLIC SERVICE INFORMATION') throw new Error('Trusted service data must be clearly identified as public service information.');
if (!/^AUS-PUBLIC-SVC-\d{4}-\d{2}-\d{2}$/.test(data.dataVersion || '')) throw new Error('Trusted service dataVersion is missing or malformed.');
if (!/^\d{4}-\d{2}-\d{2}$/.test(data.verifiedDate || '')) throw new Error('Trusted service verifiedDate is missing or malformed.');
if (!Array.isArray(data.services) || data.services.length < 8) throw new Error('Trusted service catalogue is unexpectedly small.');
const ids = new Set();
for (const service of data.services) {
  if (!service.id || ids.has(service.id)) throw new Error(`Missing or duplicate service id: ${service.id}`);
  ids.add(service.id);
  for (const field of ['title','provider','audience','description','url','sourceUrl','sourceStatus']) {
    if (!service[field]) throw new Error(`${service.id}: missing ${field}`);
  }
  for (const field of ['url','sourceUrl']) {
    if (!/^https:\/\//.test(service[field])) throw new Error(`${service.id}: ${field} must use HTTPS`);
  }
  if (service.category === 'direct-support') {
    if (!service.fit) throw new Error(`${service.id}: direct support entry requires fit mappings`);
    for (const attr of ['wait','mode','support','parent','continuity','cost']) {
      if (!service.fit[attr]) throw new Error(`${service.id}: missing ${attr} fit mapping`);
      for (const item of Object.values(service.fit[attr])) {
        if (!['strong','partial','none','unknown'].includes(item.status)) throw new Error(`${service.id}: invalid fit status`);
        if (!item.note) throw new Error(`${service.id}: fit mapping note missing`);
      }
    }
  }
}
console.log('trusted service catalogue validated:', data.dataVersion, '/', data.services.length, 'entries');
