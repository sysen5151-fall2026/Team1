# CarFair

## Operational Concept (OpsCon)

A buyer can initiate a price check, provide vehicle information,
receive fair-price evidence, request a two-vehicle comparison,
and review the comparison. The buyer can also refine the
comparable set. A seller can use the same market evidence to
obtain a listing-price recommendation. CarFair validates each
profile, requests comparable records from the Used-Car Dataset,
calculates market indicators, assesses price position, and
presents the evidence. The operator provides coverage policy
and monitors data-status information; these support activities
are outside the selected normal user use case.

## Course and Team

SYSEN 5151 — Foundations of Systems Engineering

Team 1

Team members:

- Rantong Su
- Lurui Zheng
- Daizhu Li
- Xihe Xu
- Hongyu Pan

## Project Purpose

CarFair supports used-car pricing decisions by presenting
comparable vehicle records and pricing evidence.

The platform helps buyers assess asking prices and compare
candidate vehicles. It also helps private sellers review
listing-price recommendations.

The results support user judgment rather than replace it.

## System Scope

The system of interest is C.1 CarFair Platform.

External participants:

- X.1 Used-Car Buyer
- X.2 Used-Car Dataset
- X.3 Private Seller
- X.4 Team Operator

CarFair is responsible for processing vehicle information,
requesting comparable records, analyzing pricing evidence,
and presenting results.

Physical vehicle inspections, transactions, financing,
insurance, title verification, and certified appraisals
are outside the selected system scope.

## Use Cases

- UC.1 — Price Check and Candidate Comparison
- UC.2 — Refine Comparable Set
- UC.3 — Recommend Listing Price

## Selected Use Case for the Walking Skeleton

UC.1 — Price Check and Candidate Comparison

1. The Used-Car Buyer initiates a price-check session.
2. CarFair requests vehicle information.
3. The buyer provides vehicle information.
4. CarFair validates and standardizes the vehicle profile.
5. CarFair requests comparable vehicle records.
6. The Used-Car Dataset receives the query.
7. The dataset retrieves and returns matching historical listings.
8. CarFair calculates an estimated fair-price range.
9. CarFair assesses the asking price and key value factors.
10. CarFair presents the fair-price result and comparable records.
11. The buyer reviews the fair-price result.
12. The buyer requests a two-vehicle comparison.
13. CarFair compares the candidate vehicles and presents the result.
14. The buyer reviews the comparison.

This sequence describes intended system behavior, not
functionality already implemented.

## Chapters 1–2 Development Scope

The initial implementation increment is a walking skeleton
that connects the selected modeled participants and returns
fixed demonstration responses.

It is intended to demonstrate the interaction path, not
pricing accuracy or production readiness.

Real data integration, production pricing logic, and real
model calls are outside this stubbed implementation increment.

## Available Documentation

- [System context](docs/context.md): system boundary,
  external participants, and information exchanges.

## Planned Documentation

The following files will be added as the corresponding work
is completed:

- docs/environment.md — development tools and versions.
- docs/adr/0001-initial-toolchain.md — toolchain decision
  and rationale.
- docs/prompt-log.md — AI assistance and human review records.
- docs/user-story-map.md — stories derived from the use cases.
- docs/walking-skeleton.md — modeled interaction sequence,
  implementation mapping, and demonstration instructions.
- SPEC.md — headings for the next requirements increment.

## Current Status

Repository initialization and system-context documentation
are complete.

The remaining documentation, walking-skeleton implementation,
and execution verification are in progress.
