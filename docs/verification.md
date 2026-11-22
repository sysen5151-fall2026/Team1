# CarFair verification record

## November 22 R3 review candidate

Run these commands from the repository root. The regression checks and benchmark use Node.js 18 or later. The optional V08 measurement also requires Playwright and Chrome.

| Check | Reproduce | Outcome and evidence |
| --- | --- | --- |
| Logic and regression tests | `npm test` | 67/67 passed: 22 original logic checks, 12 PMC2 tests, five PR 7 Lurui tests, and 28 R3 tests (14 per route). [Test output](evidence/r3-integration-checks.txt) |
| A/B correctness and timing | `node scripts/benchmark_retrieval.cjs --guarded` | 8/8 expected outputs per route. The runner records ranked retrieval and complete buyer assessment separately, with 800 samples per route and interval. [Summary](evidence/guarded-assessment-summary.json) · [Raw samples](evidence/guarded-assessment-timings.csv) |
| V08 buyer source-failure timing | `node scripts/measure_v08.cjs` | 20/20 trials within 10,000 ms. Elapsed time was 9.1–11.9 ms in local headless Chrome 157. [Browser record, raw trials and hashes](evidence/v08-browser.json) |

**V08 timing method.** Before each trial, disable the source for an in-scope buyer request. Start the timer at buyer-form submission. Stop at Chrome's Element Timing `renderTime` for the new notice text intersecting the viewport. The test repeats five times per combination of direct/indexed retrieval and desktop (1440 × 900) or narrow (390 × 844) viewport. Every outage produced a retry notice and no price range. Re-enabling the source restored 44 matches and the $22,950–$27,000 range. The measurement covers the local prototype with the data loaded and the outage simulated. The [November 19 browser check](evidence/deployed_browser_r1.json) separately recorded 289 ms from click to captured state.

**R3 review.** The 28 tests exercise both routes, including the identity and pricing-record checks, year/mileage/trim boundaries, duplicate listing IDs, and a damaged record outside the displayed ten. Review and merge of the candidate, live deployment verification, and a post-mitigation model rating remain open. [Risk register](risks.md)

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
