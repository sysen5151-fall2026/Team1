# CarFair working specification · PMC2

Basis: supplied System Requirements Definition, Section 3, and Design Definition, Tables 1–9. `SRD` refers to the system baseline; `CE` refers to the component report aliases. Numeric requirement IDs are document-scoped and must not be treated as globally unique. This specification records the tested prototype and does not approve candidate requirements.

## System boundary and implementation

`F.2 / P0 CarFair Platform` provides pricing decision support. External participants: buyer, seller, Used-Car Dataset and Team Operator. Six internal responsibilities P1–P6 are implemented in one browser application. Selected decomposition: F.2.2.1–F.2.2.3 under comparable evidence. See [architecture](docs/architecture.md).

## Acceptance criteria

| ID | Source | Criterion | Check |
| --- | --- | --- | --- |
| AC-01 | SRD 1.1.5, 1.1.6, 1.2.5 | Accept year/make/model/mileage/region/asking price; identify missing required values; reject invalid numeric values | Core checks; boundary tests |
| AC-02 | SRD 1.2.1; CE-I01/I04/O01/F01 | Query retains vehicle, declared criteria, request/candidate identity and active source/version | Query assertions |
| AC-03 | SRD 1.1.2; CE-I03/F02/N03 | Local result records retain their source/version/as-of and originating request/candidate | Provenance tests; not asynchronous reply verification |
| AC-04 | SRD 1.2.2; CE-O04/F03 | Buyer source outage, unsupported scope and fewer than 3 matches produce no numeric range and an explanatory notice | 0/2/3 fixture, scope/outage checks |
| AC-05 | SRD 1.2.3 | Supported buyer result displays 3–10 records, criteria and display count | Exactly 3, >10 fixture and real snapshot |
| AC-06 | SRD 1.2.6 | Seller receives a recommendation and evidence without inheriting the buyer 3-record threshold | 1/2-record seller fixtures |
| AC-07 | SRD 1.2.7; CE-I02/O03 | Comparison keeps both profiles and candidate-specific evidence; unavailable factors stay explicit | Binding tests plus browser comparison |
| AC-08 | SRD 1.2.8; CE-N01/N03 | Source/version/scope/condition status and asking-price limitation accompany buyer/seller results | Source review, provenance and browser check |
| AC-09 | SRD 1.1.3, 1.2.4, 1.4.2 | Each local publication receives a decision; require 8 metadata fields and 4 recorded approvals | Missing-field/review and accepted/rejected cases |
| AC-10 | Candidate NFR-03; CE-N02 | Rejected B does not replace active A; a subsequent query still uses A | Rejection then query integration fixture |

## Prototype choices, not newly approved requirements

Case-insensitive trimmed make/model matching; ±2 model years; ±30,000 miles inclusive; optional exact fuel match. Supported region is only `US-national`; no fabricated local-region adjustment. Sort by absolute year difference ×10,000 + mileage difference, then record ID. All matched prices feed linear-interpolated 25th/75th percentiles, rounded to nearest $50; display closest 10. Condition notes never adjust price. Seller zero-match behavior and comparison numeric support threshold are prototype choices; the report does not define a seller exception flow.

Publication requires release version plus source name, license, download date, version/as-of, available fields, geographic coverage, model-year coverage and refresh cadence; the four recorded review fields are license, coverage, completeness and quality. Field presence is not independent validation of metadata truth. Imported data stays in the current browser tab. No authentication or durable publication history is implemented.

## Candidate non-functional requirements

NFR-01 novice usability and NFR-02 comprehension need actual participants; no such study is claimed. NFR-03 retention is exercised only in this adapter. NFR-04 provenance completeness remains incomplete for the legacy bundled source because the original download date is unknown. Do not replace it with the generation date or claim full system acceptance from unit tests.

## Known verification boundaries

Model-only CE-IF01–06 inspections, D10 receiving control, X02 model destination, tunnel cleanup, model entity ID reconciliation, readable trace exports and operational sequence evidence remain with the model owners. Out-of-order asynchronous replies are not implemented by the synchronous snapshot adapter. Test passes establish only the cases executed at the recorded source hashes.
