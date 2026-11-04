# November 4 PMC2 · five-minute demonstration

## Prepare before the round

1. Open the actual saved Innoslate **first-level IDEF0 with P1–P6 mechanisms**, **F.2.2 second-level IDEF0**, and **asset/function hierarchy**. The selected function is **Retrieve comparable evidence**, not the whole product and not the external buyer action.
2. Open [CarFair](https://carfair-price-comparison.vercel.app/). Keep the local `app/index.html` or static server ready as fallback.
3. Open [traceability](traceability.md) and [app/core.js](../app/core.js) on GitHub.
4. In the product's Engineering evidence workspace, use **Reset demonstration session**. Verify Listing source available is checked.
5. Use the bundled demo baseline; do not call its missing historical download date verified or invent a publication approval.

## Five-minute speaking order

| Time | Screen / action | What to explain |
| --- | --- | --- |
| 0:00–0:30 | Product introduction + system boundary | Historical comparable listing evidence for buyers/sellers. No transactions or certified valuation. |
| 0:30–1:20 | Innoslate first-level IDEF0 and hierarchy | F.2 maps to P0; six internal functions map to P1–P6. Select F.2.2/P2. Point to physical mechanisms. |
| 1:20–2:10 | Innoslate second-level IDEF0 | F.2.2.1 forms Q1/X01 under D10; F.2.2.2 associates I4/X02; F.2.2.3 classifies into D02/D06 or buyer D09. Name the three performing modules. |
| 2:10–3:10 | Buyer → Load example → Check price | Default: 2020 Toyota Camry SE, 48,669 miles, U.S. national, $25,995. Observed: 44 matches; 10 displayed; $22,950–$27,000. Point to source/version/condition disclosures. |
| 3:10–4:10 | Engineering evidence → Inspect last execution / details; GitHub core | Follow Q1/X01, I4/X02 and D02→D03→O2. Match to CE-F01/F02/F03 and actual `assess` code. Logical modules share one synchronous function. |
| 4:10–4:45 | Engineering evidence → uncheck Listing source available → Buyer → Check price | No supported numerical range, explanatory notice. Connect to CE-O04 / SRD1.2.2. |
| 4:45–5:00 | Restore source availability; conclude | State local snapshot and model-verification boundaries. Invite a question. |

Numbers above are observed for this exact bundled version and example, not current market value. If you manually enter the old 45,000-mile/$25,000 example, expect different outputs; do not mix the examples.

## Lurui's suggested requirement-to-product explanation

Use this as a rehearsal guide; explain in your own words:

> Our selected function is F.2.2, Retrieve comparable evidence. CE-F01 requires forming the query using the approved dataset context. CE-F02 concerns associating records with their request, and CE-F03 concerns classifying evidence availability. Here the execution details retain the request ID, candidate ID and dataset version. A supported buyer result needs at least three matches and displays up to ten records. When we simulate source unavailability, the product shows a notice instead of a normal price range. The implementation is a local synchronous snapshot adapter, so this demonstration does not verify asynchronous replies or every saved model relationship.

中文意思：选中的功能是“检索可比车辆证据”；三个子功能分别负责形成查询、把记录对应到请求、判断证据可不可用。现场用同一条查询指给老师看编号、数据版本和实际输出。不要把网页上的流程标签说成 Innoslate 连线已经验证。

## Optional scenarios if asked (not all needed in five minutes)

- **Comparison:** Buyer supported result → Save as candidate A & compare → Load a second example → Compare vehicles. Default B is 2020 Camry LE, 31,773 miles, $24,845. Observed B has 25 matches and $22,800–$27,000. Show separate IDs and explicit unavailable profile condition.
- **Insufficient evidence:** Use the Toyota default and select Electric fuel. No matching evidence should produce no numerical buyer range. Restore Any fuel type.
- **Missing input:** Clear mileage and Check price; the guidance should name Mileage. Restore using Load example.
- **Seller:** Private seller → Load example → Get recommendation. Explain buyer threshold is not a seller requirement.
- **Rejected publication:** Team operator → Load review example → leave approvals unchecked → Evaluate publication. Show rejection and unchanged active version. Run a new buyer query and inspect its version. Example metadata is illustrative; it does not supply the unknown original download date.

## Ten-minute team video due November 11

Suggested structure: 1 minute scope; 2 minutes first-/second-level diagrams and mechanisms; 3 minutes running product including a failure case; 2 minutes actual `core.js`/`app.js` and traceability; 1 minute test evidence; 1 minute limitations and open model checks. Follow the separate Canvas video instructions for any additional rubric/file requirements; they are not contained in the announcement.

## Lurui's personal classroom schedule

Rounds 1–3: demonstrate with Team 1, repeating the same presentation for different reviewers. Round 4 review Team 10; Round 5 Team 26; Round 6 Team 19. Each round: 5-minute demo + 5-minute worksheet/transition. Complete three independent peer worksheets; submit by November 11. Team members may have different review destinations.

## Model discrepancy before presenting

The submitted Figure 3 does not clearly connect X02 into F.2.2.3. Ask the model owner to check the actual saved relationship and export it. [Open model items](model-open-items.md) records the other checks. Do not silently substitute the repository hierarchy for the required Innoslate views.
