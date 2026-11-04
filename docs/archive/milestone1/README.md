# CarFair

CarFair supports used-car pricing decisions by presenting comparable vehicle listings, estimated price ranges, and evidence for comparing candidate vehicles.

The platform helps buyers assess asking prices. The broader project also supports private sellers in considering listing prices. Results support user judgment rather than replace it and are not certified appraisals.

**Live demonstration:** https://carfair-price-comparison.vercel.app/

## Course and Team

SYSEN 5151 — Foundations of Systems Engineering

Team 1

Team members:

- Rantong Su
- Lurui Zheng
- Daizhu Li
- Xihe Xu
- Hongyu Pan

## Problem and Mission

Used-car buyers and private sellers need understandable pricing evidence to evaluate asking prices and make informed decisions. Vehicle listings vary in age, mileage, specifications, and available condition information, making direct comparisons difficult.

CarFair's mission is to help users interpret comparable-listing evidence by presenting an estimated price range, relevant vehicle attributes, and the source and limitations of the data.

## System of Interest and Boundary

The system of interest is **C.1 CarFair Platform**.

CarFair is responsible for:

- Receiving and validating vehicle information.
- Retrieving and filtering comparable vehicle records.
- Calculating an estimated price range.
- Assessing an asking price relative to that range.
- Presenting comparable records and data limitations.
- Comparing available attributes of two candidate vehicles.

The following activities are outside the system boundary:

- Physical vehicle inspections.
- Vehicle purchase transactions.
- Financing and insurance.
- Title verification.
- Certified appraisals.
- Independent verification of vehicle condition or completed sale prices.

### External Participants

| Model ID | Participant | Information exchanged with CarFair |
| --- | --- | --- |
| X.1 | Used-Car Buyer | Provides vehicle information and asking price; requests and reviews pricing evidence and candidate comparisons. |
| X.2 | Used-Car Dataset | Supplies historical vehicle listing records used as comparable evidence. |
| X.3 | Private Seller | Requests and reviews evidence to support a listing-price decision in the broader operational concept. |
| X.4 | Team Operator | Provides coverage policy and monitors data-status information. |

The current demonstration uses a historical data index described by the interface. It should not be interpreted as a live connection to a vehicle marketplace.

## Operational Concept (OpsCon)

A buyer initiates a price-check session and provides vehicle information. CarFair validates the vehicle profile, retrieves comparable listing records, calculates pricing indicators, assesses the asking price, and presents the supporting evidence.

The buyer reviews the result and can select two candidate vehicles for a side-by-side comparison.

The broader operational concept also includes refining the comparable set and supporting private sellers with listing-price recommendations. The team operator provides coverage policy and monitors data status; these support activities are outside the selected normal buyer use case.

These broader activities describe modeled scope and do not imply that every workflow has been completed in the Milestone 1 implementation.

## Modeled Use Cases

- **UC.1 — Price Check and Candidate Comparison**
- **UC.2 — Refine Comparable Set**
- **UC.3 — Recommend Listing Price**

The selected use case for the Milestone 1 walking skeleton is **UC.1 — Price Check and Candidate Comparison**.

## Selected Use Case for the Walking Skeleton

1. The Used-Car Buyer initiates a price-check session.
2. CarFair requests vehicle information.
3. The buyer provides vehicle information.
4. CarFair validates and standardizes the vehicle profile.
5. CarFair requests comparable vehicle records.
6. The Used-Car Dataset receives the query.
7. The dataset retrieves and returns matching historical listings.
8. CarFair calculates an estimated fair-price range.
9. CarFair assesses the asking price and presents available value-related attributes.
10. CarFair presents the price result and comparable records.
11. The buyer reviews the result.
12. The buyer requests a two-vehicle comparison.
13. CarFair compares the candidates and presents the result.
14. The buyer reviews the comparison.

This sequence describes the modeled interaction path. The deployed demonstration represents dataset access through a historical browser index, rather than a verified live request to an external dataset service.

The mapping from these modeled steps to actual source files remains to be documented and verified.

## Milestone 1 Implementation Scope

The deployed walking skeleton supports a browser-based workflow:

**Enter vehicle information → Validate input → Retrieve comparables → Calculate a price range → Review evidence → Compare two candidates**

The interface includes:

- Vehicle year, manufacturer, model, mileage, fuel type, and asking-price inputs.
- A price-check action.
- An estimated price range and asking-price assessment.
- A table of comparable vehicle listings.
- Data-source information and limitations.
- A two-vehicle comparison view.

A browser walkthrough confirmed that the default price-check example produced a result and that the two-vehicle comparison displayed side-by-side evidence.

This confirms the observed demonstration path, not the accuracy of the valuation method or completion of every requirement. Source-code review and acceptance checks are still needed to verify calculation details, input handling, and implementation boundaries.

Separate completion of UC.2 and UC.3 has not yet been verified.

## Run the Online Demonstration

Open:

https://carfair-price-comparison.vercel.app/

### Example Price Check

Enter:

| Field | Value |
| --- | --- |
| Model year | 2020 |
| Manufacturer | Toyota |
| Model | Camry SE |
| Mileage | 45,000 miles |
| Fuel type | Any fuel type |
| Asking price | $25,000 |

Then:

1. Select **Check price**.
2. Review the estimated price range and asking-price assessment.
3. Review the comparable listings.
4. Review the data source, date, selection criteria, and limitations.
5. Select two candidate vehicles.
6. Select **Compare vehicles**.
7. Review the side-by-side comparison.

During a browser check of the deployed version, this example returned:

- Estimated range: **$23,000–$27,400**.
- Asking-price assessment: **Within fair range**.
- Matching evidence: **47 indexed listing records**, with the closest **12** displayed.

These are observed demonstration outputs. They may change if the implementation or dataset changes and do not establish current market value.

## Data Source and Limitations

The application identifies its data source as:

[Kaggle Used Cars Dataset](https://www.kaggle.com/datasets/andreinovikov/used-cars-dataset)

The interface reports:

- Data as-of date: **April 2023**.
- Browser index: **19,200 listings**.
- Original source size: **762,091 rows**.
- Dataset license: **CC0: Public Domain**.

These details are reported by the interface. The original dataset, license, and data-preparation process should be verified against the project source.

### Comparable Selection

The interface describes the selection criteria as:

- Same manufacturer and model.
- Model year within **±2 years**.
- Mileage within **±30,000 miles**.
- Optional fuel-type filtering.

The interface describes the calculation as an **interquartile listing-price range**. Exact filtering, sorting, and calculation behavior must be confirmed in the source code.

### Limitations

- Historical listing prices are not current market quotes.
- Asking prices are not verified transaction prices.
- Vehicle history and ownership information reflect dataset records, not independent verification.
- Missing information may affect the usefulness of a comparison.
- Results do not replace an inspection, title check, or professional appraisal.
- The demo does not establish a live marketplace integration or a trained valuation model.

## Model-to-Product Traceability

The deployed interface displays the following references:

| Interface area | Requirement references | Use-case references |
| --- | --- | --- |
| Vehicle information input | StR-BUY-01 | UC.1.1–UC.1.4 |
| Price result and comparable evidence | StR-BUY-02, StR-BUY-03 | UC.1.5–UC.1.11 |
| Two-vehicle comparison | StR-BUY-04 | UC.1.12–UC.1.14 |

The result page displays this example trace:

**N-BUY-03 — Understand data limits → StR-BUY-03 — Disclose evidence context → UC.1.10 — Present result and comparables → Result page**

For the live milestone review, the team should open the corresponding need and requirement in the MBSE model and then show where the running application presents the data context.

These interface references must be checked against the approved model and linked to actual source files and acceptance criteria. Displaying identifiers alone does not complete model-to-code traceability.

### Identifier Alignment

The supplied project documentation identifies the SoI as **C.1 CarFair Platform**, while the deployed interface displays **C.1.1 CarFair Platform**.

The team must confirm the intended model hierarchy and align these identifiers across the model, interface, and documentation.

## Repository Documentation

- [System context](docs/context.md): system boundary, external participants, and information exchanges.
- [Specification](SPEC.md): requirements and specification content to be completed against the approved baseline.

The following files were listed as planned in the earlier project documentation. Their presence and completeness should be checked:

- `docs/environment.md` — development tools and versions.
- `docs/adr/0001-initial-toolchain.md` — toolchain decision and rationale.
- `docs/prompt-log.md` — AI assistance and human review records.
- `docs/user-story-map.md` — stories derived from use cases.
- `docs/walking-skeleton.md` — implementation mapping, real/stub boundaries, and demonstration instructions.

## Local Setup

Local setup instructions are pending verification of the complete application source.

The online demonstration is currently available at:

https://carfair-price-comparison.vercel.app/

To make the repository reproducible, the team must add or identify the source corresponding to the deployed version and document:

1. The application directory and entry point.
2. Required development tools and versions.
3. Dependency installation steps, if applicable.
4. Required data files and configuration.
5. The verified startup command and local URL.
6. Steps to reproduce the demonstration.

No local startup command is specified here until it has been tested against the actual project structure.

## AI-Assisted Development

AI-assisted work must be recorded according to course requirements.

Records should identify:

- The task and relevant requirement or specification.
- The prompt or available interaction record.
- The generated or modified artifacts.
- Human review and verification performed.
- Known limitations or corrections.

AI-generated changes should be constrained by the project requirements and specification. Missing historical prompts should be identified as missing rather than reconstructed as original records.

## Current Status

The deployed walking skeleton has demonstrated:

- A buyer price-check result.
- Comparable vehicle evidence.
- Data-context disclosure.
- A two-candidate comparison.

Remaining Milestone 1 work includes:

- Adding or locating the complete deployed application source in this repository.
- Verifying local startup.
- Reviewing data preparation, filtering, and price calculations.
- Documenting actual implementation and stub boundaries.
- Aligning model identifiers.
- Completing need-to-requirement-to-code traceability.
- Checking acceptance criteria, including invalid-input and insufficient-data cases.
- Updating the specification and AI assistance records.

The MBSE model, repository, live demonstration, and Canvas self-assessment should describe a consistent system scope and implementation status.
