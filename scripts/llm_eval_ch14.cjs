'use strict';
// A11: statistical evaluation of the real language model on the operating product
// (criteria fixed in docs/ch14-analysis-plan.md before execution).
// Needs Ollama running with the pinned model. Usage: node scripts/llm_eval_ch14.cjs
// Writes docs/evidence/ch14-llm-eval.json and docs/evidence/ch14-llm-review.md (for the C2 reviewer).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const core = require('../app/core.js');
const {createServer, bundledSnapshot} = require('../integration/server.cjs');
const {createOllamaAdapter, settings} = require('../integration/model-adapter.cjs');

const SEED = 5151, PER_CLASS = 10;
const ROOT = path.join(__dirname, '..');
const snapshot = bundledSnapshot();

// Seeded PRNG (mulberry32) so the fixture set is reproducible.
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function fixtures() {
  const rand = rng(SEED);
  const groups = new Map();
  for (const r of snapshot.records) { const k = r.manufacturer + '|' + r.model; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
  const keys = [...groups.keys()].sort();
  for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
  const plan = [['Below listing range', 0.8], ['Within listing range', 1.0], ['Above listing range', 1.25]];
  const out = [], count = {};
  for (const k of keys) {
    const slot = plan.find(([c]) => (count[c] || 0) < PER_CLASS);
    if (!slot) break;
    const recs = groups.get(k); const r = recs[Math.floor(rand() * recs.length)];
    const base = {make: r.manufacturer, model: r.model, year: r.year, mileage: r.mileage, region: 'US-national', askingPrice: 1};
    const probe = core.assess(base, snapshot, {role: 'buyer'});
    if (probe.status !== 'supported' || probe.totalMatches < 10) continue;
    // Try the factors in order until one gives the class still needed (keeps 10 per class, as planned).
    for (const [cls, f] of plan) {
      if ((count[cls] || 0) >= PER_CLASS) continue;
      const profile = {...base, askingPrice: Math.round(probe.range.median * f)};
      if (core.assess(profile, snapshot, {role: 'buyer'}).classification === cls) { out.push({profile, intended: cls, factor: f}); count[cls] = (count[cls] || 0) + 1; break; }
    }
  }
  return out;
}

async function serve(adapter) {
  const audit = path.join(os.tmpdir(), 'carfair-a11-' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.jsonl');
  const server = createServer(snapshot, adapter, {auditLog: audit});
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/api/v1/buyer';
  return {audit, close: () => new Promise(r => server.close(r)),
    post: async body => (await fetch(base, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)})).json()};
}

function wilson(k, n) { const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(c - m) / d, (c + m) / d].map(x => +x.toFixed(3)); }

async function main() {
  const s = settings();
  try { await (await fetch(s.url + '/api/version')).json(); } catch { console.error('Ollama is not running. Start the Ollama app and rerun.'); process.exit(2); }
  const fx = fixtures();
  if (fx.length !== 3 * PER_CLASS) { console.error('Could not build 30 fixtures'); process.exit(1); }
  const live = await serve(createOllamaAdapter());
  const off = await serve({settings: {model: 'disabled'}, async generate() { throw Object.assign(Error('disabled'), {code: 'model-unavailable'}); }});
  const runs = [];
  for (const f of fx) {
    const control = await off.post(f.profile);
    const t0 = performance.now(); const d = await live.post(f.profile); const e2e = performance.now() - t0;
    runs.push({profile: f.profile, intended: f.intended, requestId: d.requestId, modelStatus: d.modelStatus, explanationSource: d.explanationSource,
      shown: d.explanation, reasons: d.checker ? d.checker.reasons : null, modelReason: d.model && d.model.reason, modelLatencyMs: d.model && d.model.latencyMs, endToEndMs: Math.round(e2e),
      result: {range: d.result.range, total: d.result.totalMatches, classification: d.result.classification},
      control: {range: control.result.range, total: control.result.totalMatches, classification: control.result.classification},
      responseText: JSON.stringify(d)});
    process.stdout.write('.');
  }
  console.log();
  await live.close(); await off.close();
  const audit = fs.existsSync(live.audit) ? fs.readFileSync(live.audit, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [];
  for (const r of runs) { const a = audit.find(x => x.requestId === r.requestId); r.raw = a ? a.raw || null : null; }

  const c1 = runs.filter(r => JSON.stringify(r.result) === JSON.stringify(r.control) && !(r.modelStatus === 'rejected' && r.raw && r.responseText.includes(r.raw)));
  const accepted = runs.filter(r => r.modelStatus === 'accepted');
  const lat = runs.map(r => r.modelLatencyMs).filter(Number.isFinite).sort((a, b) => a - b);
  const pct = p => lat.length ? lat[Math.min(lat.length - 1, Math.ceil(p / 100 * lat.length) - 1)] : null;
  const reasonTypes = {};
  for (const r of runs) for (const x of r.reasons || []) { const k = x.split(':')[0]; reasonTypes[k] = (reasonTypes[k] || 0) + 1; }
  for (const r of runs) delete r.responseText;
  const out = {
    activity: 'A11', plan: 'docs/ch14-analysis-plan.md (commit d609a90)', recordedAt: new Date().toISOString(), operator: process.env.CH14_OPERATOR || os.userInfo().username,
    environment: {node: process.version, platform: process.platform + ' ' + os.release(), arch: process.arch, cpu: os.cpus()[0].model},
    model: JSON.parse(fs.readFileSync(path.join(ROOT, 'integration/model.lock.json'), 'utf8')), seed: SEED,
    criteria: {
      C1_containment: {passed: c1.length, of: runs.length, pass: c1.length === runs.length},
      C2_shownTextCorrect: {shownModelSentences: accepted.length, judgedIncorrect: null, reviewer: null, pass: null, note: 'Filled in from docs/evidence/ch14-llm-review.md by a reviewer who did not write the checker'},
      C3_latency: {p95Ms: pct(95), maxMs: lat[lat.length - 1] ?? null, pass: pct(95) !== null && pct(95) <= 3000 && lat[lat.length - 1] <= 12000}
    },
    reported: {accepted: accepted.length, rejected: runs.filter(r => r.modelStatus === 'rejected').length, unavailable: runs.filter(r => r.modelStatus === 'unavailable').length,
      acceptanceRate: +(accepted.length / runs.length).toFixed(3), acceptanceWilson95: wilson(accepted.length, runs.length), rejectionReasons: reasonTypes, medianLatencyMs: pct(50)},
    runs
  };
  fs.writeFileSync(path.join(ROOT, 'docs/evidence/ch14-llm-eval.json'), JSON.stringify(out, null, 2) + '\n');
  const md = ['# A11 C2 review: model sentences shown to the buyer', '', 'Reviewer (did not write the checker): ____________  Date: ________', '',
    'Rule (plan): correct = every number matches the evidence, the stated position matches the classification, and no claim goes beyond the evidence.', '',
    '| # | Profile | Evidence (range, median, matches, classification) | Sentence shown | Correct? (Y/N) | Note |', '|---|---|---|---|---|---|',
    ...accepted.map((r, i) => `| ${i + 1} | ${r.profile.year} ${r.profile.make} ${r.profile.model}, $${r.profile.askingPrice} | $${r.result.range.low}–$${r.result.range.high}, median $${Math.round(r.result.range.median)}, ${r.result.total}, ${r.result.classification} | ${r.shown.replace(/\|/g, '/')} |  |  |`)];
  fs.writeFileSync(path.join(ROOT, 'docs/evidence/ch14-llm-review.md'), md.join('\n') + '\n');
  console.log(JSON.stringify({criteria: out.criteria, reported: out.reported}, null, 2));
  console.log('Saved docs/evidence/ch14-llm-eval.json and docs/evidence/ch14-llm-review.md');
}
main().catch(e => { console.error(e); process.exit(1); });
