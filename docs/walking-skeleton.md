# CarFair Walking Skeleton

## Status

An online Milestone 1 demonstration is available:

https://carfair-price-comparison.vercel.app/

A browser walkthrough has exercised the default price-check flow and the two-vehicle comparison flow.

The earlier fixed-response-only plan is no longer an adequate description of the observed interface. However, source-code inspection is still required to establish which processing steps are fully implemented, locally represented, or stubbed.

Local startup, calculation correctness, and complete acceptance verification remain pending.

## Selected Use Case

**UC.1 — Price Check and Candidate Comparison**

## Objective

Demonstrate one connected buyer workflow:

**Enter vehicle information → Request a price check → Review the price range and comparable evidence → Select two candidates → Review their comparison**

The demonstration must also allow a reviewer to trace a stakeholder need through a requirement and modeled use-case step to visible application behavior.

This milestone does not establish production readiness or pricing accuracy.

## Model Participants

- **X.1 Used-Car Buyer**
- **C.1 CarFair Platform**
- **X.2 Used-Car Dataset**

X.3 Private Seller and X.4 Team Operator remain part of the wider system context but are outside the selected buyer demonstration path.

### Identifier Alignment

The supplied model documentation uses **C.1 CarFair Platform**, while the deployed interface displays **C.1.1 CarFair Platform**.

Confirm the intended hierarchy and align the model, application, and documentation before the milestone review.

## Model-Derived Sequence

| Step | Participant | Action |
| --- | --- | --- |
| 1 | Used-Car Buyer | Initiate a price-check session. |
| 2 | CarFair Platform | Request vehicle information. |
| 3 | Used-Car Buyer | Provide vehicle information. |
| 4 | CarFair Platform | Validate and standardize the vehicle profile. |
| 5 | CarFair Platform | Request comparable vehicle records. |
| 6 | Used-Car Dataset | Receive the query. |
| 7 | Used-Car Dataset | Retrieve and return matching historical listings. |
| 8 | CarFair Platform | Calculate an estimated fair-price range. |
| 9 | CarFair Platform | Assess the asking price and present available value-related attributes. |
| 10 | CarFair Platform | Present the price result and comparable records. |
| 11 | Used-Car Buyer | Review the result. |
| 12 | Used-Car Buyer | Request a two-vehicle comparison. |
| 13 | CarFair Platform | Compare the candidate vehicles and present the result. |
| 14 | Used-Car Buyer | Review the comparison. |

This is the modeled sequence. Internal execution and participant allocation must be verified against the source code.

The interface describes a historical browser data index. Steps 5–7 therefore do not establish a live request to Kaggle or a separately deployed dataset service.

## Demonstration Setup

Before a visitor arrives:

1. Open the live application.
2. Open the MBSE model containing the selected need, requirement, and use-case steps.
3. Keep this document and the traceability document available.
4. Confirm that the demonstration profile below produces a result.
5. Return to the input form so the visitor can see the workflow execute.

An internet connection is needed to access the hosted application. A verified local startup procedure has not yet been documented.

## Online Run Instructions

### Part 1 — Submit a Vehicle Profile

Open:

https://carfair-price-comparison.vercel.app/

Enter or confirm:

| Field | Value |
| --- | --- |
| Model year | 2020 |
| Manufacturer | Toyota |
| Model | Camry SE |
| Mileage | 45,000 miles |
| Fuel type | Any fuel type |
| Asking price | $25,000 |

Select **Check price**.

### Part 2 — Review the Pricing Evidence

Show the visitor:

- The submitted vehicle summary.
- The estimated price range.
- The asking-price assessment.
- The number of matching records.
- The displayed comparable listings.
- The data-source and limitation information.

A previous browser walkthrough displayed:

| Output | Observed value |
| --- | --- |
| Estimated range | $23,000–$27,400 |
| Asking-price assessment | Within fair range |
| Matching indexed records | 47 |
| Displayed comparable records | Closest 12 |

These values are an observed reference for the deployed demonstration. They are not independently validated market values or guaranteed outputs after changes to the application or dataset.

### Part 3 — Compare Two Candidates

In **Compare two candidate vehicles**:

1. Select two distinct records using Candidate A and Candidate B.
2. Select **Compare vehicles**.
3. Review the candidate identifiers and displayed attributes.

The default comparison observed during the walkthrough used:

- Candidate A: **KAG-672214**
- Candidate B: **KAG-672282**

The output displayed listing price, mileage, fuel/transmission, engine, damage information, ownership information, and seller.

Confirm that the selected candidate identifiers match the displayed comparison. Record-level accuracy must be checked against the underlying data before marking the comparison requirement as verified.

## Live Model-to-Product Trace

Use the trace displayed on the result page:

**N-BUY-03 — Understand data limits → StR-BUY-03 — Disclose evidence context → UC.1.10 — Present result and comparables → Result page**

### How to Show the Trace

1. Locate N-BUY-03 in the MBSE model.
2. Show the relationship to StR-BUY-03.
3. Show the related UC.1.10 behavior.
4. Return to the running application.
5. Point to the dataset source, date, selection criteria, and limitations.

Explain that the buyer needs this context to interpret the result appropriately.

The referenced objects and relationships must exist in the approved model. A trace label in the interface alone is not sufficient evidence.

## Suggested Live Presentation Timing

| Segment | Content | Approximate time |
| --- | --- | --- |
| System introduction | Identify the buyer, the pricing problem, and the CarFair system boundary. | 20 seconds |
| Running demonstration | Execute the price check, show the evidence, and demonstrate candidate comparison. | 1 minute |
| Model trace | Follow one need to its requirement and corresponding application behavior. | 1 minute |

Be ready to answer an unscripted question using the model, such as:

- Where does this behavior come from?
- Which requirement does this result support?
- How is the dataset participant represented?
- Which parts are implemented and which are stubbed?

## Real Implementation and Stub Boundaries

A stub substitutes simplified behavior for an unfinished component or interaction.

Historical data is not automatically a stub. A local historical index may be a real data source for the selected increment. The classification depends on the actual code and its relationship to the model.

| Area | Evidence currently available | What can currently be claimed | Remaining source verification |
| --- | --- | --- | --- |
| Buyer interface | Input form and action buttons were used. | A browser interaction path exists. | Locate the entry point and event handlers. |
| Input validation | The default valid profile was accepted; the interface reports validation support. | Valid-input submission was observed. | Verify rejection rules, standardization, and error messages. |
| Comparable selection | A comparable table and record count appeared. | Comparable evidence is displayed. | Confirm filtering code and whether outputs are computed or fixed. |
| Dataset access | Interface describes a Kaggle-derived historical browser index. | The demo identifies a historical evidence source. | Confirm the data file, loading mechanism, and preparation process. |
| Price calculation | Numerical bounds appeared; interface describes an interquartile method. | A numerical result is displayed. | Verify the algorithm, quartile convention, rounding, and data inputs. |
| Asking-price assessment | The example produced Within fair range. | One classification outcome was observed. | Verify all classifications and boundary conditions. |
| Candidate comparison | Selecting Compare vehicles produced side-by-side output. | The comparison interaction executed. | Confirm values are populated from selected records and selections update correctly. |
| External services | No live external service call was established by the walkthrough. | Live marketplace integration has not been demonstrated. | Identify any real service calls or substituted interactions. |

Do not claim that every component is real, or that every component is stubbed, until this review is complete.

## Implementation Mapping

The following responsibilities must be mapped to actual repository files and functions.

| Responsibility | Model correspondence | Source location |
| --- | --- | --- |
| Buyer-facing input and result views | X.1 interaction with C.1; UC.1.1–UC.1.3, UC.1.10–UC.1.14 | Pending source review. |
| Input validation and normalization | C.1; UC.1.4 | Pending source review. |
| Request coordination | C.1; UC.1.5–UC.1.10 | Pending source review. |
| Comparable data access and filtering | C.1 interaction with X.2; UC.1.5–UC.1.7 | Pending source review. |
| Range calculation | C.1; UC.1.8 | Pending source review. |
| Asking-price assessment | C.1; UC.1.9 | Pending source review. |
| Candidate comparison | C.1; UC.1.12–UC.1.14 | Pending source review. |

If the lab requires front-end, service, data, and model implementation roles, explain where each applicable responsibility resides. Do not imply that separate services or an AI model exist unless the source demonstrates them.

## Data Context

The deployed interface reports:

- Dataset: Kaggle Used Cars Dataset.
- Historical date: April 2023.
- Browser index: 19,200 listings from 762,091 source rows.
- Selection rules: same manufacturer/model, ±2 years, ±30,000 miles, and optional fuel type.
- Calculation description: interquartile listing-price range.

The dataset preparation and calculation details remain subject to source verification.

Explain during the demonstration that:

- Listing prices are not verified sale prices.
- Historical records are not live market quotes.
- Displayed history information is not independently verified.
- CarFair provides decision support, not a certified appraisal.

## Outside the Demonstrated Increment

The current walkthrough does not establish:

- Live marketplace integration.
- Certified valuation or pricing accuracy.
- Physical inspections or title verification.
- Purchase, financing, or insurance transactions.
- A trained valuation-model integration.
- Complete UC.2 or UC.3 implementation.
- Production reliability, monitoring, or recovery behavior.

Invalid-input and insufficient-data handling remain acceptance checks to execute. Their pending status does not remove them from the working specification.

## Local Run Instructions

Pending access to and verification of the complete source corresponding to the deployed application.

Before claiming local reproducibility, document:

1. Repository commit.
2. Application directory.
3. Required tools and versions.
4. Dependency installation, if applicable.
5. Required data files and configuration.
6. Exact startup command.
7. Local URL.
8. Results of repeating the demonstration.

## Execution Evidence

### Preliminary Browser Walkthrough

A walkthrough exercised the hosted application and observed:

- Submission of the default Toyota Camry SE profile.
- A price range, asking-price classification, and comparable table.
- Data-context disclosure.
- A two-candidate comparison result.

The walkthrough was not tied to a recorded application commit or dataset checksum. It therefore serves as preliminary execution evidence rather than a reproducible acceptance-test record.

### Team Verification Record

Complete this table after repeating the demonstration against an identified version.

| Field | Record |
| --- | --- |
| Execution date and time | Pending |
| Tester | Pending |
| Application commit or deployment version | Pending |
| Dataset version or checksum | Pending |
| Browser and version | Pending |
| Hosted or local environment | Pending |
| Input profile | Pending |
| Observed price result | Pending |
| Selected comparison candidates | Pending |
| Observed comparison result | Pending |
| Evidence location | Pending |
| Pass/fail and unresolved issues | Pending |

Do not record an unexecuted check as passed.

## Completion Checklist

- [x] A hosted demonstration URL is available.
- [x] The default price-check path produced a visible result during a browser walkthrough.
- [x] A two-candidate comparison produced visible output during the walkthrough.
- [x] The result page displayed data context and limitations.
- [ ] The team has repeated the demonstration against an identified application and data version.
- [ ] Implementation roles are mapped to actual source files.
- [ ] Real and stubbed behavior is confirmed from source.
- [ ] The dataset preparation process is documented.
- [ ] Calculation and selection rules are independently verified.
- [ ] Invalid-input and insufficient-data cases are checked.
- [ ] The live trace is confirmed against the approved MBSE model.
- [ ] Model identifiers are consistent across artifacts.
- [ ] Local startup is documented and verified.
- [ ] Actual AI assistance and human review are recorded in the prompt log.

## Related Documents

- [README](../README.md)
- [Specification](../SPEC.md)
- [System context](context.md)
- [Traceability](traceability.md)
- [AI assistance log](prompt-log.md)is run.
