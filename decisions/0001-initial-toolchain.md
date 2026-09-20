# ADR 0001 Initial Toolchain

Date: 2026-09-20

Status: current scaffold recorded; team toolchain and application-model hosting decision awaiting confirmation.

## Current scaffold

The prepared entry point uses Python 3.12 and was verified with CPython 3.12.14. It has no third-party dependencies and no application behavior. Python was selected when preparing the local package; this is not evidence that all team members have adopted it.

## Language and runtime decision

Retain the small standard-library-only Python scaffold if the team confirms Python as its course development language. Otherwise replace the entry point and dependency manifest with the team's chosen language and update the start command and environment record together.

## Model hosting decision

The team's local-versus-hosted choice, model name, and runner/service have not been supplied. No provider or model is selected by this record. The executable currently runs no application model. The local-versus-hosted requirement remains incomplete until the team records its actual choice and why.

The context inspected for this package contains CarFair, the buyer, the dataset, the seller, and the operator. A hosted provider is not currently a named external system in that view. Any planned external call must be reconciled with the model before implementation.

## Rationale to record with the decision

Explain the chosen language and runtime in relation to the team's skills and intended data processing. Explain local versus hosted execution using available hardware, operating conditions, data-handling requirements, cost, and expected response quality. Record actual reasons; the existence of this file does not imply the team has approved a choice.

## Evidence that would change the choice

Revisit the confirmed decision if course constraints require a different stack, specified offline or data-handling needs rule out the selected hosting arrangement, measured cost/latency/quality fails acceptance criteria, or a tested alternative fits the team's hardware and integration needs better. Use that evidence in the later trade study.

## Scope

Only the Chapter 1 no-op scaffold is implemented. This record does not authorize or perform changes to Innoslate or GitHub.
