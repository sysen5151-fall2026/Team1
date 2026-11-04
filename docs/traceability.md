# Model → requirements → implementation → verification

Source: supplied SRD Section 3; Design Definition Tables 2–6 and 9. `G`, `SRD` and component numeric IDs belong to different documents. Parent references below preserve the report; they are not new saved Innoslate relationships. P2 corresponds by name to P0.2 in the hierarchy figure; actual entity IDs require confirmation.

## System coverage

| SRD ID | Obligation / stakeholder source | Model information | Actual source | Supporting check |
| --- | --- | --- | --- | --- |
| 1.1.1 | Second profile; StR-BUY-04 | I3 | `app.js:compare` / saved candidateA | Browser A/B comparison; candidate binding tests |
| 1.1.2 | Records and provenance; BUY-02/03, OPS-01 | I4 | `core.js:assess` local snapshot | Schema and provenance tests |
| 1.1.3 | Publication submission; OPS-01/02 | I5 | `app.js:publish`, `decidePublication` | Metadata/review fixtures |
| 1.1.4 | Session initiation; BUY-01 | I1 | Buyer workspace and `run` action | Browser walkthrough; no separate session service |
| 1.1.5 | Buyer profile; BUY-01 | I2 from F.1 | `buildForm/readProfile/validateProfile` | Missing-six-field tests |
| 1.1.6 | Seller profile; SEL-01 | I2 from F.4 | Same profile validation, seller role | Seller fixture/browser |
| 1.2.1 | Normalized query; BUY-02, OPS-01 | Q1 | `core.js:assess`, `result.query` | CE-F01 query assertions |
| 1.2.2 | Buyer exceptions; BUY-02/03, OPS-03 | O4 | `assess` failure branches; `renderAssessment` | 0/2/outage/scope checks |
| 1.2.3 | Supported buyer range/evidence; BUY-02 | O2 | `quantile/assess/recordsTable` | Hand-calculated quartiles; 3/10 display bounds |
| 1.2.4 | Publication decision; OPS-02 | O5 | `decidePublication`, `publish` | Rejected and accepted cases |
| 1.2.5 | Missing-field guidance; BUY-01 | O1 | `validateProfile/notice` | Missing fields + browser guidance |
| 1.2.6 | Seller recommendation; SEL-01 | O6 | `assess(role: seller)` / `renderAssessment` | 1/2-record seller tests |
| 1.2.7 | Two-profile comparison; BUY-04 | O3 | `app.js:compare` | Profile/candidate binding + browser |
| 1.2.8 | Shared disclosures; BUY-03, SEL-02, OPS-01 | O2 and O6 | `disclosures/historyFlags/recordsTable` | Provenance checks; visible labels |
| 1.4.1 | Core pricing service; BUY-01/02/03, SEL-01 | F.2 | `assess` plus presentation | Connected buyer/seller paths |
| 1.4.2 | Publication gate; OPS-02 | F.2.6, I5/O5 | `decidePublication` | Every omitted metadata/review blocks |

Stakeholder IDs above abbreviate `StR-` after the first full example. Candidate NFR-01/02 user validation is not executed; NFR-03 has local retention evidence; NFR-04 remains incomplete for the original index's missing download date.

## All 20 component requirements

`core` below is [app/core.js](../app/core.js); `UI` is [app/app.js](../app/app.js). Executed code checks are supporting evidence, not closure of every report verification criterion. In particular, ordered synchronous calls do not satisfy the planned out-of-order reply exercise.

| CE alias | Component document number | Higher-level references from report | Model allocation/flow | Actual implementation / supporting evidence | Remaining verification |
| --- | --- | --- | --- | --- | --- |
| CE-I01 | 1.1.1 | G1.4.2; SRD1.4.1 | P1→P2, D01 | `core.assess` validated profile; buyer/seller fixtures | Confirm approved mandatory-field manifest |
| CE-I02 | 1.1.2 | G1.4.2; SRD1.2.7 | P4→P2, D05 | `UI.compare` calls `assess` with A/B candidate IDs | Formal interleaved pair manifest remains |
| CE-I03 | 1.1.4 | G1.1.5; SRD1.1.2 | Dataset→P2, I4 | Snapshot rows; schema/source/version assertions | External asynchronous response not implemented |
| CE-I04 | 1.1.3 | G1.4.2; SRD1.4.2; NFR-03 | P6→P2 control D10 | `context/assess` uses active snapshot; rejection query check | Inspect receiving IDEF0 control role |
| CE-O01 | 1.2.4 | G1.2.7; SRD1.2.1 | Q1 | `assess.result.query`; exact fixture query test | No remote transport claim |
| CE-O02 | 1.2.1 | G1.4.2; SRD1.1.2; SRD1.2.8 | P2→P3 D02 | `matches/query/context`; source/version/condition fields | Conceptual package, not a separate service endpoint |
| CE-O03 | 1.2.2 | G1.4.2; SRD1.2.7 | P2→P4 D06 | Comparison results retain candidate and availability | Formal interleaved pairs not fully exercised |
| CE-O04 | 1.2.3 | G1.2.4; SRD1.2.2 | P2→P5 D09 | `assess` failures; no buyer numeric range; browser outage | Formal CE fixtures/model linkage remain separate |
| CE-F01 | 1.4.1 | G1.4.2; SRD1.2.1 | F.2.2.1 / P2.1 | `assess` builds Q1/X01; query-content test | X01 observable as result.query, not network endpoint |
| CE-F02 | 1.4.2 | G1.4.2; SRD1.1.2 | F.2.2.2 / P2.2 | `assess` snapshot filter/provenance; distinct sources test | Out-of-order reply test and X02 model route open |
| CE-F03 | 1.4.3 | G1.4.2; SRD1.2.2/1.2.7 | F.2.2.3 / P2.3 | `assess` available/insufficient/outage paths | Formal complete evidence-case matrix remains |
| CE-IF01 | 1.3.1 | G1.4.2; SI01; SI02 | C12 / D01 P1→P2 | Validated profile passed within `assess` | Saved conduit/entity-ID inspection not executed |
| CE-IF02 | 1.3.2 | G1.4.2; SRD1.2.3/1.2.6 | C23 / D02 P2→P3 | Matched records feed pricing in `assess` | Saved conduit/entity-ID inspection not executed |
| CE-IF03 | 1.3.3 | G1.4.2; SRD1.2.7 | C24 / D05→P2, D06→P4 | `UI.compare` requests and receives each candidate result | Inspect both model transfer directions |
| CE-IF04 | 1.3.4 | G1.4.2; SRD1.2.2 | C25 / D09 P2→P5 | `assess` failure → UI notice | Saved model interface inspection not executed |
| CE-IF05 | 1.3.5 | G1.4.2; SRD1.4.2 | C26 / D10 P6→P2 | Active context feeds subsequent query | Saved conduit and receiving control both need inspection |
| CE-IF06 | 1.3.6 | SI03; G1.4.2 | CD / Q1 and I4 | Local data adapter, not a remote API | P0→P2 inherited dataset route unresolved |
| CE-N01 | 2.1.1 | NFR-02; SRD1.2.8 | P2 disclosure preservation | `context`, `matches`, provenance; null status test | P5 comprehension is a separate study |
| CE-N02 | 2.1.2 | NFR-03 | P6/P2 rejection-retention | `decidePublication` retains A; subsequent query assertion | Tab-local only; formal integration prerequisites open |
| CE-N03 | 2.1.3 | NFR-04; SRD1.1.2 | P2 record provenance | Every displayed record carries source/version/as-of/IDs | Full P6 publication provenance not established |

## External interface requirements

SI01 is buyer CB, SI02 seller CS, SI03 dataset CD, and SI04 operator CO. [Architecture](architecture.md) lists their I/O directions. The UI/local adapter realizes these as in-process data flows; the report's model-inspection requirements cannot be marked passed by browser tests.

## Evidence navigation

- [Executed logic results](evidence/logic-checks.json)
- [Additional boundary test output](evidence/pmc2-tests.tap)
- [Source hashes](evidence/source-recovery.json)
- [Browser and scope record](verification.md)
- [Model checks still open](model-open-items.md)
