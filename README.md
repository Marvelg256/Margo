# MARGO

MARGO is the working name for a configurable digital academic platform for educational institutions. It is intended to support trustworthy academic records, attendance, learning tools, communication, analytics, and intelligent academic assistance through one institution-agnostic platform.

The initial pilot may be associated with LASUSTECH, but LASUSTECH is not the identity or architecture of the platform. MARGO is designed around configuration over customization: institutions should be represented through tenants, organizational units, roles, permissions, policies, enabled modules, feature flags, branding, and integrations—not institution-specific forks or conditionals.

## Repository status

A working [attendance development slice](apps/attendance/README.md) now connects separate lecturer/student interfaces to server validation and local PostgreSQL. It uses synthetic accounts and records; it is not approved for institutional or production use. The earlier [browser-only prototype](prototypes/attendance/index.html) is preserved as a design reference, not the working application.

Phase 0 discovery and domain decisions remain open. A bounded synthetic implementation (`ATT-SLICE-001`) is now underway under [GOV-002](docs/GOVERNANCE.md#gov-002--synthetic-attendance-implementation-scope); this does not mark the platform foundation or institutional pilot complete.

## Direction at a glance

Hosted synthetic testing is being prepared using [the Vercel/Supabase runbook](apps/attendance/HOSTING.md). This is not a live deployment or an approved institutional release.

- One primary repository / eventual monorepo
- Modular monolith as the initial application architecture
- TypeScript as the primary application language
- Next.js for the web direction and Node.js for backend direction
- PostgreSQL as the primary database direction
- Multi-tenancy and server-side tenant isolation as foundational concerns
- Attendance designed as an evidence and audit system
- Provider-agnostic AI, introduced only where it solves a validated problem

## Documentation map

- [Master Plan](docs/MASTER_PLAN.md) — product foundation, scope, principles, and phased intent
- [Product](docs/PRODUCT.md) — vision, users, capabilities, and pilot strategy
- [Architecture](docs/ARCHITECTURE.md) — modular monolith, tenancy, boundaries, and evolution
- [Technology](docs/TECHNOLOGY.md) — current technology direction and open choices
- [Domain Model](docs/DOMAIN_MODEL.md) — conceptual entities and relationships; no schema
- [Security](docs/SECURITY.md) — security, privacy, integrity, and reliability direction
- [Attendance](docs/ATTENDANCE.md) — evidence-based attendance design direction
- [Attendance Workflow Specification](docs/ATTENDANCE_WORKFLOW_SPEC.md) — first synthetic-data workflow draft and discovery gaps
- [Learning](docs/LEARNING.md) — future learning and exam-readiness direction
- [Roadmap](docs/ROADMAP.md) — staged evolution of the platform
- [Decisions](docs/DECISIONS.md) — recorded decisions and explicitly open questions
- [Requirements](docs/REQUIREMENTS.md) — stable requirement identifiers and baseline outcomes
- [Governance](docs/GOVERNANCE.md) — documentation authority, decision lifecycle, and change discipline
- [Assumptions and Risks](docs/ASSUMPTIONS_AND_RISKS.md) — uncertainty, constraints, risks, and evidence needs
- [Engineering](docs/ENGINEERING.md) — testing, delivery quality, operations, and maintenance direction
- [Traceability](docs/TRACEABILITY.md) — requirement-to-decision-to-roadmap-to-evidence links
- [Pilot Discovery](docs/PILOT_DISCOVERY.md) — current-state evidence, validated problems, and pilot success criteria

## What is intentionally not here yet

There is no production onboarding, SSO, HOC delegation implementation, administrator workflow, correction approval workflow, CSV import, AI pipeline, native mobile application, or cloud deployment. The attendance slice includes a development-only schema and synthetic sign-in; these are not the approved production identity or academic model.

## Working principles

> Build the foundation for the future, but do not build the future prematurely.

> Add, don't break, wherever reasonably possible.

The stable foundation is identity, tenancy, organization, roles, permissions, configuration, audit, security, and data integrity. Capabilities such as attendance, learning, assessment, records, community, and projects should be added on top. Intelligence—AI, analytics, recommendations, and automation—should remain an evolving layer rather than a dependency of the foundation.

