'use strict';
// Test double for the Ollama HTTP API (/api/tags, /api/generate). Used only by browser E2E checks.
// FAKE_OLLAMA_PORT sets the port; FAKE_OLLAMA_TEXT sets the generated text.
const http = require('node:http');
const text = process.env.FAKE_OLLAMA_TEXT || '';
// Report the pinned digest so the adapter's digest check (tested separately in I11) passes.
let digest = 'fake0000digest';
try { digest = require('../../integration/model.lock.json').digest || digest; } catch {}
http.createServer(async (req, res) => {
  for await (const _ of req);
  res.writeHead(200, {'Content-Type': 'application/json'});
  if (req.url === '/api/tags') return res.end(JSON.stringify({models: [{name: 'qwen2.5:0.5b', digest}]}));
  if (req.url === '/api/version') return res.end(JSON.stringify({version: 'fake'}));
  if (req.url === '/api/show') return res.end(JSON.stringify({details: {quantization_level: 'fake', parameter_size: 'fake'}}));
  if (req.url === '/api/pull') return res.end(JSON.stringify({status: 'success'}));
  res.end(JSON.stringify({response: text, done: true}));
}).listen(Number(process.env.FAKE_OLLAMA_PORT) || 11555, '127.0.0.1');
