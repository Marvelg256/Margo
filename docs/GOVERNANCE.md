# Documentation Governance

## Purpose

This document defines how MARGO's product, architecture, requirements, decisions, risks, and delivery plan remain reliable over time. Conversations may discover and debate important ideas, but they are not the permanent source of truth.

## Source-of-truth map

| Concern | Source of truth | What belongs there |
|---|---|---|
| Product vision, users, scope, outcomes | `PRODUCT.md` | Why MARGO exists, who it serves, product boundaries, and long-term capability areas |
| Master product context | `MASTER_PLAN.md` | Cross-document product principles, MVP direction, and current phase |
| Requirements | `REQUIREMENTS.md` | Stable, uniquely identified product and quality requirements |
| System architecture | `ARCHITECTURE.md` | Components, boundaries, deployment direction, integration posture, and architectural principles |
| Conceptual domain and lifecycles | `DOMAIN_MODEL.md` | Concepts, relationships, states, invariants, and record semantics |
| Security, privacy, tenancy, authorization | `SECURITY.md` | Threats, controls, privacy, isolation, and trust requirements |
| Product and architecture decisions | `DECISIONS.md` | Decision records, status, rationale, consequences, assumptions, and open questions |
| Assumptions, risks, constraints | `ASSUMPTIONS_AND_RISKS.md` | What is uncertain, what may fail, impact, evidence needed, and mitigations |
| Pilot discovery evidence | `PILOT_DISCOVERY.md` | Current-state systems, processes, authorities, evidence classification, validated problems, and pilot success criteria |
| Engineering and operations | `ENGINEERING.md` | Repository conventions, testing, CI, deployment, observability, maintenance, and release standards |
| Delivery sequence and progress | `ROADMAP.md` | Phases, workstreams, increments, dependencies, acceptance, verification, and status |
| Requirement-to-delivery links | `TRACEABILITY.md` | Links from requirements and decisions to design, roadmap work, and evidence |

Do not create a new document when an existing source of truth clearly owns the topic. Add a section or linked reference instead. Create a new document only when it introduces a distinct concern that would otherwise make an existing document overloaded or ambiguous.

## Authority rules

1. A decision is not final because it was discussed. It becomes authoritative only when recorded in `DECISIONS.md` with an approved status.
2. A provisional decision guides exploration but must not be treated as an irreversible implementation constraint.
3. Requirements describe desired outcomes; decisions describe selected constraints or directions; domain and architecture documents describe the resulting model.
4. The roadmap describes planned work and status, not product truth. A roadmap item is not complete until its acceptance and verification evidence exist.
5. If documents disagree, the conflict is recorded as a documentation defect and resolved explicitly. Silent reconciliation is not allowed for material decisions.

## Decision lifecycle

```text
DISCOVERED → PROPOSED → PROVISIONAL / OPEN → VALIDATED
→ APPROVED → IMPLEMENTED → VERIFIED → SUPERSEDED or RETIRED
```

Each material decision should include: identifier, title, status, context, alternatives, decision or working direction, rationale, consequences, assumptions, open questions, dependencies, and review trigger.

## Change discipline

When a decision, requirement, or constraint changes:

1. update its source-of-truth document;
2. update affected domain or architecture rules;
3. update roadmap dependencies and traceability links;
4. record the reason and impact in the decision register;
5. identify whether existing implementation or evidence must be revalidated.

## Status vocabulary

- **PROPOSED:** under discussion.
- **OPEN:** unresolved; no silent choice permitted.
- **PROVISIONAL:** working direction pending evidence or approval.
- **APPROVED:** accepted project constraint.
- **IN PROGRESS:** active delivery work.
- **BLOCKED:** cannot proceed without a named dependency or decision.
- **VERIFIED:** acceptance and evidence complete.
- **DEFERRED:** intentionally postponed with a review trigger.
- **SUPERSEDED:** replaced by a later decision.

## Governance history

### GOV-001 — Planning baseline approved for discovery

**Approval date:** 2026-10-19  
**Scope:** documentation governance, requirements baseline, assumptions and risks, engineering baseline, traceability, and the phased roadmap.  
**Conditions:** pilot discovery must precede major implementation commitments; the minimum academic context and controlled CSV import path must precede attendance; acceptance and verification evidence are required before roadmap work is marked verified.  
**Decision status impact:** none. `DR-001`, `DR-002`, and `DR-003` remain `PROVISIONAL/OPEN`.  
**Next activity:** `P0-WS5 — Pilot discovery`, coordinated with `P0-WS6 — Domain readiness`.

### GOV-002 — Synthetic attendance implementation scope

**Recorded:** 2026-10-23. The owner requested one functioning end-to-end attendance workflow with separate lecturer/student experiences rather than another browser-only prototype. This authorizes `ATT-SLICE-001` as a synthetic validation increment alongside discovery, not approval of a real institutional pilot or a production architecture. QR is recorded as the first experimental method in `EXP-ATT-001`.

Conditions: synthetic data only; no paid/cloud provisioning; preserve the previous prototype; accurately expose server-confirmed versus unconfirmed outcomes and presence limitations; test authorization, persistence and retries. Native synthetic setup substitutes for CSV only in this experiment. Controlled imports remain required if real pilot data needs them. Physical-device verification and institutional evidence must not be inferred from passing service tests.

DR-001, DR-002, DR-003 remain **PROVISIONAL/OPEN**. GOV-001's discovery, authority and verification conditions still apply to major commitments and real pilot operation. The complete product foundation is not approved by implementing this slice.

### GOV-003 — Hosted synthetic test preparation

**Recorded:** 2026-10-26. The owner requested online paired-device testing using existing Vercel and Supabase accounts, then authorized repository preparation and push. This narrowly extends GOV-002's local-only constraint to hosted synthetic test preparation. No paid plan, institutional rollout, permanent provider selection, or real student data is authorized by this entry. DR-001–003 remain **PROVISIONAL/OPEN**.

Required before hosted testing: distinct test credentials, verified database TLS, restricted runtime privileges, correct HTTPS origin, and local checks. Deployment acceptance by Vercel, provider configuration and physical Android testing remain separate evidence gates. See the [hosting runbook](../apps/attendance/HOSTING.md).

