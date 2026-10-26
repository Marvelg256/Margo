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

### ATT-SLICE-001 — Connected synthetic attendance increment

**Status: IN PROGRESS.** Scope authorized by GOV-002. Partial implementation across P1-WS1, P1-WS3–5, P1-WS7–8 and P2-WS1–4; none of those entire workstreams is thereby complete. The preceding status baseline describes the original approved plan; this subsection tracks the subsequent bounded exception.

Dependencies: local PostgreSQL, synthetic identities/memberships, configured period and course offering, teaching assignment, enrollment, actor authentication, and server audit persistence. No external institutional records required. P1-WS6 controlled imports still precedes a real pilot where imported academic context is necessary.

Deliverable: [connected attendance application and runbook](../apps/attendance/README.md). Ordered work: seed context → separate authenticated entries → create/open and roster snapshot → issue expiring challenge → validate and persist submission → refresh register/receipt → close window → test failure/retry boundaries.

Acceptance: no simulated success, only assigned lecturers can operate sessions, only eligible students can submit for themselves, tenant isolation, expiry, atomic audit/receipt, repeat-safe recording, and separate mobile/desktop experiences. Verification: [automated tests](../apps/attendance/tests/attendance.test.ts), typecheck/build and the runbook's paired browser/device checklist. Passing service tests is partial evidence, not verified camera or physical classroom operation.

Deferred: CSV, HOC/admin interfaces and delegation, corrections/disputes/approval, proximity, offline authority, institutional rollout. Under GOV-003, remote synthetic hosting preparation is now in scope; it is not a verified deployment. Exit: paired lecturer/student walkthrough at phone and desktop sizes; supported physical phone scan over a secure reachable origin; documented limitations accepted. Then review the next small increment before expanding scope.

Hosted test substep (2026-10-26): prepare verified TLS, restricted runtime access, distinct synthetic passwords and Vercel settings; run local checks; push reviewed source; configure the isolated Supabase project; attempt deployment; verify two physical Android devices. Dependencies: private credentials, provider plan eligibility and available quota. Acceptance and pending cloud verification are recorded in the [hosting runbook](../apps/attendance/HOSTING.md). Status: **IN PROGRESS**; no claim of production readiness.

Every major roadmap item must identify status, requirements and decisions served, dependencies, acceptance criteria, verification evidence, deferred scope, and exit condition.

Completed work must update `TRACEABILITY.md`, the relevant source-of-truth document, and the decision register where assumptions changed.

