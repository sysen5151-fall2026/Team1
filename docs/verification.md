# CarFair verification record

## December 6 Chapter 13 integration tests

Branch `ch13-integration`: main `cc1f22d` merged with PR 8 `2c4c269`, plus the Chapter 13 buyer service, model adapter, output checker and contract fixes.

| Check | Command | Result | Evidence |
|---|---|---|---|
| Regression and integration | `npm test` | 22 logic checks and 66 Node tests passed (28 R3, 21 integration), Node 22.23.5, Linux x64 | [ch13-npm-test.txt](evidence/ch13-npm-test.txt) |
| Contract validity | `python3 -m openapi_spec_validator api-v1.yaml` | Fails on main (D-08); passes after the fix | [ch13-contract-validation.txt](evidence/ch13-contract-validation.txt) |
| Load over HTTP, 19,200 records | `npm run load` | 3,500 requests at concurrency 1, 10 and 50; 0 errors; Camry SE result correct on every cycle | [ch13-load.json](evidence/ch13-load.json) |
| Browser end to end | `python3 scripts/browser_ch13.py` | 5 of 5 cases in headless Chrome; rejected model text never displayed | [ch13-browser.json](evidence/ch13-browser.json) |
| Real language model, run 1 (checker v1) | `npm run real-model` | Apple M1 Pro, Ollama 0.40.21, qwen2.5:0.5b digest a8b0c515…: 20/20 accepted, but several sentences were wrong in meaning (D-12) | [run 1](evidence/ch13-real-model-run1.json) |
| Run 1 replayed with checker v2 | `npm run replay -- docs/evidence/ch13-real-model-run1.json` | 0/20 accepted: every wrong sentence rejected | [replay](evidence/ch13-real-model-run1-replay.json) |
| Real language model, run 2 (checker v2) | `npm run real-model` | Same Mac: 20/20 accepted; all five distinct sentences checked by hand as correct; model p50 343 ms, p95 439 ms | [run 2](evidence/ch13-real-model.json) |
| Fresh clone on a second machine | README steps | Linux ARM64, Node 22.23.5, commit d8003dc: 22 + 66 passed; replay 0/20; Camry SE over HTTP 44 matches | [clean machine](evidence/ch13-clean-machine.txt) |

The load and browser runs replace the model with a test double so that the outcomes are repeatable; the real-model run records actual model behaviour.

## November 22 R3 and V08 tests

This [review branch](https://github.com/sysen5151-fall2026/Team1/pull/8) checks how CarFair handles wrong records and a missing data source. The team still needs to review the branch, check the deployed app, and rate R3 again in the model. The [risk register](risks.md) lists those steps.

Each command below runs from the repository root. The first two checks use Node.js 18 or later. The V08 check also uses Playwright and Chrome.

| Check | Command | Test record |
| --- | --- | --- |
| Existing checks and R3 tests | `npm test` | [Results for all 67 checks](evidence/r3-integration-checks.txt) |
| Matching results and speed | `node scripts/benchmark_retrieval.cjs --guarded` | [Timing results](evidence/guarded-assessment-summary.json) and [individual times](evidence/guarded-assessment-timings.csv) |
| V08 outage notice | `node scripts/measure_v08.cjs` | [Browser settings and all 20 trials](evidence/v08-browser.json) |

### R3 checks before pricing

All 67 checks passed. The suite includes 22 original logic checks, 12 PMC2 tests, five Lurui tests from PR 7, and 28 R3 tests. The R3 tests use the same 14 cases for direct search and index search. One case removes the eleventh record from a set of 12 matches. The buyer sees the first ten records. The app uses all 12 prices to calculate the range. Both search methods caught the missing record and returned no price range. Other cases check the request, vehicle, data version, record order, duplicate IDs, and the year, mileage, and trim limits.

### Speed of the two search methods

Both search methods returned the expected results for all eight cases on the same 19,200 listings. The benchmark timed two steps. The first ended when the app returned the full list of matches in order. The second covered the full buyer check, from reading the buyer's inputs to returning the result. Each method ran 800 times for each step.

| Median time on the test computer | Direct search | Index search |
| --- | ---: | ---: |
| Ordered list of matches | 0.47370 ms | 0.00280 ms |
| Full buyer check | 1.26010 ms | 0.43735 ms |

### V08 time to the first visible notice

The V08 test used a 2020 Toyota Camry SE and simulated an outage on the local app. Each trial started with the listings already loaded. The test switched off the data source before the buyer submitted the form. The timer started at submission and stopped when Chrome 157 first drew the notice text inside the visible part of the page. Chrome's Element Timing API supplied that time. The [November 19 check](evidence/deployed_browser_r1.json) measured a different interval. Its 289 ms included the time the test tool took to capture the page after the click.

The test ran each search method five times at each screen size (1440 × 900 and 390 × 844). All 20 trials showed the retry notice in 9.1–11.9 ms. The limit was 10 seconds. The app showed no price range during any outage. When the test switched the source back on, the same car again had 44 matches and a range of $22,950–$27,000.

## November 3 PMC2 verification record

Executed November 3, 2026 (America/New_York), by Codex automated checks/browser interaction. Human team review is still to be performed. This is prototype evidence, not a signed requirement acceptance or a saved-model verification result.

## Reproducible checks

- `node scripts/verify_core.cjs`: **22/22 passed**. Full machine-readable output: [logic-checks.json](evidence/logic-checks.json).
- `node --test tests/pmc2.test.cjs`: **12/12 passed**. Full output: [pmc2-tests.tap](evidence/pmc2-tests.tap).
- Node.js 24.22.1; source/test SHA-256 hashes and UTC timestamp recorded in the logic result.
- Tests cover missing/invalid inputs; inclusive filter boundaries; exact Q1 context; hand-calculated quartiles; classification boundaries; buyer 0/2/3/>10 matches; separate candidate/source bindings; unavailable factors; seller threshold separation; rejection/retention/acceptance; schema/unique IDs and exact historical index checksum.
- A test named with a CE alias checks the explicitly stated local behavior only. It does not close every planned criterion of that CE requirement.

## Browser observations

| Scenario | Environment | Actual observation |
| --- | --- | --- |
| Default buyer | Existing deployed site in Chrome | 2020 Camry SE / 48,669 mi / $25,995: 44 matches, 10 shown, $22,950–$27,000; source/version/scope/condition disclosures visible |
| Saved A vs B | Existing deployed site in Chrome | A remains Camry SE; B Camry LE / 31,773 mi / $24,845: 25 matches, $22,800–$27,000; distinct request IDs; unavailable profile condition explicit |
| Source outage | Existing deployed site in Chrome | After source checkbox disabled: explanatory source-unavailable notice, no supported numerical range |
| Local startup and buyer | `http://127.0.0.1:8765/` in Chrome; Python 3.12.6 | Same default 44/10/$22,950–$27,000 result; 19,200 records load locally |
| Local seller | Local Chrome | Default seller recommendation: 44 matches, 10 shown, $22,950–$27,000; source/version/scope/condition and asking-price limitations visible |
| Local rejected publication | Local Chrome | Example with four approvals unchecked rejected with four reasons; active version unchanged (`bundled-2026-10-05`) |

A subsequent-query retention check is executed in the logic suite. Browser observations are direct walkthrough notes; they are not recordings of every individual CE fixture. Additional browser checks, if performed, are appended below.

## Source parity

All five runtime/interface files plus the data asset were byte-compared with the deployment observed on November 3; see [source-recovery.json](evidence/source-recovery.json). The deployed source ZIP is preserved at `app/downloads/CarFair_Source_and_README.zip` so the existing download link works locally. That ZIP is the recovered standalone November 2 bundle, not the entire updated course repository; use GitHub Download ZIP for the full PMC2 repository.

## Still not verified

Actual Innoslate relationship IDs, X02 destination, D10 control ports, tunnels, inherited CD routing, sequence diagrams, asynchronous out-of-order replies, complete original data preparation/licensing, authentic production approvals, durability, security, production performance, novice usability and seller comprehension. No original PDF result/status was edited to say these passed. The prior report's Not run entries remain historical; these code checks are supplemental evidence.
