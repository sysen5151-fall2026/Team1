# CarFair

## Operational Concept (OpsCon)

In normal operation, a used-car buyer enters a vehicle make, model, year, mileage, transmission type, fuel type, region, and asking price. CarFair validates that the input falls within the supported scope, retrieves comparable historical listings, calculates transparent descriptive statistics, classifies the asking price, and displays the evidence. The buyer then uses this information to decide whether to continue evaluating the vehicle. A private seller may use the same operational flow to benchmark a prospective listing price.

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

CarFair supports used-car pricing decisions by presenting comparable historical listings, a median price, an estimated price range, sample size, price distribution, and an explanation of whether an asking price is below, within, or above the comparison range.

## System Scope

The system of interest is the CarFair platform.

External actors and enabling systems:
- Used-Car Buyer
- Private Seller
- Historical Vehicle Data Source
- Team Operator

CarFair does not inspect vehicles, verify title or accident history, process sales, issue financing or insurance, or provide a certified appraisal.

## Primary Use Case

UC.1 — Evaluate Asking Price

1. The Used-Car Buyer opens CarFair and selects fair-price evaluation.
2. The buyer enters make, model, year, mileage, transmission type, fuel type, region, and asking price.
3. CarFair validates that the values are complete and within supported coverage.
4. CarFair normalizes the vehicle attributes for comparable retrieval.
5. CarFair requests comparable listings from the Historical Vehicle Data Source.
6. The Historical Vehicle Data Source returns comparable vehicle records.
7. CarFair calculates median price, estimated range, sample size, and price distribution.
8. CarFair classifies the asking price and identifies explanatory factors.
9. CarFair displays comparison evidence and classification for the buyer to use in a purchase decision.

## Current Development Stage

Repository initialization for the Chapters 1–2 Product Build.

The use case above describes intended system behavior, not functionality already implemented.

The next implementation increment is a walking skeleton that connects the modeled participants and returns fixed demonstration data. Real data access and production pricing logic are not implemented at this stage.

## Planned Project Documentation

- `docs/context.md` — external systems and boundary exchanges
- `docs/environment.md` — development tools and versions
- `docs/adr/0001-initial-toolchain.md` — initial toolchain decision
- `docs/prompt-log.md` — AI assistance and human review records
- `docs/user-story-map.md` — user story map derived from UC.1
- `docs/walking-skeleton.md` — call sequence derived from the Innoslate model
- `SPEC.md` — placeholder headings for the next requirements increment
