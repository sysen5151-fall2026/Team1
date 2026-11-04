# PMC2 architecture and source allocation

## Baseline

The supplied Design Definition extends the earlier undecomposed SRD: F.2/P0 now has six first-level functions, with F.2.2/P2 decomposed into three leaves. The external F.1/F.3/F.4/F.5 context actions are not internal subsystems.

| Function | Performing asset/report alias | Code responsibility |
| --- | --- | --- |
| F.2.1 Receive and validate requests | P1 Request Validation Subsystem | `core.js:validateProfile`; `assess` scope check; `app.js:readProfile/run` |
| F.2.2 Retrieve comparable evidence | P2 Comparable Evidence Subsystem | `core.js:assess` query, local selection, binding and availability |
| F.2.3 Produce pricing assessments | P3 Pricing Assessment Subsystem | `core.js:quantile`, final range/classification in `assess` |
| F.2.4 Compare candidate vehicles | P4 Vehicle Comparison Subsystem | `app.js:compare` and saved `candidateA` |
| F.2.5 Present results and notices | P5 Results Presentation Subsystem | `renderAssessment`, `recordsTable`, `disclosures`, `notice`, `evidence` |
| F.2.6 Govern dataset publication | P6 Dataset Governance Subsystem | `core.js:decidePublication`; `app.js:publish/renderActive` |

All paths above are under `app/`. Browser modules are logical allocations, not evidence of separately deployed processes.

## Selected second-level function

| Leaf | Mechanism | Inputs/control | Outputs | Inspect in source |
| --- | --- | --- | --- | --- |
| F.2.2.1 Form evidence query | P2.1 Query Formation Module | D01 or D05, under D10 | Q1 and X01 | `assess`: `result.query`, `result.context`, request/candidate IDs |
| F.2.2.2 Associate evidence reply | P2.2 Evidence Association Module | I4 and X01 | X02 | `assess`: record selection and `provenance` association |
| F.2.2.3 Classify evidence availability | P2.3 Evidence Classification Module | X02 under D10 | D02, D06 or defined buyer D09 | `assess`: source failure, insufficient and supported branches |

X01/X02 are conceptual intermediate data in one synchronous function. JSON `query`, `matches` and `trace` make the implementation observable; there are no separately addressable X01/X02 network endpoints. Source failure uses an early return rather than a real failed remote request. CE-F02's out-of-order reply test remains outside this adapter.

## Hierarchy reference

The following is a repository reference, **not an Innoslate export**. Show the actual saved Innoslate diagrams during the demo.

```mermaid
flowchart TD
 P0["P0 CarFair Platform / F.2"] --> P1["P1 Request Validation / F.2.1"]
 P0 --> P2["P2 Comparable Evidence / F.2.2"]
 P0 --> P3["P3 Pricing Assessment / F.2.3"]
 P0 --> P4["P4 Vehicle Comparison / F.2.4"]
 P0 --> P5["P5 Results Presentation / F.2.5"]
 P0 --> P6["P6 Dataset Governance / F.2.6"]
 P2 --> P21["P2.1 Query Formation / F.2.2.1"]
 P2 --> P22["P2.2 Evidence Association / F.2.2.2"]
 P2 --> P23["P2.3 Evidence Classification / F.2.2.3"]
```

The report figure labels these assets P0.1–P0.6 and P0.2.1–P0.2.3, while the tables use P1–P6/P2.1–P2.3. This is the intended name-based crosswalk; actual saved entity IDs still require model verification.

## Internal information/interface dictionary

| Flow | Direction | Content | Conduit |
| --- | --- | --- | --- |
| D01 | P1 → P2 | Validated Pricing Request | C12 |
| D02 | P2 → P3 | Evidence Package | C23 |
| D03 | P3 → P5 | Pricing Assessment | C35 |
| D04 | P1 → P4 | Validated Comparison Request | C14 |
| D05 | P4 → P2 | Comparison Evidence Request | C24 |
| D06 | P2 → P4 | Candidate Evidence Package | C24 |
| D07 | P4 → P5 | Comparison Assessment | C45 |
| D08 | P1 → P5 | Input Guidance | C15 |
| D09 | P2 → P5 | Buyer Evidence Exception | C25 |
| D10 | P6 → P2 | Approved Dataset Context (control) | C26 |
| D11 | P6 → P5 | Publication Decision Content | C56 |
| D12 | P1 → P5 | Scope Exception | C15 |

External conduits: CB buyer (I1/I2/I3 in; O1–O4 out), CS seller (I2 in/O6 out), CD dataset (Q1 out/I4 in), CO operator (I5 in/O5 out). In this adapter these are data transfers/function calls, not verified network conduits. CD model inheritance from P0 to P2 remains an inspection item.

The intended X02 destination is F.2.2.3 per Table 2 and the report text; the supplied Figure 3 appears to route it back toward F.2.2.1. This document does not silently redraw or claim to repair the model. See [open items](model-open-items.md).

## Supplied diagram references

See [unchanged report pages](model-reference/README.md). They are visual references and retain the report's known issues; they are not replacements for the saved Innoslate model.
