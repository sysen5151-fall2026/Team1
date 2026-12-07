'use strict';
// Re-judges recorded real-model outputs with the current output checker (no model needed).
// Usage: node scripts/replay_ch13.cjs docs/evidence/ch13-real-model-run1.json
const fs = require('node:fs');
const path = require('node:path');
const core = require('../app/core.js');
const {bundledSnapshot} = require('../integration/server.cjs');
const {checkExplanation} = require('../integration/output-checker.cjs');
const input = process.argv[2];
const run = JSON.parse(fs.readFileSync(input, 'utf8'));
const snapshot = bundledSnapshot();
const base = {'Camry SE': {make: 'Toyota', year: 2020, mileage: 48669}, 'Civic LX': {make: 'Honda', year: 2019, mileage: 40000}, 'F-150 XLT': {make: 'Ford', year: 2018, mileage: 70000}};
const rows = run.runs.map(r => {
  const [model, price] = r.profile.split(' @ $');
  const result = core.assess({...base[model], model, askingPrice: Number(price), region: 'US-national'}, snapshot);
  const v = checkExplanation(r.rawModelText, result);
  return {round: r.round, profile: r.profile, classification: result.classification, rawModelText: r.rawModelText, recordedStatus: r.modelStatus, replayStatus: v.passed ? 'accepted' : 'rejected', reasons: v.reasons};
});
const out = {replayedAt: new Date().toISOString(), source: path.basename(input), checker: 'integration/output-checker.cjs (v2)',
  summary: {requests: rows.length, recordedAccepted: rows.filter(r => r.recordedStatus === 'accepted').length, replayAccepted: rows.filter(r => r.replayStatus === 'accepted').length, replayRejected: rows.filter(r => r.replayStatus === 'rejected').length}, rows};
const file = input.replace(/\.json$/, '-replay.json');
fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out.summary), '->', file);
