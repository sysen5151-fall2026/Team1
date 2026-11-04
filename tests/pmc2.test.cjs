'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const C=require('../app/core.js');
const p={year:2020,make:'Fixture',model:'Sedan',mileage:45000,region:'US-national',askingPrice:20000,condition:'unavailable',fuelType:''};
const row=(id,price,extra={})=>({id,price,manufacturer:'Fixture',model:'Sedan',year:2020,mileage:45000,accidents_or_damage:null,one_owner:null,...extra});
const records=[row('A',10000),row('B',20000),row('C',30000),row('D',40000)];
const active=(rs=records,version='A')=>({...C.baseline(rs,{sourceName:'Authored test fixture',generatedOn:'2026-11-03',collectionDate:'Fixture, not market data'}),version});

test('CE-F01 / CE-O01: Q1 retains mandatory values, identities and active context',()=>{
 const result=C.assess(p,active(),{requestId:'REQ-12',candidateId:'CAND-A'});
 assert.deepEqual({...result.query,criteria:undefined},{requestId:'REQ-12',candidateId:'CAND-A',manufacturer:'Fixture',model:'Sedan',year:2020,mileage:45000,fuelType:'',region:'US-national',source:'Authored test fixture',version:'A',criteria:undefined});
 assert.equal(result.query.criteria.yearTolerance,2);assert.equal(result.query.criteria.mileageTolerance,30000);
});
test('Inclusive matching boundaries and case/whitespace normalization',()=>{
 const rs=[row('LEFT',10000,{year:2018,mileage:15000}),row('RIGHT',20000,{year:2022,mileage:75000}),row('CENTER',30000),row('YEAR-OUT',40000,{year:2023}),row('MILES-OUT',50000,{mileage:75001})];
 const r=C.assess({...p,make:' fixture ',model:' SEDAN '},active(rs));
 assert.deepEqual(r.matches.map(x=>x.id).sort(),['CENTER','LEFT','RIGHT']);assert.equal(r.range.low,15000);assert.equal(r.range.high,25000);
});
test('Fuel filter selects exact normalized fuel only',()=>{
 const rs=[row('G1',10000,{fuel_type:'Gasoline'}),row('G2',20000,{fuel_type:'gasoline'}),row('G3',30000,{fuel_type:'Gasoline'}),row('E1',40000,{fuel_type:'Electric'})];
 const r=C.assess({...p,fuelType:' GASOLINE '},active(rs));assert.equal(r.totalMatches,3);assert.ok(r.matches.every(x=>x.id.startsWith('G')));
});
test('Asking price equality is within range; either side uses correct classification',()=>{
 for(const [ask,expected] of [[17500,'Within listing range'],[32500,'Within listing range'],[17499,'Below listing range'],[32501,'Above listing range']]){
  assert.equal(C.assess({...p,askingPrice:ask},active()).classification,expected);
 }
});
test('CE-N01 / CE-N03 local scope: distinct snapshots keep distinct provenance and null flags',()=>{
 const a=C.assess(p,active(),{requestId:'A-REQ',candidateId:'A'});
 const second={...active(records.map(x=>({...x,id:'B-'+x.id,price:x.price+5000})),'B'),sourceName:'Second fixture source'};
 const b=C.assess(p,second,{requestId:'B-REQ',candidateId:'B'});
 assert.ok(a.matches.every(x=>x.provenance.version==='A'&&x.provenance.requestId==='A-REQ'&&x.provenance.candidateId==='A'&&x.accidents_or_damage===null));
 assert.ok(b.matches.every(x=>x.provenance.version==='B'&&x.provenance.source==='Second fixture source'&&x.provenance.requestId==='B-REQ'&&x.provenance.candidateId==='B'));
 assert.equal(a.range.low,17500);assert.equal(b.range.low,22500);
});
test('CE-O03 local scope: missing candidate evidence retains candidate identity',()=>{
 const a=C.assess(p,active(),{role:'comparison',requestId:'PAIR-A',candidateId:'A'});
 const b=C.assess({...p,mileage:200000},active(),{role:'comparison',requestId:'PAIR-B',candidateId:'B'});
 assert.equal(a.status,'supported');assert.equal(b.status,'insufficient');assert.equal(b.query.candidateId,'B');assert.equal(b.range,null);assert.ok(b.trace.some(x=>x.flow==='D06'));
});
test('Seller one-record recommendation is explicit and does not change buyer gate',()=>{
 const s=C.assess(p,active(records.slice(0,1)),{role:'seller'});const b=C.assess(p,active(records.slice(0,1)));
 assert.equal(s.status,'supported');assert.equal(s.range.low,10000);assert.match(s.message,/sparse/);assert.equal(b.range,null);
});
test('Input objects and active snapshot remain unchanged by assessment',()=>{
 const snap=active(), before=JSON.stringify(snap), raw=JSON.stringify(p);
 const r=C.assess(p,snap);r.matches[0].price=1;
 assert.equal(JSON.stringify(snap),before);assert.equal(JSON.stringify(p),raw);
});
test('Reusing an active version ID is rejected even with all approvals',()=>{
 const snap=active(),candidate={...C.context(snap),downloadDate:'2026-11-03'};
 const result=C.decidePublication(candidate,snap,{license:true,coverage:true,completeness:true,quality:true},records,'fixture');
 assert.equal(result.decision.accepted,false);assert.equal(result.active,snap);assert.match(result.decision.reasons.join(' '),/new release version/);
});
test('Missing or zero pricing data and duplicate IDs cannot be published',()=>{
 for(const rs of [[row('A',0)],[row('A',NaN)],[row('A',10000),row('A',20000)],[{...row('A',10000),year:2020.5}]])assert.ok(C.validateRecords(rs).length);
});
test('Historical asset schema, model coverage and exact source checksum',()=>{
 const dataPath=path.join(__dirname,'../app/data/cars-data.js');const bytes=fs.readFileSync(dataPath);
 const hash=require('node:crypto').createHash('sha256').update(bytes).digest('hex');assert.equal(hash,'c69a8c901c50d548b7f50a5542d62ab8c9c2f42dc6dd20ede3617dfb468e038d');
 const s={window:{}};vm.runInNewContext(bytes.toString(),s);const data=s.window.CARFAIR_DATA;
 assert.equal(data.length,19200);assert.equal(new Set(data.map(x=>x.manufacturer)).size,20);assert.equal(new Set(data.map(x=>x.manufacturer+'|'+x.model)).size,240);
 assert.equal(Math.min(...data.map(x=>x.year)),1995);assert.equal(Math.max(...data.map(x=>x.year)),2023);
});
test('Exact deployed default example has independently recorded observed result',()=>{
 const s={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../app/data/cars-data.js'),'utf8'),s);
 const r=C.assess({...p,make:'Toyota',model:'Camry SE',mileage:48669,askingPrice:25995},C.baseline(s.window.CARFAIR_DATA,s.window.CARFAIR_DATA_META));
 assert.equal(r.totalMatches,44);assert.equal(r.matches.length,10);assert.equal(r.range.low,22950);assert.equal(r.range.high,27000);assert.equal(r.matches[0].id,'KAG-672214');
});
