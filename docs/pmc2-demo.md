# PMC2 Demonstration Runbook

**SYSEN 5151 · Team 1 · November 4, 2026 · 5 minutes**

Demonstrate how **F.2.2 Retrieve comparable evidence** connects the Innoslate functional model, physical mechanisms, requirements and running CarFair prototype.

## Setup

- Open the saved Innoslate first-level IDEF0 with P1–P6 mechanisms, the F.2.2 second-level IDEF0, and the asset/function hierarchy.
- Open [CarFair](https://carfair-price-comparison.vercel.app/), [traceability](traceability.md) and [core.js](../app/core.js). Keep the local application available as a fallback; see [startup instructions](../README.md#run-locally).
- In **Engineering evidence**, select **Reset demonstration session** and confirm **Listing source available** is checked.

## Demonstration sequence

| Time | View and action | Evidence to present |
| --- | --- | --- |
| 0:00–0:30 | Product introduction | Historical comparable asking-price evidence for buyers and sellers; system boundary excludes transactions and certified valuation. |
| 0:30–1:20 | Innoslate first-level IDEF0 and hierarchy | F.2/P0 decomposition into six internal functions and P1–P6 mechanisms; selected function F.2.2/P2. |
| 1:20–2:10 | Innoslate second-level IDEF0 | F.2.2.1 forms Q1/X01 under D10; F.2.2.2 associates I4/X02; F.2.2.3 classifies availability into D02/D06 or buyer D09. Identify the Query Formation, Evidence Association and Evidence Classification modules. |
| 2:10–3:10 | **Buyer → Load example → Check price** | Matching records, estimated range, and source/version/condition disclosures. Expected results are listed below. |
| 3:10–4:10 | **Engineering evidence → Inspect last execution**, then source and traceability | Request ID, candidate ID, dataset version and Q1/X01 → I4/X02 → D02 → D03 → O2. Relate CE-F01/F02/F03 to the actual `assess` implementation. |
| 4:10–4:45 | Disable **Listing source available**, then repeat the buyer price check | Explanatory notice without a supported numerical range; CE-O04 / SRD1.2.2. |
| 4:45–5:00 | Restore source availability | Summarize implementation scope and invite questions. |

## Reference result

The bundled buyer example is a **2020 Toyota Camry SE**, **48,669 miles**, **U.S. national** region, with a **$25,995** asking price. The observed result is **44 matches**, **10 displayed records**, and a **$22,950–$27,000** range.

These values apply to this bundled snapshot and input, not current market prices. Changing the profile can change the result.

## Implementation scope and model status

- The three evidence-processing responsibilities share one synchronous `assess` function. The demonstration verifies local snapshot behavior, not asynchronous reply handling.
- The original historical download date is unknown; the bundled baseline does not establish publication approval.
- The submitted Figure 3 does not clearly connect X02 to F.2.2.3. The model owner must confirm the saved relationship and export before presenting it as verified. Repository execution traces do not establish that an Innoslate relationship is correct.

Supporting references: [architecture](architecture.md), [verification](verification.md), and [open model items](model-open-items.md).
