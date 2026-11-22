const test = require('node:test');
const assert = require('node:assert/strict');
const CarFair = require('../app/core.js');

const profile = {
  year: 2020, make: 'Example', model: 'Sedan', mileage: 45000,
  region: 'US-national', askingPrice: 25000, condition: 'unavailable',
};
const records = Array.from({ length: 12 }, (_, i) => ({
  id: `R${i}`, manufacturer: 'Example', model: 'Sedan', year: 2020,
  mileage: 45000 + i, price: 10000 + i * 1000, fuel_type: 'Gasoline',
}));
const metadata = { generatedOn: '2026-10-05', sourceName: 'Controlled fixture', collectionDate: 'April 2023' };
const snapshot = CarFair.baseline(records, metadata);

const faults = [
  ['wrong request', evidence => ({ ...evidence, requestId: 'REQ-OTHER' })],
  ['wrong candidate', evidence => ({ ...evidence, candidateId: 'OTHER' })],
  ['stale release', evidence => ({ ...evidence, version: 'old-release' })],
  ['missing record', evidence => ({ ...evidence, records: evidence.records.slice(1) })],
  ['modified price', evidence => { evidence.records[0].price = 1; return evidence; }],
  ['incorrect order', evidence => ({ ...evidence, records: evidence.records.reverse() })],
  ['missing package', () => null],
  ['duplicate ID in returned evidence', evidence => {
    evidence.records[1].id = evidence.records[0].id;
    return evidence;
  }],
  ['missing row beyond the displayed ten', evidence => {
    delete evidence.records[10];
    return evidence;
  }],
];

function assertWithheld(result) {
  assert.equal(result.status, 'evidence-mismatch');
  assert.equal(result.range, null);
  assert.deepEqual(result.matches, []);
  assert.equal(result.totalMatches, 0);
  assert.equal(result.classification, undefined);
  assert.match(result.message, /No price range/);
  assert.ok(result.trace.some(event => event.flow === 'D09 → O4'));
}

// Independent input/answer pairs for the inclusive matching limits. The full model
// label carries trim; case and outer whitespace are normalized when matching.
const boundaryProfile = { ...profile, model: '  Sedan SE  ' };
const boundaryListing = (id, year, mileage, price, model = 'Sedan SE') => ({
  ...records[0], id, model, year, mileage, price,
});
const boundaries = CarFair.baseline([
  boundaryListing('center', 2020, 45000, 20000, ' sedan se '),
  boundaryListing('year-low', 2018, 45000, 10000),
  boundaryListing('year-high', 2022, 45000, 30000),
  boundaryListing('miles-low', 2020, 15000, 15000),
  boundaryListing('miles-high', 2020, 75000, 25000),
  boundaryListing('year-below', 2017, 45000, 1000),
  boundaryListing('year-above', 2023, 45000, 40000),
  boundaryListing('miles-below', 2020, 14999, 1000),
  boundaryListing('miles-above', 2020, 75001, 40000),
  boundaryListing('other-trim', 2020, 45000, 1000, 'Sedan LE'),
  boundaryListing('no-trim', 2020, 45000, 1000, 'Sedan'),
], metadata);

for (const route of ['direct', 'indexed']) {
  function assess(input, release, transform) {
    return CarFair.assess(input, release, {
      requestId: 'REQ-1', candidateId: 'CAND-1',
      retrievalIndex: route === 'indexed' ? CarFair.buildMakeModelIndex(release) : undefined,
      evidenceTransformForTest: transform,
    });
  }

  test(`${route} valid evidence returns the expected price range`, () => {
    const result = assess(profile, snapshot);
    assert.equal(result.status, 'supported');
    assert.deepEqual(result.range, { low: 12750, high: 18250, median: 15500 });
    assert.equal(result.totalMatches, 12);
  });
  for (const [fault, transform] of faults) {
    test(`${route} ${fault} is rejected before pricing`, () => {
      assertWithheld(assess(profile, snapshot, transform));
    });
  }

  test(`${route} year, mileage and model trim boundaries preserve exactly the eligible records`, () => {
    const result = assess(boundaryProfile, boundaries);
    assert.equal(result.status, 'supported');
    assert.equal(result.totalMatches, 5);
    assert.deepEqual(result.matches.map(record => record.id), ['center', 'year-high', 'year-low', 'miles-high', 'miles-low']);
    assert.deepEqual(result.range, { low: 15000, high: 25000, median: 20000 });
  });

  for (const [problem, change] of [
    ['duplicate listing ID', { id: records[0].id }],
    ['blank listing ID', { id: ' ' }],
    ['missing price', { price: undefined }],
  ]) {
    test(`${route} withholds the range when the matched source rows contain a ${problem}`, () => {
      const invalid = records.map((record, i) => i === 1 ? { ...record, ...change } : record);
      assertWithheld(assess(profile, CarFair.baseline(invalid, metadata)));
    });
  }
}
