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
| REQ-SEC-005 password lifecycle | `SECURITY.md`, `DOMAIN_MODEL.md` | ADMIN-002 | Unique one-time temporary credential; user can change at first sign-in or skip and change later; current-password check, active-session revocation, audit evidence and role/tenant negative checks; TypeScript passed 2026-10-28, database/browser evidence pending |
| REQ-PLAT-007 personal profile | `DOMAIN_MODEL.md`, `SECURITY.md` | PROFILE-001 | User sees only their server-derived name, login, tenant institutional ID and role; fields remain read-only and no photo is stored. TypeScript passed 2026-10-28; browser/accessibility review pending |
| REQ-DOM-004 enrollment and session roster history | `DOMAIN_MODEL.md`, `ATTENDANCE_WORKFLOW_SPEC.md` | ADMIN-002, P2-WS1 | Admin enrollment changes affect future sessions only; existing session snapshot and attendance remain queryable; database/browser evidence pending |
| REQ-PLAT-005/006 provenance and safe synchronization | `DOMAIN_MODEL.md`, `ARCHITECTURE.md` | P0-WS2, P1-WS6 | Replayed import is idempotent; unrelated local change survives; reconciliation review |
| REQ-DOM-001 configurable organization/academic structure | `ARCHITECTURE.md`, `DOMAIN_MODEL.md` | P0-WS6, P1-WS2, P1-WS8 | University-like and class/subject-like fixtures are represented without core branches |
| REQ-DOM-002 independent membership/enrollment lifecycle | `DOMAIN_MODEL.md`, `DECISIONS.md` | P0-WS3, P1-WS3, P1-WS8 | Suspension, withdrawal, and historical access transitions remain distinct |
| REQ-DOM-003 correction without overwrite | `DOMAIN_MODEL.md`, `SECURITY.md` | P1-WS7, P2-WS4 | Original and correction history remain queryable; audit review |
| REQ-SEC-001 relationship-aware authorization | `SECURITY.md`, `ARCHITECTURE.md` | P1-WS4, P1-WS5, P2-WS1 | Positive and negative tenant, role, scope, and teaching/enrollment tests |
| REQ-SEC-002 protected identity linking | `SECURITY.md`, `DECISIONS.md` | P0-WS3, P1-WS3 | Email-only matching does not link; protected link action is audited |
| REQ-OPS-001 audit evidence | `SECURITY.md`, `DOMAIN_MODEL.md` | P1-WS7, P2-WS4 | Sensitive lifecycle and synchronization events can be reconstructed |
| REQ-ATT-001/002 trustworthy attendance | `ATTENDANCE.md`, `ATTENDANCE_WORKFLOW_SPEC.md` | P2-WS1–P2-WS5 | Controlled pilot demonstrates evidence, validation, correction, and audit lifecycle |
| REQ-ATT-004 authorized reporting and export | `ATTENDANCE.md`, `ATTENDANCE_WORKFLOW_SPEC.md` | ATT-REPORT-001 | Report totals reconcile with per-session eligible snapshots and saved check-ins; instructor scope follows teaching assignment; administrator scope stays within tenant; CSV preserves provenance/approval and labels missing check-ins unconfirmed. Typecheck passed 2026-10-28; production build was blocked by Windows filesystem errors (junction creation denied; Webpack `.next` mkdir returned EPERM). Database authorization/reconciliation and browser review remain pending. |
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

Owner reference-inspired refinement (2026-10-27): HOME-001 connects the illustrated lecturer register and student receipt. `UI-LIFE-001` in `ROADMAP.md` records deferred video, analytics and workspace interactions with dependencies and acceptance criteria; `ENGINEERING.md` owns motion and truthful-status boundaries. This changes homepage presentation only and does not finalize DR-001/002/003 or verify their underlying workflows.

`ADMIN-001` implements the first bounded slice of `REQ-SEC-004`, `REQ-SEC-001`, `REQ-PLAT-002` and `REQ-OPS-001`: `/admin` login, server-side admin authorization, tenant-scoped student/lecturer creation, generated initial credential response, and `account.created` audit evidence. Local service verification passed; hosted, browser and lifecycle evidence remain pending. The implementation does not settle DR-001/002/003.

`ADMIN-002` implements password self-change, a skippable first-use prompt for new/reset temporary credentials, administrator-issued student/lecturer reset, session revocation, and tenant-scoped student enrollment activation/deactivation. Skipping keeps the temporary password active and the self-service change option remains available in Account security. Roster changes preserve existing session eligibility snapshots; membership deactivation remains an access boundary. TypeScript passed 2026-10-28. Database authorization, runtime grant, password lifecycle, enrollment/snapshot and browser evidence remain pending. No prior synthetic records were deleted, and the change does not settle DR-001/002/003 or the institution's official enrollment authority.

`ATT-REPORT-001` adds authenticated course-offering attendance summaries, session history/detail and CSV export for lecturers assigned to the offering and administrators scoped to their tenant. The report is computed from the session's captured eligible roster and saved attendance rows; it does not convert missing check-ins into approved absences. The CSV retains method, provenance and approval labels and neutralizes spreadsheet formula-leading cells. TypeScript typecheck passed on 2026-10-28. Production build could not complete because this Windows environment denied the required junction/directory operations. Database-backed access-control and report-reconciliation evidence and browser review remain pending; this increment does not complete the broader attendance requirement or institutional reporting approval.

Homepage increment **HOME-001** follows the owner's 2026-10-26 homepage request and the product vision in `PRODUCT.md`; its scope and acceptance checks are in `ROADMAP.md`. Implementation: [homepage](../apps/attendance/app/page.tsx), [interactive content](../apps/attendance/app/home-experience.tsx), and [scoped styles](../apps/attendance/app/home.css). Production build/TypeScript passed; visual, responsive and keyboard checks and owner acceptance remain pending. The page links to the bounded **ADMIN-001** workflow but does not itself enforce REQ-SEC-001.

Every new major requirement or approved decision should add or update a row here. Roadmap items should reference this document rather than duplicating the entire requirement text.

