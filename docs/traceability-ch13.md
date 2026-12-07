# Consolidated implementation traceability (Chapter 13)

One table for the whole product: need → requirement → function and flow → module → test, with the divergence record for any element whose realization differs from its specification. It merges `docs/traceability.md` (16 SRD leaves, 4 draft NFRs, 20 CE requirements), the R3 control from Chapter 12 and the Chapter 13 integration elements. Model IDs follow the SRD baseline and the Architecture Definition (Form) report. The module audit below the table shows that every source module traces to at least one row.

**Test identifiers.** LC01–LC22 `scripts/verify_core.cjs` (in output order); P01–P12 `tests/pmc2.test.cjs`; L01–L05 `tests/lurui.test.cjs`; R3-01–R3-28 `tests/r3_guard.test.cjs` (14 cases on each route); I01–I21 `tests/integration.test.cjs`; B01–B05 `scripts/browser_ch13.py`; LD `scripts/load_ch13.cjs`; RM `scripts/real_model_ch13.cjs`. All are run by `npm test` except B, LD and RM, whose outputs are in `docs/evidence/ch13-*`.

| Row | Need → stakeholder requirement | System or component requirement | Function and flow | Implementing module | Test | Divergence |
|---|---|---|---|---|---|---|
| T01 | N-BUY-04 → StR-BUY-04 | SRD 1.1.1 Accept second vehicle profile | F.2.1/P1 → F.2.4/P4; I3 → D04 | `app.js` compare, setProfile, example | LC12, P06 | DR-08 |
| T02 | N-BUY-02/03, N-OPS-01 | SRD 1.1.2 Accept comparable records and provenance | F.2.2/P2; I4 → D02/D06 | `core.js` baseline, coverage, retrieveComparables, assess; `app/data/cars-data.js` | LC21, P05, P11, I01 | DR-01 |
| T03 | N-OPS-01/02 → StR-OPS-01/02 | SRD 1.1.3 Accept publication submission | F.2.6/P6; I5 | `app.js` publicationForm, syncPublicationMode, publicationExample, importSnapshot, publish; `core.js` validateRecords | LC19, P10 | DR-03, DR-08 |
| T04 | N-BUY-01 → StR-BUY-01 | SRD 1.1.4 Accept session initiation | F.2.1/P1; I1 | `app/index.html`, `app.js` showView, run; `integration/buyer.html`; `scripts/start-demo.command` | I17, B01 | — |
| T05 | N-BUY-01 → StR-BUY-01 | SRD 1.1.5 Accept buyer profile | F.2.1/P1; I2 → D01 | `app.js` buildForm, readProfile, buildModels, updateModels, options; `buyer.html` form; `core.js` validateProfile | LC01–LC03, I12, I14, B04 | — |
| T06 | N-SEL-01 → StR-SEL-01 | SRD 1.1.6 Accept seller profile | F.2.1/P1; seller I2 → D01 | `app.js` buildForm (seller); `core.js` validateProfile | LC14, P07 | DR-04, DR-08 |
| T07 | N-BUY-02, N-OPS-01 | SRD 1.2.1 Provide comparable-record query | F.2.2.1/P2.1; D01/D05, D10 → Q1/X01 | `core.js` assess (`result.query`) | P01, P02, P03, LC11 | — |
| T08 | N-BUY-02/03, N-OPS-03 | SRD 1.2.2 Provide buyer exception notice | F.2.2/P2 (D09) or F.2.1/P1 (D12) → F.2.5/P5 → O4 | `core.js` assess branches incl. `evidence-mismatch`; `app.js` notice, renderAssessment; `server.cjs` notice path; `buyer.html`; `scripts/measure_v08.cjs` | LC04–LC07, L01, L02, R3 mismatch cases, I13, I20, B05 | — |
| T09 | N-BUY-02 → StR-BUY-02 | SRD 1.2.3 Provide supported buyer result | F.2.3/P3 → F.2.5/P5; D02 → D03 → O2 | `core.js` assess, quantile; `app.js` recordsTable; `buyer.html` render | LC08–LC10, P04, I01, B01 | — |
| T10 | N-OPS-02 → StR-OPS-02 | SRD 1.2.4 Return publication decision | F.2.6/P6 → F.2.5/P5; D11 → O5 | `core.js` decidePublication; `app.js` publish, renderActive, metadataHTML | LC15–LC18, P09 | DR-03 |
| T11 | N-BUY-01 → StR-BUY-01 | SRD 1.2.5 Identify missing buyer fields | F.2.1/P1 → F.2.5/P5; D08 → O1 | `core.js` validateProfile; `app.js` notice; `server.cjs` skipped path | LC02, I12, B04 | — |
| T12 | N-SEL-01 → StR-SEL-01 | SRD 1.2.6 Provide seller recommendation | F.2.3/P3 → F.2.5/P5; D03 → O6 | `core.js` assess (seller); `app.js` renderAssessment | LC14, P07 | DR-08 |
| T13 | N-BUY-04 → StR-BUY-04 | SRD 1.2.7 Provide two-vehicle comparison | F.2.4/P4 → F.2.5/P5; D04/D06 → D07 → O3 | `app.js` compare, brief, clearResults; `core.js` assess | LC12, P06 | DR-08 |
| T14 | N-BUY-03, N-SEL-02, N-OPS-01 | SRD 1.2.8 Disclose evidence and limits | F.2.3/P3 and F.2.5/P5; O2/O6 | `app.js` disclosures, conditionText, historyFlags, recordsTable; `core.js` context; `buyer.html` provenance; `app/docs.html` | LC13, P05, I01, B01 | — |
| T15 | N-BUY-01/02/03, N-SEL-01 | SRD 1.4.1 Provide pricing decision support | F.2 (P0); buyer and seller threads | `app.js` run, assessActive; `core.js` assess; `integration/server.cjs` | LC22, P12, I01, LD, B01–B03, RM | DR-08 |
| T16 | N-OPS-02 → StR-OPS-02 | SRD 1.4.2 Block unapproved publication | F.2.6/P6; I5 → D10/D11 | `core.js` decidePublication | LC15, LC16, LC20 | DR-03 |
| T17 | N-BUY-01/03 → StR-BUY-01/03 | SRD 2.1.1 NFR-01 Usability; 2.1.2 NFR-02 Interpretability (draft) | F.2.1/P1, F.2.5/P5 | `app/index.html`, `app/styles.css`, `buyer.html` explanation label | No implementation test: novice-user validation is planned as Chapter 14 VR05/VR06 | — |
| T18 | N-OPS-02 → StR-OPS-02 | SRD 2.1.3 NFR-03 Release retention (draft) | F.2.6/P6; D10 → F.2.2/P2 | `core.js` decidePublication | LC17, P09 | DR-03 |
| T19 | N-OPS-01 → StR-OPS-01 | SRD 2.1.4 NFR-04 Provenance auditability (draft) | F.2.6/P6, F.2.2/P2; D10/I4 | `core.js` baseline, context; `app.js` evidence, compact, downloadJSON; `app/downloads/` | P05, P11, LC21 | Original download date unknown |
| T20 | N-BUY-01–04, N-OPS-01/02 | CE-I01–I04 (Component 1.1.1–1.1.4) | P2 inputs D01, D05, I4, D10 (control) | `core.js` assess, context; `app.js` compare | LC12, P01, LC17, R3 valid cases | DR-06 |
| T21 | N-BUY-02–04, N-OPS-01/03 | CE-O01–O04 (Component 1.2.1–1.2.4) | P2 outputs Q1, D02, D06, D09 | `core.js` assess outputs | P01, R3 valid cases, P06, L01 | — |
| T22 | N-BUY-02–04, N-OPS-03 | CE-F01–F03 (Component 1.4.1–1.4.3) | F.2.2.1–F.2.2.3 / P2.1–P2.3 | `core.js` assess, retrieveComparables, buildMakeModelIndex, indexedCandidates; `scripts/benchmark_retrieval.cjs` | P01, L03–L05, I15 | DR-01 |
| T23 | Buyer, seller and operator StRs | CE-IF01–IF06 (Component 1.3.1–1.3.6); SI01–SI04 | C12/D01, C23/D02, C24/D05–D06, C25/D09, C26/D10, CD/Q1–I4 | In-process transfers in `core.js`/`app.js`; HTTP transfer in `server.cjs` | Interface records IF-1–IF-6 | DR-05 (no conduit for IF-4/IF-5) |
| T24 | N-BUY-03, N-SEL-02, N-OPS-01/02 | CE-N01–N03 (Component 2.1.1–2.1.3) | P2 provenance and retention; P5 display; P6 gate | `core.js` context, decidePublication, match provenance | P05, LC17, I01 | — |
| T25 | N-BUY-02/03 → StR-BUY-02/03 | R3 evidence-integrity control (risk 319876) | F.2.2 → F.2.3; D02 accepted or D09 → O4 | `core.js` guardEvidencePackage | R3-01–R3-28 | DR-02 |
| T26 | N-BUY-03 → StR-BUY-03 | SRD 1.2.8 and 1.2.3 via INT.3: plain-language explanation | F.2.5/P5; D03 → explanation (INT-IO2) | `integration/model-adapter.cjs` (INT-A3); `integration/model.lock.json` | I06–I11, RM | DR-05 |
| T27 | N-BUY-02/03 → StR-BUY-02/03 | SRD 1.2.8, 1.2.3; containment of model output (INT.3 exit) | F.2.5/P5; INT-IO2 Checked Explanation or Fallback | `integration/output-checker.cjs` (INT-A4) | I01–I05, I19, I21, B01, B02, RM | DR-07 |
| T28 | N-BUY-01/02 → StR-BUY-01/02 | SRD 1.4.1, 1.2.2 via INT.4: versioned REST transport (R9, R10 stubs) | F.2.1–F.2.5 transport; INT-IO3 → INT-IO4 | `integration/server.cjs` (INT-A5); `api-v1.yaml`; `routetable.md` | I12–I18, I20, LD | DR-05, DR-08 |
| T29 | N-BUY-01/02/03 → StR-BUY-01/02/03 | SRD 1.1.4, 1.1.5, 1.2.3, 1.2.8 via INT.5: buyer front end | F.2.1/P1, F.2.5/P5; INT-IO4 → O2/O4 | `integration/buyer.html` | I17, B01–B05 | — |

## Module audit

Every source module traces to at least one row. Test and evidence scripts trace through the Test column (asset INT-A1 Integration Test Harness).

| Module | Rows |
|---|---|
| `app/core.js` baseline T02, T19 · coverage T02 · validateProfile T05, T06, T11 · quantile T09 · context T14, T19, T24 · buildMakeModelIndex T22 · indexedCandidates T22 · retrieveComparables T02, T22 · guardEvidencePackage T25 · assess T07–T15, T20–T22 · validateRecords T03 · decidePublication T10, T16, T18 | 13 of 13 functions |
| `app/app.js` assessActive T15 · brief T13 · buildForm T05, T06 · buildModels T05 · clearResults T13 · compact T19 · compare T01, T13 · conditionText T14 · disclosures T14 · downloadJSON T19 · evidence T19 · example T01 · historyFlags T14 · importSnapshot T03 · metadataHTML T10 · notice T08, T11 · options T05 · publicationExample T03 · publicationForm T03 · publish T03, T10 · readProfile T05 · recordsTable T09, T14 · renderActive T10 · renderAssessment T08, T12 · run T04, T15 · setProfile T01 · showView T04 · syncPublicationMode T03 · updateModels T05 | 30 of 30 functions |
| `app/index.html` T04, T17 · `app/styles.css` T17 · `app/docs.html` T14 · `app/data/cars-data.js` T02 · `app/downloads/` T19 | 5 of 5 |
| `integration/server.cjs` T15, T28 · `model-adapter.cjs` T26 · `output-checker.cjs` T27 · `buyer.html` T04, T05, T29 · `model.lock.json` T26 · `check.cjs`, `check-handler.cjs` (Lurui Zheng's smoke checks) T27, T28 | 7 of 7 |
| `api-v1.yaml`, `routetable.md` T28 · `scripts/start-demo.command` T04 · `scripts/benchmark_retrieval.cjs` T22 · `scripts/measure_v08.cjs` T08 | 5 of 5 |
