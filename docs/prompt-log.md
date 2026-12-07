# AI Assistance and Human Review Log

## Entry 001: Chapters 1–2 Repository Documentation

### Date

2026-09-20.

### Tool

OpenAI Codex conversational assistance.

GitHub Copilot also suggested commit messages and descriptions.

### Request Summary

Help prepare the CarFair repository documentation for
Chapters 1–2 and explain the GitHub editing, branching,
and pull-request workflow.

### Materials Referenced

- SYSEN 5151 Innoslate Lab Manual.
- The team's CarFair report and supplied model descriptions.
- User-provided GitHub screenshots and PDF exports.

### Assistance Provided

The assistant provided documentation drafts, consistency
suggestions, and GitHub instructions for:

- README.md
- SPEC.md
- docs/context.md
- docs/environment.md
- docs/adr/0001-initial-toolchain.md
- docs/user-story-map.md
- docs/walking-skeleton.md
- docs/prompt-log.md

The assistant also helped locate documentation in commit
21ed093 after the original working branch became unavailable,
and explained how to recover it through a new branch.

### Human Actions and Review Status

Repository editor: GitHub user lz668-zlr.

The repository editor entered documentation through the
GitHub web interface and provided screenshots for feedback.

The recovered documentation is now present on main,
as shown in the supplied repository screenshot.

A complete independent check against the final report and
live Innoslate model has not been documented.

No independent teammate approval is claimed in this record.

### Revisions Incorporated

- Standardized the data-source name as Used-Car Dataset.
- Updated UC.1 to Price Check and Candidate Comparison.
- Included candidate-comparison steps.
- Described the seller output as a listing-price recommendation.
- Distinguished intended capabilities from implemented software.
- Recorded unselected tools and unfinished implementation honestly.

These revisions were proposed by the assistant and entered
by the repository editor.

### Limitations

The assistant assessed repository state through supplied
screenshots and PDF exports.

No application code was produced or executed during this
documentation workflow.

The live Innoslate model and team development environments
were not independently verified.

### Remaining Work

- Check documentation against the final report and model.
- Select the implementation toolchain and complete the ADR.
- Record actual tools and versions.
- Map implementation components to the model.
- Implement and run the walking skeleton.
- Record startup instructions and observed results.
- Verify repository access and branch-protection settings.

### Current Status

The recovered documentation has been added to main.

Model-consistency review, toolchain selection, application
implementation, and execution verification remain pending.

## Entry 002: Milestone 1 Documentation Update

### Date

2026-10-05.

### Tool

OpenAI Codex.

### Request Summary

Assist with updating the CarFair repository documentation
for Milestone 1 using the assignment criteria, existing
project documents, and deployed application.

### Materials Referenced

- Milestone 1 review criteria and submission instructions.
- Existing CarFair repository documentation.
- Team-provided GitHub screenshots.
- The deployed CarFair application:
  https://carfair-price-comparison.vercel.app/

### Assistance Provided

The assistant drafted updates for:

- README.md.
- SPEC.md.
- docs/traceability.md.
- docs/walking-skeleton.md.
- docs/data-provenance.md.
- docs/prompt-log.md.

The updates focused on system scope, the selected UC.1
workflow, proposed acceptance criteria, model-to-product
traceability, demonstration steps, and data limitations.

The assistant also explained where to place these files
in the repository.

### Demonstration Check

The assistant tested the deployed application using:

- 2020 Toyota Camry SE.
- 45,000 miles.
- Asking price of $25,000.

The application displayed an estimated range of
$23,000–$27,400, a Within fair range assessment,
and comparable listings.

The two-vehicle comparison also displayed a result.

This was a basic workflow check, not an independent
verification of the pricing method or dataset.

### Human Actions and Review

The repository editor supplied the existing documents
and used the GitHub web interface to update files.

Provided screenshots confirmed updates to README.md
and SPEC.md on main.

Final review against the team's approved MBSE model
and application source remains to be completed.

### Limitations and Follow-Up

- Confirm requirement wording and identifiers against the model.
- Add actual source-file references to the traceability documentation.
- Verify data preparation and local startup instructions.
- Complete the acceptance checks described in SPEC.md.

No application source code was generated or modified
during this documentation session.

## Future Entries

Add subsequent AI-assisted work, affected files,
human revisions, and verification results as they occur.


## 2026-11-03 — PMC2 repository synchronization and demonstration preparation

User request: carefully review the two supplied CarFair reports, inspect the open Team1 GitHub repository and complete the needed repository material for the November 4 demonstration. The user authorized implementation. This is a paraphrased request summary, not a verbatim prompt transcript.

Materials inspected: supplied SRD and Design Definition PDFs (including model figures and requirement tables); Team1 main and available branch trees; current deployed CarFair pages and their linked source ZIP; existing repository data and documentation.

Assistance: recovered the already-deployed HTML/CSS/JavaScript into `app/`; retained unchanged dataset; matched file hashes to deployment; adapted the recovered 22-check script to repository layout; added 12 boundary/provenance tests; rewrote current README/SPEC/context/environment/traceability/provenance/story/demo documents; preserved prior milestone documents; included unchanged model reference pages and explicit open model findings. No new market data, historical source-download date or approval was invented.

Verification performed by the assistant: 34 logic tests passed under Node 24.22.1; browser checks of deployed buyer, comparison and source outage; local startup/buyer/seller/publication rejection. Detailed evidence and boundaries are in `docs/verification.md` and `docs/evidence/`. No participant study or Innoslate repair was performed.

Human review: the user authorized the task. Final team review/rehearsal and saved model checks remain to be completed; they are not described as already done. Runtime answers are calculated from records, not generated by an AI valuation model. The deployed runtime was recovered as existing work, not attributed as newly authored code by this session.

## 2026-11-03 — Presentation documentation refinement

At the user’s request, revised the demonstration guide into a concise English team runbook and removed the obsolete personal-guide link. Personal rehearsal notes are excluded from the current repository. Application code and verification results are unchanged.


## Chapters 11 and 12 development assistance

| Field | Record |
| --- | --- |
| Date | 2026-11-19 |
| Specification | CarFair team draft Sections 1.2.2 and 2.1–2.6, Chapter 10 trace for SR-O-004 and V08, and the public prototype's `SPEC.md` and methods page. |
| Implementation prompt summary | Compare the deployed direct snapshot filter against an optional prebuilt make-and-model index. Share the filter, ranking and price computation. Bind each index to its source release. Preserve the direct path and prevent a numeric buyer result when source evidence is unavailable. |
| Separate verification prompt summary | Derive tests from the requirements before implementing. Assert independent expected full ordered IDs, shown records and assessed ranges. Force source unavailable and empty data, recover with the same valid profile, and check stale indexes against a new release. Measure both alternatives over the same published data and prepared requests. |
| Human review | Pending team review, selection and repository integration. |

The requirement-derived test file initially passed 1 of 5 tests against the downloaded implementation. The outage flag worked. An empty source was classified as out of scope and the index APIs were absent. After implementation, all five tests passed. Actual source availability at browser startup is also checked by the app's missing-data banner and disabled submit controls. The tests exercise the callable assessment engine.

The candidate keeps the direct route as the default. The browser's `retrieval=indexed` query option uses the indexed engine with the current active snapshot. A previously created index cannot supply records for a new snapshot. The same eligibility, filters, tie-break rules and evidence rendering apply across both alternatives. Team scoring, trade rationale, and approval are recorded by the team.

## November 22 R3 integration and V08 measurement

AI-assisted work started with Hongyu Pan's main-based R3 patch and the recorded decision workbook. The integration added duplicate-ID and record-boundary checks, tested both retrieval routes, and measured buyer submission to the first visible outage notice. That browser test found the notice below the desktop viewport. A scoped scroll fixed the display issue. The [verification record](verification.md) links the executed tests and raw measurements. Team review of the implementation and residual risk rating is pending in [PR 8](https://github.com/sysen5151-fall2026/Team1/pull/8).

## 4 December 2026 — Chapter 13 buyer REST and model package (as supplied)

Lurui Zheng supplied `integration/` (buyer page, Node.js REST service with a local Ollama call, two check scripts and their output) outside the repository. It is committed unchanged in `81e559a` so the later changes can be reviewed against it. The supplied files do not record whether an assistant was used. The package was not reviewed by another member before 6 December.

## 6 December 2026 — Chapter 13 integration, checker, tests and evidence

| Field | Record |
| --- | --- |
| Assistant | Claude (Anthropic), in a Claude agent session with shell access |
| Operator | Hongyu Pan |
| Specification | SYSEN 5151 Lab Manual v3.0 §13.1–13.6; Chapter 13 rubric; team drafts of Sections 2–9 (Daizhu Li, Xihe Xu, Rantong Su, Lurui Zheng); Xihe Xu's INT.3 exit condition (Table 3); PR 8; `api-v1.yaml`; Lurui Zheng's 4 Dec package |
| Request summary | Review the Chapter 13 report against the rubric and repository, integrate the data source, language model, REST API and front end into one runnable product from the repository, verify every interface, and record evidence without reconstructing missing provenance. Paraphrased; not a verbatim transcript. |
| Output | Merge of PR 8 into a branch from main (`cef5b0b`, no conflicts); `integration/output-checker.cjs`, `model-adapter.cjs`, rewritten `server.cjs` and `buyer.html` (based on the 4 Dec package); `tests/integration.test.cjs` (20 tests) and `tests/fixtures/fake-ollama.cjs`; `scripts/load_ch13.cjs`, `browser_ch13.py`, `real_model_ch13.cjs`; contract fixes in `api-v1.yaml`; `routetable.md`, README, ADR 0004, consolidated prompt log and traceability |
| Assumptions and dispositions | (1) Replace the exact-match choice between two fixed sentences with a numeric and claim checker plus a deterministic fallback: **approved by Hongyu Pan, recorded as decision DR-08** (numbered DR-07 on 6 Dec; renumbered on 7 Dec because DR-07 is the Chapter 14 as-built record). (2) Seller, comparison and publication remain browser-only, with 501 HTTP stubs: **accepted as scope, DR-09**. (3) The assistant proposed treating string form fields as acceptable because `validateProfile` coerces them; **corrected**: the page now sends numbers, and string coercion is tested (D-10). (4) The model name `qwen2.5:0.5b` and the Ollama endpoint were kept from the 4 Dec package: **kept**. |
| Defects found | D-07 (status enum), D-08 (invalid OpenAPI), D-09 (buyer route absent from contract) and D-10 (form types) were found by the contract validator, contract test and code review during this session. |
| Verification by the assistant | `npm test` 22 + 65 passed (Node 22.23.5, Linux x64); load run of 3,500 requests at concurrency 1/10/50 with 0 errors; headless Chrome checks 5 of 5; OpenAPI validation. The real-model run could not be executed in the session (no network route to the model registry); `scripts/real_model_ch13.cjs` records it on a team machine. |
| Human review | Hongyu Pan reviewed the design choices above. Independent review of the code by a member who did not run this session: pending in the `ch13-integration` pull request. |

## 7 December 2026 — Real-model run and checker v2

| Field | Record |
| --- | --- |
| Assistant | Claude (Anthropic), same session as 6 December |
| Operator | Hongyu Pan ran `npm run real-model` on his MacBook Pro (Apple M1 Pro, macOS, Node 26.14.0, Ollama 0.40.21, qwen2.5:0.5b digest `a8b0c515…`) |
| Observation | Run 1: 20/20 sentences accepted by checker v1, but reading the raw outputs showed well-formed sentences that were wrong in meaning: a below-range price described as "within your budget", an unsupported "in this area", truncated sentences, and no asking-price disclosure (defect D-12). |
| Output | Checker v2 (`integration/output-checker.cjs`), a tighter prompt, `scripts/replay_ch13.cjs`, regression test I21 that replays the run-1 outputs |
| Assumption and disposition | The assistant proposed treating a sentence that mentions "within" about the median, while the asking price is above the range, as a contradiction. **Kept**: conservative rejection falls back to the deterministic explanation, so a false rejection is safe. |
| Verification | Replay of run 1 with v2: 0/20 accepted [ch13-real-model-run1-replay.json]; `npm test` 22 + 66 passed; browser 5/5; load 0 errors. Run 2 with the real model recorded by the operator. |
| Human review | Hongyu Pan read the raw run-1 outputs with the assistant and approved the v2 rules. Independent review: Lurui Zheng, on the pull request. |

## 7 December 2026 — Innoslate model update

Hongyu Pan, with Claude operating the Innoslate web app in the built-in browser after Hongyu approved the change list: renamed INT.3, INT.4 and INT-IO2–IO4 (removed [PLANNED]) and INT-A2–A5 ("[ch13-integration, not yet in main]"); appended dated Chapter 13 updates to these entities and to DR-02 and DR-05 without removing earlier text; created DR-08 (327784) and DR-09 (327785) with two-way relates/related-to links; left DR-07 (Chapter 14) unchanged; re-exported the INT action and IDEF0 diagrams. An accidental unsaved layout change in the action diagram was discarded, not saved.

## 7 December 2026 — Chapter 14 verification, validation and transition

| Field | Record |
| --- | --- |
| Assistant | Claude (Anthropic), same session as the Chapter 13 entries |
| Operator | Hongyu Pan |
| Specification | SYSEN 5151 Lab Manual v3.0 Chapter 14; Chapter 14 rubric; team drafts of Sections 2–10 (Daizhu Li, Xihe Xu, Lurui Zheng, Rantong Su); Week 4 `SPEC.md` at `62b7672`; Innoslate TS-14 results saved by Xihe Xu on 6 Dec |
| Request summary | Integrate the team's Chapter 14 sections, write Sections 1 and 11, add the Week 4 acceptance suite, a simulation rerun, a real-model statistical evaluation and an Innoslate quality rerun, and prepare validation session materials. Paraphrased; not a verbatim transcript. |
| Output | `docs/ch14-analysis-plan.md` (committed before execution, `d609a90`); `scripts/week4_acceptance.py`, `scripts/sim_vr01.py`, `scripts/llm_eval_ch14.cjs`; evidence `docs/evidence/ch14-*`; Chapter 14 report and validation session kit (outside the repository) |
| Assumptions and dispositions | (1) Week 4 criteria used verbatim, failures reported rather than reworded: **kept**; two failures dispositioned as NC05/NC06. (2) A09 run 1 failed one check because the script compared CSS-uppercased text case-sensitively: **test defect, fixed and rerun; run 1 kept**. (3) A11 "in rotation" implemented as trying 0.8×/1.0×/1.25× in order until a class still short of 10 is hit: **disclosed in the report**. (4) The first C2 review returned was automated: **not counted**; Rantong Su then reviewed the 30 rows. |
| Verification | `npm test` 22 + 66 passed; A09 17/19 (two dispositioned failures); A10 pass; A11 run on the operator's MacBook (C1 30/30, C3 p95 592 ms; C2 30/30 by Rantong Su); Innoslate Quality and Intelligence rerun read without saving. |
| Human review | Hongyu Pan reviewed the plan and dispositions; Rantong Su reviewed the A11 sentences; formal verification cases were run by Xihe Xu. Validation sessions with five non-team participants have not yet been held. |
