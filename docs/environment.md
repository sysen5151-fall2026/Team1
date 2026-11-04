# Verified development environment

The included application is plain HTML/CSS/JavaScript. It runs in a browser without a build step, dependency install, API key or AI inference model. The snapshot adapter is in-memory; operator decisions reset on reload.

## Commands

From repository root:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory app
# Open http://127.0.0.1:8765/
node scripts/verify_core.cjs
node --test tests/pmc2.test.cjs
```

`app/index.html` also supports direct offline opening because the dataset and application use local script tags, not a fetch/build pipeline. The local HTTP server is preferred for repeatable browser checks.

Recorded verification environment: macOS; Python 3.12.6 for static serving; Node.js 24.22.1 for logic checks; Google Chrome for browser walkthroughs. See `docs/evidence/` for versioned source hashes and exact results. Node 18+ is the intended test minimum; only the recorded Node version was executed here. Individual teammate editors and environments have not been surveyed.

The original Vercel deployment remains at https://carfair-price-comparison.vercel.app/. This repository recovery did not change its settings or deploy a new version. Runtime files and data were byte-compared with the existing deployment; see `evidence/source-recovery.json`.
