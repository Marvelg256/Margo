# Architecture and Product Decisions

## How to read this document

This register is the source of truth for material product and architecture decisions. A conversation may propose a direction, but it is not authoritative until represented here.

`PROVISIONAL/OPEN` means a working direction exists but must not be treated as final. `APPROVED` means the project has accepted the decision and its consequences. Implementation and verification are separate statuses.

## Approved baseline decisions

### D-001 — One primary repository

**Status: APPROVED**

MARGO uses one primary repository, expected to evolve into a monorepo as source code is introduced. A monorepo does not imply one production server.

### D-002 — Configuration over customization

**Status: APPROVED**

Institutional differences belong primarily in tenant configuration, organization structures, roles, permissions, scopes, policies, feature flags, modules, branding, and integrations. Institution-specific forks and hard-coded school conditionals are not the intended architecture.

### D-003 — Multi-tenancy is foundational

**Status: APPROVED**

The platform is designed for multiple institutions from the start. Tenant isolation is mandatory and enforced server-side. Shared SaaS and dedicated deployments should remain compatible with the same conceptual platform.

### D-004 — Modular monolith first

**Status: APPROVED**

Start with strong internal module boundaries. Extract services only when concrete scale, workload, reliability, or ownership requirements justify it.

### D-005 — TypeScript-first application direction

**Status: APPROVED**

TypeScript is the primary application language, with Next.js for the web direction and Node.js for backend direction. Other languages may be introduced only when a concrete requirement justifies the additional complexity.

### D-006 — PostgreSQL is the primary database direction

**Status: APPROVED**

PostgreSQL / SQL is the primary data direction. No production schema or migration is created during the documentation phase.

### D-007 — Attendance is an evidence and audit system

**Status: APPROVED**

Attendance must capture provenance, verification, evidence, validation, changes, reasons, review, and audit history. Silent overwrites are not the intended correction model.

### D-008 — Verification is extensible and policy-driven

**Status: APPROVED**

Dynamic, short-lived QR challenges are the initial verification direction. Verification methods must sit behind an abstraction and policy layer. Proximity is evidence, not sole truth.

### D-009 — Security and tenant isolation are foundational

**Status: APPROVED**

Server-side authorization, privacy, secure handling, auditability, retention, backups, recovery, monitoring, and incident response are core architecture concerns.

## Provisional/open decisions

### DR-001 — Institutional operating model

**Status: PROVISIONAL/OPEN**

MARGO should support native, integrated, and companion operating modes through one canonical domain model. Authority should be configurable per tenant, deployment, domain, record type, and where necessary lifecycle state.

Working pilot direction: MARGO may own attendance workflows, evidence, attendance records, and correction history, while users, course context, and enrollment may initially arrive through controlled imports. Official grades, transcripts, and institutional academic history remain outside MARGO until pilot evidence and institutional authority are established.

Preserved distinctions: provenance is where data came from; authority is which system or policy controls it; approval is whether the institution accepted it as official.

Imports and synchronization must be idempotent, version-aware, auditable, and unable to silently destroy history or overwrite unrelated changes.

Open questions: pilot system inventory, authoritative enrollment source, import cadence, attendance export requirements, approval workflows, identity matching, retention, and legal responsibility.

### DR-002 — Platform identity, tenant membership, and institutional identity mapping

**Status: PROVISIONAL/OPEN**

The working model is an immutable platform-level identity with explicit tenant-scoped memberships. A logical global-identity model must remain separate from physical deployment: shared deployments may support multi-tenant identities, while dedicated deployments may require deployment-local identity infrastructure.

Institutional student/staff numbers and external identifiers are tenant-scoped mappings, not global identity keys and not proof of identity. Authentication methods, identity verification, membership approval, role assignment, and academic enrollment are separate concepts.

Authentication-method linking must be explicit, protected, and auditable. Email equality alone must not merge or link accounts. Membership and enrollment have independent lifecycles. Deactivation revokes current access without deleting required history.

Working pilot direction: MARGO-managed authentication, explicit memberships, controlled onboarding, tenant-scoped identifiers, CSV-based imports, and manual duplicate review. Full SSO, SCIM, automatic merging, cross-tenant discovery, and institution-specific identity connectors are deferred.

Open questions: deployment identity boundaries, pilot authentication methods, membership approval authority, SSO claim mapping, self-service requests, identity-linking evidence, and retention.

### DR-003 — Institutional membership creation, verification, and approval

**Status: PROVISIONAL/OPEN**

Use hybrid onboarding with institution-controlled membership authority. Institutional rosters, imports, invitations, and SSO may create or identify pending institutional records, but do not automatically prove identity, activate membership, assign privileged roles, or create academic enrollment.

Working lifecycle:

```text
Institutional record
 → identity matching
 → account claim or creation
 → identity verification
 → membership approval
 → role assignment
 → academic enrollment
```

The first pilot should support institution-managed roster imports, controlled invitations, MARGO-managed authentication, unclaimed records, manual duplicate review, explicit membership approval, scoped role assignment, independent academic enrollment, and a non-email fallback.

Open questions: verification evidence, approvers, pending versus active imports, non-email channels, SSO mapping, auto-provisioned roles, unclaimed-record retention, federation across dedicated deployments, and privacy rules.

## Open technical decisions

### EXP-ATT-001 — Connected synthetic attendance experiment

**Status: PROVISIONAL/OPEN** — bounded implementation authorized by the owner's 2026-10-23 request, not approval of institutional attendance policy.

Context: replace successive browser simulations with one connected lecturer-to-student workflow. Alternatives considered are lecturer-led registration, short-lived QR challenges, and proximity-assisted methods. QR is the first development method because it exercises the shared challenge/validation/recording path without selecting new hardware or a mobile platform; it does not establish proximity. The earlier lecturer-led-first suggestion was a recommendation, not an approved constraint.

Working implementation: existing Next.js/TypeScript/Node/PostgreSQL direction, local Docker PostgreSQL, npm lockfile, parameterized SQL using `pg` for this bounded schema (not an ORM decision), synthetic credential accounts, server-side session/eligibility checks, and QR token evidence. No cloud provider or production authentication provider is selected. Node 24 is the available development runtime, not a complete resolution of O-002. Persistence is a deliberately limited development schema, not an approved production migration baseline.

Assumptions: local machine development, exclusively synthetic data, pre-seeded memberships and academic context, one synthetic membership per seeded identity. Separate credentials and membership tables do not establish completed multi-institution identity/onboarding support.

Consequences: real records and server validation can be tested now, but range/forwarding attacks remain unresolved; the interface must label records accordingly. Test policy parameters and deferred functions are in `ATTENDANCE_WORKFLOW_SPEC.md`, ATT-SLICE-001. Temporary shortcuts must be revisited rather than carried into production by default.

Open: institutional policy, accepted presence evidence, phone-accessible HTTPS environment, enrollment changes/corrections, HOC/admin workflows, record retention, credentials/recovery/SSO, production schema and ORM. Review after a paired lecturer/student walkthrough, before any real data, externally accessible release or expansion of attendance authority. DR-001/002/003 and all existing approved decisions retain their status. D-008's QR direction is exercised experimentally; it is not re-approved as a validated institutional solution.

### O-001 — ORM

**Status: OPEN** — Choose Drizzle or Prisma after reviewing domain complexity, migration workflow, query needs, team familiarity, and operational trade-offs.

### O-002 — Runtime and repository tooling

**Status: OPEN** — Select supported Node.js version, package manager, formatting, linting, testing, and CI conventions before implementation.

### O-003 — Cache and queue implementation

**Status: OPEN** — Select a Redis-compatible system and job strategy when caching or asynchronous work enters scope.

### O-004 — Academic period and course model

**Status: OPEN** — Finalize periods, course identity, offerings, teaching assignments, enrollment states, and institutional variation.

### O-005 — Record lifecycle and retention

**Status: OPEN** — Define versioning, correction approvals, retention, archival, export, and deletion rules for official records.

### O-006 — Attendance reliability and policy

**Status: OPEN** — Decide offline behavior, idempotency, replay protection, time policy, evidence retention, dispute handling, and approval authority.

### O-007 — Deployment and operational baseline

**Status: OPEN** — Select initial hosting, observability, backup, recovery, and environment strategy without prematurely designing global infrastructure.

### O-008 — AI governance

**Status: OPEN** — Define providers, model evaluation, data permissions, privacy, human review, cost controls, academic integrity, and acceptable claims before AI implementation.

