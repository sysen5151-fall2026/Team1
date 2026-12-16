# CarFair

CarFair helps used-car buyers and private sellers interpret historical comparable **asking-price** evidence. It supports price checks, two-candidate comparison and a local operator publication gate. It is not a certified appraisal, transaction service or live marketplace feed.

**SYSEN 5151 · Team 1:** Rantong Su, Lurui Zheng, Daizhu Li, Xihe Xu, Hongyu Pan.

[Team contributions](CONTRIBUTORS.md) · [Verified report baseline](https://github.com/sysen5151-fall2026/Team1/tree/ade248b)

## Run the product

| Entry point | What to demonstrate |
| --- | --- |
| [Hosted app](https://carfair-price-comparison.vercel.app/) or local [browser app](http://127.0.0.1:8765/app/) | Buyer and seller pricing, two-profile comparison and session-only publication |
| Local [REST buyer page](http://127.0.0.1:8765/) | Buyer assessment with a checked local model or deterministic fallback. The other three REST operations return HTTP 501. |

For the exact report baseline, clone with `git clone -c core.autocrlf=false https://github.com/sysen5151-fall2026/Team1.git`, enter `Team1` and run `git checkout --detach ade248b`. This preserves the dataset checksum on Windows. The updated checkout pins LF for the dataset automatically.

One command serves the buyer front end, the REST API (`POST /api/v1/buyer`), the bundled 19,200-record snapshot and the local language model behind a checked adapter. Tested on clean checkouts with Node.js 22.23.5 (pinned in `.nvmrc`) and on macOS with Node.js 26.14.0. There are no npm dependencies, so no install step is needed.

```sh
git clone https://github.com/sysen5151-fall2026/Team1.git && cd Team1
node --version            # expect v22 or later (22.23.5 recommended)
npm test                  # 22 logic checks + 66 Node tests, including 28 R3 and 21 integration tests
npm run serve             # http://127.0.0.1:8765/
```

Open the website at http://127.0.0.1:8765/app/. The REST buyer page is at http://127.0.0.1:8765/.

**Data.** No seeding is needed: `app/data/cars-data.js` holds the 19,200-record snapshot `bundled-2026-10-05` (SHA-256 `c69a8c90…e038d`, Used Cars Dataset by Andrei Novikov, CC0, collected April 2023). The service reads it at start-up and refuses to start if it is empty.

**Model.** Install [Ollama](https://ollama.com/download) and start it. Then run `npm run real-model` once. It pulls `qwen2.5:0.5b` (Q4_K_M, about 400 MB, Apache-2.0), pins its digest in `integration/model.lock.json`, and records a real-model acceptance run in `docs/evidence/ch13-real-model.json`. Without Ollama the product still works: every result uses the deterministic explanation and reports `modelStatus: unavailable`. Settings: `CARFAIR_MODEL`, `CARFAIR_OLLAMA_URL`, `CARFAIR_MODEL_TIMEOUT_MS` (default 12000), `CARFAIR_PORT` (default 8765).

**Demonstration script (primary use case UC.1, buyer price check).**

1. `npm test` passes, then `npm run serve`; open http://127.0.0.1:8765/.
2. Submit the prefilled 2020 Toyota Camry SE, 48,669 mi, $25,995, U.S. national. Expect 44 matching listings, $22,950 to $27,000, median $25,103, *within listing range*, ten listings, request ID `CF-…`, source *Used Cars Dataset by Andrei Novikov*, version `bundled-2026-10-05`.
3. Read the explanation label: *written by the language model and checked against the evidence* (`accepted`) or *generated from the evidence* (`rejected` or `unavailable`). The range is the same in every case.
4. Clear Make and Mileage and submit: a notice lists the missing fields; no range; model `skipped`.
5. Change Model to `Camry` and submit: out-of-scope notice; no range; model `skipped`.
6. Stop Ollama and resubmit step 2: same range, deterministic explanation, model `unavailable`.
7. Well-formed but wrong model output: `node --test --test-name-pattern="well-formed" tests/integration.test.cjs` (four injected wrong sentences are rejected and never reach the client).

**Secondary use cases.** Seller, two-vehicle comparison and dataset publication run in the browser prototype at http://127.0.0.1:8765/app/. Over HTTP, `POST /api/v1/seller`, `/api/v1/comparisons` and `/api/v1/publications` are explicit stubs that return 501 (route R10).

Evidence: [tests](docs/evidence/ch13-npm-test.txt) · [load](docs/evidence/ch13-load.json) · [browser](docs/evidence/ch13-browser.json) · [contract validation](docs/evidence/ch13-contract-validation.txt) · [traceability](docs/traceability-ch13.md) · [divergence records](docs/adr/0004-chapter13-integration-divergence.md) · [consolidated prompt log](docs/prompt-log-consolidated.md).

## Quick start and project overview

- **Running product:** [CarFair](https://carfair-price-comparison.vercel.app/).
- [PMC2 demonstration guide (November 4)](docs/pmc2-demo.md), with the demonstration sequence and expected results.
- **Selected second-level function:** `F.2.2 Retrieve comparable evidence`, allocated to `P2 Comparable Evidence Subsystem`.
- **Model → requirement → source → check:** [Traceability](docs/traceability.md).
- **Functional/physical hierarchy and flow dictionary:** [Architecture](docs/architecture.md).
- **Executed checks and remaining limits:** [Verification](docs/verification.md).

## Retrieval and risk evidence

Direct filtering (A) is the default and the design selected in the November 22 study. Append `?retrieval=indexed` to the local URL to run B against the same snapshot. The study's 12-month costs, $900 budget, and 30% time / 70% cost weights are planning assumptions. The [retrieval decision record](docs/adr/0003-retrieval-architecture.md) gives the scores, sensitivity, and benchmark intervals.

- [R3 guard and risk register](docs/risks.md) and [67 passing candidate checks](docs/evidence/r3-integration-checks.txt).
- [V08 browser evidence](docs/evidence/v08-browser.json). All 20 local buyer outage trials displayed the retry notice within the 10-second limit.
- [Candidate benchmark](docs/evidence/guarded-assessment-summary.json) and [verification commands](docs/verification.md). PR 7's [historical benchmark](docs/evidence/retrieval-summary.json) remains the basis of the November 22 study.

## Second-level demonstration path

| Model function | Physical mechanism (report alias) | Actual implementation |
| --- | --- | --- |
| F.2.2.1 Form evidence query | P2.1 Query Formation Module | `app/core.js` → `assess`: validated profile, Q1 and retained X01 context |
| F.2.2.2 Associate evidence reply | P2.2 Evidence Association Module | `app/core.js` → `assess`: snapshot filtering and record/request/candidate provenance |
| F.2.2.3 Classify evidence availability | P2.3 Evidence Classification Module | `app/core.js` → `assess`: supported, insufficient and unavailable branches |

These are logical responsibilities in one synchronous browser function, not three separately deployed services. The report's unresolved X02 drawing route remains a model issue, not something a website trace can close.

## Observable prototype behavior

- Buyer: six required fields; explanatory missing/scope/source/evidence notices; a normal result only with at least three matches and 3–10 displayed records.
- Seller: separate recommendation; shared source/version/scope/condition disclosures. The buyer minimum is not applied to sellers.
- Comparison: retains candidate A and obtains evidence independently for B; missing factors are explicit.
- Operator: checks eight metadata fields and four recorded reviews; rejected replacements retain the active context; accepted local releases affect subsequent queries.
- Evidence: request/candidate IDs, source/version, Q1, provenance and output decisions can be downloaded as JSON.

## Repository guide

| Path | Purpose |
| --- | --- |
| `app/index.html`, `app/styles.css` | Interface and styles |
| `app/core.js` | Validation, matching, quartiles, provenance, publication logic |
| `app/app.js` | Buyer/seller/comparison/operator handlers and presentation |
| `app/data/cars-data.js` | Existing historical index, unchanged |
| `scripts/verify_core.cjs`, `tests/pmc2.test.cjs`, `tests/lurui.test.cjs`, `tests/r3_guard.test.cjs` | Reproducible checks using controlled fixtures and bundled records |
| `docs/evidence/` | Test results, source hashes and browser observations |
| `SPEC.md` | Working acceptance criteria and scope |
| `docs/model-open-items.md` | Exact model checks for the modeling owners |
| `docs/prompt-log.md` | AI assistance and review status |
| `integration/` | Chapter 13 buyer REST service, model adapter, output checker and buyer page |
| `tests/integration.test.cjs` | Chapter 13 interface and containment tests |
| `docs/archive/milestone1/` | Prior documents preserved as historical records |

## Current limitations

The bundled context is a demonstration baseline, **not evidence of recorded team publication approval**. The original download date is unknown. Local approvals are not authenticated or persistent and reset on reload. Listing prices are historical, not verified sale prices. Regional adjustment, condition-price adjustment, live API integration and production operations are outside this prototype. Complete CE model inspections and stakeholder usability studies remain open; see [model open items](docs/model-open-items.md).

## Update history

The application source recovered from the existing November 2 deployment is now included in `app/`. Recovery checksums show the runtime files and 19,200-record index match the deployed assets. This update synchronizes the course repository; it does not claim to have redeployed the website or edited Innoslate.
