# CarFair System Context

## Purpose

This document records the CarFair system boundary and the information exchanged with external actors and enabling systems for the Chapters 1–2 Product Build.

It is based on the team's Business and Mission Analysis draft. Names and exchanges must remain consistent with the final Innoslate context and behavior models.

## System of Interest

The system of interest is the CarFair platform.

CarFair is intended to accept vehicle details and an asking price, retrieve comparable historical vehicle records, calculate descriptive statistics, classify the asking price, and present comparison evidence.

These are intended capabilities. The Chapter 2 walking skeleton will use fixed demonstration data rather than implement the complete capabilities.

## System Boundary

The following responsibilities are inside the CarFair boundary:

- Receiving and presenting user information.
- Validating and normalizing vehicle inputs.
- Coordinating comparable-record retrieval.
- Calculating descriptive price statistics.
- Classifying the asking price.
- Presenting comparison evidence.

The following actors and enabling systems are outside the CarFair boundary:

- Used-Car Buyer
- Private Seller
- Historical Vehicle Data Source
- Team Operator

CarFair does not inspect vehicles, verify title or accident history, process sales, provide financing or insurance, or issue certified appraisals.

## External Actors and Boundary Exchanges

The exchange forms below are preliminary descriptions, not finalized interface contracts.

| External actor or system | Direction | Information crossing the boundary | Preliminary form |
|---|---|---|---|
| Used-Car Buyer | Buyer → CarFair | Make, model, year, mileage, transmission type, fuel type, region, and asking price | Structured vehicle-input fields |
| Used-Car Buyer | CarFair → Buyer | Comparable vehicles, median price, estimated range, sample size, price distribution, classification, and explanation | Displayed comparison results |
| Private Seller | Seller → CarFair | Vehicle details and a proposed asking price | Structured vehicle-input fields |
| Private Seller | CarFair → Seller | Comparison evidence and asking-price classification | Displayed comparison results |
| Historical Vehicle Data Source | CarFair → Data Source | Criteria identifying relevant comparable vehicles | Structured retrieval request; exact access mechanism to be determined |
| Historical Vehicle Data Source | Data Source → CarFair | Comparable historical vehicle records and listing prices | Structured records; final dataset format to be determined |
| Team Operator | Operator → CarFair | Data-source updates and supported-coverage settings | Administrative inputs; exact mechanism to be determined |

## Primary Operational Scenario

UC.1 — Evaluate Asking Price is the primary scenario for the Chapter 2 walking skeleton.

1. The Used-Car Buyer submits vehicle details and an asking price.
2. CarFair coordinates the comparison request.
3. The Historical Vehicle Data Source participant returns fixed demonstration records.
4. CarFair returns fixed demonstration comparison results.
5. The buyer views the results.

This is a summary of the boundary exchanges. The detailed call order will be recorded in docs/walking-skeleton.md and aligned with the final Innoslate sequence diagram.

Private Seller and Team Operator remain part of the system context, but their separate workflows are not implemented in this first walking-skeleton scenario.

## Assumptions and Open Decisions

- The final historical vehicle dataset has not been specified in this document.
- Dataset access format and retrieval mechanism remain to be selected.
- Administrative exchanges require confirmation against the final Innoslate model.
- The data-source name will be standardized as Historical Vehicle Data Source across documentation and model views.
- The walking skeleton uses fixed demonstration data and does not establish real pricing accuracy.

## Model Traceability

The external actors and systems listed here must correspond to the entities in the Innoslate Universe hierarchy and system context diagram.

External entities must use the external numbering convention required by the Lab Manual, such as X. or Ext.

The detailed implementation participants and their call order must be checked against the final UC.1 action/activity and sequence diagrams before implementation.
