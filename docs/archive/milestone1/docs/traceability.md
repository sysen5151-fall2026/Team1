# CarFair Model-to-Product Traceability

## Purpose

This document connects stakeholder needs, stakeholder requirements, modeled use-case steps, application behavior, and verification evidence for the Milestone 1 walking skeleton.

The selected use case is:

**UC.1 — Price Check and Candidate Comparison**

Live demonstration: https://carfair-price-comparison.vercel.app/

Related documentation:

- [Project overview](../README.md)
- [Working specification](../SPEC.md)
- [System context](context.md)
- [Walking skeleton](walking-skeleton.md)

## Traceability Status

This is a working traceability record, not a declaration that all requirements have been approved or verified.

- `StR-BUY-01` through `StR-BUY-04` are displayed in the application.
- `N-BUY-03` is displayed in the application's example trace.
- `SPEC-N-*` and `SPEC-FR-*` identifiers come from the working specification and remain provisional.
- Requirement descriptions must be reconciled with the approved MBSE model.
- Exact source-file and function mappings are pending access to the complete application source.
- Observed interface behavior does not establish calculation correctness or complete acceptance.

## Stakeholder Need to Requirement Mapping

| Need reference | Need description | Stakeholder requirement | Proposed requirement purpose | Status |
| --- | --- | --- | --- | --- |
| SPEC-N-01 | Obtain pricing evidence relevant to the vehicle being considered. | StR-BUY-01 | Allow submission of a vehicle profile and asking price. | Need reference is provisional; confirm approved model wording. |
| SPEC-N-02 | Understand how an asking price relates to comparable listing prices. | StR-BUY-02 | Present an estimated range, asking-price assessment, and comparable evidence. | Need reference is provisional; confirm approved model wording. |
| N-BUY-03 | Understand the limitations of the data used in the result. | StR-BUY-03 | Disclose evidence source, date, selection criteria, and limitations. | Trace displayed in the application; confirm full model wording. |
| SPEC-N-04 | Compare available evidence for two candidate vehicles. | StR-BUY-04 | Present a side-by-side comparison of selected candidates. | Need reference is provisional; confirm approved model wording. |

The provisional need descriptions organize this document. They do not replace the team's stakeholder analysis or establish that these needs were formally approved.

## Requirement to Model and Product Mapping

| Requirement | Modeled use-case reference | Application behavior | Source-file/function mapping | Verification reference |
| --- | --- | --- | --- | --- |
| StR-BUY-01 | UC.1.1–UC.1.4 | Vehicle information form and Check price action. | Pending source review. | V-01, V-02 |
| StR-BUY-02 | UC.1.5–UC.1.11 | Estimated range, asking-price assessment, matching-record count, and comparable table. | Pending source review. | V-01, V-03–V-07 |
| StR-BUY-03 | UC.1.10 | Data-source link, historical date, selection criteria, and limitation statements. | Pending source review. | V-08 |
| StR-BUY-04 | UC.1.12–UC.1.14 | Candidate selection and side-by-side comparison. | Pending source review. | V-09 |

Verification identifiers refer to the verification matrix in [SPEC.md](../SPEC.md).

## Use-Case Step Mapping

| Step | Modeled behavior | Product correspondence | Evidence status |
| --- | --- | --- | --- |
| UC.1.1 | Buyer initiates a price-check session. | Buyer opens the application and begins the input workflow. | Interface observed. |
| UC.1.2 | CarFair requests vehicle information. | Form displays vehicle and asking-price fields. | Interface observed. |
| UC.1.3 | Buyer provides vehicle information. | Buyer enters or selects year, manufacturer, model, mileage, optional fuel type, and asking price. | Default profile submitted during walkthrough. |
| UC.1.4 | CarFair validates and standardizes the profile. | Input handling associated with the Check price action. | Valid input accepted; rejection and standardization rules require verification. |
| UC.1.5 | CarFair requests comparable records. | Application selects evidence for the submitted vehicle. | Results observed; internal implementation pending review. |
| UC.1.6 | Dataset receives the query. | Logical dataset interaction represented by the historical data index. | Allocation to code pending; a separate external service call is not established. |
| UC.1.7 | Dataset returns matching historical listings. | Comparable records appear in the result table. | Records displayed; exact selection correctness requires controlled checks. |
| UC.1.8 | CarFair calculates an estimated range. | Result displays lower and upper price bounds. | Output observed; calculation method not independently verified. |
| UC.1.9 | CarFair assesses asking price and available value factors. | Asking-price classification and relevant listing attributes are displayed. | Within-range example observed; other classifications require checks. |
| UC.1.10 | CarFair presents the result and comparables. | Result section includes range, assessment, records, and evidence context. | Interface observed. |
| UC.1.11 | Buyer reviews the result. | Buyer can inspect the displayed evidence. | Review interface available; user understanding has not been evaluated. |
| UC.1.12 | Buyer requests a two-vehicle comparison. | Candidate A and Candidate B selectors and Compare vehicles action. | Default comparison requested during walkthrough. |
| UC.1.13 | CarFair compares candidates and presents results. | Side-by-side candidate attributes appear. | Output observed; record-level correctness requires verification. |
| UC.1.14 | Buyer reviews the comparison. | Buyer can inspect the comparison output. | Review interface available; user understanding has not been evaluated. |

The modeled dataset exchange may be implemented as local data access. The team must explain how that implementation represents the modeled participant and must not describe it as a live Kaggle query without evidence.

## Emerging Functional Requirement Mapping

These identifiers are provisional refinements defined in SPEC.md.

| Functional requirement | Parent stakeholder requirement | Relevant use-case steps | Implementation responsibility | Verification |
| --- | --- | --- | --- | --- |
| SPEC-FR-01 — Validate inputs | StR-BUY-01 | UC.1.4 | Input validation and error presentation. | V-02 |
| SPEC-FR-02 — Select comparables | StR-BUY-02 | UC.1.5–UC.1.7 | Manufacturer/model, year, mileage, and fuel filtering. | V-03 |
| SPEC-FR-03 — Calculate quartile bounds | StR-BUY-02 | UC.1.8 | Range calculation using the approved quartile and rounding method. | V-04 |
| SPEC-FR-04 — Classify asking price | StR-BUY-02 | UC.1.9 | Comparison of asking price with calculated bounds. | V-05 |
| SPEC-FR-05 — Report evidence counts | StR-BUY-02 | UC.1.10 | Matching-count and displayed-record presentation. | V-06 |
| SPEC-FR-06 — Handle insufficient evidence | StR-BUY-02 | Exception to UC.1.5–UC.1.10 | Suppress numerical estimates when evidence is insufficient. | V-07 |
| SPEC-FR-07 — Populate candidate comparison | StR-BUY-04 | UC.1.12–UC.1.14 | Candidate selection and comparison rendering. | V-09 |

The insufficient-evidence exception must be added to or reconciled with the behavior model. It is not established as an existing modeled branch.

## Live Trace Example

The deployed result page displays:

**N-BUY-03 — Understand data limits → StR-BUY-03 — Disclose evidence context → UC.1.10 — Present result and comparables → Result page**

### Demonstration Procedure

1. Open N-BUY-03 in the MBSE model.
2. Show its relationship to StR-BUY-03.
3. Show the connection to UC.1.10.
4. Run a price check in CarFair.
5. Point to the displayed data source, historical date, selection criteria, and limitations.
6. Explain how this information helps the buyer interpret the result.

This trace is complete only when the referenced model objects and relationships can actually be shown. The text displayed in the application is supporting evidence, not a substitute for the model.

## Observed Demonstration Evidence

A browser walkthrough used:

| Input | Value |
| --- | --- |
| Model year | 2020 |
| Manufacturer | Toyota |
| Model | Camry SE |
| Mileage | 45,000 miles |
| Fuel type | Any fuel type |
| Asking price | $25,000 |

Observed outputs:

- Estimated range: **$23,000–$27,400**.
- Assessment: **Within fair range**.
- Matching evidence: **47 indexed records**, with the closest **12** displayed.
- A side-by-side comparison appeared after selecting **Compare vehicles**.

These observations support the existence of an executed demonstration path. They do not prove the accuracy of the range, the correctness of every record, or fulfillment of all acceptance criteria.

The walkthrough was not tied to a recorded application commit or dataset checksum. Repeat the checks against an identified version for formal milestone evidence.

## Implementation and Data Boundaries

| Area | Current evidence | Remaining verification |
| --- | --- | --- |
| Input interface | Form displayed and default profile accepted. | Invalid-input handling and standardization. |
| Comparable retrieval | Historical listing records displayed. | Actual data-access mechanism and filtering implementation. |
| Price calculation | Numerical range displayed; interface describes an interquartile method. | Quartile convention, rounding, and independent fixture check. |
| Candidate comparison | Side-by-side output displayed. | Field correctness and changed-selection behavior. |
| Dataset | Interface identifies a historical Kaggle-derived browser index. | Source-to-index preparation and data version. |
| External integrations or stubs | No live external query established by the walkthrough. | Identify each actual implementation, local substitute, and stub from source. |

Historical data is not automatically a stub. Whether an interaction is simulated depends on how the application implements the modeled behavior.

## Model Consistency Items

- Confirm the relationship between **C.1 CarFair Platform** in the supplied documentation and **C.1.1 CarFair Platform** in the interface.
- Replace provisional need identifiers with approved model identifiers.
- Confirm the wording and relationships of StR-BUY-01 through StR-BUY-04.
- Confirm the UC.1 step numbering against the current behavior model.
- Resolve the quartile method and minimum evidence threshold identified in SPEC.md.
- Ensure UC.2 and UC.3 are not represented as completed based solely on the UC.1 demonstration.

## Completion Checklist

- [ ] Approved need and requirement identifiers are confirmed.
- [ ] Need-to-requirement relationships are visible in the MBSE model.
- [ ] Requirements are linked to modeled behavior.
- [ ] Each implementation mapping identifies a real repository file and function or section.
- [ ] Real, local, and stubbed interactions are accurately documented.
- [ ] Acceptance checks are executed against a recorded application and data version.
- [ ] Test outcomes and evidence locations are recorded.
- [ ] Model, specification, application, and Canvas submission use consistent identifiers and scope.
