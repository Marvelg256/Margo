# Security and Trust Direction

## Purpose and status

MARGO will handle sensitive educational and personal information. This document defines platform security requirements. A limited set of controls is implemented in the synthetic `ATT-SLICE-001`; this is not production security readiness.

## Synthetic implementation security boundary

The local attendance slice uses salted password hashes, hashed random session tokens, HttpOnly/SameSite cookies, exact request-origin validation, bounded JSON inputs, database-backed basic rate limits, tenant/teaching/enrollment checks, opaque expiring QR tokens, unique receipts and transactional audit. Newly created and administrator-reset accounts receive a unique temporary password shown once. At first sign-in, the user can change it or skip; the temporary password remains valid after skipping, and self-service password change remains available later. Self-service changes require the current password; administrators cannot retrieve an existing password, and resets revoke active sessions. Password visibility controls only switch the local input between masked and readable text; they do not retrieve or store plaintext credentials. Profile details are read-only and the demo stores no profile images. HTTPS-origin deployments set Secure cookies; current loopback-only HTTP is a local development exception, not a production transport policy.

Seeded fixture accounts may share a local development password as a synthetic testing convenience; this is separate from the unique temporary credential flow for accounts created by an administrator. No real identities or records may be placed here. QR forwarding/account sharing remain possible; no proximity signal is collected. Device camera frames are decoded in the browser and not uploaded. A pending challenge can be kept in tab storage for retry; it is not a saved attendance assertion. Credentials and database configuration remain in ignored local environment files.

Outstanding before exposure or real use: protected onboarding/recovery, independent credentials, privileged-role policy, HOC delegation, production database least privilege, general permission model, CSP review, retention of evidence/security logs, backup/restore, operational monitoring, security review and physical-device validation. Immutable-at-application audit is not tamper-proof against a database administrator. See the application runbook for exactly which tests passed.

## Foundational requirements

- Authentication must be designed with secure sessions, credential handling, recovery, and lifecycle management.
- Authorization must combine roles, permissions, and scopes and be enforced server-side.
- Tenant isolation must apply to every relevant request, query, job, file, cache entry, export, and administrative operation.
- Inputs, uploaded files, and external data must be validated and handled safely.
- Sensitive data must be protected in transit and at rest according to risk and applicable requirements.
- Secrets must be managed outside source control and rotated appropriately.
- Rate limiting and abuse prevention must protect authentication, attendance, uploads, and other sensitive workflows.

## Trustworthy records

Audit logging should capture relevant actor, tenant, action, target, time, outcome, and correlation context. Corrections to important academic or attendance records should preserve history, record the reason, and support approval where policy requires it. Blockchain is not required merely to make records trustworthy.

## Privacy and lifecycle

Future design must address data minimization, purpose limitation, access rights, retention, deletion or archival policy, exports, backups, disaster recovery, and institutional responsibilities. Exact legal and regulatory requirements remain an open discovery task for each deployment context.

## Reliability and response

The platform should eventually include monitoring, alerting, incident response, backup verification, restore testing, and documented recovery objectives. Security and reliability testing should include tenant-boundary failures, authorization bypasses, replay, duplicate submissions, malformed input, abuse, and operational failures.

## Explicitly deferred

2026-10-26 bounded exception under GOV-003: hosted synthetic test preparation now includes verified remote PostgreSQL TLS, a small connection pool, distinct seeded account passwords, and restricted runtime table privileges. See [HOSTING.md](../apps/attendance/HOSTING.md). Cloud configuration and physical-device operation remain unverified. This does not complete the production controls described above; server-side tenant checks remain essential because the runtime database role is shared.

Authentication implementation, security middleware, production secrets management, deployment hardening, compliance certification, and incident-response operations are outside this phase.

