const assert = require('node:assert/strict');
const test = require('node:test');
const CarFair = require('../app/core.js');

const profile = {
  year: 2020,
  make: 'Toyota',
  model: 'Camry SE',
  mileage: 48000,
  region: 'US-national',
  askingPrice: 18000,
  condition: 'unavailable',
  fuelType: 'Gasoline',
};

function listing(id, year, mileage, price, overrides = {}) {
  return {
    id,
    manufacturer: 'Toyota',
    model: 'Camry SE',
    fuel_type: 'Gasoline',
    year,
    mileage,
    price,
    ...overrides,
  };
}

const rows = [
  listing('a', 2020, 48000, 15000),
  listing('b', 2020, 50000, 18000),
  listing('c', 2019, 48000, 21000),
];

function assertSourceUnavailable(result) {
  assert.equal(result.status, 'source-unavailable');
  assert.match(result.message, /source.*unavailable/i);
  assert.match(result.message, /retry|try again/i);
  assert.equal(result.range, null);
  assert.equal(result.classification, undefined);
  assert.deepEqual(result.matches, []);
  assert.equal(result.totalMatches, 0);
}

test('SR-O-004 buyer source interruption suppresses price output and recovers', () => {
  const snapshot = CarFair.baseline(rows, { sourceName: 'Controlled listing fixture' });
  const available = CarFair.assess(profile, snapshot, { requestId: 'available' });
  assert.equal(available.status, 'supported');
  assert.deepEqual(available.range, { low: 16500, high: 19500, median: 18000 });

  const interrupted = CarFair.assess(profile, snapshot, {
    requestId: 'interrupted',
    sourceAvailable: false,
  });
  assertSourceUnavailable(interrupted);
  assert.equal(interrupted.requestId, 'interrupted');

  const recovered = CarFair.assess(profile, snapshot, {
    requestId: 'recovered',
    sourceAvailable: true,
  });
  assert.equal(recovered.status, 'supported');
  assert.deepEqual(recovered.range, available.range);
  assert.ok(recovered.matches.every(row => row.provenance.requestId === 'recovered'));
});

test('SR-O-004 a valid buyer request with no source records receives an outage notice', () => {
  const snapshot = CarFair.baseline([], { sourceName: 'Controlled unavailable snapshot' });
  const result = CarFair.assess(profile, snapshot, { requestId: 'empty-snapshot' });
  assertSourceUnavailable(result);
  assert.equal(result.query.requestId, 'empty-snapshot');
  assert.ok(result.trace.some(event => event.flow.includes('O4')));
});

const candidateRows = [
  ...rows,
  listing('d', 2020, 47000, 16000),
  listing('e', 2020, 49000, 17000),
  listing('f', 2021, 46000, 18000),
  listing('g', 2018, 48500, 20000),
  listing('h', 2022, 48000, 19000),
  listing('i', 2020, 18000, 16000),
  listing('j', 2020, 78000, 15000),
  listing('k', 2020, 50000, 22000),
  listing('l', 2020, 48600, 23000, { manufacturer: ' TOYOTA ', model: 'camry se' }),
  listing('wrong-make', 2020, 48000, 20000, { manufacturer: 'Honda' }),
  listing('wrong-model', 2020, 48000, 20000, { model: 'Camry' }),
  listing('outside-year', 2023, 48000, 20000),
  listing('outside-mileage', 2020, 78001, 20000),
  listing('hybrid', 2020, 48000, 20000, { fuel_type: 'Hybrid' }),
];

const expectedGasoline = ['a', 'l', 'd', 'e', 'b', 'k', 'c', 'f', 'h', 'g', 'i', 'j'];
const expectedAnyFuel = ['a', 'hybrid', ...expectedGasoline.slice(1)];
const ids = records => records.map(record => record.id);

test('C1 direct and indexed retrieval match the independently ordered full result sets', () => {
  const snapshot = CarFair.baseline(candidateRows, { sourceName: 'Controlled trade fixture' });
  const index = CarFair.buildMakeModelIndex(snapshot);
  const normalizedProfile = { ...profile, make: ' toyota ', model: 'CAMRY SE', fuelType: 'gasoline' };
  const inputs = [
    [normalizedProfile, expectedGasoline],
    [{ ...normalizedProfile, fuelType: '' }, expectedAnyFuel],
    [{ ...normalizedProfile, fuelType: 'Diesel' }, []],
    [{ ...normalizedProfile, model: 'Unknown Model' }, []],
  ];

  for (const [query, expected] of inputs) {
    assert.deepEqual(ids(CarFair.retrieveComparables(query, snapshot)), expected);
    assert.deepEqual(ids(CarFair.retrieveComparables(query, snapshot, index)), expected);
  }
});

test('C1 direct and indexed buyer assessments preserve visible records, range, and exceptions', () => {
  const snapshot = CarFair.baseline(candidateRows, { sourceName: 'Controlled trade fixture' });
  const index = CarFair.buildMakeModelIndex(snapshot);
  const inputs = [
    [profile, 'supported', expectedGasoline.slice(0, 10), { low: 16000, high: 20250, median: 18000 }],
    [{ ...profile, fuelType: 'Hybrid' }, 'insufficient', ['hybrid'], null],
    [{ ...profile, fuelType: 'Diesel' }, 'insufficient', [], null],
    [{ ...profile, region: 'outside-supported-region' }, 'out-of-scope', [], null],
  ];

  for (const [query, status, expectedIds, range] of inputs) {
    const requestId = `c1-${status}-${query.fuelType}`;
    const direct = CarFair.assess(query, snapshot, { requestId });
    const indexed = CarFair.assess(query, snapshot, { requestId, retrievalIndex: index });
    assert.equal(direct.status, status);
    assert.deepEqual(ids(direct.matches), expectedIds);
    assert.deepEqual(direct.range, range);
    assert.deepEqual(indexed, direct);
  }
});

test('P2.4 an index for the prior release cannot supply stale evidence to a new release', () => {
  const prior = CarFair.baseline(rows, { generatedOn: '2026-10-05' });
  const staleIndex = CarFair.buildMakeModelIndex(prior);
  const replacementRows = rows.map(row => ({ ...row, id: `new-${row.id}`, price: row.price + 10000 }));
  const current = CarFair.baseline(replacementRows, { generatedOn: '2026-11-19' });
  const expected = CarFair.assess(profile, current, { requestId: 'current-release' });
  const observed = CarFair.assess(profile, current, {
    requestId: 'current-release',
    retrievalIndex: staleIndex,
  });

  assert.equal(observed.status, 'supported');
  assert.deepEqual(ids(observed.matches), ['new-a', 'new-b', 'new-c']);
  assert.deepEqual(observed.range, { low: 26500, high: 29500, median: 28000 });
  assert.ok(observed.matches.every(row => row.provenance.version === current.version));
  assert.deepEqual(observed, expected);
});
