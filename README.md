# Operational Concept

A buyer can initiate a price check, provide vehicle information, receive fair-price evidence, request a two-vehicle comparison, and review the comparison. The buyer can also refine the comparable set. A seller can use the same market evidence to obtain a listing-price recommendation. CarFair validates each profile, requests comparable records from the Used-Car Dataset, calculates market indicators, assesses price position, and presents the evidence. The operator provides coverage policy and monitors data-status information; these support activities are outside the selected normal user use case.

**Source status:** This paragraph is copied verbatim from section 3.2 of the team's supplied `CarFair.docx`. A matching narrative was not found in the inspected Innoslate descriptions or Documents dashboard. It must not yet be described as copied from the model. The model synchronization and review actions are listed in [Model review](docs/model-review.md). No website edits have been made for this package.

## CarFair by Team 1

SYSEN 5151, Chapter 1: Business or Mission Analysis: Modeling a System Context.

Team: Rantong Su, Lurui Zheng, Daizhu Li, Xihe Xu, and Hongyu Pan.

CarFair is a proposed used-car pricing decision-support platform. This repository contains the Chapter 1 scaffold and context documentation. The executable only starts and exits successfully. It does not read a dataset, calculate prices, make network calls, run a language model, or provide a web interface.

## Run

Use Python 3.12. This package was checked with CPython 3.12.14. No third-party packages, account credentials, or API keys are required.

From the repository root on macOS or Linux:

```bash
python3 carfair-platform/main.py
```

On Windows with the Python launcher:

```powershell
py -3.12 carfair-platform/main.py
```

Expected result: no console output; immediate successful exit. This is intentional for the Chapter 1 no-op scaffold.

## Model and directory mapping

The primary context and current Universe hierarchy display `C.1.1 CarFair Platform`, `X.1 Used-Car Buyer`, `X.2 Used-Car Dataset`, `X.3 Private Seller`, and `X.4 Team Operator`. The directory names below follow those model names. Directory names are normalized to lowercase with hyphens; model numbers remain in the documentation.

| Directory | Model element | Purpose in this increment |
| --- | --- | --- |
| `carfair-platform/` | C.1.1 CarFair Platform | System-of-interest documentation and the no-op entry point |
| `used-car-buyer/` | X.1 Used-Car Buyer | External buyer context |
| `used-car-dataset/` | X.2 Used-Car Dataset | External data-source context |
| `private-seller/` | X.3 Private Seller | External seller context |
| `team-operator/` | X.4 Team Operator | External operator context |

External-actor folders document interfaces; they do not implement or move external actors inside the system boundary.

## Documents

- [Context inventory](docs/context.md): the six visible directed exchanges and their logical forms.
- [Environment](docs/environment.md): package configuration, proposed future model hosting, and member tool records.
- [Initial architecture decision](docs/decisions/0001-initial-toolchain.md): rationale and evidence that would change the proposed choice.
- [Prompt log](docs/prompt-log.md): the first recorded package-generation interaction.
- [Source register](docs/sources.md): inspected live diagrams and supplied documents.
- [Model review](docs/model-review.md): unresolved model/report differences and approval-gated website actions.
- [Chapter 1 checklist](docs/chapter1-checklist.md): file readiness versus remaining model/team confirmations.
- [SPEC.md](SPEC.md): headings only, reserved for Chapter 3.

## Repository workflow

Use a repository named for Team 1, invite all members and the instructor, and protect `main` so changes require a reviewed pull request. Work on a topic branch, request another collaborator's approval, then merge. Repository settings and invitations are actions for the user; this local package does not create or configure a GitHub repository.

## Current submission status

All scaffold files are populated and the entry point is runnable. Model prerequisites are not all verified: the OpsCon text is sourced from the report, an explicit drawn boundary was not visible in the inspected asset view, and some report exchanges are not shown in that view. The suggested language-model choice and the other members' actual assistant use still need team confirmation. Uploading this repository preserves an honest working baseline; it does not by itself resolve those items.
