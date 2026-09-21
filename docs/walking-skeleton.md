# CarFair Walking Skeleton

## Status

Planned. Application coding and execution verification
have not started.

## Selected Use Case

UC.1 — Price Check and Candidate Comparison.

## Objective

Demonstrate the selected modeled interaction path using
fixed responses, from buyer input through the platform
and data participant back to a visible buyer result.

The demonstration must also support the candidate-comparison
interaction included in UC.1.

## Model Participants

- X.1 Used-Car Buyer
- C.1 CarFair Platform
- X.2 Used-Car Dataset

X.3 Private Seller and X.4 Team Operator remain part of
the system context but are outside this selected path.

## Model-Derived Sequence

| Step | Participant | Action |
|---|---|---|
| 1 | Used-Car Buyer | Initiate a price-check session. |
| 2 | CarFair Platform | Request vehicle information. |
| 3 | Used-Car Buyer | Provide vehicle information. |
| 4 | CarFair Platform | Validate and standardize the vehicle profile. |
| 5 | CarFair Platform | Request comparable vehicle records. |
| 6 | Used-Car Dataset | Receive the query. |
| 7 | Used-Car Dataset | Retrieve and return matching historical listings. |
| 8 | CarFair Platform | Calculate an estimated fair-price range. |
| 9 | CarFair Platform | Assess the asking price and key value factors. |
| 10 | CarFair Platform | Present the fair-price result and comparable records. |
| 11 | Used-Car Buyer | Review the fair-price result. |
| 12 | Used-Car Buyer | Request a two-vehicle comparison. |
| 13 | CarFair Platform | Compare the candidate vehicles and present the result. |
| 14 | Used-Car Buyer | Review the comparison. |

This table describes intended system behavior.
The walking skeleton substitutes fixed responses for
data retrieval and analytical processing.

## Planned Stub Behavior

- The demonstration uses synthetic vehicle information.
- The data participant returns fixed comparable records.
- Pricing analysis returns a fixed result.
- Candidate comparison returns a fixed comparison.
- The interface identifies outputs as demonstration data.

The implementation must actually pass requests through
the selected participants. A static picture of the final
result alone does not demonstrate the interaction path.

## Implementation Mapping

The implementation must identify:

- The buyer-facing interface.
- The platform's request-coordination responsibility.
- The comparable-record data stub.
- The pricing or model stub and its model correspondence.
- The return path to the interface.

The current report sequence names the buyer, platform,
and dataset. The Lab Manual also describes front-end,
service, data, and model implementation participants.

The team must resolve and document this mapping before
claiming that the implementation matches the model.

## Excluded from This Increment

- Real dataset access.
- Production pricing calculations.
- Real model calls.
- Error handling and retry mechanisms.
- Production logging.
- UC.2 and UC.3 implementation.

## Run Instructions

Not yet available. Add exact startup and demonstration
steps after implementation.

## Completion Checklist

- [ ] Implementation roles are mapped to the model.
- [ ] A buyer action passes through the wired participants.
- [ ] The data participant returns fixed records.
- [ ] The processing stub returns a fixed result.
- [ ] The interface displays the result.
- [ ] The candidate-comparison path returns its fixed result.
- [ ] Demonstration outputs are identified as synthetic.
- [ ] Another run can reproduce the documented behavior.
- [ ] Actual assistance and review are recorded in the prompt log.

## Execution Record

No execution has been performed.
Record the date, tester, commit, startup steps, and observed
results after the demonstration is run.
