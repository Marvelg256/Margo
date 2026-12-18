# Core Domain Model

MARGO's domain model must distinguish between platform identity, institutional tenancy, organizational structure, academic structure, people and memberships, academic activity, and academic records.

The model should remain institution-agnostic. Universities, polytechnics, colleges, and eventually secondary schools should be representable through configuration and domain relationships rather than institution-specific source-code branches.

The platform domain model remains conceptual. `ATT-SLICE-001` now exercises a limited development schema; it is not the approved production model. Its separate identity, credentials, tenant membership/identifier, period, course, offering, teaching assignment, enrollment, opening-roster snapshot, session, challenge, receipt and audit records are described in the attendance workflow specification. DR-001–003 remain provisional; the synthetic schema must not silently settle their unresolved lifecycle and authority questions.

## 1. Platform Identity

A `User` represents a platform-level identity.

A user may participate in one or more institutions/tenants and may have different roles, permissions, scopes, and academic relationships within each tenant.

Conceptually:

```text
User / Identity
    ↓
Tenant Membership
    ↓
Roles
    ↓
Permissions
    ↓
Scopes
```

The exact authentication and identity implementation remains an open design decision, but the conceptual distinction between platform identity and tenant membership should be preserved.

## 2. Tenant

A `Tenant` represents an institution or institution-like environment operating on MARGO.

Examples include:

```text
Tenant A → University A
Tenant B → University B
Tenant C → Polytechnic C
Tenant D → College D
```

Tenant boundaries are foundational to the platform.

Tenant isolation must apply consistently across:

* users and memberships
* organizational data
* academic data
* records
* attendance
* learning materials
* files
* configuration
* permissions
* jobs
* caches
* analytics
* exports
* audit events

MARGO must not require a separate codebase for each institution.

## 3. Tenant Membership

A `Tenant Membership` represents a user's participation in a specific tenant.

Membership provides the tenant-specific context in which roles, permissions, status, organizational relationships, and academic relationships can be assigned.

For example, the same platform identity could conceptually have:

```text
User
├── Membership in University A
│   ├── Student
│   └── Academic relationships
│
└── Membership in University B
    └── Lecturer
```

The exact implementation of membership remains open, but identity and tenant-specific participation should not be conflated.

## 4. Organizational Structure

Organizational units represent the administrative structure of an institution.

Examples may include:

```text
Institution
├── Faculty
├── Department
├── Division
├── School
└── Unit
```

Different institutions may use different organizational structures.

MARGO should therefore model organizational units generically rather than assuming that every institution has exactly:

```text
Faculty → Department
```

The organizational hierarchy must be configurable.

## 5. Academic Structure

Academic concepts should not be conflated with organizational units.

Academic structures may include concepts such as:

* academic periods
* programmes
* levels or stages
* courses
* course offerings
* classes or sections
* enrollments

These concepts are related, but they are not necessarily a strict parent-child hierarchy.

For the current synthetic attendance slice, an administrator may activate or deactivate a student's enrollment in a course offering. This changes eligibility for sessions opened afterward. When a session opens, its eligible roster is captured; later enrollment changes do not rewrite that session's roster. Membership deactivation remains separate and revokes the member's ability to act, while preserving historical attendance. This limited workflow does not settle institutional authority for official enrollment changes; DR-001 through DR-003 remain open.

For example:

```text
Academic Period
       │
       ├── Programme
       │     └── Level / Stage
       │
       └── Course Offering
               │
               ├── Course
               ├── Teaching Assignment
               ├── Class / Section
               ├── Enrollment
               ├── Attendance
               └── Assessment
```

This is a conceptual relationship model, not a database schema.

A secondary-school environment may use a different academic model, for example:

```text
Academic Period
       │
       ├── Class / Section
       │
       └── Subject
```

These are examples rather than hard-coded platform requirements.

The core model should support different academic structures through configuration and relationships.

## 6. Academic Period

An `Academic Period` represents a bounded academic timeframe.

Examples include:

* academic year
* semester
* term
* quarter
* session

The exact terminology and hierarchy may vary by institution.

Academic periods provide temporal context for academic activity, including:

* course offerings
* enrollment
* assessments
* attendance
* grades
* reports
* academic history

## 7. Programme and Level / Stage

A `Programme` represents an academic programme or course of study where the institution uses that concept.

A `Level / Stage` represents an academic progression or grouping within an applicable programme or academic structure.

These concepts are intentionally generic because institutions may use different terminology and structures.

Not every institution must use programmes or levels.

## 8. Course Identity

A `Course` represents the enduring academic identity of a course or subject.

For example:

```text
Course
Code: CSC401
Name: Operating Systems
```

The course itself should not be treated as a single semester-specific teaching instance.

A course may be associated with multiple programmes, levels, periods, or offerings depending on institutional structure.

## 9. Course Offering

A `Course Offering` represents a particular instance of a course being delivered within a specific academic context.

For example:

```text
Course
  CSC401
      ↓
Course Offering
  Academic Year: 2026/2027
  Semester: 1
  Relevant Programme/Level: Computer Science / 400 Level
```

A course offering provides the contextual identity for activities such as:

* teaching
* enrollment
* attendance
* assessments
* learning materials
* course communication
* academic records

A course offering may be associated with one or more relevant academic groups or class/section contexts where the institution's structure requires this.

## 10. Teaching Assignment

A `Teaching Assignment` represents the relationship between an instructor/staff member and a course offering or applicable teaching context.

This should not be reduced to a single `Lecturer` field on a course.

A course offering may have:

* one instructor
* multiple instructors
* teaching assistants
* other institution-defined teaching roles

Teaching assignments may also provide an important basis for authorization scope.

For example:

```text
Course Offering
      ↓
Teaching Assignment
      ↓
Staff / Instructor
```

A lecturer's ability to manage a course session should therefore be derived from an appropriate teaching relationship and authorization policy rather than from a global role alone.

## 11. Class / Section

A `Class / Section` represents an academic grouping of learners or a delivery grouping where the institution uses such a concept.

The exact meaning may vary between institutions.

A class or section may be associated with:

* a course offering
* a programme
* a level/stage
* an academic period
* enrolled learners
* schedules
* teaching assignments

It should not be assumed that every institution uses classes or sections in the same way.

## 12. Enrollment

An `Enrollment` represents a student's participation in a particular academic offering or applicable academic context.

Enrollment provides the basis for determining access to relevant:

* course materials
* assessments
* attendance
* grades
* learning activities
* course discussions
* academic analytics

Enrollment should have an explicit lifecycle so that historical and current participation can be distinguished.

## 13. Roles, Permissions, and Scopes

Authorization should be represented as:

```text
Role
  ↓
Permissions
  ↓
Scope
```

A role expresses a meaningful responsibility.

A permission expresses an allowed capability.

A scope determines where that capability applies.

Examples:

```text
Student
→ VIEW_OWN_ATTENDANCE
→ Scope: own records

Lecturer
→ MANAGE_SESSION
→ Scope: assigned course offerings

HOD
→ VIEW_ATTENDANCE
→ Scope: applicable department

Institution Administrator
→ VIEW_AUDIT
→ Scope: institution
```

The authorization model must not rely solely on role names.

Permissions and scopes should remain independently expressible.

Scope may derive from relationships such as:

* own user
* assigned course offering
* class or section
* department
* faculty
* institution
* other institution-defined boundaries

## 14. Academic Records

Academic records represent durable information produced through academic workflows.

Examples include:

* attendance records
* assignments
* tests
* examinations
* grades
* assessments
* reports
* academic history

Records should have explicit ownership, context, lifecycle, provenance, and audit semantics.

Where records can be corrected or amended, the system should preserve the history of the change rather than silently replacing the original state.

## 15. Attendance Domain

Attendance is an evidence-producing academic record rather than a simple boolean field.

The conceptual attendance domain includes:

```text
Course Offering
      ↓
Attendance Session
      ↓
Verification Challenge
      ↓
Verification Attempt
      ↓
Evidence
      ↓
Validation
      ↓
Attendance Record
      ↓
Audit History
```

Attendance may also depend on:

```text
Course Offering
      ↓
Teaching Assignment
      ↓
Authorized Instructor
```

The exact entities and persistence model will be designed during implementation.

## 16. Learning Domain

The learning domain includes concepts such as:

* learning materials
* material sources
* processing jobs
* extracted knowledge
* questions
* question validation
* practice attempts
* mastery
* readiness

Learning content should retain provenance and access context where appropriate.

Learning capabilities should operate within the relevant tenant, course, offering, enrollment, and permission boundaries.

## 17. Audit

An `Audit Event` represents an important action or state transition that should be traceable.

An audit event should conceptually capture:

* tenant
* actor
* action
* target
* timestamp
* outcome
* correlation/context information where required

Auditability is particularly important for:

* attendance
* academic records
* authorization changes
* administrative actions
* corrections
* security-sensitive operations

## 18. Files and Resources

Files should be treated as managed resources rather than arbitrary attachments.

A file/resource should have appropriate:

* ownership
* tenant context
* access policy
* provenance
* lifecycle
* storage abstraction

This is particularly important for:

* learning materials
* academic records
* reports
* institutional documents
* future platform resources

## Domain Relationship Principle

The domain model should describe stable concepts and relationships without prematurely locking MARGO into a single institution's terminology or implementation.

The goal is:

```text
Stable Platform Core
        +
Configurable Institutional Structure
        +
Extensible Academic Model
        +
Module-Specific Capabilities
        +
Evolving Intelligence
```

rather than:

```text
LASUSTECH-specific model
        +
Hard-coded assumptions
        +
Future rewrites
```

MARGO should model relationships where relationships are the real domain concept rather than collapsing them into simplistic fields.

The domain model is conceptual at this stage. It is not yet a database schema and should not be treated as one.

The next implementation phase should translate these concepts into precise domain invariants and eventually a persistence model without losing the distinctions established here.
