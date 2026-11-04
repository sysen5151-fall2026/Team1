# CarFair Specification

## Purpose

This specification defines the proposed Milestone 1 behavior and acceptance criteria for CarFair's selected walking skeleton:

**UC.1 — Price Check and Candidate Comparison**

CarFair supports used-car pricing decisions by presenting comparable historical listings, an estimated price range, an asking-price assessment, and a two-vehicle comparison.

### Specification Status

This document is a working specification pending reconciliation with the approved MBSE model.

- Existing model identifiers shown in the application are retained.
- Requirement wording below is proposed until checked against the approved model.
- Identifiers beginning with `SPEC-` are provisional documentation identifiers, not established MBSE identifiers.
- Observed demonstration behavior is distinguished from verified acceptance.
- Source-file mappings and unexecuted checks remain pending.

## System Scope

The system of interest is **C.1 CarFair Platform**, following the supplied project documentation.

The deployed interface displays **C.1.1 CarFair Platform**. The team must confirm the intended hierarchy and resolve this identifier difference.

### Included in the Milestone 1 Scope

- Accept vehicle information and an asking price.
- Validate required inputs.
- Retrieve comparable historical listings.
- Calculate an estimated listing-price range.
- Assess the asking price relative to that range.
- Present comparable records and data limitations.
- Compare two candidate vehicles.

### Outside the Selected Scope

- Physical vehicle inspections.
- Vehicle purchase transactions.
- Financing and insurance.
- Title verification.
- Certified appraisals.
- Independent verification of vehicle history.
- Live marketplace pricing.
- A separately verified seller recommendation workflow.

UC.2 — Refine Comparable Set and UC.3 — Recommend Listing Price remain part of the broader model. Their full implementation is not established by this specification.

## Stakeholders and External Interfaces

| Model ID | Participant | Role and information exchange |
| --- | --- | --- |
| X.1 | Used-Car Buyer | Submits vehicle information and an asking price; reviews results and requests candidate comparisons. |
| X.2 | Used-Car Dataset | Supplies historical listing records for comparable selection and pricing evidence. |
| X.3 | Private Seller | Uses pricing evidence to support listing-price decisions in the broader operational concept. |
| X.4 | Team Operator | Provides coverage policy and monitors data-status information outside the selected buyer workflow. |

The current interface describes a browser index of historical records. Dataset interaction in the model does not imply that the demo performs a live network query to Kaggle.

## Stakeholder Needs

The following needs organize this working specification. Their sources and wording must be confirmed against the team's stakeholder analysis.

| Need reference | Need | Status |
| --- | --- | --- |
| SPEC-N-01 | The buyer needs to obtain pricing evidence relevant to the vehicle being considered. | Provisional; map to the approved need. |
| SPEC-N-02 | The buyer needs to understand how an asking price relates to comparable listing prices. | Provisional; map to the approved need. |
| N-BUY-03 | The buyer needs to understand the limitations of the data used in the result. | Identifier and short description appear in the demo; confirm full model wording. |
| SPEC-N-04 | The buyer needs to compare available evidence for two candidate vehicles. | Provisional; map to the approved need. |

These entries do not substitute for evidence of stakeholder analysis.

## Stakeholder Requirements

The following proposed wording uses requirement identifiers displayed in the application.

### StR-BUY-01 — Submit Vehicle Information

CarFair shall allow the buyer to submit a vehicle profile containing model year, manufacturer, model, mileage, and asking price, with an optional fuel-type filter.

**Source need:** SPEC-N-01  
**Use-case reference:** UC.1.1–UC.1.4

**Acceptance criteria:**

- Each required field can be entered or selected.
- Fuel type can be left unrestricted.
- The submitted profile is reflected in the resulting vehicle summary.
- Invalid input is handled according to SPEC-FR-01.

### StR-BUY-02 — Receive Pricing Evidence

For a valid vehicle profile with sufficient comparable records, CarFair shall present an estimated listing-price range, an assessment of the asking price relative to that range, and supporting comparable records.

**Source need:** SPEC-N-02  
**Use-case reference:** UC.1.5–UC.1.11

**Acceptance criteria:**

- The result includes lower and upper price bounds in USD.
- The asking-price assessment agrees with the displayed bounds.
- The result identifies the number of matching comparable records.
- Displayed comparable records satisfy the documented selection rules.
- The result does not imply that historical asking prices are verified sale prices.

### StR-BUY-03 — Disclose Evidence Context

CarFair shall display the source, as-of date, comparable-selection criteria, and material limitations of the data alongside the pricing result.

**Source need:** N-BUY-03  
**Use-case reference:** UC.1.10

**Acceptance criteria:**

The result displays:

- The dataset name or source link.
- The historical data date.
- The selection criteria used.
- A statement that listing prices are not verified sale prices.
- A statement that the result is not a certified appraisal.

### StR-BUY-04 — Compare Candidate Vehicles

CarFair shall allow the buyer to select two distinct candidate vehicles from the returned comparable set and view their available attributes side by side.

**Source need:** SPEC-N-04  
**Use-case reference:** UC.1.12–UC.1.14

**Acceptance criteria:**

- Two distinct returned candidates can be selected.
- Both candidate identifiers are shown.
- Displayed values correspond to the selected records.
- The comparison includes listing price, mileage, and available vehicle attributes.
- Missing or unknown information is distinguishable from confirmed information.

## Functional Requirements

The following system-level requirements are provisional refinements of the stakeholder requirements.

| ID | Requirement | Parent requirement | Acceptance criterion |
| --- | --- | --- | --- |
| SPEC-FR-01 | CarFair shall reject a submission with missing required fields, nonnumeric numeric values, a noninteger model year, negative mileage, or a nonpositive asking price. | StR-BUY-01 | Each invalid case produces a corrective message and no new price result is calculated for that invalid submission. Any prior result is cleared or explicitly identified as belonging to the prior input. |
| SPEC-FR-02 | CarFair shall select comparable records matching the submitted manufacturer and model, within ±2 model years and ±30,000 miles, and matching fuel type when specified. | StR-BUY-02 | A controlled dataset containing included and excluded boundary cases returns exactly the records satisfying these rules. |
| SPEC-FR-03 | CarFair shall calculate the lower and upper price bounds as the first and third quartiles of valid comparable listing prices using a documented quartile method. | StR-BUY-02 | An independently calculated fixture produces the same bounds under the documented method and rounding rules. |
| SPEC-FR-04 | CarFair shall classify an asking price below the lower bound as below range, between the bounds inclusively as within range, and above the upper bound as above range. | StR-BUY-02 | Checks below, at, between, and above the bounds produce the corresponding classifications. |
| SPEC-FR-05 | CarFair shall show the total matching-record count and distinguish it from the number of displayed records when only a subset is shown. | StR-BUY-02 | The total matches the selected dataset and the displayed count matches the visible rows. |
| SPEC-FR-06 | CarFair shall display an insufficient-evidence message instead of a numerical range when fewer than the approved minimum number of valid comparables is available. | StR-BUY-02 | Fixtures below the approved minimum produce the message and no numerical estimate. The minimum must be resolved before this requirement is baselined. |
| SPEC-FR-07 | CarFair shall populate the comparison from the two selected candidate records. | StR-BUY-04 | Changing a candidate updates its displayed identifier and attributes to match the newly selected record. |

The additional validation rules above are proposed requirements, not claims that every case has already been implemented.

## Data Requirements

### Source and Provenance

The deployed interface identifies:

- Source: Kaggle Used Cars Dataset.
- Source URL: https://www.kaggle.com/datasets/andreinovikov/used-cars-dataset
- As-of date: April 2023.
- Browser index size: 19,200 listings.
- Original source size: 762,091 rows.
- Displayed license: CC0: Public Domain.

These are application-reported details. The source dataset, license, and preparation process remain subject to verification.

### Required Data Handling

| ID | Requirement | Parent | Acceptance criterion |
| --- | --- | --- | --- |
| SPEC-DR-01 | Records used for pricing shall contain an identifier, manufacturer, model, model year, mileage, and a positive numeric listing price. | StR-BUY-02 | Records missing required calculation fields or containing invalid prices are excluded from the pricing input. |
| SPEC-DR-02 | CarFair shall preserve the distinction between unknown information and confirmed vehicle attributes. | StR-BUY-03, StR-BUY-04 | A record with unknown history or ownership is not displayed as confirmed accident-free or single-owner. |
| SPEC-DR-03 | Project documentation shall identify the source snapshot and transformation used to produce the application index. | StR-BUY-03 | A reviewer can locate the source reference, preparation procedure, and resulting index version or checksum. |

Fuel type is required for a record to qualify when the user applies a fuel-specific filter.

Optional comparison attributes may include transmission, engine, damage history, ownership information, and seller.

## Quality Requirements

| ID | Requirement | Parent | Acceptance criterion |
| --- | --- | --- | --- |
| SPEC-QR-01 | For the same inputs, dataset version, and implementation version, CarFair shall return the same range and classification. | StR-BUY-02 | Repeating a price check three times with unchanged inputs and versions produces identical bounds and classification. |
| SPEC-QR-02 | Pricing results shall identify currency and mileage units. | StR-BUY-02, StR-BUY-04 | A reviewer can identify USD and miles from the result and comparison views without external documentation. |
| SPEC-QR-03 | Documentation shall connect each selected stakeholder requirement to its model reference, implementation location, and acceptance check. | StR-BUY-01–04 | Every selected requirement has a complete, inspectable trace entry. |

No response-time, availability, or pricing-accuracy target is claimed in this draft. Such targets require a justified threshold and a defined measurement method before acceptance.

## Constraints

- Milestone 1 focuses on UC.1 — Price Check and Candidate Comparison.
- Historical listing evidence must not be presented as current market quotes or verified transaction prices.
- A historical data index is acceptable for the demonstration, provided its role is explained.
- Any stubbed participant or behavior must be identified explicitly.
- Requirements and model references must be reconciled before the specification is treated as an approved baseline.
- AI-assisted implementation must be constrained by relevant requirements or specification text and recorded according to course rules.
- Implementation details must be confirmed from the actual source; this document does not prescribe an unverified framework or startup command.

## Verification and Acceptance Criteria

### Demonstration Profile

Use:

- Model year: 2020.
- Manufacturer: Toyota.
- Model: Camry SE.
- Mileage: 45,000 miles.
- Fuel type: Any fuel type.
- Asking price: $25,000.

A browser walkthrough of the deployed version observed:

- A price range of $23,000–$27,400.
- A classification of Within fair range.
- 47 matching indexed records, with the closest 12 displayed.
- A side-by-side candidate comparison.

These observations demonstrate an executed path. They do not independently verify the calculation, dataset provenance, or all acceptance criteria.

### Verification Matrix

| Check | Coverage | Method and pass condition | Current evidence |
| --- | --- | --- | --- |
| V-01 | StR-BUY-01, StR-BUY-02 | Submit the demonstration profile and confirm the result corresponds to the inputs. | Happy-path result observed; full acceptance pending. |
| V-02 | SPEC-FR-01 | Submit each specified invalid-input case and verify corrective handling. | Pending. |
| V-03 | SPEC-FR-02 | Use a controlled dataset with year, mileage, model, and fuel boundary cases; compare the exact selected record set. | Pending. |
| V-04 | SPEC-FR-03 | Independently calculate quartiles for a fixture using the approved convention and rounding; compare outputs. | Pending method resolution and execution. |
| V-05 | SPEC-FR-04 | Check asking prices below, at, between, and above fixed bounds. | One within-range example observed; boundary checks pending. |
| V-06 | SPEC-FR-05 | Compare total matching records and displayed rows against the selected data. | Counts displayed; independent verification pending. |
| V-07 | SPEC-FR-06 | Supply fewer records than the approved minimum and confirm no numerical estimate is produced. | Pending threshold resolution and execution. |
| V-08 | StR-BUY-03 | Inspect the result for source, date, criteria, and limitations. | Disclosure observed; model and source reconciliation pending. |
| V-09 | StR-BUY-04, SPEC-FR-07 | Select two distinct records, compare each displayed field with the records, and change one selection. | Default comparison observed; record-level verification pending. |
| V-10 | SPEC-DR-01, SPEC-DR-02 | Test malformed records and unknown attributes; confirm exclusion and faithful display. | Pending. |
| V-11 | SPEC-DR-03 | Inspect the source-to-index preparation record and version information. | Pending. |
| V-12 | SPEC-QR-01 | Repeat identical inputs three times with unchanged data and implementation. | Pending. |
| V-13 | SPEC-QR-02 | Inspect units in price and comparison outputs. | USD and miles observed. |
| V-14 | SPEC-QR-03 | Follow each selected requirement from model to code and acceptance evidence. | Interface references observed; source mapping pending. |

Record the date, application commit, dataset version, actual result, and pass/fail outcome when each check is executed. Do not mark a pending check as passed based only on interface labels.

## Model Traceability

| Need | Stakeholder requirement | Modeled use-case steps | Application evidence | Implementation mapping |
| --- | --- | --- | --- | --- |
| SPEC-N-01 — provisional | StR-BUY-01 | UC.1.1–UC.1.4 | Vehicle input form | Pending source review. |
| SPEC-N-02 — provisional | StR-BUY-02 | UC.1.5–UC.1.11 | Price result and comparable records | Pending source review. |
| N-BUY-03 | StR-BUY-03 | UC.1.10 | Data source, date, selection rules, and limitations | Pending source review. |
| SPEC-N-04 — provisional | StR-BUY-04 | UC.1.12–UC.1.14 | Candidate comparison | Pending source review. |

The application's displayed trace is:

**N-BUY-03 → StR-BUY-03 → UC.1.10 → Result page**

Before submission, verify that each referenced object exists in the MBSE model and that its approved wording matches this specification.

## Open Decisions Before Baseline Approval

1. Confirm whether C.1 and C.1.1 refer to different hierarchy levels or require correction.
2. Replace provisional need references with approved model identifiers.
3. Confirm stakeholder requirement wording against the model.
4. Document the exact quartile convention and currency rounding.
5. Define the minimum number of comparables needed to display a range.
6. Confirm additional input limits and model-year validation rules.
7. Document how displayed comparables are ranked and limited.
8. Verify dataset preparation and identify real versus stubbed behavior.
9. Add source-file mappings and execute the pending acceptance checks.

This specification becomes a defensible requirements baseline only after these decisions are resolved and accepted by the team against the course model and requirement-quality rules.
