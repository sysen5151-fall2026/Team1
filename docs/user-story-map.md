# CarFair User Story Map

## Source Use Cases

This map is based on the following CarFair use cases:

- UC.1 — Price Check and Candidate Comparison
- UC.2 — Refine Comparable Set
- UC.3 — Recommend Listing Price

The stories describe intended user goals, not completed
software functionality.

## User Activities and Stories

| Activity | User story | Source use case |
|---|---|---|
| Start a price check | As a buyer, I want to start a price-check session so that I can evaluate a candidate vehicle. | UC.1 |
| Provide vehicle information | As a buyer, I want to provide vehicle details and an asking price so that I can receive relevant pricing evidence. | UC.1 |
| Review pricing evidence | As a buyer, I want to see a fair-price result and comparable records so that I can judge the asking price. | UC.1 |
| Compare candidate vehicles | As a buyer, I want to compare two vehicles so that I can review their relative value. | UC.1 |
| Refine the comparable set | As a buyer, I want to refine comparable records so that the evidence better matches my needs. | UC.2 |
| Review a listing-price recommendation | As a private seller, I want to obtain a listing-price recommendation so that I can decide on an asking price. | UC.3 |

## Selected Walking-Skeleton Slice

The selected slice follows UC.1:

1. Start a price-check session.
2. Provide demonstration vehicle information.
3. Pass a comparable-record request to the data participant.
4. Return fixed comparable records.
5. Present a fixed price-check result.
6. Request a two-vehicle comparison.
7. Present a fixed comparison result.

This slice is intended to demonstrate the buyer-facing
interaction path using stubs.

It does not demonstrate pricing accuracy or production readiness.

## Activities Outside the Selected Slice

- UC.2 comparable-set refinement.
- UC.3 listing-price recommendation.
- Team Operator configuration workflows.
- Real data retrieval.
- Production pricing calculations.
- Real model calls.

These exclusions apply to this walking-skeleton increment,
not to the overall intended CarFair system.

## Supporting Participant

The Team Operator defines the supported data scope.
This participant remains part of the system context but
does not act in the selected UC.1 buyer interaction path.

## Implementation Status

Application coding has not started.
The selected slice has not yet been demonstrated in software.
