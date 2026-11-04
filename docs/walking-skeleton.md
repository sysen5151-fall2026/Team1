# Current walking skeleton · PMC2

The original Milestone 1 notes are preserved under `archive/milestone1/`. The source corresponding to the current deployed browser prototype is now in `app/` and can run locally.

Use [the five-minute demo guide](pmc2-demo.md), [architecture](architecture.md), [requirements-to-code mapping](traceability.md), and [recorded verification](verification.md). [Environment](environment.md) gives exact startup/test commands.

The connected path is profile input → validation → local comparable retrieval → pricing → disclosure. Selected function F.2.2 expands into query formation, evidence association and availability classification. Comparison retains candidate A while requesting B; local publication decisions govern subsequent query context.

Real: input validation, local index filtering, arithmetic, candidate retention, disclosures and metadata/review gate execution. Local substitutes: snapshot adapter instead of a live data service; checkbox-driven source outage instead of a real network failure. Not implemented: authenticated/persistent publication, asynchronous transport, current-market valuation or saved-model repairs. Historical data itself is not a fixed-response stub.
