# CarFair product risk register

This register covers the browser app, the listing data, and both retrieval designs. R1 to R5 match the working report. R2 covers buyer input. GOV1 is an added product risk for data release review. GOV1 is a local register label outside the five-risk system list.

[PR 7](https://github.com/sysen5151-fall2026/Team1/pull/7) merged the implementations, risk record, and tests into `main` at [d29c8f9](https://github.com/sysen5151-fall2026/Team1/commit/d29c8f9e15fafa3ef863d3c91342cc404761c932). A is the existing default, and the indexed route is also available. The team still needs to approve the final design choice and risk ratings.

The team will set likelihood, impact, priority, and ownership using its Chapter 12 scales and matrix. R1 is the failure path tested below. The team still needs to confirm which risk ranks highest. The final report must link that risk to its control and passed failure test.

## Model links

The following links identify saved items in Team 1 project 634. The team will check the risk relationships and requirement traces in the saved model.

- The baseline uses [P2 Comparable Evidence Subsystem](https://cloud.innoslate.com/cornell/p/634/database/entity/281104), the [Used-Car Dataset](https://cloud.innoslate.com/cornell/p/634/database/entity/318623), and the [baseline asset diagram](https://cloud.innoslate.com/cornell/p/634/diagrams/asset/281104).
- B adds the [index lookup P2.4](https://cloud.innoslate.com/cornell/p/634/database/entity/318633), [index builder P2.5](https://cloud.innoslate.com/cornell/p/634/database/entity/318634), and [make/model index P2.6](https://cloud.innoslate.com/cornell/p/634/database/entity/318635). The [alternative asset diagram](https://cloud.innoslate.com/cornell/p/634/diagrams/asset/318619) shows these parts.
- B also uses [Candidate Records](https://cloud.innoslate.com/cornell/p/634/database/entity/318637), [Approved Dataset](https://cloud.innoslate.com/cornell/p/634/database/entity/318638), and [Index Update](https://cloud.innoslate.com/cornell/p/634/database/entity/318639).

## System risks

| ID | Condition and unwanted result | Type and project stage | Model and code trace | Built control and evidence | Likelihood / impact / priority |
| --- | --- | --- | --- | --- | --- |
| R1 | The listing source becomes unavailable. The buyer cannot get a supported price check. A numeric result could give the buyer an estimate without listing evidence. | The risk concerns availability during integration, testing, and use. | The report trace uses SR-O-004, StR-OPS-03, V08, F.2.2/P2.1 to P2.3, Q1/X01, and exception D09 through P5 to O4. The code uses `app/core.js` `assess` and `app/app.js` `run`, `renderAssessment`, and `clearResults`. | The fallback gives a retry notice and withholds the range. The source-off, empty-source, and recovery tests passed. The browser test below checked the visible result. | Pending / pending / pending |
| R2 | The buyer leaves out a required field or enters an invalid value. The app could stop the request or form the wrong query. | The risk concerns input quality during development and use. | The trace uses F.2.1/P1 and the buyer profile input. The code uses `app/core.js` `validateProfile` before it forms the query. | The code checks six required fields. Existing tests identify each missing field, reject negative mileage and a non-positive price, and accept zero mileage. | Pending / pending / pending |
| R3 | Incomplete or mismatched records enter the price step. The buyer could receive a range for the wrong request, candidate, or data release. | The risk concerns accuracy and record origin during design, integration, and testing. | The trace uses F.2.2/P2.2 to P2.3, I4/X02, D02, F.2.3/P3, CE-F01/F02/F03, CE-O04, and SRD 1.2.2 and 1.2.3. The code uses `app/core.js` `assess`. | The code keeps request, candidate, and release IDs with the shown records. A buyer range needs at least three matches. The tests check complete ordered IDs, shown records, and independently calculated price ranges. | Pending / pending / pending |
| R4 | The page misses an error notice or keeps an old price range. The buyer could treat missing or old evidence as a current result. | The risk concerns result display during integration, testing, and use. | The trace uses F.2.5/P5, D03/O2, D09/O4, SRD 1.2.8, and CE-O04. The code uses `app/app.js` `renderAssessment`, `disclosures`, and `clearResults`. | The page shows a notice when no range is available. The app clears earlier results when source availability changes. The browser failure test showed a notice and no range. The recovery test returned the original result. | Pending / pending / pending |
| R5 | B uses an index from an older snapshot after the active data changes. The app could miss records or use an old release. | The risk concerns data consistency during design, integration, and release testing. | The trace uses F.2.2/P2.2, P2.4, P2.5, P2.6, and the P6 to D10 to P2 release path. The code uses `buildMakeModelIndex`, `retrieveComparables`, and `assess` with `retrievalIndex`. | The index belongs to one snapshot. The code uses a direct scan when an index belongs to another snapshot. The passed old-index test returns the new IDs, range, and release origin. | Pending / pending / pending |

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

The app builds an assessment from listing evidence. The R1 fallback stops the numeric range when the source is unavailable. The app gives the buyer a reason and asks the buyer to retry. This fallback contains the effect of the outage. It lets the buyer distinguish an unavailable result from a supported range.

The `assess` function returns `source-unavailable`, `range: null`, zero matches, and a retry message when the source flag is off for a supported query. It also handles a valid national request with an empty snapshot. The display code shows the notice, and the source switch clears the earlier result. The buyer's entered asking price can still appear in the profile summary.

The browser test used a 2020 Toyota Camry SE, 48,669 miles, a $25,995 asking price, U.S. national scope, any fuel type, and unavailable condition information.

| Step | Expected behavior | Observed on the deployed prototype on November 19, 2026 |
| --- | --- | --- |
| The test ran the example with the listing source on. | The page should show the matching records and range. | The page showed 44 matches, 10 records, and a range of $22,950 to $27,000. |
| The test turned off **Listing source available** in **Engineering evidence** and ran the same request. | The page should show a source notice and no calculated range. The app should clear the earlier result. | The check passed. The page said the source was unavailable and asked the buyer to retry. The page showed no calculated range. |
| The test turned the source on and ran the unchanged request. | The app should return the same result for the same snapshot. | The check passed. The page again showed 44 matches, 10 records, and the $22,950 to $27,000 range. |

The browser runner recorded 289 ms from the click to the captured page state in one failure run. This value includes runner overhead. The formal V08 time check still needs its stated start event and first-visible-notice event. The browser switch test kept the data loaded and simulated a source outage.

The [browser record](evidence/deployed_browser_r1.json) saves the inputs, failure result, and recovery result. The candidate adds the empty-snapshot correction to the already deployed source-switch fallback. The [specification](../SPEC.md), [source record](evidence/source-recovery.json), and [model traceability](traceability.md) describe the source and trace limits.

## Passed code checks

The same five-test Lurui suite passed one test against the recovered source before the changes. It passed all five tests against the candidate. The suite checks the following cases.

| Test name in `tests/lurui.test.cjs` | Failure or boundary exercised | Expected result |
| --- | --- | --- |
| `SR-O-004 buyer source interruption suppresses price output and recovers` | The source flag changes from on to off and back to on. | The failure has no range, classification, or matches. The recovery result agrees with the first result and uses the new request ID. |
| `SR-O-004 a valid buyer request with no source records receives an outage notice` | The snapshot contains no records. | The app returns source-unavailable, a retry notice, and no range. The trace reaches O4. |
| `C1 direct and indexed retrieval match the independently ordered full result sets` | The inputs change case, spaces, fuel filters, and model coverage. The records include year and mileage limits. | Both paths return the expected full IDs in the same order. |
| `C1 direct and indexed buyer assessments preserve visible records, range, and exceptions` | The cases include supported output, one or zero matches, and unsupported scope. | Both paths return the expected shown IDs, range, and status. |
| `P2.4 an index for the prior release cannot supply stale evidence to a new release` | The query receives an index from an older release. | The result agrees with a fresh scan and contains only new record and release IDs. |

The candidate passed 39 checks in total. The original logic script passed 22 checks. The Node test log contains 12 PMC2 tests and 5 Lurui tests. The code tests check the fixed-rule result. The browser record checks the visible outage and recovery states.

The team can run `node scripts/verify_core.cjs` and `node --test tests/pmc2.test.cjs tests/lurui.test.cjs`. The saved results are [candidate logic checks](evidence/candidate-logic-checks.json) and the [candidate test log](evidence/candidate-test-results.tap). The [measurement summary](evidence/retrieval-summary.json) records the tested code and data checksums.

## Team risk decision

| Required team record | Current state |
| --- | --- |
| Likelihood and impact scales | The team will confirm the Chapter 12 definitions and common time period. |
| Ratings and highest risk | The team will assign ratings and select the highest risk from its matrix. |
| Control linked to the highest risk | R1 has a built and tested fallback. The final top-risk record still needs the team's chosen risk ID. |
| Remaining risk and owner | The team will record the remaining risk, owner, and review dates. |
| Implementation and merge | [PR 7](https://github.com/sysen5151-fall2026/Team1/pull/7) merged the tested implementation at [d29c8f9](https://github.com/sysen5151-fall2026/Team1/commit/d29c8f9e15fafa3ef863d3c91342cc404761c932). The implementation change is [e4e4dde](https://github.com/sysen5151-fall2026/Team1/commit/e4e4dde8898b1694fb966b46107580c0f7101088). The team still needs to confirm its selected design and risk decisions. |
