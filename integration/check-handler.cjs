const {createServer}=require('./server.cjs');
const core=require('../app/core.js');
const assert=require('node:assert/strict');
const profile={make:'Toyota',model:'Camry',year:2020,mileage:48669,askingPrice:25995,region:'US-national'};
const rows=[20000,24000,28000].map((price,i)=>({id:'C'+i,manufacturer:'Toyota',model:'Camry',year:2020,mileage:48669+i,price}));
// Chapter 13 update: the model is injected as an adapter; the accepted text must pass the numeric checker.
const GOOD='Your asking price of $25,995 is within the middle half of 3 historical asking prices, $22,000 to $26,000; these are asking prices, not sale prices.';
async function run() {
 for(const mode of ['accepted','rejected','unavailable','skipped']){
 const server=createServer(core.baseline(rows,{sourceName:'Synthetic verification fixture'}),{generate:async()=>{
 if(mode==='unavailable')throw Object.assign(Error('offline'),{code:'model-unavailable'});
 return {text:mode==='accepted'?GOOD:'A guaranteed sale at USD 99999',latencyMs:1};}});
 
 const req=require('node:stream').Readable.from([Buffer.from(JSON.stringify(mode==='skipped'?{}:profile))]); req.method='POST';req.url='/api/v1/buyer';
 let status; const data=await new Promise(resolve=>server.emit('request',req,{writeHead(code){status=code},end(body){resolve(JSON.parse(body))}}));assert.equal(data.modelStatus,mode);
 if(mode==='skipped')assert.ok(!data.result.range);else{assert.equal(data.result.range.low,22000);assert.equal(data.result.range.high,26000);assert.ok(!data.explanation.includes('99999'));}
 console.log(mode,status,JSON.stringify(data.result.range || null),data.explanation);
 }
}run().catch(e=>{console.error(e);process.exitCode=1});
