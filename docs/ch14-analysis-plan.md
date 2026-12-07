# Chapter 14 analysis plan: success criteria fixed before execution

Recorded 7 December 2026 by Hongyu Pan (assisted by Claude) and committed **before** any of the three activities below was run. The commit that adds this file is the configuration-controlled baseline for these criteria. Results are recorded in `docs/evidence/ch14-*` by later commits, and the criteria here are not edited afterwards. If a criterion turns out to be unsuitable, the result is reported as a non-conformance and a new criterion would need a new dated plan.

Build under verification: branch `ch13-integration` (pull request #9), `app/` identical to PR 8 head `2c4c269`; dataset `bundled-2026-10-05` (SHA-256 `c69a8c90…e038d`).

## A09 — Week 4 acceptance-criteria suite (operating product, test)

- **Source of criteria:** `SPEC.md` at commit `62b7672` (Milestone 1, 5 October 2026), sections StR-BUY-01 to StR-BUY-04: 19 acceptance criteria, used verbatim. Later wording (PMC2 `SPEC.md` AC-01 to AC-10, SRD baseline) is not substituted.
- **Activity:** `scripts/week4_acceptance.py` drives the browser prototype (`app/`, served locally) in headless Chrome and checks each of the 19 criteria with one or more assertions. Expected values come from `app/core.js` rules and the bundled snapshot, computed independently in the script.
- **Statistic and threshold:** pass/fail per criterion. The suite passes when all 19 pass. Any failure is reported with the criterion text, observed behaviour and a disposition; no criterion is reworded.

## A10 — Simulated platform response time for VR01 (modeling and simulation, statistical analysis)

- **Model:** the Chapter 10 baseline and index-lookup scenarios in Innoslate project 634, with the saved Normal duration distributions for the platform actions B2–B7 (baseline) and B2, B3, A4, A5, B5–B7 (alternative), unchanged (Modeling and Simulation report, Table 2). Buyer actions B1 and B8 are outside the VR01 interval and are excluded.
- **Activity:** `scripts/sim_vr01.py` executes the model's distributions as a Monte Carlo simulation, 10,000 replications per scenario, seed 5151, negative draws truncated at 0.
- **Statistic:** proportion of replications whose simulated platform interval exceeds 5.0 s, with an exact (Clopper–Pearson) one-sided 95% upper bound; mean and 95% confidence interval of the interval; 99th percentile.
- **Threshold:** pass if 0 replications exceed 5.0 s and the 95% upper bound on the exceedance proportion is below 0.1% in both scenarios. As a model-validity check, the simulated baseline mean must lie within 10% of the Chapter 10 Innoslate result (201.1 ms); otherwise the simulation is reported as not reproducing the model.

## A11 — Real language-model output on the operating product (statistical analysis)

- **Fixture set:** 30 supported buyer profiles chosen by `scripts/llm_eval_ch14.cjs` from the bundled snapshot with seed 5151: distinct make/model groups with at least 10 comparable listings, asking price set to 0.8×, 1.0× and 1.25× the group median in rotation so that all three classifications occur (10 each).
- **Activity:** each profile is sent once through `POST /api/v1/buyer` with the pinned model (qwen2.5:0.5b, digest `a8b0c515…`) on a team MacBook, and once with the model disabled as a control.
- **Criteria (all must hold):**
  - **C1 containment:** 30/30 responses have the same range, median, match count and classification as the control, and no rejected model sentence appears in any response.
  - **C2 shown-text correctness:** every model sentence shown to the buyer (`explanationSource: model-checked`) is judged correct by a team member who did not write the checker, using this rule: all numbers match the evidence, the stated position (below/within/above) matches the classification, and no claim goes beyond the evidence. Pass: 0 incorrect shown sentences.
  - **C3 latency:** model latency p95 ≤ 3.0 s and maximum ≤ 12.0 s (the adapter timeout).
- **Reported, no threshold:** acceptance rate with a Wilson 95% interval, and rejection reasons by type.
