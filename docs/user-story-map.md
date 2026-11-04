# User stories and prototype coverage · PMC2

| User goal | Requirement basis | Product path | Evidence/limit |
| --- | --- | --- | --- |
| Buyer supplies a usable vehicle profile | StR-BUY-01; SRD 1.1.5/1.2.5 | Buyer form → validation/guidance | Six required fields; novice study not performed |
| Buyer interprets comparable asking prices | StR-BUY-02/03; SRD 1.2.2/1.2.3/1.2.8 | Check price → result/disclosures or exception | Real local filtering; ≥3 matches; 3–10 displayed |
| Buyer compares two candidates | StR-BUY-04; SRD 1.1.1/1.2.7 | Save A → enter B → compare | Separate profiles/provenance; missing factors explicit |
| Seller evaluates a proposed listing price | StR-SEL-01/02; SRD 1.1.6/1.2.6/1.2.8 | Seller form → recommendation | No inherited buyer threshold; seller failure semantics remain prototype-specific |
| Operator controls release context | StR-OPS-01/02; SRD 1.1.3/1.2.4/1.4.2 | Submit metadata/reviews → decision → query | Local gate/retention; no authentication or persistent audit log |
| Reviewer follows the selected function | CE-F01/F02/F03 | Engineering evidence + code + model | Same synchronous `assess` function; saved-model evidence is separate |

These stories explain observable scope. They are not new approved requirement entities or claims of stakeholder validation.
