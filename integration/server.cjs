const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../app/core.js');

function bundledSnapshot() {
  const context = {window: {}};
  const filename = path.join(__dirname, '../app/data/cars-data.js');
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), context, {filename});
  const rows = context.window.CARFAIR_DATA;
  if (!Array.isArray(rows) || !rows.length) throw Error('Listing snapshot is empty');
  return core.baseline(rows, context.window.CARFAIR_DATA_META || {});
}

async function localModel(labels) {
  const response = await fetch('http://127.0.0.1:11434/api/generate', {
    method: 'POST', headers: {'Content-Type':'application/json'}, signal: AbortSignal.timeout(12000),
    body: JSON.stringify({model: process.env.CARFAIR_MODEL || 'qwen2.5:0.5b', stream:false,
      prompt:'Select one of these equivalent buyer disclosures. Return exactly its text.\n'+labels.join('\n'),
      options:{temperature:0,num_predict:48}})
  });
  if (!response.ok) throw Error('Model unavailable');
  return (await response.json()).response.trim();
}

function createServer(snapshot, generate = localModel) {
  return http.createServer(async (req,res) => {
    function send(code, body) {res.writeHead(code, {'Content-Type':'application/json'});res.end(JSON.stringify(body));}
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
      return res.end(fs.readFileSync(path.join(__dirname,'buyer.html')));
    }
    if (req.method !== 'POST' || req.url !== '/api/v1/buyer') return send(404,{error:'Unknown route'});
    let chunks = [], size = 0;
    try {
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 8192) return send(413,{error:'Request too large'});
        chunks.push(chunk);
      }
      const profile = JSON.parse(Buffer.concat(chunks).toString());
      if (!profile || Array.isArray(profile) || typeof profile !== 'object') return send(400,{error:'Expected a buyer profile'});
      const result = core.assess(profile,snapshot,{role:'buyer'});
      if (result.status !== 'supported') return send(200,{result, modelStatus:'skipped', explanation:result.message});
      const choices = ['This range uses historical asking prices.','The comparison uses asking prices from historical listings.'];
      let explanation = choices[0], modelStatus = 'unavailable';
      try {
        const answer = await generate(choices);
        modelStatus = choices.includes(answer) ? 'accepted' : 'rejected';
        if (modelStatus === 'accepted') explanation = answer;
      } catch {}
      return send(200,{result,modelStatus,explanation});
    } catch (e) {return send(e instanceof SyntaxError ? 400 : 500,{error:e instanceof SyntaxError ? 'Invalid JSON':'Assessment failed'});}
  });
}
module.exports = {createServer};
if (require.main === module) createServer(bundledSnapshot()).listen(8765,'127.0.0.1',()=>console.log('CarFair: http://127.0.0.1:8765/'));
