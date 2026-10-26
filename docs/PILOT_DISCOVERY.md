# Phase 0 Pilot Discovery

## Purpose and status

This document is the working source of truth for discovery evidence about the prospective pilot institution. It is not an implementation specification and must not be used to silently turn an unverified assumption into an architectural decision.

**Work item:** `P0-WS5 — Pilot discovery`  
**Coordinated work item:** `P0-WS6 — Domain readiness`  
**Status:** IN PROGRESS  
**Discovery start:** 2026-10-19

## Discovery objective

Understand how the prospective institution currently manages:

- students and staff;
- institutional membership and onboarding;
- organizational and academic structures;
- courses, offerings, teaching assignments, and enrollment;
- attendance sessions, evidence, corrections, disputes, and approvals;
- academic records, reports, and exports;
- spreadsheets, systems, manual processes, and integrations.

The immediate objective is to identify and validate the first real institutional problem MARGO should solve.

## Evidence discipline

Every finding must be classified:

- **Reported:** stated by a stakeholder, document, or system owner but not independently observed or tested.
- **Observed:** seen directly during a workflow walkthrough, process observation, or system demonstration.
- **Verified:** confirmed through multiple sources, controlled sample data, permissions evidence, or an agreed operational test.
- **Unresolved:** conflicting, incomplete, inaccessible, or awaiting validation.

Evidence records should include source, date, role of source, scope, confidence, and related assumption/risk/requirement IDs.

Do not write “the institution uses X” when the evidence only shows that one stakeholder believes X is used.

## Discovery workstreams

### D-WS1 — Stakeholders and access

Identify students, lecturers, course coordinators, departmental administrators, faculty/institution administrators, registry staff, ICT staff, records officers, and decision-makers. Record who may be interviewed, what access is permitted, and what information must not be collected.

### D-WS2 — Current systems and process map

Inventory applications, spreadsheets, paper records, messaging channels, portals, exports, shared drives, and manual handoffs. For each, record owner, purpose, users, data held, update frequency, interfaces, failure modes, and retention practice.

### D-WS3 — Records and authority

For each important record type, identify the current system or person considered authoritative, who may create or change it, how corrections occur, how approval is expressed, and whether historical versions are retained.

### D-WS4 — Identity and onboarding

Document student and staff creation, invitations, identity verification, institutional identifiers, account activation, SSO or password use, role assignment, suspension, transfers, deactivation, duplicate handling, and unclaimed records.

### D-WS5 — Academic context and imports

Collect examples of academic periods, organizational units, programmes, levels/stages, courses, offerings, sections, teaching assignments, and enrollment. Record available identifiers, file formats, required fields, update cadence, and sample import/export constraints without copying unnecessary personal data.

### D-WS6 — Attendance workflow

Walk through session creation, learner verification, evidence, recording, corrections, disputes, approvals, reporting, connectivity problems, and current abuse concerns. Record what is policy, what is practice, and what is merely expected.

### D-WS7 — Privacy, security, and operations

Identify privacy obligations, data minimization expectations, access restrictions, retention, backups, incident handling, device/network constraints, operational ownership, and acceptable pilot environments.

### D-WS8 — Problems and success criteria

Prioritize problems by frequency, impact, trust/risk, feasibility, and pilot value. Define measurable success criteria for the first pilot and explicitly record problems that are out of scope.

### D-WS9 — Learning-material access (after attendance discovery)

Investigate how course notes, documents, resources, and other permitted materials are created, approved, distributed, found, accessed, downloaded, organized, and removed. Include student and lecturer workflows, device and connectivity constraints, institutional versus personal materials, permissions, duplication, and provenance. This is discovery for a subsequent capability, not an approval to implement an LMS or AI system.

Lost-and-found and community connection remain candidate capabilities. They should be investigated only after a validated core problem and should not expand the first pilot scope by assumption.

## Required inventories

### System and process inventory

| Item | Owner | Purpose | Records/data | Users | Update path | Failure/limitation | Evidence status |
|---|---|---|---|---|---|---|---|
| To be completed | | | | | | | |

### Record authority inventory

| Record type | Current source/system | Authoritative? | Who may create/change | Approval | Corrections | History retained? | Evidence status |
|---|---|---|---|---|---|---|---|
| Student identity | To be completed | | | | | | |
| Staff identity | To be completed | | | | | | |
| Enrollment | To be completed | | | | | | |
| Attendance | To be completed | | | | | | |
| Grades/academic history | To be completed | | | | | | |

### Identifier and format inventory

| Concept | Identifier | Scope | Format/source | Stability | Available to pilot? | Privacy constraint | Evidence status |
|---|---|---|---|---|---|---|---|
| User/student | To be completed | | | | | | |
| Staff | To be completed | | | | | | |
| Course | To be completed | | | | | | |
| Offering/section | To be completed | | | | | | |
| Enrollment | To be completed | | | | | | |

## Evidence collection methods

- stakeholder interviews using role-specific prompts;
- process walkthroughs using ordinary institutional examples;
- direct observation where permitted;
- system demonstrations with test or redacted data;
- sample CSV/spreadsheet inspection;
- policy and form review;
- reconciliation of conflicting accounts;
- controlled verification of permissions and correction workflows.

Avoid requesting full personal datasets. Prefer redacted samples, synthetic examples, field inventories, and minimum necessary evidence.

## Discovery outputs

Before Phase 1 implementation begins, discovery should produce:

1. current-state system and process map;
2. record-authority inventory;
3. onboarding and identity lifecycle map;
4. attendance workflow and exception map;
5. academic-context and import-field inventory;
6. privacy, access, and operational constraints;
7. prioritized validated problem list;
8. first-pilot success criteria;
9. unresolved questions and evidence gaps;
10. updates proposed for `DECISIONS.md`, `REQUIREMENTS.md`, `DOMAIN_MODEL.md`, `SECURITY.md`, `ASSUMPTIONS_AND_RISKS.md`, and `ROADMAP.md`.

## Pilot problem prioritization

| Problem ID | Problem statement | Affected roles | Evidence status | Impact | Frequency | Trust/risk | Pilot value | Decision |
|---|---|---|---|---|---|---|---|---|
| P0-PROB-001 | To be completed | | | | | | | |

Only problems with sufficient evidence should drive the first technical solution. A compelling idea without validated institutional pain remains a hypothesis.

## Pilot success criteria template

Success criteria must be observable and tied to a real workflow. Examples of the form required:

- a defined user group can complete the target workflow;
- the institution can identify who created, changed, approved, or disputed a record;
- imported context can be processed without silent duplicate or historical destruction;
- the workflow remains usable under the pilot's actual connectivity and device constraints;
- stakeholders can explain what MARGO owns, what remains external, and what is provisional;
- identified privacy and authorization controls pass review.

Final criteria must be based on discovery evidence, not assumptions in this template.

## Exit criteria for P0-WS5 / P0-WS6

The discovery work is ready to close when:

- the required inventories are populated or explicitly marked inaccessible;
- reported, observed, verified, and unresolved evidence is distinguished;
- current authority and correction processes are documented for pilot-relevant records;
- minimum academic context and import fields are known;
- pilot stakeholders and access constraints are identified;
- prioritized problems and success criteria are agreed with the relevant institution representatives;
- decisions and requirements that changed are linked and reviewed;
- remaining risks have named owners or explicit deferral.

Closing discovery does not approve DR-001, DR-002, or DR-003 automatically. Those decisions remain open until their evidence and consequences are reviewed.

