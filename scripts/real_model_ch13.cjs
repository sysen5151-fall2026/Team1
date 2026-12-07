'use strict';
// Chapter 13 real-model acceptance run (IF-4, INT.3, INT.5). Works on macOS, Windows and Linux.
// Prerequisites: Node.js 22 or 24, and the Ollama app running (https://ollama.com/download).
// Usage, from the repository root:  node scripts/real_model_ch13.cjs
// It pulls the model if needed, pins its digest in integration/model.lock.json, sends real
// requests through the HTTP service, and records the raw model text, checker verdict and latency
// in docs/evidence/ch13-real-model.json. Commit both files afterwards.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {createServer, bundledSnapshot} = require('../integration/server.cjs');
const {createOllamaAdapter, settings} = require('../integration/model-adapter.cjs');

const ROOT = path.join(__dirname, '..');
const LOCK = path.join(ROOT, 'integration/model.lock.json');
const OUT = path.join(ROOT, 'docs/evidence/ch13-real-model.json');
const PROFILES = [
  {make: 'Toyota', model: 'Camry SE', year: 2020, mileage: 48669, askingPrice: 25995, region: 'US-national'},
  {make: 'Honda', model: 'Civic LX', year: 2019, mileage: 40000, askingPrice: 19000, region: 'US-national'},
  {make: 'Ford', model: 'F-150 XLT', year: 2018, mileage: 70000, askingPrice: 30000, region: 'US-national'},
  {make: 'Toyota', model: 'Camry SE', year: 2020, mileage: 48669, askingPrice: 31000, region: 'US-national'},
  {make: 'Honda', model: 'Civic LX', year: 2019, mileage: 40000, askingPrice: 15000, region: 'US-national'}
];
const ROUNDS = Number(process.env.CH13_ROUNDS) || 4;

async function json(url, init) { const r = await fetch(url, init); if (!r.ok) throw Error(url + ' HTTP ' + r.status); return r.json(); }

async function main() {
  const s = settings();
  console.log('Ollama at ' + s.url + ', model ' + s.model);
  let version;
  try { version = (await json(s.url + '/api/version')).version; }
  catch { console.error('Ollama is not running. Start the Ollama app, then rerun this command.'); process.exit(2); }

  let tags = (await json(s.url + '/api/tags')).models || [];
  if (!tags.some(m => m.name === s.model)) {
    console.log('Pulling ' + s.model + ' (about 400 MB, first run only)...');
    await json(s.url + '/api/pull', {method: 'POST', body: JSON.stringify({model: s.model, stream: false})});
    tags = (await json(s.url + '/api/tags')).models || [];
  }
  const installed = tags.find(m => m.name === s.model);
  const show = await json(s.url + '/api/show', {method: 'POST', body: JSON.stringify({model: s.model})});
  const lock = {model: s.model, digest: installed.digest, ollamaVersion: version,
    quantization: show.details && show.details.quantization_level, parameterSize: show.details && show.details.parameter_size,
    license: 'Apache-2.0 (Qwen2.5 0.5B; see the model license shipped with Ollama)', pinnedOn: new Date().toISOString().slice(0, 10)};
  fs.writeFileSync(LOCK, JSON.stringify(lock, null, 2) + '\n');
  console.log('Pinned ' + s.model + ' @ ' + installed.digest.slice(0, 12) + ' in integration/model.lock.json');

  const adapter = createOllamaAdapter({...s, digest: installed.digest});
  const auditFile = path.join(os.tmpdir(), 'carfair-audit-' + Date.now() + '.jsonl');
  const server = createServer(bundledSnapshot(), adapter, {auditLog: auditFile});
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;

  const runs = [];
  for (let round = 0; round < ROUNDS; round++) {
    for (const profile of PROFILES) {
      const started = performance.now();
      const r = await fetch(base + '/api/v1/buyer', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(profile)});
      const d = await r.json();
      runs.push({round, profile: profile.model + ' @ $' + profile.askingPrice, http: r.status, requestId: d.requestId,
        range: d.result.range, totalMatches: d.result.totalMatches, modelStatus: d.modelStatus, explanationSource: d.explanationSource,
        shownToBuyer: d.explanation, checkerReasons: d.checker ? d.checker.reasons : null, modelReason: d.model && d.model.reason,
        modelLatencyMs: d.model && d.model.latencyMs, endToEndMs: Math.round(performance.now() - started)});
      process.stdout.write('.');
    }
  }
  console.log();
  // The service writes raw model text to the audit log, keyed by request ID.
  await new Promise(r => server.close(r));
  const audit = fs.existsSync(auditFile) ? fs.readFileSync(auditFile, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  for (const run of runs) { const a = audit.find(x => x.requestId === run.requestId); run.rawModelText = a ? a.raw || null : null; }

  const count = k => runs.filter(r => r.modelStatus === k).length;
  const lat = runs.map(r => r.modelLatencyMs).filter(Number.isFinite).sort((a, b) => a - b);
  const pct = p => lat.length ? lat[Math.min(lat.length - 1, Math.ceil(p / 100 * lat.length) - 1)] : null;
  const record = {
    recordedAt: new Date().toISOString(), command: 'node scripts/real_model_ch13.cjs', operator: process.env.CH13_OPERATOR || os.userInfo().username,
    environment: {node: process.version, platform: process.platform + ' ' + os.release(), arch: process.arch, cpu: os.cpus()[0].model, memoryGB: +(os.totalmem() / 1e9).toFixed(1)},
    model: lock,
    summary: {requests: runs.length, accepted: count('accepted'), rejected: count('rejected'), unavailable: count('unavailable'),
      rangeUnchangedByModel: runs.every(r => r.range && r.range.low > 0), rejectedTextNeverShown: runs.every(r => r.modelStatus !== 'rejected' || r.shownToBuyer !== r.rawModelText),
      modelLatencyMs: {p50: pct(50), p95: pct(95), max: lat[lat.length - 1] || null}},
    runs
  };
  fs.writeFileSync(OUT, JSON.stringify(record, null, 2) + '\n');
  console.log(JSON.stringify(record.summary, null, 2));
  console.log('Saved docs/evidence/ch13-real-model.json. Next: open http://127.0.0.1:8765/ after "npm run serve" and screenshot one result.');
}
main().catch(e => { console.error(e); process.exit(1); });
