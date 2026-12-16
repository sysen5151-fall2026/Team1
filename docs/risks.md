# CarFair product risk register

**13 December 2026 review (Final Report, Chapter 9, Tables 75–79).** After the evidence guard merged in PR #9, the team reduced R3 likelihood from 3 to 2. Impact stayed at 4, so the score fell from 12 to 8, tied with R5. R3 remains open because the guard and retrieval code share matching rules. The REST buyer service checks model output and falls back to a deterministic explanation if the model is unavailable or its output fails validation.

## Historical register — 22 November 2026

The branch descriptions, original scores and browser-only AI notes below describe the earlier design.

The report lists five risks for the app and its listing data. R1 covers a lost data source. R2 covers missing or invalid buyer input. R3 covers records that reach the price calculation with missing or wrong details. R4 covers missing notices or old results on the screen. R5 covers an index that points to an old data release. This register also uses GOV1 to track the operator's review of a new release.

The November 22 report gives R3 the highest score, 12 (yellow). R5 scores 8. R1, R2 and R4 each score 4. The team plans to rate R3 again after it reviews the new checks. PR 7 added the source-outage check and both ways to find listings. The current branch adds the R3 check and measures how soon buyers can see an outage notice. [November 22 report, Tables 9–11](https://github.com/sysen5151-fall2026/Team1/commit/668a51a022c00c313edf8b78f7dc6d932f98b83c) · [PR 7](https://github.com/sysen5151-fall2026/Team1/pull/7)

## Model links

The following links identify saved items in Team 1 project 634. The team will check the risk relationships and requirement traces in the saved model.

- The baseline uses [P2 Comparable Evidence Subsystem](https://cloud.innoslate.com/cornell/p/634/database/entity/281104), the [Used-Car Dataset](https://cloud.innoslate.com/cornell/p/634/database/entity/318623), and the [baseline asset diagram](https://cloud.innoslate.com/cornell/p/634/diagrams/asset/281104).
- B adds the [index lookup P2.4](https://cloud.innoslate.com/cornell/p/634/database/entity/318633), [index builder P2.5](https://cloud.innoslate.com/cornell/p/634/database/entity/318634), and [make/model index P2.6](https://cloud.innoslate.com/cornell/p/634/database/entity/318635). The [alternative asset diagram](https://cloud.innoslate.com/cornell/p/634/diagrams/asset/318619) shows these parts.
- B also uses [Candidate Records](https://cloud.innoslate.com/cornell/p/634/database/entity/318637), [Approved Dataset](https://cloud.innoslate.com/cornell/p/634/database/entity/318638), and [Index Update](https://cloud.innoslate.com/cornell/p/634/database/entity/318639).

## System risks

| ID | Condition and unwanted result | Type and project stage | Model and code trace | Built control and evidence | Likelihood / impact / priority |
| --- | --- | --- | --- | --- | --- |
| R1 | The listing source becomes unavailable. The buyer cannot get a supported price check. A numeric result could give the buyer an estimate without listing evidence. | The risk concerns availability during integration, testing, and use. | The report trace uses SR-O-004, StR-OPS-03, V08, F.2.2/P2.1 to P2.3, Q1/X01, and exception D09 through P5 to O4. The code uses `app/core.js` `assess` and `app/app.js` `run`, `renderAssessment`, and `clearResults`. | The app withholds the range and asks the buyer to retry. Tests covered a source outage, an empty snapshot and recovery. The browser test also checked what the buyer saw. | 1 / 4 / 4 (green) |
| R2 | The buyer leaves out a required field or enters an invalid value. The app could stop the request or form the wrong query. | The risk concerns input quality during development and use. | The trace uses F.2.1/P1 and the buyer profile input. The code uses `app/core.js` `validateProfile` before it forms the query. | The app checks all six required fields. Tests covered each missing field. The app rejected negative mileage and prices of zero or less. It accepted zero mileage. | 2 / 2 / 4 (green) |
| R3 | Incomplete or mismatched records enter the price step. The buyer could receive a range for the wrong request, candidate, or data release. | The risk concerns accuracy and record origin during design, integration, and testing. | The trace uses F.2.2/P2.2 to P2.3, I4/X02, D02, F.2.3/P3, CE-F01/F02/F03, CE-O04, and SRD 1.2.2 and 1.2.3. The code uses `app/core.js` `assess`. | The app checks the request ID, candidate ID and data version. It checks each matched listing before it calculates the range. If a record fails, the app shows a retry notice and withholds the range. | 3 / 4 / 12 (yellow) |
| R4 | The page misses an error notice or keeps an old price range. The buyer could treat missing or old evidence as a current result. | The risk concerns result display during integration, testing, and use. | The trace uses F.2.5/P5, D03/O2, D09/O4, SRD 1.2.8, and CE-O04. The code uses `app/app.js` `renderAssessment`, `disclosures`, and `clearResults`. | The app clears the old result when the source changes. The browser test showed a retry notice during the outage. The page showed the original range when the source returned. | 1 / 4 / 4 (green) |
| R5 | B uses an index from an older snapshot after the active data changes. The app could miss records or use an old release. | The risk concerns data consistency during design, integration, and release testing. | The trace uses F.2.2/P2.2, P2.4, P2.5, P2.6, and the P6 to D10 to P2 release path. The code uses `buildMakeModelIndex`, `retrieveComparables`, and `assess` with `retrievalIndex`. | Each index belongs to one snapshot. If the app receives an index from an older release, it scans the current snapshot. The test returned the new listing IDs, price range and release ID. | 2 / 4 / 8 (yellow) |

## Other product risk

| ID | Condition and result | Model and code trace | Built control and evidence | Likelihood / impact / priority |
| --- | --- | --- | --- | --- |
| GOV1 | An operator submits a release with missing reviews, wrong metadata, or invalid records. The next query could use data with the wrong scope or release. | The trace uses F.2.6/P6, D10 to P2, D11 through P5 to O5, CE-N02, and SRD 1.1.3, 1.2.4, and 1.4.2. The code uses `validateRecords`, `decidePublication`, `publish`, and `importSnapshot`. | The local release gate checks records, eight metadata fields, and four recorded reviews. A rejected release keeps the active snapshot. Tests cover missing fields, missing reviews, rejection, and acceptance with new record origin. The operator still needs to check the truth of the license, scope, and quality claims. | Pending / pending / pending |

## AI risk checks

The assignment requires the product register to cover AI-related risks. The current app uses fixed JavaScript rules over saved listings in the browser. Its price check has no AI model call, prompt, model SDK, or AI response parser. The table records the current exposure and the checks needed if the team adds an AI service.

| AI risk topic | Current use and model trace | Control to check if an AI service is added |
| --- | --- | --- |
| Correct-looking but wrong model output | The app calculates its range from matched listing prices. R3 covers the related risk of wrong evidence at F.2.2 to F.2.3/D02. | The added output must agree with checked records and independent calculations. The app should withhold output that fails this check. |
| Model outage or delay | The app has no model endpoint. R1 covers unavailable listing data at P2.1 to P2.3 and D09/O4. | The app would need a time limit, a clear notice, and a fallback to its checked fixed-rule path. A test would need to force timeout and recovery. |
| Untrusted text entering a prompt | The app accepts buyer and seller notes and local JSON imports. P1 checks profile fields, and P6 checks imported records. The app sends no text to an AI prompt. | The new service would need to treat user text as data. The app would need to check returned content before it shows or uses it. |
| Changed model response format | The app has no AI response parser. GOV1 covers record schema checks at P6, and R3 covers the downstream use. | The app would need a named response version and schema checks. A test would need to send an unexpected response and check the fallback. |
| Unsupported model dependencies | The app uses HTML, CSS, JavaScript, and the listing snapshot. Browser support and data access are its current dependencies. | The team would need to record model and SDK versions, follow their support dates, and test an update or rollback. |
| Unintended data transfer | Profile values and local imports stay in the browser in the current app. The Evidence workspace can save JSON with profile values. P1, P6, and export mark the relevant boundaries. | The team would need to list the fields sent to the remote service, remove unnecessary values, and verify the destination. The user should review the local evidence file before sharing it. |

## R1 fallback and failure test

A buyer needs listing data to get a price range. When a valid U.S. buyer request has no source data, `assess` returns `source-unavailable`, zero matches and a null range. The app clears the old result and asks the buyer to try again. The profile can still show the asking price the buyer entered.

The November 19 browser test used the deployed app. The buyer entered a 2020 Toyota Camry SE with 48,669 miles and a $25,995 asking price. The request covered the U.S., allowed any fuel type and left the condition unknown. The test used the same request in all three steps.

| Step in the deployed app | What the test expected | What the buyer saw |
| --- | --- | --- |
| The test ran the request with the source on. | The app should show a range and the listings that support it. | The app found 44 matches, showed 10 listings and gave a range of $22,950 to $27,000. |
| The test turned off **Listing source available** in **Engineering evidence** and ran the request again. | The app should clear the old range and explain the outage. | The app removed the range and asked the buyer to try again when the source returned. |
| The test turned the source back on and ran the request once more. | The same data should give the same result. | The app again found 44 matches, showed 10 listings and gave the same range. |

The browser had already loaded the listings. The switch let the test simulate an outage. In one run, the test tool took 289 ms from the click until it captured the page. That interval included the tool's own work. V08 below uses the time when the notice first appears on screen. [November 19 browser record](evidence/deployed_browser_r1.json) · [Specification](../SPEC.md) · [Data source record](evidence/source-recovery.json) · [Model links](traceability.md)

## V08 first visible notice

V08 asks how long a buyer waits to see the outage notice. The review version scrolls the notice into view when it falls below the visible part of the page. The local Chrome test loaded the listings and switched the source off before the buyer submitted the form. The clock started when the buyer submitted the request. It stopped when Chrome first drew the retry text inside the visible part of the page.

The test used two window sizes, 1440 × 900 and 390 × 844. It ran five trials per size for each retrieval route. In all 20 trials, the notice appeared 9.1 to 11.9 ms after submission. The limit was 10 seconds. Each outage cleared the price range. Each recovery restored the original 44 matches and the $22,950 to $27,000 range. The team still needs to check the deployed version and review the result in the model. [V08 browser record](evidence/v08-browser.json) · [Verification method](verification.md)

## Historical PR 7 checks

The browser test showed what the buyer saw. Lurui's five code tests also checked the records behind each result. The original code passed one of these five tests. The PR 7 version passed all five.

| Test name in `tests/lurui.test.cjs` | What the test changed | Expected result |
| --- | --- | --- |
| `SR-O-004 buyer source interruption suppresses price output and recovers` | The test turned the source off and on again. | The app returned no range, price classification or matches during the outage. After recovery, the app returned the first range and linked each listing to the new request ID. |
| `SR-O-004 a valid buyer request with no source records receives an outage notice` | The test gave a valid buyer request an empty snapshot. | The app returned `source-unavailable` and a retry notice. It withheld the range and recorded the notice at O4. |
| `C1 direct and indexed retrieval match the independently ordered full result sets` | The test changed upper- and lowercase letters, spaces, fuel and model. Its listings included the year and mileage limits. | Both routes returned every expected listing ID in the expected order. |
| `C1 direct and indexed buyer assessments preserve visible records, range, and exceptions` | The test covered a supported request, one match, zero matches and a region outside the U.S. scope. | Both routes returned the expected status, displayed IDs and range for each case. |
| `P2.4 an index for the prior release cannot supply stale evidence to a new release` | The test gave the new snapshot an index built from older data. | The app scanned the new snapshot. It returned the new listing IDs, the new release ID and the same range as a fresh scan. |

PR 7 passed 39 checks. The logic script ran 22 checks. Node ran 12 PMC2 tests and Lurui's five tests. The team can repeat these checks with `node scripts/verify_core.cjs` and `node --test tests/pmc2.test.cjs tests/lurui.test.cjs`. The benchmark records the code and data checksums for that run. [Logic results](evidence/candidate-logic-checks.json) · [Node test log](evidence/candidate-test-results.tap) · [Benchmark record](evidence/retrieval-summary.json)

## R3 guard and failure-path evidence

PR 7 checked that both routes could find the right listings. R3 also checks the records each route hands to the price calculation. The review branch starts from main commit `395b1b4`. Both direct filtering and index lookup use the same R3 check. [Starting commit](https://github.com/sysen5151-fall2026/Team1/commit/395b1b4878d5c791377c18e578ca1ad80934736f)

Before the app calculates a range, `guardEvidencePackage` checks the request ID, the candidate ID for the vehicle and the active data version. The function scans the active snapshot again and compares the two lists. It checks the number and order of listings. For each listing, it checks the ID, make, model, year, mileage, price and fuel type. It also rejects blank or repeated IDs and missing or invalid prices.

If a check fails, the app returns `evidence-mismatch`. It reports zero matches, withholds the price range and leaves the price classification blank. The app records the retry notice on the D09 to O4 path. The comparison page also stops when either vehicle fails this check.

Lurui's tests cover 14 cases on each route. One test uses 12 valid listings and expects a range of $12,750 to $18,250. Other tests change the request, candidate or release ID, remove or reorder records, change a price or remove the whole list. One test removes the eleventh listing. The screen only shows the first 10, but the app uses every match to calculate the range. Both routes detect the missing listing and withhold the range. Only the test code introduces these changes. The buyer page has no control for them.

Action 4 checks the matching limits and the source records. Its sample vehicle is a 2020 Sedan SE with 45,000 miles. The test includes listings at the two-year and 30,000-mile limits. It also tries 2017, 2023, 14,999 miles, 75,001 miles and a different trim. Both routes keep the same five eligible listings. They return a range of $15,000 to $25,000. Separate cases check a repeated ID, a blank ID and a missing price in the source data. All 28 R3 cases passed. The earlier 39 checks also passed, for a total of 67. [R3 test cases](../tests/r3_guard.test.cjs) · [67-check run](evidence/r3-integration-checks.txt) · [Timing results](evidence/guarded-assessment-summary.json)

| Risk monitoring item | Evidence and responsibility |
| --- | --- |
| Current R3 rating | Table 9 gives R3 a likelihood of 3 (Medium) and an impact of 4 (Serious). Its score is 12 (yellow). Innoslate project 634 uses Risk 319876 for R3. [Innoslate risk record](https://cloud.innoslate.com/cornell/p/634/database/entity/319876) |
| Integration check | Lurui checks the release ID and the app's response to wrong records. Lurui blocks a change if the app shows a range for those records or fails to show the notice. |
| Remaining risk | The check compares the returned records with the active snapshot. A wrong price in the source can still pass if both copies contain that same price. The report leaves the new risk score open until the team reviews Actions 3 and 4. |
| Next rating | Xihe maintains the Innoslate record. After the team reviews the change, Xihe updates the rating, Table 9 and the matrix in Figure 4. Table 11 calls for a weekly review and another review when a linked component, rule or dataset changes. |
