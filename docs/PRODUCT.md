# Product Direction

## Purpose and status

MARGO is the working name for a configurable, institution-agnostic digital academic platform. This document is the source of truth for product purpose, users, scope, outcomes, and product boundaries. The product is currently in documentation and discovery; the capabilities below are not implemented.

## Vision and users

MARGO should support educational institutions with different levels of digital maturity, including institutions with no reliable academic platform, manual processes, legacy systems, or modern systems available for integration. Potential users include students, lecturers, course coordinators, administrators, academic leaders, and future school-specific roles.

The platform should work in native, integrated, and companion modes without institution-specific forks. LASUSTECH remains a possible pilot context, not a hard-coded product identity.

## Product boundaries

The first validated product slice is the platform foundation and trustworthy attendance. Learning, academic records, communication, community, mobile, analytics, and institutional intelligence are later capabilities. Official authority for any domain remains a tenant/deployment decision and is not assumed by this document.

## Expanded product vision

MARGO is intended to connect educational institutions with their students and support the wider academic community. It should grow beyond attendance management and should not become merely a conventional LMS. The long-term vision combines configurable academic administration, student learning, personalized study, and focused community interaction.

This is a product direction and brainstorming baseline, not a finalized feature specification. Configuration should remain preferable to institution-specific customization wherever practical and safe. LASUSTECH remains a possible candidate institution, not a confirmed pilot.

## Current priority exploration

The current product exploration order is:

1. **Attendance problems:** investigate fragile manual records, unavailable or damaged sheets, proxy marking, corrections, disputes, review, and trust. These are firsthand observations and hypotheses until discovery validates them. No verification technology is selected by this priority.
2. **Access to learning materials:** investigate how students find, receive, organize, and access course notes and permitted resources across devices, permissions, and unreliable connectivity.
3. **Personalized LMS and study environment:** explore how institution-managed learning and an individual-managed study workspace can complement one another.
4. **Lost and found:** explore a moderated institutional service with privacy, safe contact, item verification, and fraudulent-claim protections.
5. **Community connection:** investigate focused announcements, academic communication, groups, or discussions without turning MARGO into an unfocused social network.

The first demonstrator should use synthetic data, begin with attendance, and then explore learning-material access. It must be presented as a workflow demonstrator, not as evidence that institutional validation has already occurred.

## Complementary learning experiences

The personalized LMS idea suggests two related but distinct experiences:

```text
Institution-managed academic learning
 ├─ official courses and offerings
 ├─ approved institutional materials
 ├─ assignments, assessments, and academic records
 └─ institution-controlled permissions

Individual-managed study workspace
 ├─ personal goals and study spaces
 ├─ permitted institutional resources
 ├─ personal notes and organization
 └─ individual practice and planning
```

The study workspace must not alter official enrollment, grades, attendance, or institutional permissions. The relationship between the two experiences remains a product and domain question for discovery.

## Roles and responsibility areas

Potential users include students; lecturers and course coordinators; departmental administrators and Heads of Department; deans and faculty-level authorities; registrars, Vice-Chancellors, and other authorized institutional administrators; and designated personnel with specific responsibilities.

Roles should express responsibilities rather than guarantee unrestricted access. Permissions should be configurable by module, scope, academic relationship, and institutional policy. Academic oversight, attendance management, student-facing services, and institutional administration should remain distinguishable as the product develops.

## Synthetic-data and validation boundary

MARGO may begin product development and demonstrations without confidential institutional records. Synthetic data should be deliberately realistic and must not be created by merely changing names on copied confidential data. Public information, personal experience, stakeholder conversations, and observed workflows must be classified by evidence status. No unverified institutional assumption becomes a product requirement without validation.

## Product questions opened by this vision

Prototype feedback establishes the next interface priorities: separate student and staff entry experiences, an owner walkthrough restricted to demonstration/testing, mobile-first navigation and touch targets, and purposeful motion with reduced-motion support. Decorative star motifs should be removed. HOC retains a student workspace with delegated tasks; authorized administrators receive scoped oversight. Prototype role selection is not real sign-in or permission assignment.


- Which attendance problems are frequent and serious enough to justify the first pilot?
- Which learning materials are institution-managed, lecturer-managed, student-owned, or externally permitted?
- What belongs in the official academic experience versus the individual study workspace?
- Which personalizations are safe without changing institutional records or permissions?
- What level of moderation and identity verification is required for lost-and-found and community features?
- Which roles need oversight visibility, and which records must remain compartmentalized?

## Academic Records as a Core Capability

MARGO is not intended to be only a collection of student-facing features.

A major part of the platform's long-term value is the creation and management of trustworthy digital academic records.

This includes records such as:

- attendance
- assignments
- tests
- examinations
- grades
- assessments
- academic activity
- reports
- historical records

The goal is to reduce dependence on fragmented manual processes while making academic information more traceable, accessible, and auditable.

For example, an attendance workflow should not simply produce:

```text
Student X → Present
```

It should be capable of preserving the context necessary to understand:

```text
Who
Which course/offering
Which session
When
How verification occurred
What evidence was produced
What validation occurred
Who created the record
Whether it was changed
Who changed it
Why it changed
What approval occurred
```

### System-of-Record Principle

MARGO should be architected so that it can serve as a trustworthy digital academic record system.

However, whether MARGO is formally designated as an institution's official or legally authoritative system of record is an institutional governance and deployment decision.

The architecture should therefore support both:

1. MARGO operating as the primary academic record system for an institution where formally adopted; and
2. MARGO integrating with or operating alongside existing institutional systems where it is not yet the authoritative system.

The technical architecture should not assume either outcome prematurely.
