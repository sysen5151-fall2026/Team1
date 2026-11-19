# ADR 0003 Retrieval architecture selection

**Status** The design decision is proposed. The team still needs to approve its final choice. [PR 7](https://github.com/sysen5151-fall2026/Team1/pull/7) merged both tested implementations and their evidence into `main`. The merge commit is [d29c8f9](https://github.com/sysen5151-fall2026/Team1/commit/d29c8f9e15fafa3ef863d3c91342cc404761c932). The work starts from [Team1 main at e4e54e3](https://github.com/sysen5151-fall2026/Team1/commit/e4e54e34dc915f33dcec8ef45361e8af7a1b2490).

## Decision scope

The team needs to choose how P2 finds comparable listings. Both designs use the same snapshot, matching rules, sort order, evidence checks, disclosures, and price calculations.

The saved model contains a [baseline P2 diagram](https://cloud.innoslate.com/cornell/p/634/diagrams/asset/281104) and an [Alternative B diagram](https://cloud.innoslate.com/cornell/p/634/diagrams/asset/318619).

| Design | Implementation and work needed |
| --- | --- |
| A Direct scan | The app scans the active snapshot for each request. A is the current default. The team needs to check the rules and record origin when the matching rules or data release changes. |
| B Index lookup | The app builds make/model groups in memory at startup, after an accepted release, and after a reset. The lookup finds one group and uses the shared filters and sort. The code uses a direct scan if the index belongs to another snapshot. The team needs to check builds, release changes, steady-state time, and the old-index failure path. |

## Measures

The test ran on Windows x64 with Node.js 24.22.3 and an Intel Core i5-13600K. Both designs used the same 19,200-row snapshot. Both passed all eight output cases. The runner checked complete ordered IDs, shown records, counts, price ranges, and status against independent expected results.

The runner used 20 warm-up calls for each design and each case. It then used 100 timed calls for each design and each case. Each design has 800 timed calls. The runner switched between A-first and B-first on alternate rounds. It measured 40 index builds after 10 warm-up builds.

| Measure | A | B | Scope |
| --- | ---: | ---: | --- |
| Median ranked retrieval, ms | 0.46435 | 0.00280 | The timer starts with a prepared profile and stops when the full sorted match list returns. |
| P95 ranked retrieval, ms | 0.56540 | 0.00590 | The runner uses the nearest-rank method on the same samples. |
| Median index build, ms | The design has no index build. | 2.73970 | The runner measures each build on its own. |
| P95 index build, ms | The design has no index build. | 3.32060 | The value uses the same 40 build samples. |

The measured median difference is 0.46155 ms per retrieval. The simple time crossover is 2.73970 divided by 0.46155, or about 5.94 requests per build. This calculation assumes the same test conditions and compares build plus retrieval time. It leaves loading, input checks, price calculations, screen display, and memory outside its scope. The team still needs development and upkeep cost over the agreed period.

The [runner](../../scripts/benchmark_retrieval.cjs) saves the [summary](../evidence/retrieval-summary.json), [output checks](../evidence/retrieval-correctness.json), [raw retrieval samples](../evidence/retrieval-timings.csv), and [raw build samples](../evidence/index-build-timings.csv). The summary records the tested code and data checksums.

## Code and tests

The merged app uses the existing A route by default. The page option `?retrieval=indexed` enables B. The index option applies to buyer, seller, and comparison requests. The code keeps the index tied to the active snapshot and rebuilds it when the active release changes. The team still needs to approve which route its completed trade study selects.

The uploaded implementation passed all 39 checks. The original logic script contains 22 checks. The saved Node log contains 12 PMC2 tests and 5 Lurui tests. The uploaded branch was downloaded before merge. All 17 changed files matched the tested local files, and the checks passed on that copy. The [risk register](../risks.md) names the failure inputs and control evidence. The [test log](../evidence/candidate-test-results.tap) records the passed tests.

## Team decision record

| Item | Current team record |
| --- | --- |
| Design and approval date | The team will record its approved choice and date. |
| Criteria, weights, and value limits | The team will confirm its Section 1.3 inputs. |
| Cost and budget | The team will add the hours, rates, fees, period, and approved limit. |
| Sensitivity and reason | The team will record whether weight or cost changes alter the choice. |
| Implementation and merge | [PR 7](https://github.com/sysen5151-fall2026/Team1/pull/7) merged both tested paths at [d29c8f9](https://github.com/sysen5151-fall2026/Team1/commit/d29c8f9e15fafa3ef863d3c91342cc404761c932). The implementation change is [e4e4dde](https://github.com/sysen5151-fall2026/Team1/commit/e4e4dde8898b1694fb966b46107580c0f7101088). A is the existing default. The team still needs to record its approved selected setup. |

If the team selects A, the decision will record B's build, release-update, storage, and test work as the cost of the other design. If the team selects B, the decision will record A's full-snapshot scan and simpler release handling. The selected default in `app/app.js` must match the approved record. The team will check these links against the saved model during review.
