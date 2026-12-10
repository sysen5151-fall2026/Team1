'use strict';
// CarFair buyer REST service (Chapter 13, INT.4 and INT.5).
// Based on Lurui Zheng's 4 December 2026 buyer service. Chapter 13 changes:
// numeric/claim output checker (INT-A4), pinned-model adapter (INT-A3),
// request ID and provenance in every response, retrieval option mapping,
// explicit stubs for secondary HTTP routes, and the browser prototype at /app/.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../app/core.js');
const checker = require('./output-checker.cjs');
const {createOllamaAdapter} = require('./model-adapter.cjs');

const APP_DIR = path.join(__dirname, '../app');
const MAX_BODY = 8192;
const STATIC_TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.zip': 'application/zip', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'};
const STUBS = {'/api/v1/seller': 'Seller recommendation', '/api/v1/comparisons': 'Two-vehicle comparison', '/api/v1/publications': 'Dataset publication'};

function bundledSnapshot() {
  const context = {window: {}};
  const filename = path.join(APP_DIR, 'data/cars-data.js');
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), context, {filename});
  const rows = context.window.CARFAIR_DATA;
  if (!Array.isArray(rows) || !rows.length) throw Error('Listing snapshot is empty');
  return core.baseline(rows, context.window.CARFAIR_DATA_META || {});
}

// The contract's boolean useIndex (or ?retrieval=indexed) maps to an index the
// service builds once per active snapshot; clients never handle index objects.
function indexFor(snapshot, cache) {
  if (!cache.has(snapshot)) cache.set(snapshot, core.buildMakeModelIndex(snapshot));
  return cache.get(snapshot);
}

function toProfile(body) {
  const p = {};
  for (const k of ['make', 'model', 'year', 'mileage', 'askingPrice', 'region', 'fuelType']) if (body[k] !== undefined) p[k] = body[k];
  return p;
}

function createServer(snapshot, adapter = createOllamaAdapter(), options = {}) {
  const indexes = new WeakMap();
  const audit = options.auditLog || process.env.CARFAIR_AUDIT_LOG || '';
  function record(entry) { if (audit) fs.appendFileSync(audit, JSON.stringify({time: new Date().toISOString(), ...entry}) + '\n'); }

  return http.createServer(async (req, res) => {
    function send(code, body) { res.writeHead(code, {'Content-Type': 'application/json'}); res.end(JSON.stringify(body)); }
    const url = new URL(req.url, 'http://localhost');
    try {
      if (req.method === 'GET' && url.pathname === '/') {
        res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
        return res.end(fs.readFileSync(path.join(__dirname, 'buyer.html')));
      }
      if (req.method === 'GET' && url.pathname === '/api/v1/health') {
        return send(200, {status: 'ok', snapshot: {source: snapshot.sourceName, version: snapshot.version, records: snapshot.records.length},
          model: {name: adapter.settings ? adapter.settings.model : 'injected', pinnedDigest: adapter.settings ? adapter.settings.digest || null : null}});
      }
      if (req.method === 'GET' && url.pathname === '/app') {
        res.writeHead(302, {Location: '/app/' + url.search});
        return res.end();
      }
      if (req.method === 'GET' && url.pathname.startsWith('/app/')) {
        const rel = decodeURIComponent(url.pathname.slice(5)) || 'index.html';
        const file = path.resolve(APP_DIR, rel);
        if (!file.startsWith(APP_DIR + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(404, {error: 'Unknown route'});
        res.writeHead(200, {'Content-Type': STATIC_TYPES[path.extname(file)] || 'application/octet-stream'});
        return res.end(fs.readFileSync(file));
      }
      if (req.method === 'POST' && STUBS[url.pathname]) {
        return send(501, {error: 'not-implemented', detail: STUBS[url.pathname] + ' is a secondary use case. It is not served over HTTP; use the browser prototype at /app/.'});
      }
      if (req.method !== 'POST' || url.pathname !== '/api/v1/buyer') return send(404, {error: 'Unknown route'});

      const chunks = []; let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > MAX_BODY) return send(413, {error: 'Request too large'});
        chunks.push(chunk);
      }
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString() || 'null'); } catch { return send(400, {error: 'Invalid JSON'}); }
      if (!body || Array.isArray(body) || typeof body !== 'object') return send(400, {error: 'Expected a buyer profile object'});

      const useIndex = body.useIndex === true || url.searchParams.get('retrieval') === 'indexed';
      const result = core.assess(toProfile(body), snapshot, {role: 'buyer', retrievalIndex: useIndex ? indexFor(snapshot, indexes) : undefined});
      const reply = {requestId: result.requestId, retrieval: useIndex ? 'indexed' : 'direct', result};

      if (result.status !== 'supported') {
        record({requestId: result.requestId, status: result.status, modelStatus: 'skipped'});
        return send(200, {...reply, modelStatus: 'skipped', explanationSource: 'notice', explanation: result.message, checker: null});
      }
      let modelStatus = 'unavailable', explanation = checker.deterministicExplanation(result), explanationSource = 'deterministic-fallback';
      let verdict = null, model = {reason: null, latencyMs: null};
      try {
        const out = await adapter.generate(checker.modelPrompt(result));
        model.latencyMs = Math.round(out.latencyMs);
        verdict = checker.checkExplanation(out.text, result);
        if (verdict.passed) { modelStatus = 'accepted'; explanation = out.text; explanationSource = 'model-checked'; }
        else modelStatus = 'rejected';
        record({requestId: result.requestId, modelStatus, raw: out.text, reasons: verdict.reasons, latencyMs: model.latencyMs, digest: out.digest});
      } catch (e) {
        model.reason = e.code || 'model-unavailable';
        record({requestId: result.requestId, modelStatus, reason: model.reason});
      }
      return send(200, {...reply, modelStatus, explanationSource, explanation, checker: verdict, model});
    } catch (e) {
      record({error: String(e && e.message)});
      return send(500, {error: 'Assessment failed'});
    }
  });
}

module.exports = {createServer, bundledSnapshot};
if (require.main === module) {
  const port = Number(process.env.CARFAIR_PORT) || 8765;
  const adapter = createOllamaAdapter();
  createServer(bundledSnapshot(), adapter).listen(port, '127.0.0.1', () =>
    console.log('CarFair buyer service: http://127.0.0.1:' + port + '/  (model ' + adapter.settings.model + (adapter.settings.digest ? ' @' + adapter.settings.digest.slice(0, 12) : ', digest not pinned') + ')'));
}
