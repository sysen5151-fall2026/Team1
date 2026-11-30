# CarFair Module Functions

Each module, its public functions, their inputs and outputs, and the requirements they satisfy.

> TODO: replace with the real function names in `app/core.js` and `app/app.js`, and add one row for every exported function.

## Module: Input (`app/app.js`)

| Function | Input | Output | Purpose | Requirements |
|---|---|---|---|---|
| `readListingForm()` | Form fields | Listing object | Read and validate the user's input | FR-01 |
| `renderResult(result)` | PriceCheckResult | Updated page | Show verdict, price range, risk flags | FR-01 |

## Module: Retrieval (`app/core.js`)

| Function | Input | Output | Purpose | Requirements |
|---|---|---|---|---|
| `buildIndex(listings)` | Raw listings from `app/data/` | Index | Build the index used for retrieval | FR-04 |
| `retrieveComparables(listing, limit)` | Listing, limit | Comparables + source status | Find similar listings; fall back when a source is empty | FR-04 |

## Module: Pricing (`app/core.js`)

| Function | Input | Output | Purpose | Requirements |
|---|---|---|---|---|
| `estimatePriceRange(comparables)` | Comparables | `{low, high}` | Estimate a fair price range | FR-02 |
| `checkPrice(listing)` | Listing | PriceCheckResult | Main entry: retrieve, estimate, check risk, give verdict | FR-01–FR-03 |

## Module: Risk (`app/core.js`)

| Function | Input | Output | Purpose | Requirements |
|---|---|---|---|---|
| `verifyRisk(listing, range)` | Listing, price range | Risk flags | Flag warning signs | FR-05 |
