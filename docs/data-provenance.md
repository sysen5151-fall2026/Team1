# Data provenance and reproducibility

## Inspected asset

`app/data/cars-data.js` is the existing repository index and byte-matches the deployed asset after HTTP decompression. SHA-256: `c69a8c901c50d548b7f50a5542d62ab8c9c2f42dc6dd20ede3617dfb468e038d`. Schema/unique-ID checks execute against all **19,200** records. See [verification](verification.md).

The asset identifies its source as [Used Cars Dataset by Andrei Novikov](https://www.kaggle.com/datasets/andreinovikov/used-cars-dataset). Metadata reports April 2023 collection, 762,091 original rows, 756,759 valid rows, 20 manufacturers, 240 models, October 5, 2026 generation, and a deterministic reservoir sample capped at 80 listings per model. These preparation claims are embedded metadata, not independently reproduced from the original source. No original preparation script or downloaded source snapshot was recovered. The deployed methods page's phrase “reproducibly sampled” must not be used as proof of reproduced data preparation.

The metadata labels the license CC0/Public Domain; this update does not independently establish the original source licensing. Existing data is retained, not newly acquired market data.

## Eight provenance fields

| Field | Bundled context / status |
| --- | --- |
| Source name | Used Cars Dataset by Andrei Novikov; embedded metadata |
| License | CC0: Public Domain; source label, not independently verified |
| Download date | **Unknown**; not inferred from generation date |
| Version/as-of | bundled-2026-10-05 / April 2023 |
| Available fields | make/model, year, mileage, price, fuel, transmission, condition/ownership flags, seller and other index fields |
| Geographic coverage | U.S. national sample per prototype; no record-level regional identifiers |
| Model-year coverage | 1995–2023 observed in index |
| Refresh cadence | Static historical snapshot; no automatic refresh |

The bundled demonstration context is not an operator-approved production release. NFR-04 is not fully met for the original index while download provenance is missing. Loading the snapshot today is a separate event, not the original Kaggle download.

## Actual query-time method

`core.js:assess` filters same make/model (trimmed, case-insensitive), ±2 years, ±30,000 miles and optional fuel. Results rank by year distance ×10,000 + mileage distance, then ID. Percentiles use all matching prices; at most ten supporting records are displayed. Linear interpolation uses `(n-1)*q`, rounded endpoints to $50. Tests use independent hand-calculated fixtures. This verifies the algorithm used, not market accuracy.

Record-level source/version/as-of/request/candidate links are attached to outgoing displayed evidence. Unknown condition flags remain unknown; user notes are unverified and never adjust the range. Candidate comparison does not equate missing factors with equality. There is no regional, inflation or condition-price adjustment.

## Remaining provenance work

The team/operator must supply the original download date, source checksum/version, preparation script and decisions if full source-to-index reproducibility or production approval is claimed. Source metadata and example fixtures cannot stand in for that evidence. Synthetic fixtures in `tests/` verify software only and are not market observations.
