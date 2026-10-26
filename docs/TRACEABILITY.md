# Requirements and Decision Traceability

## Purpose and status

This document links important requirements and decisions to design documents, roadmap work, acceptance criteria, and verification evidence. It is a baseline; evidence links will be added as implementation begins.

## Traceability chain

```text
Requirement → Decision → Domain / Architecture rule
 → Roadmap work item → Acceptance criteria → Verification evidence
```

## Initial links

| Requirement / decision | Design source | Roadmap work | Acceptance / verification |
|---|---|---|---|
| REQ-PROD-001 configuration over customization | `PRODUCT.md`, `ARCHITECTURE.md` | P1-WS1, P1-WS2 | Two structurally different institution fixtures operate without code branches; architecture review |
| REQ-PLAT-001 tenant isolation | `ARCHITECTURE.md`, `SECURITY.md` | P1-WS4, P1-WS5 | Cross-tenant access tests fail closed; security review |
| REQ-PLAT-002 identity/membership/enrollment separation | `DOMAIN_MODEL.md`, `SECURITY.md`, `DECISIONS.md` | P0-WS3, P1-WS3, P1-WS8 | Independent lifecycle tests and authorization review |
| REQ-PLAT-003 native operation without external system | `ARCHITECTURE.md`, `ROADMAP.md` | P1-WS6, P1-WS8, P2-WS6 | Pilot operates with controlled CSV inputs and no external API |
| DR-001 native/integrated/companion modes | `ARCHITECTURE.md`, `DOMAIN_MODEL.md` | P0-WS2, P1-WS6 | Pilot operating-model review and import/export demonstration |
| DR-002 identity and membership separation | `DOMAIN_MODEL.md`, `SECURITY.md` | P0-WS3, P1-WS3 | Lifecycle and authorization review; identity test matrix |
| DR-003 controlled hybrid onboarding | `DOMAIN_MODEL.md`, `SECURITY.md` | P0-WS3, P1-WS3 | Roster-to-claim walkthrough; duplicate and unclaimed-record tests |
| REQ-PLAT-005/006 provenance and safe synchronization | `DOMAIN_MODEL.md`, `ARCHITECTURE.md` | P0-WS2, P1-WS6 | Replayed import is idempotent; unrelated local change survives; reconciliation review |
| REQ-DOM-001 configurable organization/academic structure | `ARCHITECTURE.md`, `DOMAIN_MODEL.md` | P0-WS6, P1-WS2, P1-WS8 | University-like and class/subject-like fixtures are represented without core branches |
| REQ-DOM-002 independent membership/enrollment lifecycle | `DOMAIN_MODEL.md`, `DECISIONS.md` | P0-WS3, P1-WS3, P1-WS8 | Suspension, withdrawal, and historical access transitions remain distinct |
| REQ-DOM-003 correction without overwrite | `DOMAIN_MODEL.md`, `SECURITY.md` | P1-WS7, P2-WS4 | Original and correction history remain queryable; audit review |
| REQ-SEC-001 relationship-aware authorization | `SECURITY.md`, `ARCHITECTURE.md` | P1-WS4, P1-WS5, P2-WS1 | Positive and negative tenant, role, scope, and teaching/enrollment tests |
| REQ-SEC-002 protected identity linking | `SECURITY.md`, `DECISIONS.md` | P0-WS3, P1-WS3 | Email-only matching does not link; protected link action is audited |
| REQ-OPS-001 audit evidence | `SECURITY.md`, `DOMAIN_MODEL.md` | P1-WS7, P2-WS4 | Sensitive lifecycle and synchronization events can be reconstructed |
| REQ-ATT-001/002 trustworthy attendance | `ATTENDANCE.md`, `ATTENDANCE_WORKFLOW_SPEC.md` | P2-WS1–P2-WS5 | Controlled pilot demonstrates evidence, validation, correction, and audit lifecycle |
| REQ-LEARN-001/002 grounded learning | `LEARNING.md` | P5-WS1–P5-WS5 | Material provenance, validation, and uncertainty tests; pilot evaluation |

## First connected implementation evidence

| Requirement / decision | Design source | Roadmap work | Evidence and remaining scope |
|---|---|---|---|
| REQ-SEC-001, REQ-PLAT-001, D-009 | `ATTENDANCE_WORKFLOW_SPEC.md`, ATT-SLICE-001 | ATT-SLICE-001; partial P1-WS4/5 | [Tests](../apps/attendance/tests/attendance.test.ts): unauthenticated, wrong role, unassigned lecturer, cross-tenant and revoked membership rejection. Full permission model, HOC and admin pending. |
| REQ-ATT-002/003, D-008, EXP-ATT-001 | `ATTENDANCE_WORKFLOW_SPEC.md`, ATT-SLICE-001 | ATT-SLICE-001; partial P2-WS2/3 | Same tests: expiry, tampering, cross-session challenge, close, concurrent retries and receipt recovery. Physical scan, remote relay mitigation and field reliability not verified. |
| REQ-ATT-001, REQ-OPS-001, D-007 | `ATTENDANCE_WORKFLOW_SPEC.md`, ATT-SLICE-001 | ATT-SLICE-001; partial P1-WS7, P2-WS4 | Same tests: saved receipt and audit reconstruction. Corrections, disputes, institutional approval and complete retention policy remain outstanding. |
| REQ-PLAT-002, DR-002/003 | `DECISIONS.md`, EXP-ATT-001 | ATT-SLICE-001; partial P1-WS3/8 | Synthetic identities, credentials, membership and enrollment stored separately; no claim of complete identity lifecycle, onboarding or cross-deployment federation. |

See the [runbook verification section](../apps/attendance/README.md#verification) for actual results and manual checks. No complete requirement is marked verified on the strength of this subset.

## Evidence policy

Hosted synthetic preparation (GOV-003, ATT-SLICE-001) supports REQ-SEC-001 and REQ-OPS-001 without completing them: [configuration checks](../apps/attendance/tests/config.test.ts), [runtime privilege checks](../apps/attendance/tests/runtime-role.test.ts), and [hosting acceptance steps](../apps/attendance/HOSTING.md). The cloud connection, provider privileges and paired Android workflow require deployment-specific evidence; local checks do not verify them.

Evidence may be a design review, threat model, automated test report, migration/restore test, demonstration, pilot observation, or approved operational record. A conversation alone is not verification evidence.

## Maintenance rule

Every new major requirement or approved decision should add or update a row here. Roadmap items should reference this document rather than duplicating the entire requirement text.

