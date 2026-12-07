# CarFair Route Table (API v1)

This table maps each route in `api-v1.yaml` to the function that handles it in `app/core.js`, and to the acceptance criteria (AC-xx) in `SPEC.md` that it implements.

CarFair runs entirely in the browser. `app/core.js` exports its functions as the global `CarFair` (browser) or through `module.exports` (Node, used by `npm test`). Each route below is the logical API path for one exported function. All calls are synchronous. They report validation, scope and evidence outcomes in the result body.

## API routes

| # | Route | Method | Handler (`app/core.js`) | Input | Output | Acceptance criteria | Verification (SPEC.md "Check") |
|---|---|---|---|---|---|---|---|
| R1 | `/api/v1/profiles/validate` | POST | `validateProfile(raw)` | Raw vehicle profile | `{profile, missing, errors, valid}` | AC-01 | Core checks; boundary tests |
| R2 | `/api/v1/assessments` | POST | `assess(raw, snapshot, options)` | Profile + `{role, requestId, candidateId, sourceAvailable, retrievalIndex}` (contract: `useIndex`, mapped by the adapter) | Assessment result with `status`, range, classification, matches, query, trace | AC-01 – AC-08 | Query assertions; provenance tests; 0/2/3 fixture, scope/outage checks; exactly 3 and >10 fixtures; seller 1/2-record fixtures; binding tests + browser comparison |
| R3 | `/api/v1/comparables/search` | POST | `retrieveComparables(profile, snapshot, index)` | Validated profile, optional index | Matching records sorted closest first | AC-02, AC-05 | Exactly 3, >10 fixture and real snapshot |
| R4 | `/api/v1/snapshots/active/index` | POST | `buildMakeModelIndex(snapshot)` | Active snapshot | Index handle `{keyCount}` | AC-05 | Indexed vs. full-scan retrieval agreement (`scripts/` A/B benchmark) |
| R5 | `/api/v1/snapshots/active` | GET | `context(snapshot)` (initial snapshot from `baseline(records, meta)`) | — | Source, version, license, as-of, coverage, refresh cadence, approval basis | AC-03, AC-08 | Source review, provenance and browser check |
| R6 | `/api/v1/rules` | GET | `RULES` (frozen constant) | — | Year/mileage tolerances, buyer minimum, display maximum, region | AC-02, AC-05 | Query assertions |
| R7 | `/api/v1/records/validate` | POST | `validateRecords(records)` | Records array | Error list (empty = valid) | AC-09 | Missing-field/review and accepted/rejected cases |
| R8 | `/api/v1/publications` | POST | `decidePublication(candidate, active, reviews, records, stamp)` | Candidate metadata, 4 reviews, records, stamp | `{decision, active}` | AC-09, AC-10 | Accepted/rejected cases; rejection-then-query integration fixture |

## HTTP service routes (Chapter 13, `integration/server.cjs`)

| # | Route | Method | Handler | Output | Acceptance criteria | Verification |
|---|---|---|---|---|---|---|
| R9 | `/api/v1/buyer` | POST | `server.cjs` → `core.assess(role: buyer)` → `model-adapter.cjs` → `output-checker.cjs` | `BuyerResponse`: requestId, retrieval, result, modelStatus, explanationSource, explanation, checker, model | AC-01 – AC-05, AC-08 | `tests/integration.test.cjs` (20 tests); `scripts/load_ch13.cjs`; `scripts/browser_ch13.py`; `scripts/real_model_ch13.cjs` |
| R10 | `/api/v1/seller`, `/api/v1/comparisons`, `/api/v1/publications` | POST | Stub | 501 `{error: not-implemented}`; use `/app/` | — | Transport-error test |
| — | `/api/v1/health` | GET | `server.cjs` | Snapshot source, version, record count; model name and pinned digest | — | Transport-error test |
| — | `/`, `/app/*` | GET | `buyer.html`; static `app/` | Buyer page; full browser prototype | AC-01 – AC-10 | Front-end test; browser check |

`useIndex: true` (R2 options or R9 body) and `?retrieval=indexed` (R9) select alternative B. The service builds the index with `buildMakeModelIndex` and passes it to `assess` as `retrievalIndex`; clients never handle index objects (D-05).

## How `assess` (R2) branches

| Condition | `status` | Numeric range? | Trace flow | Criterion |
|---|---|---|---|---|
| Missing or invalid profile value | `guidance` | No | D08 → O1 | AC-01 |
| Region ≠ `US-national`, or model/year not in snapshot | `out-of-scope` | No | D12 → O4 | AC-04 |
| `sourceAvailable === false` or snapshot empty | `source-unavailable` | No | D09 → O4 | AC-04 |
| Evidence package fails the R3 guard (request ID, candidate ID, version or records) | `evidence-mismatch` | No | D09 → O4 | AC-04 |
| Buyer/comparison with < 3 matches, or seller with 0 | `insufficient` | No | D09 → O4 (comparison: D06) | AC-04, AC-06 |
| Otherwise | `supported` | Yes (25th–75th pct, nearest $50) | D02 → D03 → O2 (seller O6; comparison D06 → D07 → O3) | AC-05 – AC-08 |

## Page routes (user interface)

| Route | Served file | Behaviour | Calls | Criteria |
|---|---|---|---|---|
| `/` | `app/index.html` + `app/app.js` + `app/styles.css` | Buyer, seller and comparison forms; data publication form | R2 (and R7/R8 for publication) | AC-01 – AC-10 |
| `/docs.html` | `app/docs.html` | User and data documentation | — | AC-08 |
| `/downloads/*` | `app/downloads/` | Downloadable files | — | — |
| `/data/*` | `app/data/` | Bundled baseline snapshot loaded at start-up into R5 | — | AC-03, AC-08 |

## Not routed

`quantile(sorted, q)` is exported but is an internal helper: `assess` uses it for the 25th, 50th and 75th percentiles. It has no route of its own.
