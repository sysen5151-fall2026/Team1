# ADR 0003 Retrieval architecture selection

**Study decision, November 22, 2026.** The system analysis selects A, direct filtering, for its 12-month planning scenario. A is already the app default. The report records the design choice and the assumptions used to make it. It leaves confirmation of the engineering judgments and sponsor budget open. [Hongyu Pan's report, §1.3.2 and Table 6](https://github.com/sysen5151-fall2026/Team1/commit/668a51a022c00c313edf8b78f7dc6d932f98b83c)

## Alternatives

The saved model contains a [baseline P2 diagram](https://cloud.innoslate.com/cornell/p/634/diagrams/asset/281104) and an [Alternative B diagram](https://cloud.innoslate.com/cornell/p/634/diagrams/asset/318619).

| Design | Implementation and work needed |
| --- | --- |
| A Direct scan | The app scans the active snapshot for each request. A is the current default. The team needs to check the rules and record origin when the matching rules or data release changes. |
| B Index lookup | The app builds make/model groups in memory at startup, after an accepted release, and after a reset. The lookup finds one group and uses the shared filters and sort. The code uses a direct scan if the index belongs to another snapshot. The team needs to check builds, release changes, steady-state time, and the old-index failure path. |

## Decision and assumptions

Both designs must pass all eight agreed output cases and fit the $900 scenario budget before scoring. The analysis gives retrieval time 30% of the score and prospective cost 70%. Time value falls linearly from 1 at 0 ms to 0 at 1 ms. Cost value falls linearly from 1 at $0 to 0 at $1,000. Values are clipped to [0, 1].

| Report input or result | A, direct scan | B, index lookup |
| --- | ---: | ---: |
| Correctness gate | 8/8 | 8/8 |
| Future verification and upkeep | 4 + 6 hours | 8 + 12 hours |
| Estimated 12-month cost at $30/hour | $300 | $600 |
| Margin to $900 scenario budget | $600 | $300 |
| Historical median ranked retrieval | 0.46435 ms | 0.00280 ms |
| Weighted value in the report | 0.65070 | 0.57916 |

The study assumes no additional hosting or storage charges and excludes development already completed. The chosen hours, rate, budget, value limits, and weights are planning inputs. The report records neither a sponsor allocation nor a team vote on these inputs.

B retrieves records faster. At base costs, B overtakes A above a 39.39% time weight. When both costs move down or up by 20%, the break-even time weight moves to 34.21% or 43.82%, respectively. The team can revisit the choice if its priorities or expected costs change. [Report Tables 5A, 5B and 6](https://github.com/sysen5151-fall2026/Team1/commit/668a51a022c00c313edf8b78f7dc6d932f98b83c)

## Historical retrieval measurements

The test ran on Windows x64 with Node.js 24.22.3 and an Intel Core i5-13600K. Both designs used the same 19,200-row snapshot. Both passed all eight output cases. The runner checked complete ordered IDs, shown records, counts, price ranges, and status against independent expected results.

The runner used 20 warm-up calls for each design and each case. It then used 100 timed calls for each design and each case. Each design has 800 timed calls. The runner switched between A-first and B-first on alternate rounds. It measured 40 index builds after 10 warm-up builds.

| Measure | A | B | Scope |
| --- | ---: | ---: | --- |
| Median ranked retrieval, ms | 0.46435 | 0.00280 | The timer starts with a prepared profile and stops when the full sorted match list returns. |
| P95 ranked retrieval, ms | 0.56540 | 0.00590 | The runner uses the nearest-rank method on the same samples. |
| Median index build, ms | The design has no index build. | 2.73970 | The runner measures each build on its own. |
| P95 index build, ms | The design has no index build. | 3.32060 | The value uses the same 40 build samples. |

At the historical medians, 2.73970 ms to build the index divided by 0.46155 ms saved per retrieval gives about six queries per build. The calculation covers index construction and ranked retrieval. The historical [summary](../evidence/retrieval-summary.json), [eight expected outputs](../evidence/retrieval-correctness.json), [retrieval samples](../evidence/retrieval-timings.csv), and [index-build samples](../evidence/index-build-timings.csv) preserve the benchmark used in the report.

## R3 candidate measurements

The candidate uses the same 19,200 historical records and the same eight profiles. Both routes passed 8/8 output checks. The runner collected 800 samples per route for each interval. One out-of-scope profile exits before the guard. For the seven profiles that reach it, the runner also reports 700 samples per route.

| Candidate interval | A median / P95 (ms) | B median / P95 (ms) |
| --- | ---: | ---: |
| Ranked retrieval, same interval as the report | 0.47370 / 0.56760 | 0.00280 / 0.00590 |
| Complete buyer assessment, eight profiles | 1.26010 / 1.47280 | 0.43735 / 0.55370 |
| Complete assessment, seven profiles that reach the guard | 1.28385 / 1.48980 | 0.44390 / 0.55670 |

Applying the report's formula and costs to the new ranked-retrieval medians gives 0.64789 for A and 0.57916 for B. B overtakes A above approximately 38.92% time weight. The complete-assessment interval includes validation, retrieval, the independent R3 check when reached, and the returned result. Browser rendering and index construction are outside this interval. The report uses ranked retrieval for its time criterion. [Candidate summary](../evidence/guarded-assessment-summary.json) · [Raw samples](../evidence/guarded-assessment-timings.csv)

## Implementation and review status

[PR 7](https://github.com/sysen5151-fall2026/Team1/pull/7) merged both retrieval designs and their original 39 checks into `main` at [d29c8f9](https://github.com/sysen5151-fall2026/Team1/commit/d29c8f9e15fafa3ef863d3c91342cc404761c932). Buyer, seller, and comparison requests use A by default. The page option `?retrieval=indexed` enables B.

The R3 changes in this review candidate build on [395b1b4](https://github.com/sysen5151-fall2026/Team1/commit/395b1b4878d5c791377c18e578ca1ad80934736f). The candidate passed 67 checks. Merge, live deployment, and any post-mitigation risk rating are separate review steps. [Risk register](../risks.md) · [Candidate test results](../evidence/r3-integration-checks.txt)
