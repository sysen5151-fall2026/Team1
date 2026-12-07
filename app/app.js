(function () {
  'use strict';
  const C = window.CarFair;
  const DATA = Array.isArray(window.CARFAIR_DATA) ? window.CARFAIR_DATA : [];
  const META = window.CARFAIR_DATA_META || {};
  const useIndexedRetrieval = new URLSearchParams(window.location.search).get('retrieval') === 'indexed';
  const $ = id => document.getElementById(id);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
  const number = value => new Intl.NumberFormat('en-US').format(value);
  const clone = value => JSON.parse(JSON.stringify(value));
  const KEYS = ['year','make','model','mileage','region','askingPrice','fuelType','condition','conditionNote'];
  const LABELS = {version:'Release version',sourceName:'Source name',license:'License',downloadDate:'Download date',asOf:'Dataset version / as-of date',availableFields:'Available fields',geographicCoverage:'Geographic coverage',modelYearCoverage:'Model-year coverage',refreshCadence:'Refresh cadence'};
  const fields = ['version',...C.META_FIELDS];
  let active = C.baseline(DATA,META), candidateA = null, lastBuyer = null, imported = null, lastEvidence = null, log = [];
  let models = {};
  let retrievalIndex;

  function metadataHTML(items) {
    return items.map(([label,value]) => `<div class="metadata-item"><span>${esc(label)}</span><strong>${esc(value || 'Not recorded in original index')}</strong></div>`).join('');
  }
  function notice(id,message,kind='error') {const el=$(id);el.textContent=message;el.className='notice '+kind;el.hidden=!message;}
  function showView(view, focus=false) {
    const allowed=['buyer','seller','operator','evidence']; if (!allowed.includes(view)) view='buyer';
    document.querySelectorAll('.workspace-view').forEach(el=>el.hidden=el.id!=='view-'+view);
    document.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.view===view)));
    history.replaceState(null,'','#'+view);
    if(focus){$('workspace').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  }
  function buildModels() {
    models={}; for(const r of active.records){(models[r.manufacturer] ||= new Set()).add(r.model);}
    for(const make of Object.keys(models))models[make]=[...models[make]].sort();
  }
  function options(values,placeholder) {return `<option value="">${esc(placeholder)}</option>`+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');}
  function updateModels(prefix,preferred) {
    const make=$(prefix+'-make').value;
    $(prefix+'-model').innerHTML=options(models[make] || [],'Select model')+'<option value="__other__">Other model (outside sample)</option>';
    if(preferred && (models[make] || []).includes(preferred))$(prefix+'-model').value=preferred;
  }
  function buildForm(prefix) {
    const input=(key,label,type,extra='')=>`<div class="field"><label for="${prefix}-${key}">${label}</label><input id="${prefix}-${key}" name="${key}" type="${type}" ${extra} required></div>`;
    $(prefix+'Fields').innerHTML=input('year','Model year','number','min="1900" max="2100" step="1"')+
      `<div class="field"><label for="${prefix}-make">Manufacturer</label><select id="${prefix}-make" name="make" required>${options(Object.keys(models).sort(),'Select manufacturer')}<option value="__other__">Other manufacturer</option></select></div>`+
      `<div class="field"><label for="${prefix}-model">Model</label><select id="${prefix}-model" name="model" required></select></div>`+
      input('mileage','Mileage (miles)','number','min="0" step="1"')+
      `<div class="field"><label for="${prefix}-region">Region</label><select id="${prefix}-region" name="region" required><option value="">Select region</option><option value="US-national">U.S. national sample</option><option value="regional">Specific local market (unsupported)</option><option value="non-US">Outside the U.S. (unsupported)</option></select></div>`+
      input('askingPrice','Asking price (USD)','number','min="1" step="0.01"')+
      `<div class="field"><label for="${prefix}-fuelType">Fuel type (optional)</label><select id="${prefix}-fuelType" name="fuelType"><option value="">Any fuel type</option>${['Gasoline','Hybrid','Diesel','Electric'].map(f=>`<option>${f}</option>`).join('')}</select></div>`+
      `<div class="field"><label for="${prefix}-condition">Your condition information</label><select id="${prefix}-condition" name="condition"><option value="unavailable">Unavailable / not supplied</option><option value="user-reported">User-reported note</option></select></div>`+
      `<div class="field full" id="${prefix}-noteBox" hidden><label for="${prefix}-conditionNote">User-reported condition note</label><textarea id="${prefix}-conditionNote" name="conditionNote" maxlength="500" placeholder="For example: seller reports recent tire replacement."></textarea><p class="hint">Not verified. Does not change the calculated range.</p></div>`;
    $(prefix+'-make').addEventListener('change',()=>updateModels(prefix));
    $(prefix+'-condition').addEventListener('change',()=>$(prefix+'-noteBox').hidden=$(prefix+'-condition').value!=='user-reported');
  }
  function readProfile(prefix){const p={};for(const k of KEYS)p[k]=$(prefix+'-'+k).value;return p;}
  function setProfile(prefix,p) {
    $(prefix+'-make').value=p.make || '';updateModels(prefix,p.model);
    for(const k of KEYS)if(!['make','model'].includes(k))$(prefix+'-'+k).value=p[k] ?? (k==='condition'?'unavailable':'');
    $(prefix+'-noteBox').hidden=$(prefix+'-condition').value!=='user-reported';
    notice(prefix+'Guidance','');
  }
  function example(prefix,second=false) {
    const preferred=active.records.find(r=>r.manufacturer==='Toyota' && r.model===(second?'Camry LE':'Camry SE') && r.year===2020 && r.mileage>=30000 && r.mileage<=60000);
    const r=preferred || active.records[second?Math.min(1,active.records.length-1):0];
    if(!r)return;
    setProfile(prefix,{year:r.year,make:r.manufacturer,model:r.model,mileage:r.mileage,region:'US-national',askingPrice:r.price,fuelType:'',condition:'unavailable'});
  }
  function brief(p){return `${p.year} ${p.make} ${p.model} · ${number(p.mileage)} miles · asking ${money(p.askingPrice)}`;}
  function conditionText(result) {
    const user=result.profile.condition==='user-reported';
    const supported=result.matches.some(r=>typeof r.accidents_or_damage==='boolean' || typeof r.one_owner==='boolean');
    return (user?'User-reported: '+result.profile.conditionNote.replace(/[.!?]+$/,'')+'. ':'Profile condition unavailable. ')+(supported?'Source-supported listing flags are shown where available; they are not independently verified.':'Source condition flags unavailable for this query.');
  }
  function disclosures(r) {
    return `<div class="metadata-grid">${metadataHTML([
      ['Data source',r.context.sourceName],['Release / as-of',r.context.version+' / '+r.context.asOf],
      ['Supported scope',r.context.geographicCoverage+'; '+r.context.modelYearCoverage],
      ['Condition-information status',conditionText(r)],['Price limitation','Listing prices are not verified transaction prices.'],
      ['Selection criteria',`Same make/model · ±${C.RULES.yearTolerance} years · ±${number(C.RULES.mileageTolerance)} miles${r.profile.fuelType?' · '+r.profile.fuelType:''}`]
    ])}</div>`;
  }
  function historyFlags(car) {
    const damage=car.accidents_or_damage===true?'Damage reported':car.accidents_or_damage===false?'No damage reported':'Damage status unavailable';
    const owner=car.one_owner===true?'One owner reported':car.one_owner===false?'Single-owner flag: no':'Ownership unavailable';
    return esc(damage)+`<small>${esc(owner)}</small><small>${typeof car.accidents_or_damage==='boolean'||typeof car.one_owner==='boolean'?'Source-supported listing fields':'Unavailable'}</small>`;
  }
  function recordsTable(r) {
    return `<div class="table-wrap"><table aria-label="Supporting comparable listings"><thead><tr><th>Record / vehicle</th><th>Mileage</th><th>Fuel / transmission</th><th>Condition evidence</th><th>Asking price</th></tr></thead><tbody>${r.matches.map(car=>`<tr><td><b>${esc(car.year+' '+car.manufacturer+' '+car.model)}</b><small>${esc(car.id)}</small><small>${esc(car.provenance.version)} · ${esc(car.provenance.asOf)}</small></td><td>${number(car.mileage)}</td><td>${esc(car.fuel_type || 'Unavailable')}<small>${esc(car.transmission || 'Transmission unavailable')}</small></td><td>${historyFlags(car)}</td><td class="price">${money(car.price)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function renderAssessment(prefix,r) {
    const box=$(prefix+'Result');
    if(r.status==='guidance'){box.innerHTML='';notice(prefix+'Guidance',r.message);return;}
    notice(prefix+'Guidance','');
    const seller=prefix==='seller';
    const title=seller?'Your listing-price recommendation':'Your asking-price assessment';
    const metrics=r.range?`<div class="metrics"><div class="metric"><div class="metric-label">${seller?'Recommended listing range':'Comparable listing-price range'}</div><div class="metric-value">${money(r.range.low)} – ${money(r.range.high)}</div><div class="metric-sub">Interquartile range of all ${number(r.totalMatches)} matching listings, rounded to $50.</div></div><div class="metric classification ${r.classification.startsWith('Above')?'above':r.classification.startsWith('Below')?'below':''}"><div class="metric-label">Asking-price context</div><div class="metric-value">${esc(r.classification)}</div><div class="metric-sub">Your asking price: ${money(r.profile.askingPrice)}</div></div></div>`:`<div class="notice error"><b>Assessment unavailable.</b> ${esc(r.message)}</div>`;
    box.innerHTML=`<section class="card"><div class="section-heading"><div><div class="section-kicker">${seller?'SELLER RECOMMENDATION':'BUYER RESULT'}</div><h2>${title}</h2><p class="section-note">${esc(brief(r.profile))}</p></div><span class="pill">${esc(r.requestId)}</span></div>${metrics}${r.range?`<p class="small muted">${esc(r.message)} ${number(r.matches.length)} supporting records displayed / ${number(r.totalMatches)} matches found.</p>`:''}${r.range?recordsTable(r):''}${disclosures(r)}${r.range&&!seller?'<div class="actions"><button class="btn secondary" id="saveCandidateA" type="button">Save as candidate A & compare →</button></div>':''}<details><summary>How this result is calculated</summary><p>Filter the active snapshot using the displayed criteria, then calculate the 25th and 75th percentiles of all matching listing prices using linear interpolation. Round the endpoints to $50. The displayed records are the closest matches, capped at ten. No adjustment is made for condition, location, inflation or current market changes.</p></details><div class="provenance-strip"><span>${esc(r.context.version)}</span><span>As of ${esc(r.context.asOf)}</span><span>${esc(r.context.license)}</span></div></section>`;
    if(prefix==='buyer' && r.status==='source-unavailable'){
      box.querySelector('.notice.error').scrollIntoView({block:'nearest',behavior:'instant'});
    }
    if(r.range&&!seller)$('saveCandidateA').addEventListener('click',()=>{
      candidateA=clone(r.profile);$('candidateASummary').textContent='Saved candidate A: '+brief(candidateA);$('comparisonSection').hidden=false;$('comparisonOutput').innerHTML='';example('comparison',true);$('comparisonSection').scrollIntoView({behavior:'smooth'});
    });
  }
  function compact(r){return {...r,matches:r.matches.map(x=>({id:x.id,year:x.year,manufacturer:x.manufacturer,model:x.model,price:x.price,accidents_or_damage:x.accidents_or_damage,one_owner:x.one_owner,provenance:x.provenance}))};}
  function evidence(payload) {
    lastEvidence={prototypeVersion:'2026-11-02',capturedAt:new Date().toISOString(),scope:'Browser prototype execution; not verification of the saved Innoslate model',...payload};
    $('executionTrace').className='';
    const trace=payload.trace || payload.result?.trace || [];
    $('executionTrace').innerHTML=`<p class="small"><b>${esc(payload.scenario)}</b> · Active release: ${esc(active.version)}</p><ol class="trace-list">${trace.map(x=>`<li><code>${esc(x.flow)}</code><b>${esc(x.from)} → ${esc(x.to)}</b><span>${esc(x.detail)}</span></li>`).join('')}</ol>`;
    $('executionJson').textContent=JSON.stringify(lastEvidence,null,2);$('debugDetails').hidden=false;$('downloadEvidence').disabled=false;
  }
  function assessActive(profile, role, candidateId) {
    return C.assess(profile, active, {role, candidateId, retrievalIndex, sourceAvailable: $('sourceAvailable').checked});
  }
  function run(prefix,event){event.preventDefault();const r=assessActive(readProfile(prefix),prefix);if(prefix==='buyer')lastBuyer=r;renderAssessment(prefix,r);evidence({scenario:prefix+' assessment',retrievalMode:useIndexedRetrieval?'indexed':'direct',result:compact(r)});}
  function compare(event) {
    event.preventDefault();if(!candidateA)return;
    const a=assessActive(candidateA,'comparison','candidate-A');
    const b=assessActive(readProfile('comparison'),'comparison','candidate-B');
    const bad=[a,b].find(r=>['guidance','out-of-scope','source-unavailable','evidence-mismatch'].includes(r.status));
    $('comparisonOutput').innerHTML='';
    if(bad){notice('comparisonGuidance',bad.message);evidence({scenario:'two-vehicle comparison unavailable',results:[compact(a),compact(b)],trace:[...a.trace,...b.trace]});return;}
    notice('comparisonGuidance','');
    const condition=r=>r.profile.condition==='user-reported'?'User-reported: '+r.profile.conditionNote:'Unavailable (not supplied)';
    const rows=[['Vehicle',`${a.profile.year} ${a.profile.make} ${a.profile.model}`,`${b.profile.year} ${b.profile.make} ${b.profile.model}`],['Asking price',money(a.profile.askingPrice),money(b.profile.askingPrice)],['Mileage',number(a.profile.mileage)+' miles',number(b.profile.mileage)+' miles'],['Region','U.S. national sample','U.S. national sample'],['Profile condition',condition(a),condition(b)],['Source condition flags',a.matches.some(r=>r.accidents_or_damage!=null)?'Source-supported listing flags; not verified vehicle condition':'Unavailable',b.matches.some(r=>r.accidents_or_damage!=null)?'Source-supported listing flags; not verified vehicle condition':'Unavailable'],['Comparable listing range',a.range?money(a.range.low)+' – '+money(a.range.high):'Unavailable: fewer than 3 matches',b.range?money(b.range.low)+' – '+money(b.range.high):'Unavailable: fewer than 3 matches'],['Evidence found',number(a.totalMatches)+' records',number(b.totalMatches)+' records'],['Request / source version',a.requestId+' / '+a.context.version,b.requestId+' / '+b.context.version]];
    $('comparisonOutput').innerHTML=`<h3>Candidate comparison</h3><div class="table-wrap"><table class="comparison-table" aria-label="Two candidate profiles"><thead><tr><th>Factor</th><th>Candidate A</th><th>Candidate B</th></tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${esc(row[0])}</th><td class="${row[1].startsWith('Unavailable')?'missing':''}">${esc(row[1])}</td><td class="${row[2].startsWith('Unavailable')?'missing':''}">${esc(row[2])}</td></tr>`).join('')}</tbody></table></div><div class="notice info">A missing factor is not a tie. Condition claims remain user-reported or source-supported, and neither is independently verified. Historical listing prices are not verified sale prices. Both candidates use ${esc(active.sourceName)}, ${esc(active.version)}, as of ${esc(active.asOf)}. No regional or condition-price adjustment is applied.</div>`;
    evidence({scenario:'two-vehicle comparison',results:[compact(a),compact(b)],trace:[...a.trace,...b.trace,{flow:'D07 → O3',from:'P4',to:'P5 / Buyer',detail:'Separate candidate identities and missing-factor labels retained'}]});
  }
  function renderActive() {
    retrievalIndex = useIndexedRetrieval ? C.buildMakeModelIndex(active) : undefined;
    $('heroSnapshot').textContent=number(active.records.length)+' indexed records · '+active.asOf+' · U.S. sample';
    document.querySelector('#view-buyer .context-card .notice.info').textContent=active.sourceName+' · '+active.asOf+'. '+active.geographicCoverage+'. No local-market adjustment, vehicle inspection or verified sale-price prediction.';
    $('activeContext').innerHTML=metadataHTML([['Active release',active.version],...C.META_FIELDS.map(k=>[LABELS[k],active[k]]),['Approval basis',active.approvalBasis]]);
  }
  function clearResults() {for(const p of ['buyer','seller']){$(p+'Result').innerHTML='';notice(p+'Guidance','');}candidateA=null;lastBuyer=null;$('comparisonSection').hidden=true;$('comparisonOutput').innerHTML='';}
  function publicationForm() {
    $('publicationFields').innerHTML=fields.map(k=>`<div class="field ${['availableFields','geographicCoverage'].includes(k)?'full':''}"><label for="meta-${k}">${LABELS[k]}</label><input id="meta-${k}" name="${k}" type="${k==='downloadDate'?'date':'text'}" maxlength="500" required></div>`).join('');
    syncPublicationMode();
  }
  function syncPublicationMode(){
    const reuse=$('snapshotMode').value==='reuse';
    C.META_FIELDS.filter(k=>k!=='downloadDate').forEach(k=>{$('meta-'+k).readOnly=reuse;if(reuse)$('meta-'+k).value=active[k] || '';});
  }
  function publicationExample(){
    $('snapshotMode').value='reuse';$('importBox').hidden=true;imported=null;syncPublicationMode();
    const values={...C.context(active),version:active.version+'-review-'+(log.length+1),downloadDate:new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())};
    fields.forEach(k=>$('meta-'+k).value=values[k] || '');C.REVIEW_FIELDS.forEach(k=>$('review-'+k).checked=false);
    $('publicationDecision').innerHTML='<div class="notice warning">Example only: this reuses the existing historical records. The download date represents loading this demo snapshot today, not its original Kaggle download. Review approvals are deliberately left unchecked.</div>';
  }
  function publish(event){
    event.preventDefault();const candidate={};fields.forEach(k=>candidate[k]=$('meta-'+k).value);const reviews={};C.REVIEW_FIELDS.forEach(k=>reviews[k]=$('review-'+k).checked);
    const records=$('snapshotMode').value==='import'?(imported?.records || []):active.records;
    if($('snapshotMode').value==='reuse'){candidate.sourceUrl=active.sourceUrl;C.META_FIELDS.filter(k=>k!=='downloadDate').forEach(k=>candidate[k]=active[k]);}
    else if(imported?.metadata?.sourceUrl){const u=String(imported.metadata.sourceUrl);candidate.sourceUrl=/^https:\/\//.test(u)?u:'';}
    const {active:next,decision}=C.decidePublication(candidate,active,reviews,records,new Date().toISOString());active=next;log.unshift(decision);
    if(decision.accepted){clearResults();buildModels();for(const prefix of ['buyer','seller','comparison']){const prior=readProfile(prefix);$(prefix+'-make').innerHTML=options(Object.keys(models).sort(),'Select manufacturer')+'<option value="__other__">Other manufacturer</option>';setProfile(prefix,prior);}renderActive();}
    $('publicationDecision').innerHTML=`<div class="notice ${decision.accepted?'success':'error'}"><b>${decision.accepted?'Accepted in this demonstration tab':'Publication rejected — active version retained'}</b><p>${esc(decision.activeBefore)} → ${esc(decision.activeAfter)}</p>${decision.reasons.length?'<ul>'+decision.reasons.map(reason=>'<li>'+esc(reason)+'</li>').join('')+'</ul>':'The new context is now used by subsequent queries. Previous results were cleared to prevent stale-version display.'}</div>`;
    $('publicationLog').className='';$('publicationLog').innerHTML=`<div class="table-wrap"><table><thead><tr><th>Candidate / time</th><th>Decision</th><th>Active before</th><th>Active after</th></tr></thead><tbody>${log.map(d=>`<tr><td>${esc(d.version || '(unnamed)')}<small>${esc(d.timestamp)}</small></td><td>${d.accepted?'Accepted':'Rejected'}</td><td>${esc(d.activeBefore)}</td><td>${esc(d.activeAfter)}</td></tr>`).join('')}</tbody></table></div>`;
    evidence({scenario:'dataset publication',decision,trace:[{flow:'I5',from:'Team Operator',to:'P6',detail:'Candidate and eight provenance fields submitted'},{flow:'D10',from:'P6',to:'P2',detail:decision.accepted?'Active release changed to '+active.version:'Unchanged: '+active.version},{flow:'D11 → O5',from:'P6',to:'P5 / Operator',detail:decision.accepted?'Accepted locally':'Rejected with explicit reasons'}]});
  }
  async function importSnapshot(){
    imported=null;const file=$('snapshotFile').files[0];if(!file)return;
    notice('importFeedback','Reading local snapshot…','info');
    try{
      if(file.size>20*1024*1024)throw new Error('Use a file smaller than 20 MB.');
      const parsed=JSON.parse(await file.text());const errors=C.validateRecords(parsed.records);
      if(errors.length)throw new Error(errors.join(' '));
      imported=parsed;for(const k of fields)if(parsed.metadata?.[k]!=null)$('meta-'+k).value=String(parsed.metadata[k]);
      C.REVIEW_FIELDS.forEach(k=>$('review-'+k).checked=false);
      notice('importFeedback',number(parsed.records.length)+' valid records read locally. Metadata and all four review approvals are still required.','success');
    }catch(error){notice('importFeedback','Snapshot not loaded: '+error.message,'error');}
  }
  function downloadJSON(){if(!lastEvidence)return;const blob=new Blob([JSON.stringify(lastEvidence,null,2)],{type:'application/json'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='CarFair_execution_evidence.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
  buildModels();for(const p of ['buyer','seller','comparison']){buildForm(p);example(p,p==='comparison');}
  publicationForm();renderActive();
  $('loadError').hidden=!!DATA.length;
  if(!DATA.length)document.querySelectorAll('button[type=submit]').forEach(b=>b.disabled=true);
  const architecture=[['P1 · F.2.1','Request validation','Required six profile fields, operation type, field guidance and scope exceptions.'],['P2 · F.2.2','Comparable evidence','P2.1 forms Q1/X01; P2.2 associates I4/X02; P2.3 classifies availability.'],['P3 · F.2.3','Pricing assessment','Comparable listing range and asking-price context; buyer and seller outputs stay distinct.'],['P4 · F.2.4','Vehicle comparison','Two retained profiles, independent evidence queries and explicit unavailable factors.'],['P5 · F.2.5','Results presentation','Results, provenance, condition labels and explanatory notices.'],['P6 · F.2.6','Dataset governance','Eight metadata fields, four recorded review approvals and active-version retention.']];
  $('architectureCards').innerHTML=architecture.map(([id,title,body])=>`<article class="architecture-card"><code>${id}</code><strong>${title}</strong><p>${body}</p></article>`).join('');
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
  $('buyerForm').addEventListener('submit',e=>run('buyer',e));$('sellerForm').addEventListener('submit',e=>run('seller',e));$('comparisonForm').addEventListener('submit',compare);
  for(const p of ['buyer','seller']){$(p+'Example').addEventListener('click',()=>{example(p);$(p+'Result').innerHTML='';});$(p+'Form').addEventListener('input',()=>{$(p+'Result').innerHTML='';notice(p+'Guidance','');});}
  $('comparisonExample').addEventListener('click',()=>{example('comparison',true);$('comparisonOutput').innerHTML='';});$('comparisonForm').addEventListener('input',()=>$('comparisonOutput').innerHTML='');
  $('publicationForm').addEventListener('submit',publish);$('publicationExample').addEventListener('click',publicationExample);$('snapshotFile').addEventListener('change',importSnapshot);
  $('snapshotMode').addEventListener('change',()=>{$('importBox').hidden=$('snapshotMode').value!=='import';imported=null;$('snapshotFile').value='';notice('importFeedback','');syncPublicationMode();C.REVIEW_FIELDS.forEach(k=>$('review-'+k).checked=false);});
  $('downloadEvidence').addEventListener('click',downloadJSON);$('sourceAvailable').addEventListener('change',clearResults);
  $('resetSession').addEventListener('click',()=>{active=C.baseline(DATA,META);log=[];imported=null;clearResults();buildModels();for(const p of ['buyer','seller','comparison']){buildForm(p);example(p,p==='comparison');}renderActive();publicationForm();C.REVIEW_FIELDS.forEach(k=>$('review-'+k).checked=false);$('snapshotMode').value='reuse';$('snapshotFile').value='';$('importBox').hidden=true;$('sourceAvailable').checked=true;$('publicationLog').textContent='No submissions in this tab.';$('publicationDecision').innerHTML='';lastEvidence=null;$('executionTrace').textContent='Run a buyer, seller, comparison or publication scenario first.';$('debugDetails').hidden=true;$('downloadEvidence').disabled=true;$('resetFeedback').textContent='Bundled baseline restored. Local decisions, saved candidates and execution details cleared.';});
  showView(location.hash.slice(1));
})();
