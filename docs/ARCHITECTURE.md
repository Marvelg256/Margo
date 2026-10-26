# Architecture Direction

## Purpose and status

This document is the source of truth for MARGO's system shape, module boundaries, tenancy, integration posture, and architectural principles. It describes the intended platform architecture. The bounded synthetic implementation in `apps/attendance` is partial evidence, not completion of that architecture.

## First implementation boundary

`ATT-SLICE-001` uses one Next.js application with server route handlers, a server-only attendance service and PostgreSQL access. UI code does not determine attendance authority. Session/receipt/audit transactions enforce the synthetic workflow; composite tenant relationships and explicit tenant predicates scope persistence. `pg` SQL is isolated from the browser; an external provider is not required. This remains one application, not microservices.

This slice does not implement the complete role/permission engine, general organization model, import system, provider adapters or a production schema. The challenge method is explicitly labelled `qr-challenge-v1`; a generalized multi-method engine is deferred until a second method has a concrete requirement. EXP-ATT-001 records the experiment's assumptions and limits. No claim of production-scale isolation or availability is made from these tests.

## Modular monolith and deployment modes

MARGO begins as a modular monolith with strong internal boundaries. Native operation, integrated operation, and companion operation should use the same canonical domain model. External systems connect through adapters and mappings rather than provider-specific branches in core domain logic.

Multi-tenancy is foundational. Tenant isolation applies to requests, persistence, jobs, files, caches, exports, and audit context. A shared deployment may support multiple tenants; a dedicated deployment may use deployment-local identity infrastructure while retaining the same logical concepts.

## Configurable Institutional and Academic Model

MARGO must not assume that every institution has the same hierarchy.

The architecture should distinguish between:

### Organizational Structure

The administrative structure of an institution.

Examples:

```text
Institution
→ Faculty
→ Department
→ Division
→ Unit
```

### Academic Structure

The structure through which learning and academic activity is organized.

Examples:

```text
Academic Period
→ Programme
→ Level / Stage
→ Course
→ Course Offering
→ Class / Section
```

Another institution may use a substantially different model:

```text
Academic Period
→ Class / Section
→ Subject
```

These structures must be configurable.

MARGO should not contain institution-specific branches such as:

```text
if (institution === "LASUSTECH") { ... }
```

Instead, institution-specific differences should be represented through:

- configuration
- organizational relationships
- academic relationships
- roles
- permissions
- scopes
- policies
- feature flags
- enabled modules
- institution-specific extensions where genuinely necessary

The platform should provide a strong generic core while allowing institutions to express their own terminology and structures.

### Important Distinction

Organizational units and academic concepts are related but are not the same thing.

For example:

```text
Faculty
Department
Division
```

are organizational concepts, while:

```text
Programme
Level
Course
Course Offering
Enrollment
Academic Period
```

are academic concepts.

Keeping these distinctions clear prevents the core model from becoming tightly coupled to one institution's current structure.

The objective is not to predict every educational system in advance.

The objective is to make the foundational model flexible enough that future institutional structures can be added without redesigning the entire platform.
