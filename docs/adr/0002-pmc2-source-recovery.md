# ADR 0002: Recover the deployed browser implementation for PMC2

Status: implemented repository preparation, 2026-11-03; team design approval not inferred.

The course repository contained documentation and the data index but not the running application's interface and logic. The existing deployment exposes its own source ZIP, so the source was recovered rather than replaced by a newly invented application. `app/` preserves that browser implementation. The data file is unchanged and matches the deployed index.

Use the existing dependency-free HTML/CSS/JavaScript implementation and a local static server for reproducibility. Keep P1–P6 and P2.1–P2.3 as logical responsibilities with explicit code mappings; do not claim separate services. This avoids an untested framework migration immediately before the demonstration.

Alternatives: retain hosted-only execution (no reproducible source); rewrite in a framework or separate services (additional migration/verification work). These are reasoning tradeoffs, not a measured architecture experiment. No previous pending ADR approval is retroactively claimed.

Consequences: offline fallback and reproducible tests are available. Local operator decisions are volatile and unauthenticated; asynchronous transport and formal Innoslate interface verification are not implemented by this choice. Reconsider for persistent multi-user publication, real external APIs or production deployment requirements.
