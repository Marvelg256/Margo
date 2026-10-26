# Assumptions, Risks, Constraints, and Evidence Needs

## Purpose and status

This is the working register for uncertainty that could materially affect MARGO. It is not a substitute for decisions or requirements.

## Assumptions awaiting validation

| ID | Assumption | Why it matters | Evidence needed | Status |
|---|---|---|---|---|
| A-001 | The pilot institution may have incomplete, manual, or unreliable academic systems. | Determines native versus integrated onboarding and data flows. | Process and system discovery with pilot stakeholders. | Awaiting validation |
| A-002 | Institutional identifiers may be available but are not reliable proof of personal identity. | Affects matching, claiming, and duplicate handling. | Sample roster and identity process review. | Accepted working assumption |
| A-003 | Institutional email may be unreliable for some users. | Requires non-email onboarding fallback. | Pilot onboarding observation. | Awaiting validation |
| A-004 | Attendance can be piloted as a MARGO-managed workflow before MARGO owns all academic records. | Enables focused validation without replacing the SIS. | Pilot authority agreement. | Provisional |
| A-005 | A global logical identity model may not map to every dedicated deployment. | Affects deployment-local identity and future federation. | Deployment and institutional privacy requirements. | Provisional |
| A-006 | The project may not initially have access to real institutional records or unrestricted internal processes. | Requires synthetic-data development and careful evidence classification. | Stakeholder access assessment and pilot discovery. | Accepted constraint |
| A-007 | Personal experience and stakeholder reports may identify important attendance problems but do not establish institutional prevalence or authority. | Prevents premature solution and architecture selection. | Direct observation, artifacts, and corroboration. | Accepted discovery rule |
| A-008 | A synthetic-data demonstrator can validate workflow usability and system behavior before institutional validation. | Enables progress without mishandling confidential records. | Demonstrator review with explicit limitations and later pilot comparison. | Provisional |
| A-009 | Institution-managed learning and individual-managed study may be complementary but require separate permissions and record boundaries. | Affects learning domain, access control, and product scope. | Student and educator discovery. | Open exploration |

## Material risks

| ID | Risk | Impact | Initial mitigation | Trigger |
|---|---|---|---|---|
| R-001 | Authority boundaries are unclear. | Conflicting records and institutional distrust. | Per-record-type authority and approval states. | Any integration or official-record scope |
| R-002 | Automatic identity linking creates false merges. | Privacy breach and corrupted history. | Explicit protected linking and review. | New matching mechanism |
| R-003 | Imports overwrite changes or delete history. | Loss of academic evidence. | Idempotency, versions, append-aware corrections, reconciliation. | First import design |
| R-004 | Flexible domain modelling becomes unimplementable. | Delayed delivery and inconsistent data. | Define invariants and pilot-specific bounded slices. | Before schema design |
| R-005 | Attendance evidence is mistaken for physical presence. | Unfair records and disputes. | Evidence classification, policy, correction workflow. | Attendance pilot |
| R-006 | Security is added after domain implementation. | Expensive redesign and exposure. | Threat modelling and authorization tests before sensitive workflows. | Before MVP foundation |
| R-007 | The product expands into disconnected features without a validated core problem. | Weak adoption and incoherent platform boundaries. | Validate attendance first, then learning-material access, with explicit success criteria. | Before expanding capability scope |
| R-008 | Personal study features accidentally alter or expose official institutional records. | Academic integrity and privacy failure. | Separate institutional learning and personal workspace permissions and provenance. | Before learning implementation |
| R-009 | A live QR or shared credential allows remote check-in. | False attendance despite a technically valid challenge. | Explicit evidence labels; short validity is not a proximity control; evaluate supervised checks and dispute/correction policy before field use. | EXP-ATT-001 and before any real attendance pilot |
| R-010 | Synthetic development shortcuts become production defaults. | Insecure onboarding, excessive database privilege, incomplete retention and recovery. | Loopback-only local scope, generated development credentials, explicit deferred-control inventory and release review. | Before remote exposure or real data |
| R-011 | Responsive browser previews are mistaken for verified phone operation. | Camera or connectivity failure in class. | Paired devices on trusted reachable HTTPS; camera permission and failure testing. | Before claiming physical-device readiness |

## Constraints

- The documentation-only restriction was narrowed by GOV-002 for ATT-SLICE-001 synthetic implementation. Production/institutional commitments still require the relevant decisions and evidence.
- No institution-specific fork or hard-coded pilot identity.
- No premature microservices or global-scale infrastructure.
- No final authority claims without pilot evidence and institutional agreement.

