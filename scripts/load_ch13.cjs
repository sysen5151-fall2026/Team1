'use strict';
// Chapter 13 IF-2/IF-5 timing and volume check over HTTP with the full 19,200-record snapshot.
// Usage: node scripts/load_ch13.cjs [--real] [--out docs/evidence/ch13-load.json]
//   default: model replaced by an in-process adapter returning a checked sentence (service cost only)
//   --real : uses the local Ollama model from integration/model.lock.json (run on a machine with Ollama)
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {createServer, bundledSnapshot} = require('../integration/server.cjs');
const {createOllamaAdapter, settings} = require('../integration/model-adapter.cjs');

const args = process.argv.slice(2);
const real = args.includes('--real');
const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : path.join(__dirname, '../docs/evidence', real ? 'ch13-load-real-model.json' : 'ch13-load.json');

const PROFILES = [
  {make: 'Toyota', model: 'Camry SE', year: 2020, mileage: 48669, askingPrice: 25995, region: 'US-national'},
  {make: 'Honda', model: 'Civic LX', year: 2019, mileage: 40000, askingPrice: 19000, region: 'US-national'},
  {make: 'Ford', model: 'F-150 XLT', year: 2018, mileage: 70000, askingPrice: 30000, region: 'US-national'},
  {make: 'Toyota', model: 'Camry', year: 2020, mileage: 48669, askingPrice: 25995, region: 'US-national'},
  {}
];
const stub = {settings: {model: 'in-process stub'}, async generate() { return {text: 'These figures are historical asking prices, not sale prices.', latencyMs: 0}; }};

function pct(sorted, p) { return sorted.length ? sorted[Math.min(sorted.length - 1, Math.ceil(p / 100 * sorted.length) - 1)] : null; }

async function run() {
  const snapshot = bundledSnapshot();
  const adapter = real ? createOllamaAdapter() : stub;
  const server = createServer(snapshot, adapter);
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/api/v1/buyer';
  const plans = real ? [{concurrency: 1, requests: 20}, {concurrency: 4, requests: 20}] : [{concurrency: 1, requests: 500}, {concurrency: 10, requests: 1000}, {concurrency: 50, requests: 2000}];
  const results = [];
  for (const plan of plans) {
    for (let w = 0; w < 20; w++) await fetch(base, {method: 'POST', body: JSON.stringify(PROFILES[0])}).then(r => r.json());
    const times = [], statuses = {}, modelStatuses = {}, errors = [];
    let next = 0; const started = performance.now();
    async function worker() {
      while (next < plan.requests) {
        const i = next++;
        const t0 = performance.now();
        try {
          const r = await fetch(base, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(PROFILES[i % PROFILES.length])});
          const d = await r.json();
          times.push(performance.now() - t0);
          statuses[r.status] = (statuses[r.status] || 0) + 1;
          modelStatuses[d.modelStatus] = (modelStatuses[d.modelStatus] || 0) + 1;
          if (i % PROFILES.length === 0 && (d.result.totalMatches !== 44 || d.result.range.low !== 22950 || d.result.range.high !== 27000)) errors.push('wrong Camry SE result at request ' + i);
        } catch (e) { errors.push(String(e.message)); }
      }
    }
    await Promise.all(Array.from({length: plan.concurrency}, worker));
    const wall = performance.now() - started;
    times.sort((a, b) => a - b);
    results.push({...plan, wallMs: +wall.toFixed(1), throughputPerSecond: +(plan.requests / wall * 1000).toFixed(1),
      latencyMs: {p50: +pct(times, 50).toFixed(2), p95: +pct(times, 95).toFixed(2), p99: +pct(times, 99).toFixed(2), max: +times[times.length - 1].toFixed(2)},
      httpStatus: statuses, modelStatus: modelStatuses, errors: errors.length, errorSamples: errors.slice(0, 5)});
  }
  await new Promise(r => server.close(r));
  const record = {
    recordedAt: new Date().toISOString(),
    command: 'node scripts/load_ch13.cjs' + (real ? ' --real' : ''),
    model: real ? settings() : 'in-process stub adapter (service and checker cost only; excludes model latency)',
    environment: {node: process.version, platform: process.platform + ' ' + os.release(), arch: process.arch, cpu: os.cpus()[0].model, cpus: os.cpus().length, memoryGB: +(os.totalmem() / 1e9).toFixed(1)},
    snapshot: {records: snapshot.records.length, version: snapshot.version},
    mix: 'Round robin over 5 profiles: 3 supported (Camry SE, Civic LX, F-150 XLT), 1 out-of-scope (Camry), 1 empty; Camry SE result asserted on every cycle',
    rssMBAfter: +(process.memoryUsage().rss / 1e6).toFixed(1),
    results
  };
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, JSON.stringify(record, null, 2) + '\n');
  console.log(JSON.stringify(record.results.map(r => ({c: r.concurrency, n: r.requests, ...r.latencyMs, rps: r.throughputPerSecond, errors: r.errors, status: r.httpStatus})), null, 1));
  if (results.some(r => r.errors)) process.exitCode = 1;
}
run().catch(e => { console.error(e); process.exitCode = 1; });
