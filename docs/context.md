# CarFair system context · PMC2

P0 CarFair Platform performs F.2 Provide pricing decision support. Its internal responsibilities are P1 validation, P2 evidence, P3 pricing, P4 comparison, P5 presentation and P6 governance. See [architecture](architecture.md).

| External participant/function | Information into CarFair | Information out |
| --- | --- | --- |
| Used-Car Buyer / F.1 Assess a vehicle | I1 session initiation, I2 vehicle profile, I3 second candidate | O1 guidance, O2 pricing, O3 comparison, O4 exceptions |
| Used-Car Dataset / F.3 Supply listing evidence | I4 matched records | Q1 query |
| Private Seller / F.4 Plan a listing | I2 seller profile | O6 recommendation |
| Team Operator / F.5 Govern dataset release | I5 candidate version, metadata and review decisions | O5 publication decision |

The browser uses a prepared historical snapshot as a local representation of the evidence source. It is not a live Kaggle or marketplace request. Operator workflow is tab-local; no identity or durable approval service is present. Earlier C.1/C.1.1 identifiers belong to earlier artifacts; this repository uses the latest report's P0 alias and records the P0.2/P2 alias issue explicitly.

Inspection, title verification, transaction/payment processing, insurance, financing and certified appraisal are outside scope. Historical asking prices do not establish transaction value. Only a U.S. national sample is supported; unavailable regional detail is not inferred.
