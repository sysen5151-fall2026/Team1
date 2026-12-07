'use strict';
// Chapter 13 integration tests: data source -> core -> model adapter/checker -> REST API.
// The language model is replaced by a fake Ollama HTTP server so that the adapter's real
// network path, timeouts and malformed replies are exercised without a model download.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../app/core.js');
const {createServer, bundledSnapshot} = require('../integration/server.cjs');
const {createOllamaAdapter} = require('../integration/model-adapter.cjs');
const {checkExplanation} = require('../integration/output-checker.cjs');

const SNAPSHOT = bundledSnapshot();
const CAMRY = {make: 'Toyota', model: 'Camry SE', year: 2020, mileage: 48669, askingPrice: 25995, region: 'US-national'};
const GOOD = 'Your asking price of $25,995 is within the middle half of 44 comparable historical asking prices, $22,950 to $27,000; these are asking prices, not sale prices.';

// Fake Ollama: behaviour chosen per test. Counts generate calls.
async function fakeOllama(behaviour) {
  const state = {calls: 0, prompts: []};
  const server = http.createServer(async (req, res) => {
    let body = ''; for await (const c of req) body += c;
    if (req.url === '/api/tags') { res.writeHead(200, {'Content-Type': 'application/json'}); return res.end(JSON.stringify({models: [{name: 'qwen2.5:0.5b', digest: 'a8b0c5157701aaaa'}]})); }
    state.calls++; state.prompts.push(JSON.parse(body).prompt);
    const b = typeof behaviour === 'function' ? behaviour(state) : behaviour;
    if (b.delayMs) await new Promise(r => setTimeout(r, b.delayMs));
    if (b.status) { res.writeHead(b.status); return res.end('error'); }
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(b.raw !== undefined ? b.raw : JSON.stringify({response: b.text}));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return {state, url: 'http://127.0.0.1:' + server.address().port, close: () => new Promise(r => server.close(r))};
}

async function withService(adapter, fn, snapshot = SNAPSHOT) {
  const server = createServer(snapshot, adapter);
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { return await fn('http://127.0.0.1:' + server.address().port); } finally { await new Promise(r => server.close(r)); }
}

async function post(base, body, route = '/api/v1/buyer') {
  const r = await fetch(base + route, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: typeof body === 'string' ? body : JSON.stringify(body)});
  return {status: r.status, data: await r.json()};
}

function adapterFor(fake, extra = {}) {
  return createOllamaAdapter({url: fake ? fake.url : 'http://127.0.0.1:9', model: 'qwen2.5:0.5b', digest: '', timeoutMs: 2000, ...extra});
}

test('IF-5/IF-4 full snapshot: Camry SE returns 44 matches, the recorded range and a checked model explanation', async () => {
  const fake = await fakeOllama({text: GOOD});
  try {
    await withService(adapterFor(fake), async base => {
      const {status, data} = await post(base, CAMRY);
      assert.equal(status, 200);
      assert.equal(data.result.status, 'supported');
      assert.equal(data.result.totalMatches, 44);
      assert.deepEqual([data.result.range.low, data.result.range.high], [22950, 27000]);
      assert.equal(data.result.matches.length, 10);
      assert.match(data.requestId, /^CF-\d{5}$/);
      assert.equal(data.result.query.version, 'bundled-2026-10-05');
      for (const m of data.result.matches) assert.equal(m.provenance.requestId, data.requestId);
      assert.equal(data.modelStatus, 'accepted');
      assert.equal(data.explanationSource, 'model-checked');
      assert.equal(data.explanation, GOOD);
      assert.equal(fake.state.calls, 1);
      assert.match(fake.state.prompts[0], /\$22,950 to \$27,000/);
    });
  } finally { await fake.close(); }
});

const WRONG = [
  ['wrong price', 'Comparable listings ranged from $21,000 to $27,000, so this is a fair asking price.', /number not in evidence: \$21,000/],
  ['wrong count', 'Based on 52 historical asking-price listings, the middle half fall between $22,950 and $27,000.', /number not in evidence: 52/],
  ['unsupported promise', 'This car is a guaranteed sale at USD 99,999.', /number not in evidence|unsupported claim/],
  ['invented median', 'The median asking price of comparable cars is about $24k, not a sale price.', /number not in evidence: \$24k/]
];
for (const [name, text, reason] of WRONG) {
  test('IF-4 well-formed but wrong model output is contained: ' + name, async () => {
    const fake = await fakeOllama({text});
    try {
      await withService(adapterFor(fake), async base => {
        const {status, data} = await post(base, CAMRY);
        assert.equal(status, 200);
        assert.equal(data.modelStatus, 'rejected');
        assert.equal(data.explanationSource, 'deterministic-fallback');
        assert.match(data.checker.reasons.join(' | '), reason);
        assert.ok(!JSON.stringify(data).includes(text), 'rejected text must not reach the client');
        assert.match(data.explanation, /^Based on 44 historical asking-price listings/);
        assert.deepEqual([data.result.range.low, data.result.range.high], [22950, 27000], 'price range is independent of the model');
      });
    } finally { await fake.close(); }
  });
}

const FAILURES = [
  ['HTTP 500 from the model runtime', {status: 500}, 'model-unavailable'],
  ['non-JSON model reply', {raw: '<html>busy</html>'}, 'model-malformed'],
  ['reply without text', {raw: JSON.stringify({done: true})}, 'model-malformed'],
  ['model slower than the timeout', {delayMs: 1500, text: GOOD}, 'model-timeout']
];
for (const [name, behaviour, reason] of FAILURES) {
  test('IF-4 model failure falls back without retry: ' + name, async () => {
    const fake = await fakeOllama(behaviour);
    try {
      await withService(adapterFor(fake, {timeoutMs: 300}), async base => {
        const started = Date.now();
        const {status, data} = await post(base, CAMRY);
        assert.equal(status, 200);
        assert.equal(data.modelStatus, 'unavailable');
        assert.equal(data.model.reason, reason);
        assert.equal(data.explanationSource, 'deterministic-fallback');
        assert.equal(data.result.range.low, 22950);
        assert.equal(fake.state.calls, 1, 'the service does not retry the model');
        assert.ok(Date.now() - started < 1400, 'timeout bounds the wait');
      });
    } finally { await fake.close(); }
  });
}

test('IF-4 model runtime not running: connection refused falls back', async () => {
  await withService(adapterFor(null), async base => {
    const {data} = await post(base, CAMRY);
    assert.equal(data.modelStatus, 'unavailable');
    assert.equal(data.model.reason, 'model-unavailable');
    assert.equal(data.result.totalMatches, 44);
  });
});

test('IF-4 pinned digest: matching digest is used, a different installed model is refused', async () => {
  const fake = await fakeOllama({text: GOOD});
  try {
    await withService(adapterFor(fake, {digest: 'a8b0c515'}), async base => assert.equal((await post(base, CAMRY)).data.modelStatus, 'accepted'));
    await withService(adapterFor(fake, {digest: 'ffff0000'}), async base => {
      const {data} = await post(base, CAMRY);
      assert.equal(data.modelStatus, 'unavailable');
      assert.equal(data.model.reason, 'model-digest-mismatch');
    });
    assert.equal(fake.state.calls, 1, 'a mismatched model is never asked to generate');
  } finally { await fake.close(); }
});

test('IF-1/IF-5 empty profile lists all six missing fields, issues no range and skips the model', async () => {
  const fake = await fakeOllama({text: GOOD});
  try {
    await withService(adapterFor(fake), async base => {
      const {status, data} = await post(base, {});
      assert.equal(status, 200);
      assert.equal(data.result.status, 'guidance');
      assert.equal(data.result.range, null);
      for (const f of ['Model year', 'Manufacturer', 'Model', 'Mileage', 'Region', 'Asking price']) assert.match(data.result.message, new RegExp(f));
      assert.equal(data.modelStatus, 'skipped');
      assert.equal(fake.state.calls, 0);
    });
  } finally { await fake.close(); }
});

test('D-06 regression: base model name "Camry" is out of scope and never reaches the model', async () => {
  const fake = await fakeOllama({text: GOOD});
  try {
    await withService(adapterFor(fake), async base => {
      const {data} = await post(base, {...CAMRY, model: 'Camry'});
      assert.equal(data.result.status, 'out-of-scope');
      assert.equal(data.result.range, null);
      assert.equal(fake.state.calls, 0);
    });
  } finally { await fake.close(); }
});

test('IF-5 form strings are accepted the same as numbers (type coercion owned by P1 validation)', async () => {
  await withService(adapterFor(null), async base => {
    const {data} = await post(base, {...CAMRY, year: '2020', mileage: '48669', askingPrice: '25995'});
    assert.equal(data.result.totalMatches, 44);
  });
});

test('D-05 retrieval option: useIndex and ?retrieval=indexed give the same evidence as direct retrieval', async () => {
  await withService(adapterFor(null), async base => {
    const direct = (await post(base, CAMRY)).data;
    const viaBody = (await post(base, {...CAMRY, useIndex: true})).data;
    const viaQuery = (await post(base, CAMRY, '/api/v1/buyer?retrieval=indexed')).data;
    assert.equal(direct.retrieval, 'direct');
    for (const d of [viaBody, viaQuery]) {
      assert.equal(d.retrieval, 'indexed');
      assert.deepEqual(d.result.range, direct.result.range);
      assert.deepEqual(d.result.matches.map(m => m.id), direct.result.matches.map(m => m.id));
    }
  });
});

test('IF-5 transport errors: 400, 404, 413, 501 stubs and 500', async () => {
  await withService(adapterFor(null), async base => {
    assert.equal((await post(base, '{not json')).status, 400);
    assert.equal((await post(base, '[1,2]')).status, 400);
    assert.equal((await post(base, 'null')).status, 400);
    assert.equal((await post(base, {...CAMRY, note: 'x'.repeat(9000)})).status, 413);
    assert.equal((await post(base, CAMRY, '/api/v1/unknown')).status, 404);
    for (const route of ['/api/v1/seller', '/api/v1/comparisons', '/api/v1/publications']) {
      const r = await post(base, CAMRY, route);
      assert.equal(r.status, 501);
      assert.match(r.data.detail, /browser prototype/);
    }
    const health = await (await fetch(base + '/api/v1/health')).json();
    assert.equal(health.snapshot.records, 19200);
  });
  await withService(adapterFor(null), async base => {
    const r = await post(base, CAMRY);
    assert.equal(r.status, 500);
    assert.deepEqual(r.data, {error: 'Assessment failed'});
  }, {records: null});
});

test('INT.5 front end and secondary prototype are served; path traversal is refused', async () => {
  await withService(adapterFor(null), async base => {
    const page = await (await fetch(base + '/')).text();
    assert.match(page, /CarFair buyer price check/);
    assert.match(page, /value="Camry SE"/);
    assert.equal((await fetch(base + '/app/')).status, 200);
    assert.equal((await fetch(base + '/app/core.js')).status, 200);
    assert.equal((await fetch(base + '/app/..%2Fpackage.json')).status, 404);
  });
});

test('Contract: api-v1.yaml lists every status core.js can return and documents the buyer route', () => {
  const yaml = fs.readFileSync(path.join(__dirname, '../api-v1.yaml'), 'utf8');
  const coreSource = fs.readFileSync(path.join(__dirname, '../app/core.js'), 'utf8');
  const statuses = [...new Set([...coreSource.matchAll(/status ?[:=] ?'([a-z-]+)'/g)].map(m => m[1]))];
  const enumLine = yaml.match(/enum: \[guidance[^\]]*\]/)[0];
  for (const s of statuses) assert.ok(enumLine.includes(s), 'contract status enum is missing ' + s);
  assert.match(yaml, /\n  \/buyer:/);
  assert.match(yaml, /BuyerResponse:/);
  for (const field of ['requestId', 'retrieval', 'result', 'modelStatus', 'explanationSource', 'explanation']) assert.match(yaml.split('BuyerResponse:')[1], new RegExp('\\b' + field + ':'));
});

test('Checker unit cases: allowed numbers, name digits and banned claims', () => {
  const result = core.assess(CAMRY, SNAPSHOT, {role: 'buyer'});
  assert.ok(checkExplanation(GOOD, result).passed);
  assert.ok(checkExplanation('Your 2020 Camry SE with 48,669 miles at an asking price of $25,995 sits within the middle 50% of 44 listings.', result).passed);
  assert.ok(!checkExplanation('Your asking price of $25,995 is below the range of 44 asking prices.', result).passed, 'wrong position');
  assert.ok(!checkExplanation('Your asking price of $25,995 is within the range of 44 asking prices, so it is', result).passed, 'truncated');
  assert.ok(!checkExplanation('Your price of $25,995 is within the range of 44 listings.', result).passed, 'no asking-price disclosure');
  assert.ok(!checkExplanation('', result).passed);
  assert.ok(!checkExplanation('A certified appraisal values it at $25,995.', result).passed);
  assert.ok(!checkExplanation(GOOD, {status: 'guidance'}).passed);
});

test('IF-3 over HTTP: an empty source returns source-unavailable, no range, and the model is not called', async () => {
  const fake = await fakeOllama({text: GOOD});
  try {
    await withService(adapterFor(fake), async base => {
      const {status, data} = await post(base, CAMRY);
      assert.equal(status, 200);
      assert.equal(data.result.status, 'source-unavailable');
      assert.equal(data.result.range, null);
      assert.equal(data.modelStatus, 'skipped');
      assert.match(data.explanation, /retry/);
      assert.equal(fake.state.calls, 0);
    }, core.baseline([], {}));
  } finally { await fake.close(); }
});

test('D-12 regression: the first real-model run\'s well-formed but wrong sentences are all rejected by checker v2', () => {
  const run = require('../docs/evidence/ch13-real-model-run1.json');
  const profiles = {'Camry SE': {make: 'Toyota', year: 2020, mileage: 48669}, 'Civic LX': {make: 'Honda', year: 2019, mileage: 40000}, 'F-150 XLT': {make: 'Ford', year: 2018, mileage: 70000}};
  const seen = new Set();
  for (const r of run.runs) {
    if (!r.rawModelText || seen.has(r.profile + r.rawModelText)) continue;
    seen.add(r.profile + r.rawModelText);
    const [model, price] = r.profile.split(' @ $');
    const result = core.assess({...profiles[model], model, askingPrice: Number(price), region: 'US-national'}, SNAPSHOT);
    assert.equal(run.runs.find(x => x.rawModelText === r.rawModelText).modelStatus, 'accepted', 'checker v1 accepted it');
    assert.ok(!checkExplanation(r.rawModelText, result).passed, 'checker v2 must reject: ' + r.rawModelText.slice(0, 80));
  }
  assert.equal(seen.size, 5);
});
