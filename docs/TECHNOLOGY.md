# Technology Direction

## Purpose and status

This document is the source of truth for technology direction and technology decisions that remain open. No stack is being installed or selected beyond the recorded direction during the documentation phase.

## Current direction

| Area | Direction | Status |
|---|---|---|
| Primary language | TypeScript | Direction |
| Web | Next.js + TypeScript | Direction |
| Backend | Node.js + TypeScript | Direction |
| Database | PostgreSQL / SQL | Approved direction |
| ORM | Drizzle or Prisma | Open; O-001 |
| Cache / queues | Redis-compatible system | Open; O-003 |
| File storage | S3-compatible object storage | Direction |
| AI integration | Provider-agnostic; TypeScript first | Direction; governance open |

## Language Strategy

MARGO is TypeScript-first.

The initial application stack should primarily use:

- TypeScript
- Next.js
- Node.js
- PostgreSQL

This provides a consistent language across the primary application, frontend, backend, domain logic, and platform tooling.

This is a starting strategy, not a permanent prohibition on other languages.

Specialized languages may be introduced later when a concrete technical requirement justifies them.

For example:

- Python may be introduced for specialized AI/ML workloads where it provides a meaningful technical advantage.
- Go may be introduced for specialized high-performance or infrastructure services where measured requirements justify it.
- Other languages may be introduced when a specific capability, ecosystem, performance requirement, or integration makes them materially advantageous.

The principle is:

> Use the simplest technology that satisfies the real requirement, and introduce additional languages only when the requirement justifies the additional operational and architectural complexity.

Technology should follow product and engineering requirements, not fashion.

## Development budget and backend evaluation

Implementation update (2026-10-23): `apps/attendance` implements `ATT-SLICE-001` locally with Next.js, TypeScript, Node 24, PostgreSQL 17 in Docker, and npm-locked dependencies. `pg` provides parameterized SQL for the development slice; no ORM or hosted backend is selected. QR generation/decoding is limited to this experiment. See `EXP-ATT-001` and the application runbook for exact versions, controls and limitations. Earlier statements about no installation describe the documentation phase, not this subsequently authorized increment.

The owner currently has no funding and requires development without paid services. This is a development constraint, not a promise of unlimited free production capacity. No backend provider is selected by the prototype.

Working recommendation for review: develop the existing Node.js/TypeScript and PostgreSQL direction locally first; evaluate Supabase Free for shared synthetic-data testing when remote access is needed. Supabase supplies managed components but does not replace MARGO's domain rules, tenant authorization, attendance validation, or audit requirements. Neon is another hosted PostgreSQL candidate, with the remaining application capabilities evaluated separately. Choosing hosting must not silently approve an authentication provider or ORM.

Official sources checked during this review:

- [Supabase pricing](https://supabase.com/pricing): Free currently lists 500 MB database storage, 1 GB file storage, and 5 GB egress; it uses shared resources and excludes automatic database backups.
- [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing): low-activity Free projects may pause after seven days.
- [Supabase local development](https://supabase.com/docs/guides/local-development): local development is supported; setup and machine resources are still required.
- [Neon pricing](https://neon.com/pricing) and [scale-to-zero documentation](https://github.com/neondatabase/website/blob/main/content/docs/introduction/scale-to-zero.md): Free compute scales to zero after inactivity, with resume latency to consider.

Recheck quotas and terms before provisioning. Free hosting is not a latency guarantee. Evaluate application and database region placement, round trips, query plans, indexes, connection use, resource limits, and idle/resume behavior using measurements. No paid plan, deployment, or account was created in this review.

2026-10-26 update (GOV-003): the owner has existing Vercel and Supabase accounts and authorized preparation for an online synthetic test. The scoped target is Vercel Next.js/Node 24 in Dublin (`dub1`) with the existing Supabase Ireland PostgreSQL project, accessed through `pg` and the transaction pooler at runtime. This does not select Supabase Auth, an ORM, or a permanent hosting provider. [Setup and pending verification](../apps/attendance/HOSTING.md) distinguish local checks from cloud readiness. No latency benchmark or successful deployment is claimed.
