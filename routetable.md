# CarFair Route Table (API v1)

Maps each route to the module and function that handles it, and to the requirements it satisfies.
The API routes match `api-v1.yaml`. Requirement IDs refer to `SPEC.md`.

> TODO before submitting: replace each handler name and FR-xx with the real function names in `app/core.js` / `app/app.js` and the requirement IDs in `SPEC.md`.

## API routes

| Route | Method | Handler (file : function) | Input | Output | Requirements | Tests |
|---|---|---|---|---|---|---|
| `/api/v1/price-check` | POST | `app/core.js : checkPrice()` | Listing (make, model, year, mileage, askingPrice) | Verdict, fair price range, comparables, risk flags, source status | FR-01, FR-02, FR-03 | `tests/` TODO |
| `/api/v1/comparables` | GET | `app/core.js : retrieveComparables()` | make, model, year, mileage?, limit? | Comparable listings + source status | FR-04 | `tests/` TODO |
| `/api/v1/risk-check` | POST | `app/core.js : verifyRisk()` | Listing | List of risk flags | FR-05 | `tests/` TODO |

## Page routes (user interface)

| Route | Served file | Handler | Purpose | Requirements |
|---|---|---|---|---|
| `/` | `app/index.html` | `app/app.js` (form submit → `checkPrice()`) | Enter a listing, see the verdict | FR-01 |
| `/docs.html` | `app/docs.html` | static | User documentation | TODO |
| `/downloads/*` | `app/downloads/` | static | Downloadable files | TODO |

## Error handling

| Condition | Route | Response |
|---|---|---|
| Missing or invalid listing field | `/price-check`, `/risk-check` | 400 `INVALID_INPUT` |
| Invalid query parameter | `/comparables` | 400 `INVALID_INPUT` |
| Every data source returns nothing | `/price-check`, `/comparables` | 200, `sourceStatus.fallbackUsed = true`; verdict `insufficient_data` if the fallback also finds nothing |
