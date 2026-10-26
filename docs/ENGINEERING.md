# Engineering and Operations Baseline

## Purpose and status

This document defines the engineering standards to establish before implementation. It does not authorize adding the full toolchain now.

## Repository and change standards

- Keep one primary repository with clear module boundaries as code is introduced.
- Use small, reviewable increments with stable work-item identifiers.
- Keep domain logic independent from external provider-specific details.
- Treat migrations, imports, synchronization, and record corrections as high-risk changes requiring explicit review.
- Never hide a material decision in code or configuration without recording it in `DECISIONS.md`.

## Testing strategy

Future implementation should include, in proportion to risk:

- unit tests for domain invariants and lifecycle transitions;
- integration tests for persistence, tenant boundaries, and imports;
- authorization tests for roles, scopes, memberships, and academic relationships;
- property or generative tests for idempotency and record transitions where useful;
- end-to-end tests for critical user workflows;
- security and abuse tests for identity, attendance, files, and synchronization;
- migration and backup/restore verification;
- pilot demonstrations against real workflows.

## Delivery quality gates

The first synthetic implementation lives in `apps/attendance`. Its runbook documents reproducible local setup, locked dependencies, database-backed isolation/retry tests, typecheck and build. Raw SQL is bounded to this development schema, not a completed production migration convention. Evidence from `ATT-SLICE-001` must not mark entire foundation workstreams or institutional readiness verified. Existing browser-only prototypes remain reference material.

An increment should not be marked verified until its acceptance criteria, tests/reviews, security considerations, documentation links, and rollback or correction behavior are recorded.

## Operations direction

Before production use, define environments, secrets handling, observability, structured logs, metrics, alerts, backups, restore testing, retention, incident response, deployment rollback, and support ownership. Exact providers remain open.

## Deployment direction

The initial deployment should remain simple and measurable. Shared SaaS, dedicated deployment, and deployment-local identity are architectural modes to support over time, not reasons to build separate products immediately.

