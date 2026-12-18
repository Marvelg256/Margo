# Requirements Baseline

## Purpose and status

This document provides stable identifiers for the outcomes MARGO must eventually support. It is a planning baseline, not an implementation specification. Requirements may be refined as pilot evidence arrives.

## Requirement categories

- **Product:** user and institutional outcomes.
- **Domain:** concepts, lifecycles, and integrity rules.
- **Security:** confidentiality, authorization, isolation, and abuse resistance.
- **Operational:** reliability, observability, recovery, and maintainability.
- **Integration:** native operation and coexistence with external systems.

## Foundational requirements

| ID | Requirement / outcome | Priority and release relevance | Acceptance criteria | Status |
|---|---|---|---|---|
| REQ-PROD-001 | Institutions must be representable through configuration and relationships rather than institution-specific forks. | Must-have; foundation | Two materially different institution fixtures use the same domain capabilities without institution-specific branches. | Baseline |
| REQ-PLAT-001 | MARGO must support explicit tenant boundaries and server-side tenant isolation. | Must-have; foundation | Cross-tenant reads, writes, jobs, files, and exports are rejected or isolated in automated tests. | Baseline |
| REQ-PLAT-002 | Platform identity, tenant membership, institutional identifiers, authentication, roles, and academic enrollment must remain separate concepts. | Must-have; foundation | Lifecycle tests can change each concept independently without corrupting the others. | Baseline |
| REQ-PLAT-003 | A deployment must be usable without an external academic system or usable API. | Must-have; pilot | A tenant can configure minimum academic context and operate the pilot through native workflows and controlled imports. | Baseline |
| REQ-PLAT-004 | MARGO must support native, integrated, and companion operating modes through one canonical domain model. | Must-have; pilot/integration | The same canonical record model supports native records and imported/mirrored records with source metadata. | Provisional; DR-001 |
| REQ-PLAT-005 | Imported and synchronized data must retain provenance, authority, approval state, and change history. | Must-have; foundation | A reviewer can identify source, authority, approval state, versions, and changes for an imported record. | Baseline |
| REQ-PLAT-006 | Imports and synchronization must be idempotent, reviewable, and unable to silently destroy historical records or unrelated changes. | Must-have; foundation/imports | Replaying input produces no duplicate effect; conflicting or invalid changes enter review; prior history remains queryable. | Baseline |
| REQ-PLAT-007 | Authenticated users must be able to view their own profile identity and account details. | Useful; initial pilot | The signed-in person sees their server-derived name, account login, tenant institutional ID and role; fields are read-only in this slice; no profile image is uploaded or stored. |
| REQ-DOM-001 | Organizational structure and academic structure must be configurable and must not be conflated. | Must-have; foundation | University-like and class/subject-like fixtures can be represented without changing core concepts. | Baseline |
| REQ-DOM-002 | Membership lifecycle and academic enrollment lifecycle must be independent. | Must-have; identity/academic foundation | Suspending membership and withdrawing enrollment produce distinct, auditable transitions. | Baseline; DR-002/003 |
| REQ-DOM-003 | Official or sensitive records must support correction without silent historical overwrite. | Must-have; records/attendance | Original, correction request, decision, approver, and resulting state remain queryable. | Baseline |
| REQ-SEC-001 | Authorization must be enforced server-side using membership, roles, permissions, scopes, academic relationships, record state, and policy. | Must-have; foundation | Positive and negative authorization tests cover tenant, role, scope, relationship, and lifecycle boundaries. | Baseline |
| REQ-SEC-002 | Authentication-method linking and identity linking must be explicit, protected, and auditable. Email equality alone must not merge accounts. | Must-have; identity | Linking requires authenticated protected action and produces an audit record; email-only matches do not link. | Baseline; DR-002 |
| REQ-SEC-003 | Deactivation must revoke current access without deleting historical records required for audit or institutional continuity. | Must-have; identity | Deactivated access fails while historical records remain attributable and reportable according to policy. | Baseline |
| REQ-SEC-004 | Authorized tenant administrators must be able to create scoped student and lecturer accounts without public self-registration. | Must-have; foundation pilot | Non-admin and cross-tenant requests fail; successful creation creates a distinct identity, membership and credential, records an audit event, and grants no automatic enrollment or extra role. | Initial implementation; ADMIN-001 |
| REQ-SEC-005 | Account credentials must support protected first-use choice, self-service change, and authorized reset without revealing stored credentials. | Must-have; controlled pilot | Initial/reset credentials are unique and shown once; first-use change can be completed or skipped; skipping keeps the current password valid and leaves a later self-service change available; self-change verifies current credentials; reset revokes existing sessions; no role can retrieve a stored password; password visibility can be toggled locally while typing. | Initial implementation; ADMIN-002; synthetic verification pending |
| REQ-DOM-004 | Course enrollment changes must affect future eligibility while preserving the roster captured for an existing attendance session. | Must-have; attendance pilot | Administrators can enroll/deactivate a student within tenant scope; an already-open session retains its roster; unauthorized accounts cannot submit; deactivation does not erase prior attendance or audit. | Initial implementation; ADMIN-002; synthetic verification pending |
| REQ-OPS-001 | Material actions must produce usable audit evidence including actor, tenant, action, target, time, outcome, and relevant provenance. | Must-have; foundation | Audit review can reconstruct sensitive lifecycle changes and synchronization actions. | Baseline |
| REQ-OPS-002 | The platform must support incremental operation from small pilots to larger deployments without requiring premature distributed infrastructure. | Important; architecture | Load and deployment decisions are based on measured evidence and module boundaries remain extractable. | Direction |

## Capability requirements

| ID | Requirement / outcome | Priority and release relevance | Acceptance criteria |
|---|---|---|---|
| REQ-ATT-001 | Attendance must capture session context, verification, evidence, validation, record state, corrections, and audit history. | Must-have; attendance pilot | A controlled attendance record can be reconstructed from session through evidence, validation, correction, and audit. |
| REQ-ATT-002 | Initial attendance verification should use short-lived server-validated challenges, with replaceable verification methods. | Must-have; attendance pilot | Expired, replayed, cross-session, and invalid challenges fail; method policy is configurable. |
| REQ-ATT-003 | Attendance must account for replay, duplicate submission, concurrency, poor connectivity, disputes, and clock differences. | Must-have; attendance pilot | Threat and reliability tests demonstrate defined behavior for each pilot-relevant failure mode. |
| REQ-ATT-004 | Authorized lecturers and tenant administrators must be able to review attendance across sessions and export a source-labelled register. | Must-have; synthetic pilot workflow | Session totals reconcile to captured eligible rosters and saved check-ins; learner summaries use only sessions where that learner was eligible; exports preserve timestamps, provenance and approval state; missing check-ins are labelled unconfirmed; unauthorized and cross-tenant access is denied. |
| REQ-REC-001 | Academic records must support provenance, authority, approval, retention, export, and correction semantics. | Must-have; records phase | Reports and record views expose source, authority, approval, lifecycle, and correction history. |
| REQ-LEARN-001 | Learning assistance must be grounded in permitted materials and preserve source/provenance context. | Later; learning phase | Generated or retrieved learning content links to permitted source material and access context. |
| REQ-LEARN-002 | AI-generated learning content must be validated and must not claim to predict exact examination questions. | Later; learning phase | Evaluation shows validation stages and user-facing uncertainty/limitations. |

## Requirement status discipline

For `REQ-ATT-002/003`, replay protection means an attempt cannot cause an additional or unauthorized attendance effect. A retry of an already successful submission may return its original receipt after challenge expiry; expired challenges must never create new attendance. A classroom challenge can be used by multiple separately authenticated eligible students. `ATT-SLICE-001` tests this distinction without changing the QR-neutral requirement or approving institutional policy.

Requirements marked **Baseline** are current planning constraints. Requirements marked **Provisional** depend on the corresponding open decision. A requirement is not complete until its acceptance criteria and linked verification evidence exist in `TRACEABILITY.md` or the relevant delivery record.

