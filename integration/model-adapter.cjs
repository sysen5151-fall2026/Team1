'use strict';
// INT-A3 Language-Model Adapter (Chapter 13, INT.3).
// Calls a local Ollama model. Settings come from environment variables, with
// the accepted model pinned in integration/model.lock.json.
const fs = require('node:fs');
const path = require('node:path');

const LOCK_FILE = path.join(__dirname, 'model.lock.json');

function settings(env = process.env) {
  let lock = {};
  try { lock = JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8')); } catch {}
  return {
    url: env.CARFAIR_OLLAMA_URL || 'http://127.0.0.1:11434',
    model: env.CARFAIR_MODEL || lock.model || 'qwen2.5:0.5b',
    digest: env.CARFAIR_MODEL_DIGEST || lock.digest || '',
    timeoutMs: Number(env.CARFAIR_MODEL_TIMEOUT_MS) || 12000
  };
}

// Returns {text, latencyMs, digest}. Throws an Error whose .code says why the model was not usable.
function createOllamaAdapter(options = settings()) {
  async function digestOf(model) {
    const r = await fetch(options.url + '/api/tags', {signal: AbortSignal.timeout(options.timeoutMs)});
    if (!r.ok) throw Object.assign(Error('tags HTTP ' + r.status), {code: 'model-unavailable'});
    const found = ((await r.json()).models || []).find(m => m.name === model || m.model === model);
    if (!found) throw Object.assign(Error('model not installed: ' + model), {code: 'model-not-installed'});
    return found.digest || '';
  }
  return {
    settings: options,
    async generate(prompt) {
      const started = performance.now();
      let digest = '';
      if (options.digest) {
        digest = await digestOf(options.model);
        if (!digest.startsWith(options.digest)) throw Object.assign(Error('digest ' + digest + ' differs from pinned ' + options.digest), {code: 'model-digest-mismatch'});
      }
      let response;
      try {
        response = await fetch(options.url + '/api/generate', {
          method: 'POST', headers: {'Content-Type': 'application/json'},
          signal: AbortSignal.timeout(options.timeoutMs),
          body: JSON.stringify({model: options.model, prompt, stream: false, options: {temperature: 0, seed: 7, num_predict: 120}})
        });
      } catch (e) {
        throw Object.assign(Error(e.message), {code: e.name === 'TimeoutError' ? 'model-timeout' : 'model-unavailable'});
      }
      if (!response.ok) throw Object.assign(Error('generate HTTP ' + response.status), {code: 'model-unavailable'});
      let body;
      try { body = await response.json(); } catch { throw Object.assign(Error('non-JSON model reply'), {code: 'model-malformed'}); }
      if (!body || typeof body.response !== 'string') throw Object.assign(Error('reply has no text'), {code: 'model-malformed'});
      return {text: body.response.trim(), latencyMs: performance.now() - started, digest};
    }
  };
}

module.exports = {createOllamaAdapter, settings};
