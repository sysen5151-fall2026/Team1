# CarFair System Context

## Purpose

This document records the CarFair system boundary and exchanges
with external participants for Chapters 1–2.

It reflects the team's Business or Mission Analysis report.
Participant names and exchanges must remain consistent with the
current Innoslate model.

## System of Interest

The system of interest is C.1 CarFair Platform.

CarFair supports used-car pricing decisions by processing vehicle
information, requesting comparable vehicle records, analyzing
pricing evidence, and presenting results.

Its intended capabilities include price checks, candidate-vehicle
comparison, comparable-set refinement, and listing-price
recommendations.

These are intended system capabilities, not claims of completed
implementation. The Chapter 2 walking skeleton uses fixed
demonstration responses.

## System Boundary

The following responsibilities are inside the CarFair boundary:

- Receiving vehicle profiles and user requests.
- Validating and standardizing vehicle information.
- Forming queries for comparable vehicle records.
- Analyzing pricing evidence and assessing asking prices.
- Comparing candidate vehicles.
- Presenting results and listing-price recommendations.

The following participants remain outside the boundary:

- X.1 Used-Car Buyer
- X.2 Used-Car Dataset
- X.3 Private Seller
- X.4 Team Operator

CarFair does not perform physical vehicle inspections, complete
transactions, provide financing or insurance, verify vehicle
titles or accident history, or issue certified appraisals.

## Boundary Rationale

The boundary covers the decision-support processing and
presentation performed by CarFair.

Buyers and sellers retain responsibility for their decisions.
Source-data production remains the responsibility of the
external data source. The Team Operator determines the
supported data scope, which the platform applies.

These responsibilities remain external because CarFair supports
pricing decisions without controlling the vehicles, transactions,
or original production of source records.

## External Participants and Boundary Exchanges

The forms below describe logical information exchanges.
They do not prescribe a finalized API or transport protocol.

| Source | Destination | Information crossing the boundary | Preliminary form |
|---|---|---|---|
| Used-Car Buyer | CarFair Platform | Vehicle information and asking-price inquiry | Structured vehicle profile and request |
| CarFair Platform | Used-Car Buyer | Request for vehicle information | User-facing input prompt |
| CarFair Platform | Used-Car Buyer | Fair-price result and comparable evidence | Displayed pricing result and comparable records |
| Used-Car Buyer | CarFair Platform | Request to compare two candidate vehicles | Request identifying the candidate vehicles |
| CarFair Platform | Used-Car Buyer | Candidate-comparison result | Displayed comparison |
| CarFair Platform | Used-Car Dataset | Comparable-record query | Structured selection criteria |
| Used-Car Dataset | CarFair Platform | Comparable vehicle records | Collection of vehicle records |
| Private Seller | CarFair Platform | Vehicle profile and pricing targets | Structured profile and request |
| CarFair Platform | Private Seller | Listing-price recommendation | Displayed recommendation and supporting evidence |
| Team Operator | CarFair Platform | Supported data-scope settings | Configuration information |

This table combines the high-level context exchanges and the
more detailed interactions described in UC.1.

## Primary Operational Scenario

UC.1 — Price Check and Candidate Comparison is the selected
scenario for the Chapter 2 walking skeleton.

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

The sequence above describes intended behavior. In the walking
skeleton, processing and data retrieval are represented by stubs
that return fixed demonstration responses.

Private Seller and Team Operator remain part of the system
context, but their separate workflows are outside the selected
UC.1 walking-skeleton path.

## Related Use Cases

- UC.2 — Refine Comparable Set
- UC.3 — Recommend Listing Price

These use cases remain part of the modeled system scope.
They are not claimed as implemented by the UC.1 walking skeleton.

## Assumptions and Open Decisions

- The specific dataset and access mechanism are not established
  by this document.
- Exchange forms are preliminary and require refinement in
  subsequent development.
- Fixed demonstration responses do not establish pricing accuracy.
- Implementation participants must be mapped to the approved
  model before the walking skeleton is claimed as complete.

## Model Traceability

| Model ID | Entity |
|---|---|
| C.1 | CarFair Platform |
| X.1 | Used-Car Buyer |
| X.2 | Used-Car Dataset |
| X.3 | Private Seller |
| X.4 | Team Operator |

The Asset Diagram defines the system context and external
participants. The UC.1 action/activity and sequence diagrams
define the selected behavioral path.

Changes to names, responsibilities, or exchanges must be
checked across the model, report, and repository documentation.
