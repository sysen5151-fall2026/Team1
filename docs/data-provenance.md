# CarFair Data Provenance

## Purpose

This document records the source, preparation, use, and limitations of the vehicle-listing data used by the CarFair Milestone 1 demonstration.

It supports:

- StR-BUY-02 — Present pricing evidence.
- StR-BUY-03 — Disclose evidence context.
- StR-BUY-04 — Compare candidate vehicles.

Requirement wording and identifiers must be reconciled with the approved MBSE model.

## Evidence Status

The source details below are reported by the deployed application.

The original dataset files, preparation scripts, and complete application source have not yet been inspected for this documentation. Reported metadata is therefore distinguished from independently verified provenance.

Unknown processing steps are marked as pending rather than described as completed.

## Data Source

| Item | Application-reported information | Verification status |
| --- | --- | --- |
| Dataset name | Kaggle Used Cars Dataset | Displayed in the application. |
| Dataset URL | https://www.kaggle.com/datasets/andreinovikov/used-cars-dataset | Linked from the application. |
| Data as-of date | April 2023 | Displayed in the application; confirm the date's meaning against the source. |
| Original source size | 762,091 rows | Reported by the application; not independently counted. |
| Browser index size | 19,200 listings | Reported by the application; not independently counted. |
| License | CC0: Public Domain | Displayed in the application; confirm against the source license. |

The as-of date is not the date on which the team downloaded or prepared the data. Those dates must be recorded separately.

## Application Data Asset

The team supplied this deployed JavaScript asset URL:

https://carfair-price-comparison.vercel.app/data/cars-data.js

Its contents and relationship to the displayed index remain to be verified.

| Item | Status |
| --- | --- |
| Deployed asset URL | Supplied by the team. |
| File contents and schema | Pending inspection. |
| Corresponding repository path | Pending source mapping. |
| Preparation script | Pending identification. |
| Source snapshot or version | Pending identification. |
| Generated asset checksum | Pending recording. |

This asset must not be treated as the complete application source. Filtering, calculation, and presentation logic may reside in other files.

## Dataset Role in the System

The modeled external data participant is:

**X.2 — Used-Car Dataset**

Within UC.1, CarFair obtains comparable records from this participant and uses them to produce pricing evidence.

The current interface describes a historical browser index. This represents historical dataset access and does not establish a live query to Kaggle, a marketplace, or a dealer inventory service.

The exact allocation between the external source, a prepared local copy, and application filtering must be confirmed from the implementation.

## Data Preparation Record

The application reports a smaller browser index derived from a larger source dataset. The exact transformation from 762,091 source rows to 19,200 indexed listings has not been verified.

Complete the following record from the actual preparation process:

| Preparation item | Required record | Current status |
| --- | --- | --- |
| Source acquisition | Download date, source version, and original filenames. | Pending |
| Source preservation | Original file checksum or another reproducible snapshot identifier. | Pending |
| Schema selection | Source columns retained, renamed, or omitted. | Pending |
| Vehicle-name handling | Manufacturer/model normalization rules, if any. | Pending |
| Numeric conversion | Price, mileage, and model-year parsing rules and units. | Pending |
| Missing or invalid records | Exclusion or retention rules and affected record counts. | Pending |
| Duplicate handling | Duplicate definition and treatment, if any. | Pending |
| Index selection | Filtering or sampling method used to produce the browser index. | Pending |
| Identifier mapping | Relationship between application record IDs and original records. | Pending |
| Output generation | Script, command, dependency versions, and output path. | Pending |
| Output verification | Final record count and generated file checksum. | Pending |

Do not assume that cleaning, deduplication, random sampling, or any particular normalization method occurred unless supported by the preparation code or records.

Any reduction of the dataset may affect coverage and representativeness. The selection method must be documented before the index is described as representative of the original dataset or the wider used-car market.

## Data Fields Used by the Demo

The interface displays or uses the following information:

| Field | Role in the demonstration |
| --- | --- |
| Record identifier | Identifies a comparable or selected candidate. |
| Manufacturer and model | Match the requested vehicle. |
| Model year | Supports comparable selection and vehicle display. |
| Mileage | Supports comparable selection and comparison. |
| Listing price | Supplies pricing evidence and candidate comparison values. |
| Fuel type | Supports optional filtering and comparison. |
| Transmission | Provides comparison context when available. |
| Engine | Provides comparison context when available. |
| Damage/history information | Provides reported history context when available. |
| Ownership information | Provides reported ownership context when available. |
| Seller | Identifies the seller represented in the listing record. |

The exact source column names and internal field names remain to be mapped.

Displayed identifiers such as `KAG-672214` must not be assumed to be original source identifiers until their construction is verified.

## Query-Time Selection and Calculation

Dataset preparation and query-time filtering are different steps. The preparation process creates the available index; query-time filtering selects records from that index for a particular vehicle profile.

### Comparable Selection

The application describes the following criteria:

- Same manufacturer and model.
- Model year within ±2 years.
- Mileage within ±30,000 miles.
- Fuel type matched when a specific fuel filter is selected.

These are interface-reported rules. Verify their exact implementation, including boundary inclusion and vehicle-name matching, against the source code.

### Price Range

The application describes the estimate as an interquartile listing-price range.

The following details remain to be confirmed:

- Which selected records contribute to the calculation.
- How invalid or missing prices are handled.
- The quartile calculation convention.
- Currency rounding and display precision.
- The minimum number of records required for an estimate.
- Behavior when evidence is insufficient.

### Displayed Comparable Subset

A browser walkthrough of the default example showed 47 matching indexed records and displayed the closest 12.

The definition of “closest,” the ordering method, and the relationship between displayed records and calculation inputs require source verification.

Do not assume that only the visible records are used to calculate the range.

## Missing and Uncertain Information

Missing information must remain distinguishable from confirmed facts.

For example:

- “No damage reported” does not establish that a vehicle has never been damaged.
- Unknown ownership information does not establish multiple owners or a single owner.
- Missing vehicle specifications should not be replaced with invented values.

Check the source-to-interface mapping to ensure that unknown values retain their meaning.

## Historical Data and Stub Distinction

A historical data index is not automatically a stub.

- A historical index can supply actual records used by working filtering and calculation code.
- A stub supplies simplified or fixed behavior in place of an unfinished interaction.
- A simulated external connection should be identified as such even when it returns records derived from a real dataset.

The current browser walkthrough alone does not determine which internal steps are implemented or stubbed. Record the confirmed boundaries after inspecting the source.

## Limitations

### Historical Coverage

The interface identifies April 2023 data. Results should not be presented as current market quotes.

### Asking Prices

Listing prices represent asking prices, not verified completed-sale prices.

### Vehicle Condition

CarFair does not inspect vehicles or independently verify damage, maintenance, title, or ownership history.

### Index Coverage

The reported browser index is smaller than the original source. Its selection process may omit makes, models, locations, or other segments.

Coverage and representativeness remain unverified.

### Comparability

Matching manufacturer, model, year, mileage, and optional fuel type does not ensure equivalence in condition, trim, equipment, location, or other value-related attributes.

### Interpretation

The estimated range supports user judgment. It is not a certified appraisal or a guarantee of transaction value.

## License and Attribution

The application labels the source license as **CC0: Public Domain**.

Before redistributing the dataset or a derived index:

1. Confirm the license for the specific downloaded dataset version.
2. Record the source URL and snapshot details.
3. Document any applicable source notices.
4. Describe transformations made by the team.

Retain the source reference for provenance even where attribution is not legally required.

This document records the application's license label; it does not independently verify licensing status.

## Reproducibility Record

Complete this table for the dataset used in the milestone demonstration.

| Field | Value |
| --- | --- |
| Source URL | https://www.kaggle.com/datasets/andreinovikov/used-cars-dataset |
| Source version or snapshot | Pending |
| Download date | Pending |
| Original filenames | Pending |
| Original file checksum | Pending |
| Preparation script and repository commit | Pending |
| Preparation command | Pending |
| Preparation date | Pending |
| Input row count | Pending independent count |
| Excluded row counts and reasons | Pending |
| Output row count | Pending independent count |
| Generated asset repository path | Pending |
| Generated asset checksum | Pending |
| Reviewer | Pending |

## Verification Checklist

- [ ] Original dataset and version identified.
- [ ] License checked against the source.
- [ ] Meaning of the historical date confirmed.
- [ ] Source and index row counts independently checked.
- [ ] Source fields mapped to application fields.
- [ ] Filtering, sampling, and cleaning steps documented.
- [ ] Record identifiers mapped to source records.
- [ ] Missing and uncertain values retain their meaning.
- [ ] Query-time selection rules verified.
- [ ] Range calculation inputs and method verified.
- [ ] Index generation can be reproduced.
- [ ] Application disclosures match the verified provenance.

## Related Documents

- [Project overview](../README.md)
- [Specification](../SPEC.md)
- [System context](context.md)
- [Walking skeleton](walking-skeleton.md)
- [Traceability](traceability.md)
- [AI assistance log](prompt-log.md)
