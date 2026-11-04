# PMC2 verification record

Executed November 3, 2026 (America/New_York), by Codex automated checks/browser interaction. Human team review is still to be performed. This is prototype evidence, not a signed requirement acceptance or a saved-model verification result.

## Reproducible checks

- `node scripts/verify_core.cjs`: **22/22 passed**. Full machine-readable output: [logic-checks.json](evidence/logic-checks.json).
- `node --test tests/pmc2.test.cjs`: **12/12 passed**. Full output: [pmc2-tests.tap](evidence/pmc2-tests.tap).
- Node.js 24.22.1; source/test SHA-256 hashes and UTC timestamp recorded in the logic result.
- Tests cover missing/invalid inputs; inclusive filter boundaries; exact Q1 context; hand-calculated quartiles; classification boundaries; buyer 0/2/3/>10 matches; separate candidate/source bindings; unavailable factors; seller threshold separation; rejection/retention/acceptance; schema/unique IDs and exact historical index checksum.
- A test named with a CE alias checks the explicitly stated local behavior only. It does not close every planned criterion of that CE requirement.

## Browser observations

| Scenario | Environment | Actual observation |
| --- | --- | --- |
| Default buyer | Existing deployed site in Chrome | 2020 Camry SE / 48,669 mi / $25,995: 44 matches, 10 shown, $22,950–$27,000; source/version/scope/condition disclosures visible |
| Saved A vs B | Existing deployed site in Chrome | A remains Camry SE; B Camry LE / 31,773 mi / $24,845: 25 matches, $22,800–$27,000; distinct request IDs; unavailable profile condition explicit |
| Source outage | Existing deployed site in Chrome | After source checkbox disabled: explanatory source-unavailable notice, no supported numerical range |
| Local startup and buyer | `http://127.0.0.1:8765/` in Chrome; Python 3.12.6 | Same default 44/10/$22,950–$27,000 result; 19,200 records load locally |
| Local seller | Local Chrome | Default seller recommendation: 44 matches, 10 shown, $22,950–$27,000; source/version/scope/condition and asking-price limitations visible |
| Local rejected publication | Local Chrome | Example with four approvals unchecked rejected with four reasons; active version unchanged (`bundled-2026-10-05`) |

A subsequent-query retention check is executed in the logic suite. Browser observations are direct walkthrough notes; they are not recordings of every individual CE fixture. Additional browser checks, if performed, are appended below.

## Source parity

All five runtime/interface files plus the data asset were byte-compared with the current deployment; see [source-recovery.json](evidence/source-recovery.json). The deployed source ZIP is preserved at `app/downloads/CarFair_Source_and_README.zip` so the existing download link works locally. That ZIP is the recovered standalone November 2 bundle, not the entire updated course repository; use GitHub Download ZIP for the full PMC2 repository.

## Still not verified

Actual Innoslate relationship IDs, X02 destination, D10 control ports, tunnels, inherited CD routing, sequence diagrams, asynchronous out-of-order replies, complete original data preparation/licensing, authentic production approvals, durability, security, production performance, novice usability and seller comprehension. No original PDF result/status was edited to say these passed. The prior report's Not run entries remain historical; these code checks are supplemental evidence.
