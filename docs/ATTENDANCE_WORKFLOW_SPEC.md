# First Attendance Workflow Specification

## Purpose and status

This document specifies the first attendance workflow to be investigated and demonstrated with synthetic data. It translates the existing product, domain, security, requirements, roadmap, and discovery documents into a concrete workflow without creating code, a schema, an API contract, or a finalized verification technology.

**Status:** Draft for discovery and review  
**Scope:** First attendance workflow slice  
**Related roadmap work:** `P1-WS6`, `P1-WS8`, `P2-WS1` through `P2-WS6`  
**Related decisions:** `D-007`, `D-008`, `DR-001`, `DR-002`, `DR-003`, `O-004`, `O-005`, `O-006`

This specification must be updated after pilot discovery. It must not be treated as proof that the prospective institution uses this process or that MARGO owns the official attendance record.

## 1. Workflow objective

The first workflow should help an authorized academic user create and manage a course attendance session while preserving enough evidence and history to answer:

- which tenant, academic period, course offering, and class/section were involved;
- who was authorized to create and manage the session;
- which learners were eligible at the time;
- when the session was opened, used, closed, or cancelled;
- how each attendance outcome was produced and validated;
- what evidence was collected;
- whether a record was provisional, accepted, disputed, corrected, or approved;
- who changed or approved it and why;
- what the system knows versus what it merely infers.

The workflow is not intended to prove physical presence perfectly. Attendance evidence must be interpreted through institutional policy and may be disputed or corrected.

## 2. Scope of the first workflow

### In scope for specification and synthetic demonstration

- tenant and academic context;
- academic period;
- course offering;
- class/section where applicable;
- teaching assignment and authorized session creator;
- enrollment snapshot or eligibility source;
- attendance session lifecycle;
- a replaceable verification step;
- verification attempts and evidence;
- server-side validation;
- attendance outcome and record history;
- correction request, review, approval, and audit;
- student, lecturer, and authorized oversight views at a conceptual level;
- duplicate, replay, expiry, concurrency, and dispute handling;
- synthetic-data acceptance scenarios.

### Explicitly out of scope

- production attendance implementation;
- database schema or migrations;
- API or UI contracts;
- provider selection;
- biometric, GPS, BLE, or device-fingerprint implementation;
- offline attendance authority;
- institution-wide rollout;
- automatic official-grade or transcript updates;
- claims that the workflow is accepted by a real institution.

## 3. Required academic context

Attendance cannot operate safely from a student and course name alone. The minimum context is:

```text
Tenant
 └─ Academic Period
     └─ Course Offering
         ├─ Course identity
         ├─ Class / Section where applicable
         ├─ Teaching Assignment(s)
         └─ Enrollment eligibility
              └─ Attendance Session
```

The first pilot path may obtain this context through native setup or controlled CSV imports, as described by `P1-WS6` and `P1-WS8`. Broader external synchronization remains a later integration concern.

The workflow must use an enrollment snapshot or explicit eligibility evaluation for each session. It must not silently assume that a current roster can rewrite historical eligibility.

## 4. Actors and responsibility boundaries

### Student / learner

- authenticates through an available approved method;
- attempts the verification step during an open session;
- may view their own resulting attendance according to policy;
- may raise a correction or dispute where permitted.

The student must not be able to mark another learner present or alter an attendance outcome directly.

### Lecturer / authorized instructor

- creates or manages sessions only through an applicable teaching assignment and policy;
- opens and closes verification;
- reviews session results and exceptions;
- may submit or recommend corrections according to policy;
- must not automatically receive institution-wide attendance access.

### Course coordinator or departmental authority

- may review or approve actions within configured scope;
- may resolve disputes or corrections where delegated;
- may access reports only within the applicable course, department, faculty, or institution scope.

### Head of Class (HOC)

The HOC is a student who may receive a limited, delegated attendance responsibility. The HOC role or permission is not automatic merely because a student is identified as a class representative or Head of Class.

An attendance delegation must be explicitly granted by:

- the lecturer responsible for the relevant course offering; or
- an authorized institutional administrator acting within policy.

The delegation should identify its scope, permitted actions, effective period, and revocation conditions. Possible actions include creating a session, opening verification, closing verification, or closing a session; these remain separately configurable until the pilot policy is confirmed.

Because the HOC is also a student, the workflow must prevent self-approval and inappropriate access to their own attendance or correction. The HOC may perform delegated operational actions without receiving unrestricted lecturer, departmental, or institutional authority.

Future product exploration may allow students to select or vote for a HOC or another class representative. Election or appointment should create a candidate office/representation relationship only; it must not automatically grant attendance permissions. Attendance authority would still require explicit delegation, policy checks, effective dates, and auditability.

### Institutional administrator / records authority

- configures policy and oversight where authorized;
- may review audit history and approved records;
- may approve institutional corrections where required.

Titles alone do not grant access. Authorization must derive from active tenant membership, permission, scope, academic relationship, record state, and policy.

## 5. Preconditions

Before a session can be opened:

1. the tenant is identified;
2. the academic period and course offering are active or otherwise permitted;
3. the session creator has an active membership and an applicable teaching assignment or delegated permission;
4. the course offering has an eligibility source or enrollment snapshot;
5. the attendance policy is known for the tenant/course context;
6. the system clock and session time policy are available;
7. required session fields are complete;
8. any imported context is accepted or explicitly marked provisional;
9. the system can record an audit event.

Missing authorization, active membership, eligible academic context, valid verification, or audit persistence must fail closed. A provisional label is not a bypass. Policy may allow a separately reviewed draft with incomplete non-security metadata, but it must not produce accepted attendance.

## 6. Conceptual lifecycle

```text
Session Draft
  → Session Created
  → Verification Opened
  → Verification Attempted
  → Evidence Collected
  → Validation Completed
  → Attendance Outcome Recorded
  → Session Closed / Expired
  → Review or Correction, if required
  → Approval, Rejection, or Finalization according to policy
  → Audit History
```

Not every verification attempt becomes attendance. The workflow must preserve unsuccessful, rejected, duplicate, expired, and disputed attempts where retention policy requires them.

Possible session outcomes include:

- scheduled;
- draft;
- open;
- closed by authorized actor;
- expired by policy;
- cancelled;
- failed or interrupted;
- under review.

The final vocabulary remains open pending institutional discovery.

## 7. Detailed workflow

### 7.1 Create session

An authorized instructor or delegated user provides or confirms:

- tenant;
- academic period;
- course offering;
- class/section if applicable;
- session date and intended time window;
- session creator;
- attendance policy or policy reference;
- expected eligibility source;
- optional session notes or location context if policy permits.

The system records creation and the source/version of the academic context. It must not infer authority from a course name or global lecturer role alone.

### 7.2 Open verification

The authorized actor opens a bounded verification window. The system records:

- who opened it;
- when it opened according to server time;
- intended expiry or close condition;
- session context;
- verification policy in effect;
- any challenge or method identifier.

The verification mechanism is intentionally abstract in this specification. A short-lived dynamic QR challenge remains the existing approved direction in `D-008`, but the latest product brainstorming says no mechanism is finalized. The workflow must therefore be valid for QR and alternative methods without requiring any one method at this stage.

### 7.3 Student authentication and attempt

The student must authenticate or otherwise satisfy the tenant's approved identity policy before an attempt can be associated with a learner identity.

The system evaluates:

- identity and active tenant membership;
- eligibility or enrollment context;
- session state and expiry;
- challenge/method validity;
- replay and duplicate conditions;
- request timing using server-controlled values;
- policy constraints and abuse signals.

Client-provided timestamps must not be authoritative.

### 7.4 Evidence collection

Evidence is recorded as evidence, not automatically as proof of physical presence.

Depending on the approved method, evidence may include:

- method and method version;
- challenge or attempt reference;
- server timestamps;
- authenticated identity reference;
- session and tenant context;
- validation result;
- relevant device/session or contextual signals permitted by policy;
- failure or rejection reason;
- correlation information for audit.

Evidence collection must respect data minimization and privacy requirements. The first workflow should not collect signals merely because they are technically available.

### 7.5 Validation

Server-side validation determines whether an attempt is:

- accepted for attendance consideration;
- rejected;
- duplicate;
- expired;
- outside eligibility;
- conflicting;
- pending review;
- technically incomplete.

Validation must be repeat-safe. Retrying the same request must not create multiple attendance outcomes.

### 7.6 Record attendance outcome

The system records an outcome with explicit provenance and state. The first workflow should not reduce every result to a permanent boolean.

Candidate outcome states requiring institutional validation include:

- present;
- absent;
- late;
- excused;
- pending review;
- rejected;
- disputed;
- corrected;
- cancelled or not applicable.

The actual vocabulary, authority, and calculation rules remain open.

### 7.7 Close or expire session

An authorized actor may close the session, or it may expire according to policy. The system records:

- close/expiry actor or rule;
- server timestamp;
- final session state;
- outstanding attempts or reviews;
- audit event.

Closing a session must not delete attempts or rewrite previously recorded outcomes.

### 7.8 Review and correction

Corrections must follow a separate workflow:

```text
Attendance Outcome
  → Correction Requested
  → Evidence / Reason Submitted
  → Review
  → Approved or Rejected
  → New Effective State
  → Audit Event
```

The original outcome remains queryable. A correction should record:

- requester;
- reason;
- affected record;
- supporting evidence;
- reviewer;
- decision;
- decision time;
- policy basis;
- resulting state.

The system must distinguish correction approval from merely editing a screen or re-running an import.

## 8. Exception and abuse scenarios

The specification must define expected behavior for at least:

- damaged, unavailable, or missing attendance process;
- QR sharing or photographed challenges if QR is selected;
- replayed attempts;
- one student attempting for another;
- duplicate submissions;
- concurrent submissions;
- expired sessions or challenges;
- wrong course, section, tenant, or academic period;
- enrollment changed after a session;
- lecturer or administrator without current authority;
- network interruption;
- device failure;
- server failure;
- clock differences;
- disputed attendance;
- unauthorized correction;
- session cancellation;
- student absent but later approved as excused;
- partial attendance or late arrival.

For each scenario, discovery must distinguish policy, expected behavior, and technical handling. Unknown behavior remains an open requirement.

## 9. Provenance, authority, and approval

Every relevant attendance state should be interpretable through three separate questions:

| Question | Meaning |
|---|---|
| Provenance | Where did the data or evidence come from? |
| Authority | Which system, actor, or policy controls the state? |
| Approval | Has an authorized institutional process accepted it as official? |

An imported enrollment record may be externally sourced and authoritative for eligibility while an attendance attempt is MARGO-generated and still provisional. A correction may be technically recorded before institutional approval.

The workflow must not use “stored in MARGO” as a synonym for “official.”

## 10. Reporting and visibility

The first workflow should conceptually support different views:

- student: own attendance and dispute/correction status where permitted;
- lecturer: sessions and learner outcomes within assigned offerings;
- departmental/faculty authority: scoped oversight and review;
- institutional authority: policy, audit, approved reports, and permitted exports.

Reports should identify:

- source and provenance;
- record state;
- authority;
- approval status;
- correction history;
- scope and time period;
- any incomplete or provisional data.

## 11. Synthetic-data demonstration scenarios

The first demonstrator should use synthetic tenants, identities, memberships, courses, offerings, teaching assignments, enrollments, and attendance events.

Minimum scenarios:

1. authorized instructor creates a session for an active course offering;
2. eligible student completes a valid verification attempt;
3. ineligible or inactive student is rejected;
4. expired or replayed attempt is rejected without duplicate attendance;
5. duplicate concurrent submission produces one controlled result;
6. session closes without deleting evidence;
7. student submits a correction request;
8. authorized reviewer approves or rejects it;
9. original and corrected states remain visible in history;
10. imported enrollment is changed without rewriting prior attendance;
11. unauthorized lecturer, student, or cross-tenant actor is denied;
12. a provisional or disputed result is visibly distinguished from approved attendance.

These scenarios validate workflow behavior only. They do not establish institutional policy or prove that a selected verification method works in the field.

## 12. Acceptance criteria for this specification

The workflow specification is ready for implementation planning only when:

- minimum academic context is explicit;
- authorized actors and scopes are defined conceptually;
- session, attempt, evidence, validation, outcome, correction, and approval states are distinguishable;
- provenance, authority, and institutional approval are separate;
- historical records cannot be silently overwritten;
- duplicate, replay, expiry, concurrency, connectivity, dispute, and enrollment-change behavior is addressed or marked open;
- synthetic-data scenarios cover normal, invalid, unauthorized, and correction paths;
- pilot discovery has identified which assumptions are actual institutional requirements;
- the verification-method contradiction is resolved or deliberately kept as an explicit open decision.

## 13. Contradictions and missing requirements

### Existing contradiction: verification technology

`D-008` describes dynamic short-lived QR challenges as the initial direction. `REQ-ATT-002` requires short-lived server-validated challenges without specifying their QR representation. The later product brainstorming explicitly says not to assume QR, biometrics, GPS, student self-check-in, or another technology before investigating the problem.

This specification does not resolve that contradiction. It treats the verification method as an abstraction and records QR as a candidate. The decision register and requirement should be reconciled only after discovery and method evaluation.

### Existing tension: attendance authority

`DR-001` proposes that MARGO may own attendance workflows and evidence, while official institutional authority remains open. The workflow therefore distinguishes MARGO-recorded outcomes from institutionally approved attendance. Pilot discovery must establish who may approve, export, correct, and rely on attendance.

### Missing or under-specified requirements

- attendance outcome vocabulary and calculation rules;
- definition of present, absent, late, excused, partial, and pending states;
- enrollment snapshot and late enrollment behavior;
- session cancellation and rescheduling;
- attendance policy versioning;
- student visibility and dispute deadlines;
- correction authority and segregation of duties;
- retention of rejected attempts and evidence;
- exact minimum fields for CSV academic-context imports;
- server-time and clock-difference policy;
- idempotency key and duplicate semantics;
- behavior during server or network failure;
- privacy limits for device/context signals;
- report approval and export acceptance;
- accessibility and device constraints;
- operational support when a session cannot be recorded.

These are gaps for discovery and requirements refinement, not permission to invent implementation details.

## Prototype feedback: entry, method boundaries, and next implementation

The owner requested separate student and staff entry experiences, with a separate owner walkthrough for testing all roles. HOC remains a student with delegated responsibilities. A production sign-in must resolve granted memberships and permissions; selecting a role label cannot confer authority. The current prototype only simulates entry and must not collect real credentials.

The original one-click student action was a simulation and was not suitable as attendance verification. The revised prototype illustrates two candidate workflows:

- Lecturer-led register: the instructor confirms attendance after checking the learner. A student cannot self-record attendance through this mode.
- Student-assisted evidence: a temporary demonstration code is submitted, checked in the browser, and held for instructor review. The code is visible in client state and is not a real security control. Review does not prove presence unless the reviewer has independent grounds for the decision.

Recommendation for review, not approval: first implement an authorized lecturer-led digital register as the reliability baseline, then evaluate expiring server-issued challenges (potentially QR plus a code alternative) for larger classes. Challenge expiry reduces replay opportunities but cannot prevent live forwarding, account sharing, or a compromised instructor. Both approaches require enrollment checks, authorization, correction history, and duplicate-safe persistence. A menu of methods or unpredictability of method selection is not itself a security control. D-008 and REQ-ATT-002 still require explicit reconciliation before production-method implementation.

Backend work should follow a reviewed workflow slice rather than wait for every future UI screen. Production verification requires server-side decisions, bounded validity, protected sessions, rate limits, idempotency, tenant/academic checks, audit history, and appropriately reviewed exceptions. Frontend-only checks cannot satisfy these requirements.

## ATT-SLICE-001 — First connected development workflow

Status: **IN PROGRESS**, synthetic implementation authorized on 2026-10-23; institutional verification method and policies remain open. This bounded slice supersedes the earlier lecturer-led-first recommendation for development sequencing only. See `EXP-ATT-001` in `DECISIONS.md` and the [runbook](../apps/attendance/README.md).

Lecturer signs in → selects assigned offering → creates draft → opens window and captures roster → displays rotating QR → enrolled student signs in, scans and confirms → server validates → transaction saves receipt and audit → lecturer sees actual saved register → lecturer closes window. Separate browser sessions represent the two actors; a role selector does not grant authority.

Development policy, not institutional policy:

- Window: 30 minutes maximum; QR: at most 30 seconds, refreshed every 24 seconds. Values are temporary experiment parameters.
- Eligibility: active enrollment at opening is captured. Current active membership and enrollment are also required at submission. New enrollment after opening requires a later session; there is no administrative override in this slice. Historical receipts are not recomputed.
- Recorded means challenge-verified, synthetic-native provenance, MARGO development workflow authority, **not institutionally approved**. No check-in does not automatically mean absent.
- A classroom challenge may be used by multiple eligible learners. Reuse by the same learner has no additional effect. Retrying the exact successful challenge returns the original receipt even after expiry/closure; an expired challenge cannot create new attendance. This clarifies “replay fails” as no repeated effect, not rejection of safe acknowledgement recovery.
- A network failure never becomes success locally. The student keeps the pending challenge in tab storage and can retry; an expired unsaved challenge requires rescanning. Saved records survive refresh and server restart via PostgreSQL. Draft lecturer form autosave and general offline operation are not implemented.
- QR does not measure range, prevent live forwarding, prevent credential sharing, or prove physical presence. Bluetooth, geolocation and biometrics are not implemented.
- Student sees only their receipt; assigned lecturer sees the session roster and audit. Administrators and delegated HOCs retain their planned product roles but are not implemented in this slice.
- Corrections, disputes, imports, approval and exports remain required later. No record-edit or delete endpoint is offered as a substitute for correction history.

Acceptance: actual server persistence and separation of users; rejection of invalid/expired/cross-session challenges and unauthorized actors; one record under concurrent retry; saved receipt recovery; usable lecturer/student layouts at narrow and wide sizes. Automated service verification and unverified browser/physical-device checks must be reported separately. The broader scenarios in section 11 are not all satisfied by this first increment.

