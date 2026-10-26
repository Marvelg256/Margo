# MARGO Master Plan

## Purpose

This document is the high-level planning reference for MARGO, the working product name for a configurable digital academic platform. It records the intended direction without presenting planned functionality as implemented.

## Current status

**Phase 0 discovery plus a bounded synthetic implementation.** The planning baseline remains in force and institutional discovery is incomplete. Under GOV-002, `ATT-SLICE-001` now exercises a real lecturer/student attendance flow locally. It does not complete the platform foundation or authorize real institutional records. DR-001–003 remain PROVISIONAL/OPEN.

## Product premise

MARGO should let different educational institutions use one platform without institution-specific codebases. Configuration should carry differences in tenant setup, organization structures, roles, permissions and scopes, policies, feature flags, enabled modules, branding, and integrations.

```text
MARGO Platform
├── Tenant A
├── Tenant B
└── Tenant C
```

The organization model must remain flexible enough for university, polytechnic, college, and secondary-school structures.

The current product exploration prioritizes attendance problems, access to learning materials, a complementary personalized study workspace, focused lost-and-found services, and institution-to-student community connection. These are priorities for discovery and validation, not commitments that all capabilities belong in the first release.

## Stable bones, added capabilities, evolving intelligence

**Stable bones:** identity, tenancy, organization, roles, permissions, configuration, audit, security, and data integrity.

**Added capabilities:** attendance, learning, assessment, academic records, community, projects, and events.

**Evolving intelligence:** AI, analytics, recommendations, and advanced automation.

The platform should enable new capabilities to be added without repeatedly breaking the foundation.

## MVP direction

### MVP 0 — Platform Foundation

The first implementation should prove that an institution can be represented without hard-coding it. Its eventual scope includes users, authentication, tenancy, configurable organization hierarchy, roles, permissions, scopes, courses, enrollment, configuration, feature flags, audit events, PostgreSQL, and a file-storage abstraction.

### MVP 1 — Trustworthy Attendance

Attendance should be an evidence, validation, correction, and audit workflow. The initial verification direction is a server-validated, short-lived dynamic QR challenge. Verification methods must be replaceable and policy-driven; proximity is evidence, not unquestionable proof.

### MVP 2 — Intelligent Learning / Exam Readiness

Learning assistance should use approved materials, structured knowledge, validated question generation, practice, assessment, mastery signals, and readiness estimates. It must not claim to predict exact exam questions or treat AI output as automatically authoritative.

## Scope language

- **Build now:** documentation and repository foundation only.
- **Design now / build later:** the foundation, attendance reliability model, learning pipeline, security controls, and conceptual domain relationships.
- **Future:** communication, communities, analytics, mobile, integrations, secondary-school support, and international expansion.
- **Explicitly out of scope now:** UI, APIs, authentication, schema, migrations, attendance, QR/Bluetooth verification, AI, mobile, microservices, deployment, payments, blockchain, and premature massive-scale optimization.

## Pilot strategy

Validation should remain incremental:

```text
Personal prototype → small group → one course → one class/level
→ one department → faculty → institution → multiple institutions
```

The architecture is long-term; implementation should earn complexity through real usage and measured requirements.

Initial demonstrations may use synthetic data. They can validate workflow behavior and usability, but cannot be presented as institutional validation until real stakeholders, processes, and records are investigated.

