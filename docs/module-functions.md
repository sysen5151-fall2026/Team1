# CarFair Module Functions

All pricing logic lives in one module, `app/core.js`. It is wrapped in a UMD factory and exposes the same API to the browser (`window.CarFair`) and to Node (`require('./app/core.js')` in `npm test`). `app/app.js` handles the user interface and calls these functions.

The functions are grouped by the design responsibility (P1–P6) they implement. The P numbers match the data-flow trace that `assess` records. Acceptance criteria refer to `SPEC.md`.

## Exported API

| Function | Responsibility | Input | Output | Behaviour | Criteria | Route |
|---|---|---|---|---|---|---|
| `validateProfile(raw)` | P1 Profile intake | Raw profile (year, make, model, mileage, region, askingPrice, fuelType?, condition?, conditionNote?) | `{profile, missing[], errors[], valid}` | Trims text, converts numbers, lists missing required fields, rejects year outside 1900–2100, negative or fractional mileage, non-positive price, unknown condition, or a user-reported condition with no note | AC-01 | R1 |
| `assess(raw, snapshot, options)` | P1 → P2.1 → P2.3 → P3/P4/P5 Orchestration | Profile, active snapshot, `{role, requestId, candidateId, sourceAvailable, retrievalIndex}` | Assessment result: `status`, `message`, `query`, `matches` (≤10, with provenance), `totalMatches`, `range`, `classification`, `trace` | Validates the profile, checks scope, records the query with source and version, retrieves evidence, applies the buyer 3-record minimum (not applied to sellers), computes the 25th/50th/75th percentiles and classifies the asking price | AC-01 – AC-08 | R2 |
| `retrieveComparables(profile, snapshot, index)` | P2.2 Comparable retrieval (F.2.2) | Validated profile, snapshot, optional index | Sorted array of matching records | Same make/model; ±2 years; ±30,000 miles; same fuel type if given; sorted by year diff × 10,000 + mileage diff, then ID; full scan if the index does not match the snapshot | AC-02, AC-05 | R3 |
| `buildMakeModelIndex(snapshot)` | P2.2 Retrieval index | Snapshot | Frozen handle `{keyCount}`; buckets kept in a `WeakMap` | Groups records by normalised make/model so retrieval reads one bucket | AC-05 | R4 |
| `baseline(records, meta)` | P6 Snapshot provision | Bundled records, metadata | Snapshot with records, coverage bounds and provenance fields | Builds the start-up snapshot (Kaggle Used Cars Dataset, CC0, U.S. national sample, static) | AC-03, AC-08 | R5 |
| `context(snapshot)` | P6 → P5 Provenance | Snapshot | Version, source, URL, 8 metadata fields, approval basis | Copies the provenance attached to every result | AC-03, AC-08 | R5 |
| `validateRecords(records)` | P6 Data check | Records array | Error messages (empty = valid) | Non-empty, ≤50,000 records, unique IDs, valid year/mileage/price, boolean-or-null condition flags | AC-09 | R7 |
| `decidePublication(candidate, active, reviews, records, stamp)` | P6 Publication control | Candidate metadata, active snapshot, 4 review flags, records, stamp | `{active, decision}` | Needs a new version, 8 metadata fields, a YYYY-MM-DD download date, 4 approvals, valid records and U.S. coverage; on rejection the active snapshot is unchanged | AC-09, AC-10 | R8 |
| `quantile(sorted, q)` | P3 Price range | Sorted prices, q in [0, 1] | Linearly interpolated quantile, or `null` if empty | Used for the 25th/50th/75th percentiles | AC-05 | internal |
| `RULES` | Configuration | — | `{yearTolerance: 2, mileageTolerance: 30000, buyerMinimum: 3, displayMaximum: 10, region: 'US-national'}` | Frozen prototype matching rules | AC-02, AC-05 | R6 |
| `META_FIELDS`, `REVIEW_FIELDS` | Configuration | — | The 8 required metadata fields; the 4 required reviews | Used by `decidePublication` and `context` | AC-09 | — |

## Internal helpers (not exported)

| Function | Purpose | Used by |
|---|---|---|
| `text`, `normalized`, `same` | Trim, lower-case and compare strings safely | All matching and validation |
| `clone` | Deep copy so results cannot change the source data | `assess`, `decidePublication` |
| `makeModelKey`, `sameModel` | Normalised make/model key and comparison | Index and retrieval |
| `indexedCandidates` | Return the index bucket only if the index belongs to this snapshot | `assess`, `retrieveComparables` |
| `coverage` | Minimum/maximum model year and record count | `baseline`, `decidePublication` |

## Call flow for one buyer request

```
app.js form submit
  └─ assess(raw, snapshot, {role:'buyer', retrievalIndex})
       ├─ validateProfile(raw)                      P1    → guidance if invalid
       ├─ scope check (RULES.region, snapshot.bounds)       → out-of-scope
       ├─ build query + context(snapshot)           P2.1
       ├─ source check (sourceAvailable, records)          → source-unavailable
       ├─ retrieveComparables(p, snapshot, index)   P2.2
       ├─ evidence threshold (RULES.buyerMinimum)   P2.3  → insufficient
       └─ quantile() ×3 → range + classification    P3/P5 → supported
```
