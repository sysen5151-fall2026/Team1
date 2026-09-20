# CarFair System Context

Inspected on 2026-09-20 in the team's Innoslate project, `Team 1 Group project` (project 634).

## Baseline and scope

The primary interface inventory below comes from the [asset diagram rooted at entity 179245](https://cloud.innoslate.com/cornell/p/634/diagrams/asset/179245), titled `C.1 Clone of CarFair Platform`. Its central system is labeled `C.1.1 CarFair Platform`. The [Universe hierarchy rooted at 199959](https://cloud.innoslate.com/cornell/p/634/diagrams/hierarchy/199959) presents the same five element names and numbers.

The system of interest is the CarFair Platform. Buyer, dataset, seller, and operator are external context participants. The selected asset view does not visibly draw a separate enclosing SOI boundary; the intended inside/outside interpretation is therefore recorded here.

## Boundary elements

| Model number | Exact displayed name | Boundary position | Repository directory |
| --- | --- | --- | --- |
| C.1.1 | CarFair Platform | System of interest | `carfair-platform/` |
| X.1 | Used-Car Buyer | External human user | `used-car-buyer/` |
| X.2 | Used-Car Dataset | External data source | `used-car-dataset/` |
| X.3 | Private Seller | External human user | `private-seller/` |
| X.4 | Team Operator | External operator | `team-operator/` |

## Observed exchanges

The direction is read from each visible arrowhead. The labels retain the wording shown in the model, even where that wording is awkward. The final column explains the logical information form from the label and supplied report; it is an interpretation, not a claim that a wire format or schema is already modeled. No REST endpoint, JSON schema, CSV schema, or database product is committed here.

| ID | Model label | Source | Destination | What crosses the boundary and its logical form |
| --- | --- | --- | --- | --- |
| CTX-01 | Ask Price | X.1 Used-Car Buyer | C.1.1 CarFair Platform | A buyer's price inquiry and vehicle information; user-entered inquiry/profile information. Exact fields and encoding are not specified in the inspected diagram. |
| CTX-02 | Show Comparison | C.1.1 CarFair Platform | X.1 Used-Car Buyer | Comparison/pricing evidence; information presented to the buyer. Exact result schema and presentation are not specified. |
| CTX-03 | Queries Records | C.1.1 CarFair Platform | X.2 Used-Car Dataset | A request for comparable vehicle records; logical query criteria. Source access mechanism and query encoding are not specified. |
| CTX-04 | Historical Vehicle Data Source to CarFair Platform | X.2 Used-Car Dataset | C.1.1 CarFair Platform | Historical/comparable vehicle information; a logical collection of records. File format, record schema, units, and refresh rules remain for the later data contract. |
| CTX-05 | Submit details | X.3 Private Seller | C.1.1 CarFair Platform | Seller-provided vehicle details; user-entered vehicle-profile information. The inspected diagram does not define a schema. |
| CTX-06 | Sets Scope | X.4 Team Operator | C.1.1 CarFair Platform | Supported coverage/scope settings; operator configuration information. Allowed values and transport are not specified. |

CTX identifiers are documentation identifiers introduced for this repository. They are not claimed to be Innoslate entity numbers.

## Report statements requiring model reconciliation

The report's OpsCon also describes seller listing-price recommendations and operator data-status monitoring. The inspected asset view does not visibly show a platform-to-seller recommendation arrow or a platform-to-operator status arrow. These are not silently included as observed interfaces. The team should decide whether to add those model interfaces or revise the narrative before claiming complete consistency.

## External calls in this increment

The selected system context contains one external machine data source, X.2 Used-Car Dataset. It does not identify a concrete dataset endpoint or a hosted language-model service. The executable currently calls no external system. The team has not confirmed an application-model hosting choice. If it later selects a hosted service, that service requires an explicit modeled interface before implementation.
