# MARGO Roadmap and Delivery System

## Purpose and status

This roadmap connects the planning baseline and first synthetic attendance implementation to the complete MARGO vision. It is intentionally progressive: later phases remain directional until earlier evidence justifies them.

Status is tracked as **PROPOSED**, **IN PROGRESS**, **BLOCKED**, **DEFERRED**, or **VERIFIED**. No item is complete merely because code exists; acceptance and verification evidence are required.

## Delivery hierarchy

```text
Phase
 └─ Workstream
     └─ Solution / problem
         └─ Implementation increment
             ├─ Acceptance criteria
             ├─ Verification
             └─ Dependencies / exit condition
```

## Phase 0 — Blueprint, discovery, and governance

**Current state:** documentation baseline approved; pilot discovery in progress. **Exit condition:** foundational decisions, requirements, risks, and pilot evidence needs are traceable; the pilot discovery evidence pack is complete; and implementation boundaries are approved.

### Decide now

- institutional operating modes and authority vocabulary;
- identity, membership, onboarding, and deployment-local identity boundaries;
- minimum pilot scope and evidence plan;
- domain invariants that must precede schema work.

### Design now

- canonical domain model;
- provenance, authority, approval, and record states;
- safe import/synchronization concepts;
- security and tenant-isolation principles;
- requirements and traceability system.

### Implement in this phase

- documentation governance;
- decision register;
- requirements baseline;
- assumptions and risk register;
- roadmap and traceability baseline.

### Deliberately wait

- application code, schema, migrations, APIs, UI, authentication providers, integrations, attendance, AI, deployment, and infrastructure.

### Workstreams and increments

| ID | Workstream / solution | Increment | Acceptance and verification |
|---|---|---|---|
| P0-WS1 | Documentation governance | Establish source-of-truth map and status vocabulary | Governance rules are explicit and linked from README; baseline approval recorded in governance history |
| P0-WS2 | Operating model | Define native, integrated, companion, authority, provenance, and approval concepts | DR-001 remains provisional with pilot evidence list; architecture review |
| P0-WS3 | Identity/onboarding | Define identity, membership, verification, linking, and deployment boundaries | DR-002/003 remain provisional; lifecycle walkthrough and security review |
| P0-WS4 | Requirements | Assign stable requirement IDs and initial traceability | Every major foundation requirement has a source, acceptance criteria, and roadmap link; baseline approval recorded |
| P0-WS5 | Pilot discovery | Execute the discovery plan in `PILOT_DISCOVERY.md`, beginning with attendance and then learning-material access | Evidence pack covers current systems, authoritative records, identifiers, onboarding, permissions, attendance, exports, failure handling, stakeholders, and candidate learning workflows; unresolved items are recorded rather than guessed |
| P0-WS6 | Domain readiness | Identify invariants before persistence design | Domain review records accepted, open, and deferred invariants |

The first demonstrator may be developed with synthetic data during or after discovery to exercise the attendance workflow and later learning-material access. This is a validation aid, not a new implementation commitment or evidence of institutional adoption.

## Phase 1 — Engineering foundation and platform skeleton

**Goal:** create a minimal, testable modular-monolith foundation without implementing the entire product.

### Decide before implementation

- runtime and package tooling;
- ORM and migration approach;
- initial deployment target;
- authentication boundary for the pilot;
- logging, testing, and environment conventions.

### Implement

| ID | Solution | Increment | Acceptance and verification |
|---|---|---|---|
| P1-WS1 | Repository foundation | Establish application/package boundaries and development scripts | Clean setup from documented instructions; CI-style checks pass |
| P1-WS2 | Domain boundaries | Create only justified platform, identity, tenant, organization, and academic modules | Dependency direction reviewed; no provider-specific domain leakage |
| P1-WS3 | Identity and membership | Implement identities, memberships, lifecycle states, external mappings, and protected linking | Lifecycle tests, duplicate-review tests, and security review pass |
| P1-WS4 | Tenant isolation | Enforce tenant context in server-side application and persistence access | Cross-tenant read/write tests fail closed |
| P1-WS5 | Authorization | Implement roles, permissions, scopes, and relationship-aware checks | Authorization matrix tests cover positive and negative cases |
| P1-WS6 | Native/import boundary | Support controlled CSV import staging for users, course context, teaching assignments, and enrollment without vendor connectors | Replayed import is idempotent; rejected or ambiguous rows do not corrupt active data; accepted rows retain source and provenance |
| P1-WS7 | Audit and correction base | Record sensitive actions and preserve correction history | Audit completeness and historical query demonstration |
| P1-WS8 | Minimum academic context | Implement the smallest tenant-configurable slice of academic periods, courses, offerings, teaching assignments, and enrollment needed by attendance | A pilot course offering can be created or imported with an assigned instructor and enrolled learners; lifecycle and authorization tests pass |

### Dependencies

P1-WS5 through P1-WS8 depend on the relevant Phase 0 evidence and domain review. P1-WS8 is the minimum academic-context slice required before attendance work begins; Phase 3 expands it rather than introducing it for the first time.

### Wait

Full SSO, SCIM, two-way synchronization, mobile, attendance evidence, official grade ownership, and AI.

**Exit condition:** a tenant can be represented, users can be safely associated with it, access is server-authorized, and imported data cannot silently damage history.

## Phase 2 — Pilot validation and trustworthy attendance

**Goal:** validate a real institutional workflow with MARGO-managed attendance while authority boundaries remain explicit. This phase depends on P1-WS8 and the early import path, not on the full Phase 3 academic-operations scope.

### Decide/design

- pilot attendance policy;
- authorized session creators;
- evidence and correction requirements;
- connectivity and dispute handling;
- export and institutional approval expectations.

### Implement

| ID | Solution | Increment | Acceptance and verification |
|---|---|---|---|
| P2-WS1 | Attendance context | Consume the minimum academic-period, offering, teaching-assignment, and enrollment context from P1-WS8 | Only authorized teaching relationships can create sessions; enrollment changes are handled according to explicit pilot policy |
| P2-WS2 | Session lifecycle | Create, open, close, expire, and audit attendance sessions | Invalid transitions are rejected; lifecycle tests pass |
| P2-WS3 | Verification | Issue and validate short-lived server-side challenges | Expired/invalid/cross-session challenges cannot create attendance; replay and duplicate attempts cannot create another effect; safe retries may recover an existing receipt |
| P2-WS4 | Evidence and records | Store verification attempts, evidence, validation, and attendance state | Provenance and record history remain queryable |
| P2-WS5 | Corrections | Request, review, approve, reject, and audit corrections | Original state is preserved; approval policy is enforced |
| P2-WS6 | Pilot operations | Run a controlled course/class pilot and collect disputes and failure cases | Real-world validation report and decision updates |

### Wait

BLE, offline authority, complex proximity scoring, automatic attendance exports, and institution-wide rollout until pilot evidence supports them.

**Exit condition:** attendance is demonstrably useful, auditable, abuse-aware, and acceptable to the pilot institution.

## Phase 3 — Expanded academic structures and records

**Goal:** expand the minimum attendance context into durable academic operations without claiming authority over records prematurely.

### Implement

| ID | Solution | Increment | Acceptance and verification |
|---|---|---|---|
| P3-WS1 | Academic periods | Support institution-configured years, terms, semesters, or sessions | Multiple period structures represented in fixtures |
| P3-WS2 | Courses and offerings | Separate enduring course identity from delivery offering | Repeated offerings preserve identity and context |
| P3-WS3 | Enrollment lifecycle | Support active, pending, withdrawn, completed, and historical states | Enrollment changes preserve prior attendance and activity |
| P3-WS4 | Assessments | Add assignments, tests, examinations, and attempts incrementally | Assessment permissions and lifecycle tests pass |
| P3-WS5 | Grades and records | Add provisional, approved, corrected, and archived record states | Corrections preserve history and approval evidence |
| P3-WS6 | Reports and exports | Produce source-labelled reports and institution-approved exports | Reports identify provenance, authority, and approval status |

### Wait

Transcript replacement, cross-institution record portability, complex accreditation workflows, and broad SIS write-back until authority is agreed.

**Exit condition:** core academic lifecycles are coherent and official/provisional distinctions are visible to users and institutions.

## Phase 4 — Integrations and operational coexistence

**Goal:** support institutions with existing systems without making integrations mandatory. The first pilot import path is intentionally earlier and narrower; this phase covers broader reusable integration capabilities and real external connectors.

### Implement

| ID | Solution | Increment | Acceptance and verification |
|---|---|---|---|
| P4-WS1 | Import contracts | Versioned CSV/file contracts with validation and staging | Invalid rows are isolated; repeated files are safe |
| P4-WS2 | External mappings | Store external IDs and source metadata separately from MARGO IDs | Mapping changes preserve history |
| P4-WS3 | One-way sync | Add a real pilot connector only after system discovery | Retry, idempotency, reconciliation, and failure tests pass |
| P4-WS4 | Conflict management | Provide review queues and explicit resolution policies | No silent conflict winner; resolution is audited |
| P4-WS5 | Export/write-back | Export approved MARGO records where institution requires it | Export status and acceptance are visible |

### Wait

Generic integration marketplace, broad standards coverage, browser automation, and two-way synchronization until a real pilot justifies each.

**Exit condition:** at least one integrated workflow operates safely alongside native operation.

## Phase 5 — Learning and exam readiness

**Goal:** deliver grounded learning assistance as an additive capability.

### Implement

| ID | Solution | Increment | Acceptance and verification |
|---|---|---|---|
| P5-WS1 | Material access | Manage permitted institutional, lecturer, and student materials | Access and provenance policies are enforced |
| P5-WS2 | Processing | Extract structured knowledge with observable processing states | Failed processing is recoverable and source-linked |
| P5-WS3 | Questions | Generate, critique, validate, and align questions | Quality and curriculum review criteria pass |
| P5-WS4 | Practice | Support practice attempts, explanations, and misconceptions | Attempts are attributable and tenant-scoped |
| P5-WS5 | Mastery/readiness | Produce evidence-based topic performance and readiness estimates | Claims communicate uncertainty and do not predict exact exams |

### Wait

Autonomous high-stakes grading, unreviewed authoritative content, and provider lock-in.

**Exit condition:** students and educators can evaluate usefulness, correctness, provenance, and limitations.

## Phase 6 — Communication and community

Add announcements, course communication, notifications, messaging, events, communities, opportunities, projects, and lost-and-found workflows only after the core authorization, moderation, privacy, and audit model supports them.

Each capability requires a bounded pilot, abuse model, retention policy, and acceptance criteria before implementation.

## Phase 7 — Mobile and offline capability

Evaluate responsive web, PWA, and React Native/Expo based on observed usage. Prioritize mobile only where it solves verified access or attendance problems.

Possible increments include secure session handling, push notifications, limited offline viewing, queued submissions, synchronization conflict handling, and device security. Offline attendance authority must not be assumed without a separate threat and policy review.

## Phase 8 — Analytics and institutional intelligence

Add reporting foundations, student insights, institutional analytics, early warning, recommendations, and governance. Derived analytics must retain source context, confidence, privacy boundaries, and human-review expectations.

## Phase 9 — Production readiness and scale

Establish measured performance, load testing, horizontal scaling, caching, queues, workers, object storage, CDN use, observability, backup/restore, incident response, rate limiting, and deployment automation.

Support shared SaaS and dedicated deployments through the same product boundaries. Extract services only when measured workload, ownership, or reliability requirements justify it.

## Phase 10 — Education and geographic expansion

Consider secondary-school structures, international deployments, third-party integrations, cross-institution resource sharing, public/private resource visibility, and broader institutional ecosystems.

Expansion requires separate discovery for terminology, privacy, identity, academic rules, regulatory obligations, and deployment needs.

## Status baseline

P0-WS1 and P0-WS4 are **VERIFIED** for the documentation baseline, subject to normal future maintenance. P0-WS2 and P0-WS3 remain **PROPOSED/OPEN** pending evidence review. P0-WS5 is **IN PROGRESS** and P0-WS6 is **IN PROGRESS** in coordination with discovery. All Phase 1 and later implementation increments are **PROPOSED**. No application implementation item is **VERIFIED**.

## Roadmap maintenance

### HOME-001 — Platform homepage (2026-10-26)

**Status: IMPLEMENTED; OWNER REVIEW PENDING.** The owner requested the homepage first and explicitly deferred administrator implementation. This is an incremental change to the existing attendance application, not another prototype or a completed institutional release.

Scope: communicate the wider platform vision; distinguish available attendance testing from future learning/community capabilities; provide student, lecturer and administrator entry points; add purposeful motion and responsive layouts. The illustrated walkthrough has play/pause and manual steps, uses synthetic examples, and does not record attendance. No recorded video is included.

Acceptance: existing sign-in routes remain accessible; administrator entry points to the real bounded admin workflow; no public self-registration; keyboard-operable controls and visible focus; reduced-motion styles; readable phone and desktop layouts without horizontal overflow; clear current/future labels. Verification: production build and TypeScript passed on 2026-10-26. Browser visual, keyboard and interaction checks remain pending because browser access was disabled in the review environment. Build success alone does not complete those checks. No deployment is claimed for this increment.

Dependencies: existing attendance entries and product/authorization rules. Exit: desktop and phone walkthrough verified, owner accepts homepage, and any defects are corrected. No full Phase 1 or Phase 2 workstream is completed by this item.

### UI-LIFE-001 — Deferred experience checkpoint

**Status: DEFERRED.** Owner requested this checkpoint on 2026-10-27. Reminder trigger: a later request to “update the UI” or “make the UI feel alive.” Review [UI boundaries](ENGINEERING.md#ui-life-and-workflow-boundaries) before expanding motion or visual claims.

| Deferred improvement | Dependency / release condition | Acceptance and verification |
|---|---|---|
| Short real product video | Polished lecturer/student flow with stable screens and synthetic data; review recording for secrets | Optional playback, captions or equivalent text, lightweight poster/loading; content matches actual behavior |
| Administrator interactions | ADMIN-001 account creation and ADMIN-002 password/roster lifecycle implemented | Real scoped actions, truthful success/failure, keyboard/phone walkthrough and access-control verification |
| Attendance status and reconnect transitions | Verified pending/retry/confirmed states | Never report success before persistence; demonstrate recovery from network failure |
| Analytics visualization | Agreed metric definitions, data sources, permission scopes and empty/error states | Counts reconcile with source records; no invented approval, presence or performance claims |
| Learning, study and community interactions | Their own approved workflows and access/moderation rules | Working entry points only after underlying workflows pass acceptance |
| Cross-workspace motion polish | Relevant workflows stable | Touch, keyboard, reduced-motion and responsive review; measured loading performance |

Current HOME-001 refinement adds a connected classroom illustration with play/pause/manual controls, paper styling, coloured academic accents and expressive typography. It is not a recorded video or a live register. Build evidence and visual review remain separate. For each deferred row, meet its dependency, implement a bounded increment, review and record verification. No blanket completion or new workflow implementation is authorized by this checkpoint. Administrator account creation and the first roster/password lifecycle slice are now implemented locally; their browser and database-backed checks remain pending.

### ADMIN-001 — Controlled account creation

**Status: IMPLEMENTED LOCALLY; HOSTED DEPLOYMENT AND OWNER WALKTHROUGH PENDING.** A dedicated `/admin` entry now authenticates an `admin` membership. An authorized administrator can create a student or lecturer membership within the current tenant. Each created account receives a generated initial password shown once in the admin workspace; account creation does not enroll the person or grant additional authority. The action is audited. Existing student and lecturer test entries remain available.

Owner-requested direction: a dedicated administrator login, permitted administrators create student and lecturer accounts, and each new account receives a different system-generated initial password that balances usability and security. Preserve existing synthetic test logins during the transition. No public self-registration. Lecturer-led student creation is deferred until explicit administrator delegation is designed and authorized.

Before implementation, review administrator bootstrap, tenant and organizational scope, identity/duplicate handling, initial credential delivery and change/reset rules, and the separation of account creation, membership and enrollment. Short memorable credentials must not become shared passwords. DR-001, DR-002 and DR-003 remain **PROVISIONAL/OPEN**; this direction does not settle their remaining questions.

Acceptance: unauthorized and cross-tenant creation denied; permitted creation auditable; distinct temporary credentials issued safely; account creation grants no implicit course enrollment or unrestricted administrative authority. Existing local service checks were recorded before ADMIN-002. Hosted schema/runtime grants, the current browser walkthrough and institutional bootstrap policy remain open.

### ADMIN-002 — Password lifecycle and course roster management

**Status: IMPLEMENTED LOCALLY; DATABASE AND BROWSER VERIFICATION PENDING.** Builds on ADMIN-001 without deleting existing synthetic accounts, sessions or attendance. New accounts receive a unique generated temporary password shown once. At first sign-in, the user may change it or skip; skipping keeps the password valid and the user can change it later from Account security. Users can change their own password after confirming the current one. Tenant administrators can issue a new temporary password to an active student or lecturer; the reset revokes active sessions and offers the same optional change prompt at next sign-in. No interface returns a stored password, and lecturers cannot reset student credentials. An administrator can enroll an active student in a tenant-scoped course offering or deactivate that enrollment for future sessions. Login and institutional ID remain separate fields. A numeric student-number format is a pilot possibility, not a platform-wide constraint.

Requirements: REQ-SEC-001, REQ-SEC-004, REQ-SEC-005, REQ-DOM-002, REQ-DOM-004 and REQ-OPS-001. Design sources: `DOMAIN_MODEL.md`, `SECURITY.md`, `DECISIONS.md`; DR-001–003 remain **PROVISIONAL/OPEN**.

Acceptance: unauthenticated/non-admin/cross-tenant reset and enrollment requests fail; created/reset credentials are unique and shown once; the user can change the temporary password at first sign-in or skip, keep using it, and change it later from Account security; self-change requires the current password; password changes and administrator resets revoke existing sessions; names, login identifiers and institutional IDs are never user-editable in this slice; only the administrator manages student enrollment; roster changes affect future sessions, not an existing session snapshot; membership deactivation still blocks actions; prior attendance and audit records remain intact. Every accepted change or skipped prompt is audited.

Verification: TypeScript check passed on 2026-10-28. Database-backed route checks, privilege test, optional change/skip and reset lifecycle, enrollment authorization, snapshot behavior, browser/mobile walkthrough and hosted runtime grants remain pending. Existing records were not cleared. No bulk CSV imports, institutional authority approval, name-correction workflow, administrator account recovery, HOC delegation, SSO or official matric-number policy is included.

Dependencies: ADMIN-001, tenant course offering and active student account. Exit: create or reset an account, claim it with a new password, enroll it, open a session, change the enrollment and verify that the original session roster/attendance remain unchanged while future sessions use the updated roster. Review with the owner before extending the administrator workflow.

### ATT-SLICE-001 — Connected synthetic attendance increment

**Status: IN PROGRESS.** Scope authorized by GOV-002. Partial implementation across P1-WS1, P1-WS3–5, P1-WS7–8 and P2-WS1–4; none of those entire workstreams is thereby complete. The preceding status baseline describes the original approved plan; this subsection tracks the subsequent bounded exception.

Dependencies: local PostgreSQL, synthetic identities/memberships, configured period and course offering, teaching assignment, enrollment, actor authentication, and server audit persistence. No external institutional records required. P1-WS6 controlled imports still precedes a real pilot where imported academic context is necessary.

Deliverable: [connected attendance application and runbook](../apps/attendance/README.md). Ordered work: seed context → separate authenticated entries → create/open and roster snapshot → issue expiring challenge → validate and persist submission → refresh register/receipt → close window → test failure/retry boundaries.

Acceptance: no simulated success, only assigned lecturers can operate sessions, only eligible students can submit for themselves, tenant isolation, expiry, atomic audit/receipt, repeat-safe recording, and separate mobile/desktop experiences. Verification: [automated tests](../apps/attendance/tests/attendance.test.ts), typecheck/build and the runbook's paired browser/device checklist. Passing service tests is partial evidence, not verified camera or physical classroom operation.

Deferred: CSV, HOC/admin interfaces and delegation, corrections/disputes/approval, proximity, offline authority, institutional rollout. Under GOV-003, remote synthetic hosting preparation is now in scope; it is not a verified deployment. Exit: paired lecturer/student walkthrough at phone and desktop sizes; supported physical phone scan over a secure reachable origin; documented limitations accepted. Then review the next small increment before expanding scope.

Hosted test substep (2026-10-26): prepare verified TLS, restricted runtime access, distinct synthetic passwords and Vercel settings; run local checks; push reviewed source; configure the isolated Supabase project; attempt deployment; verify two physical Android devices. Dependencies: private credentials, provider plan eligibility and available quota. Acceptance and pending cloud verification are recorded in the [hosting runbook](../apps/attendance/HOSTING.md). Status: **IN PROGRESS**; no claim of production readiness.

### ATT-REPORT-001 — Cross-session attendance register and export

**Status: IMPLEMENTED LOCALLY; VERIFICATION PENDING.** Adds the next bounded synthetic workflow after attendance capture. It does not authorize institutional attendance policy or treat MARGO's current records as approved academic outcomes.

Requirements: REQ-ATT-004, REQ-ATT-001, REQ-SEC-001, REQ-PLAT-001 and REQ-OPS-001. Design sources: `ATTENDANCE.md`, `ATTENDANCE_WORKFLOW_SPEC.md`, `SECURITY.md` and the session roster snapshot behavior described in `DOMAIN_MODEL.md`. Related decisions: D-007, D-009; DR-001 remains PROVISIONAL/OPEN.

Deliverables: a lecturer report limited to assigned offerings; a tenant administrator report; session history and per-session eligible roster detail; per-learner summaries calculated only across snapshots where the learner was eligible; a CSV export containing session, timestamp, method, provenance and approval context. Missing check-ins are labelled unconfirmed, never approved absence. CSV cells are escaped and formula-leading values neutralized.

Acceptance: session eligible and recorded counts reconcile with saved rows; student course summaries sum only the relevant captured session rosters; session-level detail matches the source records; lecturers cannot read unassigned offerings; administrators cannot read another tenant; students and unauthenticated requests cannot access registers or export; CSV opens as a valid UTF-8 spreadsheet-compatible file without interpreting attacker-controlled text as formulas. No historical record is changed by report generation or export.

Verification: typecheck passed on 2026-10-28. Production build was attempted but is blocked in this Windows environment: Turbopack cannot create a dependency junction (access denied), and the Webpack fallback cannot create a `.next` directory (EPERM). Review query scope and CSV handling; run database-backed checks for reconciliation, unassigned lecturer, student denial, tenant isolation and export content; manually review a report after recording several synthetic sessions, including one with an unconfirmed learner. Those checks remain pending; no hosted deployment is claimed.

Dependencies: ATT-SLICE-001's session and opening-roster persistence. Deferred: formal absence decisions, approval/correction workflow, institution-approved report templates, scheduled delivery, automated exports/write-back, configurable retention, broad analytics and large-scale streaming export. Exit: the acceptance checks pass and a synthetic multi-session demonstration shows totals and exported rows reconciling with the underlying records. This item does not mark Phase 1 or Phase 2 complete.

### PROFILE-001 — Basic personal profile and password visibility

**Status: IMPLEMENTED LOCALLY; REVIEW PENDING.** Adds a compact profile entry to student, lecturer and administrator workspaces. Profile fields are read-only and derived from the authenticated server session: display name, account login, tenant institutional ID and role. The avatar is generated from initials; there is no photo upload or image storage. Password inputs provide a local show/hide control.

Requirements: REQ-PLAT-007 and REQ-SEC-005. Design sources: `DOMAIN_MODEL.md` and `SECURITY.md`; identity, membership and institutional identifiers remain distinct.

Acceptance: each role sees only their own authenticated profile; displayed institutional ID and role match the active tenant membership; profile fields cannot be edited; no profile image is sent or stored; show/hide reveals only the value already typed in that input and works with keyboard and screen-reader labels; Account security remains reachable from the profile menu.

Verification: TypeScript check passed on 2026-10-28. Database-backed scope checks and browser/mobile keyboard and screen-reader review remain pending.

Dependencies: authenticated profile data returned by the server. Deferred: editable names or institutional identifiers, photo upload/storage, external profile providers and institution-managed profile synchronization. Exit: verify all three roles, tenant-specific identifiers and password visibility controls in the local browser; confirm the menu fits small screens.

Every major roadmap item must identify status, requirements and decisions served, dependencies, acceptance criteria, verification evidence, deferred scope, and exit condition.

Completed work must update `TRACEABILITY.md`, the relevant source-of-truth document, and the decision register where assumptions changed.

