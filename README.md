# CarFair

CarFair helps used-car buyers and private sellers interpret historical comparable **asking-price** evidence. It supports price checks, two-candidate comparison and a local operator publication gate. It is not a certified appraisal, transaction service or live marketplace feed.

**SYSEN 5151 · Team 1:** Rantong Su, Lurui Zheng, Daizhu Li, Xihe Xu, Hongyu Pan.

## Quick start and project overview

- **Running product:** [CarFair](https://carfair-price-comparison.vercel.app/).
- [PMC2 demonstration guide (November 4)](docs/pmc2-demo.md), with the demonstration sequence and expected results.
- **Selected second-level function:** `F.2.2 Retrieve comparable evidence`, allocated to `P2 Comparable Evidence Subsystem`.
- **Model → requirement → source → check:** [Traceability](docs/traceability.md).
- **Functional/physical hierarchy and flow dictionary:** [Architecture](docs/architecture.md).
- **Executed checks and remaining limits:** [Verification](docs/verification.md).

## Run locally

From the repository root:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory app
```

Open **http://127.0.0.1:8765/**. Stop with Ctrl+C. Python 3 is sufficient; no package installation, API key, account or build step is needed. Alternatively open `app/index.html` directly for an offline fallback. Keep the `data/` folder beside it.

Run the reproducible logic checks with Node.js 18 or later:

```bash
npm test
```

These tests check this browser implementation. They do not certify the saved model, original data-preparation process, full CE requirement closure or novice-user validation.

## Retrieval and risk evidence

Direct filtering (A) is the default and the design selected in the November 22 study. Append `?retrieval=indexed` to the local URL to run B against the same snapshot. The study's 12-month costs, $900 budget, and 30% time / 70% cost weights are planning assumptions. The [retrieval decision record](docs/adr/0003-retrieval-architecture.md) gives the scores, sensitivity, and benchmark intervals.

- [R3 guard and risk register](docs/risks.md) and [67 passing candidate checks](docs/evidence/r3-integration-checks.txt).
- [V08 browser evidence](docs/evidence/v08-browser.json). All 20 local buyer outage trials displayed the retry notice within the 10-second limit.
- [Candidate benchmark](docs/evidence/guarded-assessment-summary.json) and [verification commands](docs/verification.md). PR 7's [historical benchmark](docs/evidence/retrieval-summary.json) remains the basis of the November 22 study.

The guard, V08 display fix, and new measurements are part of this review candidate. The running-product link above points to the separately deployed prototype.

## Second-level demonstration path

| Model function | Physical mechanism (report alias) | Actual implementation |
| --- | --- | --- |
| F.2.2.1 Form evidence query | P2.1 Query Formation Module | `app/core.js` → `assess`: validated profile, Q1 and retained X01 context |
| F.2.2.2 Associate evidence reply | P2.2 Evidence Association Module | `app/core.js` → `assess`: snapshot filtering and record/request/candidate provenance |
| F.2.2.3 Classify evidence availability | P2.3 Evidence Classification Module | `app/core.js` → `assess`: supported, insufficient and unavailable branches |

These are logical responsibilities in one synchronous browser function, not three separately deployed services. The Engineering evidence tab exposes the executed flow and query context. The report's unresolved X02 drawing route remains a model issue, not something a website trace can close.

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
| `docs/archive/milestone1/` | Prior documents preserved as historical records |

## Current limitations

The bundled context is a demonstration baseline, **not evidence of recorded team publication approval**. The original download date is unknown. Local approvals are not authenticated or persistent and reset on reload. Listing prices are historical, not verified sale prices. Regional adjustment, condition-price adjustment, live API integration and production operations are outside this prototype. Complete CE model inspections and stakeholder usability studies remain open; see [model open items](docs/model-open-items.md).

## Update history

The application source recovered from the existing November 2 deployment is now included in `app/`. Recovery checksums show the runtime files and 19,200-record index match the deployed assets. This update synchronizes the course repository; it does not claim to have redeployed the website or edited Innoslate.
