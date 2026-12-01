import {mkdir, writeFile} from 'node:fs/promises';

const base = 'https://artguard.keunsu2889.workers.dev';
const results = [];
for (const path of ['/', '/health', '/runtime-config.js']) {
  const started = performance.now();
  try {
    const response = await fetch(base + path, {signal:AbortSignal.timeout(15000)});
    const body = await response.text();
    const valid = response.ok && (path === '/health'
      ? JSON.parse(body).status === 'ok' && JSON.parse(body).service === 'artguard-edge'
      : body.includes(path === '/' ? 'ArtworkGuard' : '__ARTGUARD_CONFIG__'));
    results.push({url:base+path, status:response.status, latencyMs:Math.round(performance.now()-started), valid});
  } catch (error) {
    results.push({url:base+path, valid:false, error:error.message});
  }
}
await mkdir('reports/week10', {recursive:true});
await writeFile('reports/week10/health.json', JSON.stringify({checkedAt:new Date().toISOString(), results}, null, 2));
console.table(results);
if (results.some(result => !result.valid)) process.exitCode = 1;
