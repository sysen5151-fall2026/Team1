(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CarFair = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const RULES = Object.freeze({yearTolerance: 2, mileageTolerance: 30000, buyerMinimum: 3, displayMaximum: 10, region: 'US-national'});
  const META_FIELDS = ['sourceName', 'license', 'downloadDate', 'asOf', 'availableFields', 'geographicCoverage', 'modelYearCoverage', 'refreshCadence'];
  const REVIEW_FIELDS = ['license', 'coverage', 'completeness', 'quality'];
  const retrievalIndexes = new WeakMap();
  let requestSequence = 0;
  const text = value => String(value == null ? '' : value).trim();
  const clone = value => JSON.parse(JSON.stringify(value));
  const normalized = value => text(value).toLowerCase();
  const same = (a, b) => normalized(a) === normalized(b);
  const makeModelKey = (make, model) => JSON.stringify([normalized(make), normalized(model)]);
  const sameModel = (record, profile) => same(record.manufacturer, profile.make) && same(record.model, profile.model);
  function coverage(records) {
    const years = records.map(r => r.year);
    return {minYear: Math.min(...years), maxYear: Math.max(...years), count: records.length};
  }
  function baseline(records, meta) {
    const bounds = records.length ? coverage(records) : {minYear: 0, maxYear: 0, count: 0};
    return {
      version: 'bundled-' + (meta.generatedOn || '2026-10-05'), sourceName: meta.sourceName || 'Kaggle Used Cars Dataset', sourceUrl: meta.sourceUrl || '',
      license: meta.license || 'CC0: Public Domain', downloadDate: '', asOf: meta.collectionDate || 'April 2023',
      availableFields: 'manufacturer, model, year, mileage, price, fuel type, condition flags, seller',
      geographicCoverage: 'U.S. national listing sample; regional identifiers unavailable', modelYearCoverage: bounds.minYear + '–' + bounds.maxYear,
      refreshCadence: 'Static historical snapshot; no automatic refresh', approvalBasis: 'Bundled demonstration baseline; not a recorded team publication approval', records, bounds
    };
  }
  function validateProfile(raw) {
    const missing = [], errors = [];
    const labels = {year: 'Model year', make: 'Manufacturer', model: 'Model', mileage: 'Mileage', region: 'Region', askingPrice: 'Asking price'};
    for (const key of Object.keys(labels)) if (text(raw[key]) === '') missing.push(labels[key]);
    const p = {...raw, year: Number(raw.year), mileage: Number(raw.mileage), askingPrice: Number(raw.askingPrice), make: text(raw.make), model: text(raw.model), region: text(raw.region), fuelType: text(raw.fuelType), condition: text(raw.condition) || 'unavailable', conditionNote: text(raw.conditionNote)};
    if (text(raw.year) && (!Number.isInteger(p.year) || p.year < 1900 || p.year > 2100)) errors.push('Model year must be a whole year between 1900 and 2100.');
    if (text(raw.mileage) && (!Number.isFinite(p.mileage) || p.mileage < 0 || !Number.isInteger(p.mileage))) errors.push('Mileage must be a whole number of zero or more miles.');
    if (text(raw.askingPrice) && (!Number.isFinite(p.askingPrice) || p.askingPrice <= 0)) errors.push('Asking price must be a positive amount in USD.');
    if (!['unavailable', 'user-reported'].includes(p.condition)) errors.push('Select an available condition-information status.');
    if (p.condition === 'user-reported' && !p.conditionNote) errors.push('Describe the user-reported condition, or select unavailable.');
    return {profile: p, missing, errors, valid: !missing.length && !errors.length};
  }
  function quantile(sorted, q) {
    if (!sorted.length) return null;
    const x = (sorted.length - 1) * q, i = Math.floor(x);
    return sorted[i] + (x - i) * ((sorted[i + 1] ?? sorted[i]) - sorted[i]);
  }
  function context(snapshot) {
    const m = {};
    for (const key of ['version', 'sourceName', 'sourceUrl', ...META_FIELDS, 'approvalBasis']) m[key] = snapshot[key];
    return m;
  }
  function buildMakeModelIndex(snapshot) {
    const buckets = new Map();
    for (const record of snapshot.records) {
      const key = makeModelKey(record.manufacturer, record.model);
      const bucket = buckets.get(key);
      if (bucket) bucket.push(record);
      else buckets.set(key, [record]);
    }
    const index = Object.freeze({keyCount: buckets.size});
    retrievalIndexes.set(index, {snapshot, buckets});
    return index;
  }
  function indexedCandidates(profile, snapshot, index) {
    const entries = retrievalIndexes.get(index);
    if (entries?.snapshot !== snapshot) return undefined;
    return entries.buckets.get(makeModelKey(profile.make, profile.model)) || [];
  }
  function retrieveComparables(profile, snapshot, index) {
    const candidates = indexedCandidates(profile, snapshot, index);
    const closeness = record => Math.abs(record.year - profile.year) * 10000 + Math.abs(record.mileage - profile.mileage);
    return (candidates ?? snapshot.records)
      .filter(record => (candidates !== undefined || sameModel(record, profile))
        && Math.abs(record.year - profile.year) <= RULES.yearTolerance
        && Math.abs(record.mileage - profile.mileage) <= RULES.mileageTolerance
        && (!profile.fuelType || same(record.fuel_type, profile.fuelType)))
      .sort((a, b) => closeness(a) - closeness(b) || String(a.id).localeCompare(String(b.id)));
  }
  // Independently verify the package crossing the retrieval-to-pricing boundary.
  function guardEvidencePackage(query, snapshot, evidence) {
    if (!evidence || evidence.requestId !== query.requestId || evidence.candidateId !== query.candidateId || evidence.version !== snapshot.version || !Array.isArray(evidence.records)) return false;
    const expected = snapshot.records.filter(record => same(record.manufacturer, query.manufacturer) && same(record.model, query.model)
      && Math.abs(record.year - query.year) <= RULES.yearTolerance && Math.abs(record.mileage - query.mileage) <= RULES.mileageTolerance
      && (!query.fuelType || same(record.fuel_type, query.fuelType)))
      .sort((a,b) => (Math.abs(a.year-query.year)*10000 + Math.abs(a.mileage-query.mileage)) - (Math.abs(b.year-query.year)*10000 + Math.abs(b.mileage-query.mileage)) || String(a.id).localeCompare(String(b.id)));
    if (evidence.records.length !== expected.length) return false;
    const keyFields = ['id', 'manufacturer', 'model', 'year', 'mileage', 'price', 'fuel_type'];
    const seenIds = new Set();
    for (const [position, record] of evidence.records.entries()) {
      if (!record || !text(record.id) || !Number.isFinite(record.price) || record.price <= 0) return false;
      const id = String(record.id);
      if (seenIds.has(id) || keyFields.some(field => record[field] !== expected[position][field])) return false;
      seenIds.add(id);
    }
    return true;
  }
  function assess(raw, snapshot, options = {}) {
    const role = options.role || 'buyer', validation = validateProfile(raw), p = validation.profile;
    const requestId = options.requestId || 'CF-' + String(++requestSequence).padStart(5, '0');
    const result = {requestId, role, profile: clone(p), context: context(snapshot), status: 'guidance', matches: [], totalMatches: 0, range: null, trace: [{flow: 'I2', from: role === 'seller' ? 'Private Seller' : 'Used-Car Buyer', to: 'P1', detail: 'Vehicle profile received'}]};
    if (!validation.valid) {
      result.message = [validation.missing.length ? 'Please provide: ' + validation.missing.join(', ') + '.' : '', ...validation.errors].filter(Boolean).join(' ');
      result.trace.push({flow: role === 'seller' ? 'Prototype guidance' : 'D08 → O1', from: 'P1', to: 'P5', detail: result.message}); return result;
    }
    const candidates = indexedCandidates(p, snapshot, options.retrievalIndex);
    const hasModel = candidates === undefined ? snapshot.records.some(record => sameModel(record, p)) : candidates.length > 0;
    const inScope = p.region === RULES.region && (!snapshot.records.length
      || (hasModel && p.year >= snapshot.bounds.minYear && p.year <= snapshot.bounds.maxYear));
    if (!inScope) {
      result.status = 'out-of-scope'; result.message = 'This profile is outside the active snapshot scope. Select a covered model/year and U.S. national sample. Regional and non-U.S. pricing are not supported.';
      result.trace.push({flow: role === 'seller' ? 'Prototype scope notice' : 'D12 → O4', from: 'P1', to: 'P5', detail: result.message}); return result;
    }
    result.trace.push({flow: role === 'comparison' ? 'D04 → D05' : 'D01', from: role === 'comparison' ? 'P4' : 'P1', to: 'P2.1', detail: 'Validated profile and request identity retained'});
    result.trace.push({flow: 'D10', from: 'P6', to: 'P2.1', detail: snapshot.version});
    result.query = {requestId, candidateId: options.candidateId || requestId, manufacturer: p.make, model: p.model, year: p.year, mileage: p.mileage, fuelType: p.fuelType, region: p.region, source: snapshot.sourceName, version: snapshot.version, criteria: {...RULES}};
    result.trace.push({flow: 'Q1 / X01', from: 'P2.1', to: 'Dataset / P2.2', detail: 'Query and its source/version/request context captured'});
    if (options.sourceAvailable === false || !snapshot.records.length) {
      result.status = 'source-unavailable'; result.message = 'The listing evidence source is unavailable. No supported price range is issued; please retry when the source is available.';
      result.trace.push({flow: role === 'seller' ? 'Prototype availability notice' : 'D09 → O4', from: 'P2.3', to: 'P5', detail: 'Buyer evidence exception; seller uses a prototype availability message'}); return result;
    }
    const retrieved = retrieveComparables(p, snapshot, options.retrievalIndex);
    let evidence = {requestId, candidateId: result.query.candidateId, version: snapshot.version, records: retrieved};
    // Test-only injection simulates corruption at the boundary; never exposed in the UI.
    if (typeof options.evidenceTransformForTest === 'function') evidence = options.evidenceTransformForTest(clone(evidence));
    if (!guardEvidencePackage(result.query, snapshot, evidence)) {
      result.status = 'evidence-mismatch';
      result.message = 'Comparable evidence does not match this request or the active data release. No price range is issued; please retry.';
      result.trace.push({flow: 'D09 → O4', from: 'P2.3', to: 'P5', detail: 'Evidence integrity check failed; range withheld'});
      return result;
    }
    const matches = evidence.records;
    result.totalMatches = matches.length;
    result.matches = matches.slice(0, RULES.displayMaximum).map(r => ({...r, provenance: {source: snapshot.sourceName, version: snapshot.version, asOf: snapshot.asOf, requestId, candidateId: result.query.candidateId}}));
    result.trace.push({flow: 'I4 / X02', from: 'Dataset / P2.2', to: 'P2.3', detail: matches.length + ' records associated with ' + requestId + ' and ' + snapshot.version});
    if (!matches.length || (role !== 'seller' && matches.length < RULES.buyerMinimum)) {
      result.status = 'insufficient'; result.message = role === 'seller' ? 'No comparable listing evidence is available for this seller profile. No recommendation can be calculated.' : matches.length + ' comparable records meet the criteria. At least three are required for a supported buyer price range.';
      result.trace.push({flow: role === 'comparison' ? 'D06' : role === 'seller' ? 'Prototype availability notice' : 'D09 → O4', from: 'P2.3', to: role === 'comparison' ? 'P4' : 'P5', detail: 'Evidence availability is explicit; no numeric buyer assessment'}); return result;
    }
    const prices = matches.map(r => r.price).sort((a, b) => a - b);
    const low = Math.round(quantile(prices, .25) / 50) * 50, high = Math.round(quantile(prices, .75) / 50) * 50;
    result.range = {low, high, median: quantile(prices, .5)};
    result.classification = p.askingPrice < low ? 'Below listing range' : p.askingPrice > high ? 'Above listing range' : 'Within listing range'; result.status = 'supported';
    result.message = role === 'seller' ? 'A listing-price recommendation based on the active historical evidence.' : 'A comparable listing-price assessment with visible supporting evidence.';
    if (role === 'seller' && matches.length < 3) result.message += ' Evidence is sparse (' + matches.length + ' records); the buyer three-record threshold is not a seller requirement.';
    result.trace.push({flow: role === 'comparison' ? 'D06 → D07 → O3' : 'D02 → D03 → ' + (role === 'seller' ? 'O6' : 'O2'), from: 'P2.3', to: role === 'comparison' ? 'P4 / P5' : 'P3 / P5', detail: 'Assessment retains source/version, evidence count and limitations'}); return result;
  }
  function validateRecords(records) {
    if (!Array.isArray(records) || !records.length) return ['A non-empty records array is required.'];
    if (records.length > 50000) return ['Import at most 50,000 records in this browser demo.'];
    const ids = new Set(), errors = [];
    for (const [index, r] of records.entries()) {
      if (!r || typeof r !== 'object' || !text(r.id) || !text(r.manufacturer) || !text(r.model) || !Number.isInteger(r.year) || r.year < 1900 || r.year > 2100 || !Number.isInteger(r.mileage) || r.mileage < 0 || !Number.isFinite(r.price) || r.price <= 0) {errors.push('Record ' + (index + 1) + ': invalid ID, manufacturer, model, year, mileage or price.'); break;}
      if (ids.has(String(r.id))) {errors.push('Duplicate record ID: ' + r.id); break;} ids.add(String(r.id));
      for (const k of ['accidents_or_damage', 'one_owner']) if (r[k] != null && typeof r[k] !== 'boolean') {errors.push('Record ' + (index + 1) + ': ' + k + ' must be true, false or null.'); break;}
      if (errors.length) break;
    }
    return errors;
  }
  function decidePublication(candidate, active, reviews, records, stamp) {
    const reasons = [], meta = {};
    for (const key of ['version', ...META_FIELDS]) {meta[key] = text(candidate[key]); if (!meta[key]) reasons.push('Missing metadata: ' + key);}
    if (meta.version === active.version) reasons.push('Use a new release version identifier.');
    if (meta.downloadDate && (!/^\d{4}-\d{2}-\d{2}$/.test(meta.downloadDate) || Number.isNaN(Date.parse(meta.downloadDate)))) reasons.push('Download date must use YYYY-MM-DD.');
    for (const key of REVIEW_FIELDS) if (reviews[key] !== true) reasons.push('Approval not recorded: ' + key + ' review');
    reasons.push(...validateRecords(records));
    if (meta.geographicCoverage && !/\b(?:u\.?s\.?(?:a\.?)?|united states)\b/i.test(meta.geographicCoverage)) reasons.push('This prototype adapter supports U.S. national snapshots only.');
    const decision = {submissionId: 'PUB-' + stamp, timestamp: stamp, version: meta.version, activeBefore: active.version, activeAfter: active.version, accepted: !reasons.length, reasons, reviews: clone(reviews), metadata: meta};
    if (reasons.length) return {active, decision};
    const next = {...meta, sourceUrl: candidate.sourceUrl || '', records: clone(records), bounds: coverage(records), approvalBasis: 'Four review approvals recorded locally in this demonstration tab'};
    decision.activeAfter = next.version; return {active: next, decision};
  }
  return {RULES, META_FIELDS, REVIEW_FIELDS, baseline, validateProfile, assess, quantile, validateRecords, decidePublication, context, buildMakeModelIndex, retrieveComparables};
});
