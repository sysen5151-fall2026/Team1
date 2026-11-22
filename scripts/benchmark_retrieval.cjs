const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const project = path.resolve(__dirname, '..');
const appDirectory = path.join(project, 'app');
const coreFile = path.join(appDirectory, 'core.js');
// node scripts/benchmark_retrieval.cjs [--guarded] [snapshot file] [evidence directory]
const args = process.argv.slice(2);
const guarded = args[0] === '--guarded';
if (guarded) args.shift();
const snapshotFile = args[0] || path.join(appDirectory, 'data', 'cars-data.js');
const evidenceDirectory = args[1] || path.join(project, 'docs', 'evidence');
const evidencePrefix = guarded ? 'guarded-assessment' : 'retrieval';
const warmupsPerFixture = 20;
const measuredRounds = 100;
const indexWarmups = 10;
const indexSamples = 40;

const buyer = {
  year: 2020, make: 'Toyota', model: 'Camry SE', mileage: 48669,
  region: 'US-national', askingPrice: 25995, fuelType: '', condition: 'unavailable',
};
const fixtures = [
  ['default-camry-se', buyer],
  ['camry-le', { ...buyer, model: 'Camry LE', mileage: 42000 }],
  ['corolla-le-gasoline', { ...buyer, model: 'Corolla LE', mileage: 55000, fuelType: 'Gasoline' }],
  ['rav4-xle-older', { ...buyer, model: 'RAV4 XLE', year: 2016, mileage: 93000 }],
  ['ford-f150-xlt', { ...buyer, make: 'Ford', model: 'F-150 XLT', year: 2018, mileage: 71000 }],
  ['honda-civic-lx', { ...buyer, make: 'Honda', model: 'Civic LX', mileage: 40000 }],
  ['camry-se-no-mileage-matches', { ...buyer, mileage: 1000000 }],
  ['unknown-make-model', { ...buyer, make: 'Fixture make', model: 'Fixture model' }],
];

const sha256 = data => createHash('sha256').update(data).digest('hex');
const normalize = value => String(value ?? '').trim().toLowerCase();
const ids = records => records.map(record => String(record.id));

function timed(operation) {
  const start = process.hrtime.bigint();
  const result = operation();
  const ms = Number(process.hrtime.bigint() - start) / 1e6;
  return { result, ms };
}

function summarize(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const medianMs = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  return { samples: sorted.length, medianMs, p95Ms: sorted[Math.ceil(sorted.length * 0.95) - 1] };
}

function expectedMatches(profile, records) {
  const distances = [];
  const make = normalize(profile.make);
  const model = normalize(profile.model);
  const fuel = normalize(profile.fuelType);
  for (const row of records) {
    if (normalize(row.manufacturer) !== make || normalize(row.model) !== model) continue;
    const years = Math.abs(profile.year - row.year);
    const miles = Math.abs(profile.mileage - row.mileage);
    if (years > 2 || miles > 30000 || (fuel && normalize(row.fuel_type) !== fuel)) continue;
    distances.push({ row, distance: 10000 * years + miles });
  }
  distances.sort((a, b) => a.distance - b.distance || String(a.row.id).localeCompare(String(b.row.id)));
  return distances.map(entry => entry.row);
}

function expectedRange(matches) {
  if (matches.length < 3) return null;
  const prices = matches.map(record => record.price).sort((a, b) => a - b);
  const percentile = fraction => {
    const position = (prices.length - 1) * fraction;
    const lower = Math.floor(position);
    const upper = Math.ceil(position);
    if (lower === upper) return prices[lower];
    return prices[lower] * (upper - position) + prices[upper] * (position - lower);
  };
  const round = price => Math.round(price / 50) * 50;
  return { low: round(percentile(0.25)), high: round(percentile(0.75)), median: percentile(0.5) };
}

function verifyFixture(core, snapshot, index, name, profile) {
  const expected = expectedMatches(profile, snapshot.records);
  const recordsA = core.retrieveComparables(profile, snapshot);
  const recordsB = core.retrieveComparables(profile, snapshot, index);
  const options = { requestId: name };
  const assessmentA = core.assess(profile, snapshot, options);
  const assessmentB = core.assess(profile, snapshot, { ...options, retrievalIndex: index });
  const modelExists = snapshot.records.some(record =>
    normalize(record.manufacturer) === normalize(profile.make)
    && normalize(record.model) === normalize(profile.model));
  const status = !modelExists ? 'out-of-scope' : expected.length < 3 ? 'insufficient' : 'supported';
  const range = expectedRange(expected);
  const displayedIds = status === 'supported' ? ids(expected.slice(0, 10)) : [];

  for (const [label, records, assessment] of [['A', recordsA, assessmentA], ['B', recordsB, assessmentB]]) {
    assert.deepEqual(ids(records), ids(expected), `${label} ${name} full record IDs and order`);
    assert.equal(assessment.status, status, `${label} ${name} assessment state`);
    assert.equal(assessment.totalMatches, expected.length, `${label} ${name} total matches`);
    assert.deepEqual(ids(assessment.range ? assessment.matches : []), displayedIds, `${label} ${name} displayed IDs`);
    assert.deepEqual(assessment.range, range, `${label} ${name} estimate`);
  }
  assert.deepEqual(assessmentA, assessmentB, `${name} complete assessment representation`);
  if (name === 'default-camry-se') {
    assert.equal(expected.length, 44, 'published default example match count');
    assert.equal(range.low, 22950, 'published default example lower endpoint');
    assert.equal(range.high, 27000, 'published default example upper endpoint');
  }
  return { name, profile, passedA: true, passedB: true, status, matchedIds: ids(expected), displayedIds, range };
}

function verifyGuard(core, snapshot, index) {
  // This preflight distinguishes a guarded build from one that silently ignores the fault.
  // Fault injection and its record-copy overhead stay outside all timed calls.
  for (const [engine, retrievalIndex] of [['A', undefined], ['B', index]]) {
    const rejected = core.assess(buyer, snapshot, {
      requestId: 'guard-preflight',
      retrievalIndex,
      evidenceTransformForTest: evidence => ({ ...evidence, version: evidence.version + '-wrong-release' }),
    });
    assert.equal(rejected.status, 'evidence-mismatch', engine + ' rejects a mismatched release');
    assert.equal(rejected.range, null, engine + ' suppresses its price range');
  }
}

function measureQueries(queries, matchCount) {
  let checksum = 0;
  for (const { run } of queries) {
    for (let n = 0; n < warmupsPerFixture; n++) {
      checksum += matchCount(run.A()) + matchCount(run.B());
    }
  }
  const raw = [];
  for (let round = 0; round < measuredRounds; round++) {
    for (let slot = 0; slot < queries.length; slot++) {
      const query = queries[(round + slot) % queries.length];
      const order = round % 2 === 0 ? ['A', 'B'] : ['B', 'A'];
      for (const [position, engine] of order.entries()) {
        const { result, ms } = timed(query.run[engine]);
        const matches = matchCount(result);
        checksum += matches;
        raw.push({ round: round + 1, fixture: query.name, engine, position: position + 1, elapsedMs: ms, matches });
      }
    }
  }
  return { raw, checksum };
}

function sampleCsv(sample) {
  return [sample.round, sample.fixture, sample.engine, sample.position, sample.elapsedMs.toFixed(6), sample.matches].join(',');
}

function main() {
  if (!fs.existsSync(snapshotFile)) {
    throw new Error(`Exact deployed snapshot is required. Place cars-data.js at ${snapshotFile} or pass its path.`);
  }
  const core = require(coreFile);
  const source = fs.readFileSync(snapshotFile);
  const sandbox = { window: {} };
  vm.runInNewContext(source.toString('utf8'), sandbox, { filename: snapshotFile });
  const records = Array.from(sandbox.window.CARFAIR_DATA);
  const metadata = sandbox.window.CARFAIR_DATA_META;
  assert.equal(records.length, 19200, 'deployed snapshot row count');
  assert.deepEqual(core.validateRecords(records), [], 'deployed snapshot schema');
  const snapshot = core.baseline(records, metadata);
  const index = core.buildMakeModelIndex(snapshot);
  const prepared = fixtures.map(([name, raw]) => {
    const validation = core.validateProfile(raw);
    assert.equal(validation.valid, true, `${name} buyer profile`);
    return [name, validation.profile];
  });
  const correctness = prepared.map(([name, profile]) => verifyFixture(core, snapshot, index, name, profile));
  if (guarded) verifyGuard(core, snapshot, index);

  for (let n = 0; n < indexWarmups; n++) core.buildMakeModelIndex(snapshot);
  const indexBuild = Array.from({ length: indexSamples }, (_, n) => ({
    sample: n + 1, elapsedMs: timed(() => core.buildMakeModelIndex(snapshot)).ms,
  }));
  const { raw, checksum } = measureQueries(prepared.map(([name, profile]) => ({
    name,
    run: {
      A: () => core.retrieveComparables(profile, snapshot),
      B: () => core.retrieveComparables(profile, snapshot, index),
    },
  })), result => result.length);
  const byEngine = (items, engine) => summarize(items.filter(sample => sample.engine === engine).map(sample => sample.elapsedMs));
  const summary = {
    runAt: new Date().toISOString(),
    runtime: { node: process.version, platform: process.platform, arch: process.arch, cpu: os.cpus()[0].model },
    snapshot: {
      version: snapshot.version, asOf: snapshot.asOf, rows: records.length, makeModelKeys: index.keyCount,
      sha256: sha256(source), deploymentAsset: 'https://carfair-price-comparison.vercel.app/data/cars-data.js',
    },
    coreSha256: sha256(fs.readFileSync(coreFile)),
    method: {
      start: 'Validated buyer profile is ready',
      stop: 'Full ranked match array returned',
      excluded: 'Snapshot loading, index build, profile validation, price summary, rendering and browser overhead',
      engines: { A: 'Direct snapshot filtering', B: 'Prebuilt make/model index followed by shared filtering and ranking' },
      rounds: measuredRounds,
      warmupsPerEnginePerFixture: warmupsPerFixture,
      indexWarmups,
      order: 'Fixture rotation per round; each fixture runs A-first and B-first on alternating rounds',
      p95: 'Nearest rank',
    },
    correctness: { passedA: correctness.length, passedB: correctness.length, fixtures: correctness.length },
    retrieval: { A: byEngine(raw, 'A'), B: byEngine(raw, 'B') },
    indexBuild: summarize(indexBuild.map(sample => sample.elapsedMs)),
    fixtures: correctness.map(({ name, status, matchedIds, displayedIds, range }) => ({
      name, status, matches: matchedIds.length, shown: displayedIds.length, range,
      A: byEngine(raw.filter(sample => sample.fixture === name), 'A'),
      B: byEngine(raw.filter(sample => sample.fixture === name), 'B'),
    })),
    checksum,
  };
  const timingHeader = 'round,fixture,engine,position,elapsed_ms,matches';
  let csv = [timingHeader, ...raw.map(sampleCsv)];
  if (guarded) {
    const assessment = measureQueries(prepared.map(([name, profile]) => {
      const direct = { requestId: name };
      const indexed = { ...direct, retrievalIndex: index };
      return {
        name,
        run: {
          A: () => core.assess(profile, snapshot, direct),
          B: () => core.assess(profile, snapshot, indexed),
        },
      };
    }), result => result.totalMatches);
    assert.equal(assessment.checksum, checksum, 'assessment preserves the retrieval match counts');
    const admitted = new Set(correctness.filter(test => test.status !== 'out-of-scope').map(test => test.name));
    const guardedSamples = assessment.raw.filter(sample => admitted.has(sample.fixture));
    summary.method.assessment = {
      start: 'Immediately before assess receives a buyer profile',
      stop: 'Complete assessment returned, including status, shown records and any price range',
      included: 'Validation, scope check, retrieval, independent R3 scan, and supported-price calculations. Out-of-scope requests return before retrieval and guard.',
      excluded: 'Snapshot loading, index build, DOM rendering, browser event handling, and test fault injection',
      preflight: 'Before timing, both paths reject a mismatched release with evidence-mismatch and a null price range.',
      sequence: 'Assessment runs in a separate warmed block after retrieval, with the same rotation, counts and A/B alternation.',
    };
    summary.assessment = { A: byEngine(assessment.raw, 'A'), B: byEngine(assessment.raw, 'B') };
    summary.assessmentOnGuardedCases = {
      fixtures: admitted.size,
      A: byEngine(guardedSamples, 'A'),
      B: byEngine(guardedSamples, 'B'),
    };
    summary.indexBuildSamplesMs = indexBuild.map(sample => sample.elapsedMs);
    summary.runnerSha256 = sha256(fs.readFileSync(__filename));
    csv = [
      'scope,' + timingHeader,
      ...raw.map(sample => 'ranked-retrieval,' + sampleCsv(sample)),
      ...assessment.raw.map(sample => 'buyer-assessment,' + sampleCsv(sample)),
    ];
  }
  fs.mkdirSync(evidenceDirectory, { recursive: true });
  fs.writeFileSync(path.join(evidenceDirectory, evidencePrefix + '-summary.json'), JSON.stringify(summary, null, 2) + '\n');
  if (!guarded) fs.writeFileSync(path.join(evidenceDirectory, 'retrieval-correctness.json'), JSON.stringify(correctness, null, 2) + '\n');
  fs.writeFileSync(path.join(evidenceDirectory, evidencePrefix + '-timings.csv'), csv.join('\n') + '\n');
  if (!guarded) fs.writeFileSync(path.join(evidenceDirectory, 'index-build-timings.csv'),
    ['sample,elapsed_ms', ...indexBuild.map(sample => `${sample.sample},${sample.elapsedMs.toFixed(6)}`)].join('\n') + '\n');
  console.log(JSON.stringify({ correctness: summary.correctness, retrieval: summary.retrieval, assessment: summary.assessment, indexBuild: summary.indexBuild }, null, 2));
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
