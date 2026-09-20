# Environment and Toolchain

Date: 2026-09-20. Scope: Chapter 1 repository scaffold.

## Implemented package configuration

| Item | Configuration | Evidence or status |
| --- | --- | --- |
| Language | Python 3.12 | Selected for this prepared scaffold; team ratification pending |
| Runtime used for package verification | CPython 3.12.14 | Measured in the authoring environment; does not assert this version is installed on every member's computer |
| Third-party dependencies | None | `requirements.txt` contains no package requirements |
| Start command | `python3 carfair-platform/main.py` | Run from repository root on macOS/Linux |
| Application behavior | No-op entry point | Starts, emits no output, and exits successfully |
| Modeling environment | Innoslate cloud, Cornell organization, project 634 | Read directly through the authenticated user interface |
| Version-control destination | Team GitHub repository | Local files prepared; repository creation, access grants, and upload not performed |
| Team code editor | Not yet confirmed | Must be recorded from the team’s actual choice |

## Application model and hosting record

Current executable: no application model and no model runner are configured. The Chapter 1 entry point makes no external calls.

The team's future model name, runner/service, and local-versus-hosted choice have not been supplied. This document does not select a provider or model on the team's behalf. The earlier assistant-suggested hosted-model candidate has been removed. The team must enter its actual choice and rationale before this requirement can be considered complete. See [ADR 0001](decisions/0001-initial-toolchain.md).

The application model and each member's coding assistant are separate records.

## Member assistant record

Team roster is taken from the supplied CarFair report. The actual assistant records below distinguish evidence from unknown information.

| Team member | Assistant use supported by this session | Editor/version record |
| --- | --- | --- |
| Rantong Su | Not supplied; member must record actual use, or explicitly state none | Not supplied |
| Lurui Zheng | Not supplied; member must record actual use, or explicitly state none | Not supplied |
| Daizhu Li | Not supplied; member must record actual use, or explicitly state none | Not supplied |
| Xihe Xu | Codex desktop used for this package preparation | Codex desktop observed; separate code editor/version not supplied |
| Hongyu Pan | Not supplied; member must record actual use, or explicitly state none | Not supplied |

These entries are honest information gaps, not a claim that the four other members used no assistant. Before final grading submission, each member should replace the unknown entries with their actual tool details. The application's future language model and the team's coding assistants are separate things.
