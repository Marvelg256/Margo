# Connected attendance development slice

`ATT-SLICE-001` is a working synthetic-data application—not the old browser simulation and not an approved institutional attendance system. It uses Next.js/TypeScript, Node.js and PostgreSQL. Local operation has been exercised; [Vercel/Supabase test-hosting preparation](HOSTING.md) is now included, but no cloud deployment or physical phone test has been verified. ORM and long-term provider decisions remain open.

## Run locally

Homepage update (`HOME-001`, 2026-10-26): the root page now introduces the wider MARGO vision, provides an interactive illustrated attendance walkthrough, and links to student, lecturer and administrator sign-in. The walkthrough is an illustration, not a live attendance session or recorded video. Existing attendance behavior is unchanged. Build/TypeScript passed; desktop/mobile visual and keyboard review and owner acceptance are pending. See [roadmap](../../docs/ROADMAP.md) for the bounded administrator scope and remaining review work.

Administrator increments (`ADMIN-001` and `ADMIN-002`, 2026-10-27/28): open `/admin` for the dedicated administrator entry. The seeded local administrator uses the privately configured synthetic setup password. Create a student or lecturer with an administrator-managed name, account login and institutional ID. The login and institutional ID remain separate fields; the eventual identifier format is not assumed here. Each new account receives a unique temporary password displayed once. At first sign-in, the user can change it or skip and keep using it; a password-change option remains available later under **My profile → Account security**. An administrator can issue a reset for an active student or lecturer; this revokes their sessions and displays a new temporary password once, with the same optional prompt. Users can change their own password by confirming the current one. No administrator or lecturer can read a stored password. The administrator can enroll an active student into a course offering or deactivate that enrollment for future sessions. A session's captured roster is preserved after later enrollment changes; a deactivated membership still cannot act. Existing records are preserved. CSV bulk import, student-name correction, administrator account recovery, lecturer delegation and institutional onboarding remain out of scope.

Profile increment (`PROFILE-001`): select **My profile** in the student, lecturer or administrator workspace to view the signed-in person's name, account login, institutional ID and role. The avatar uses initials only. Photo upload, image storage and editing identity fields are not enabled. Login and password fields include a local show/hide control.

Attendance reporting increment (`ATT-REPORT-001`): after signing in as the assigned `lecturer` or tenant `administrator`, open **Attendance reports** in the workspace header or visit `/reports`. Select a course offering to review session totals, captured roster sizes, per-learner recorded rates and individual session registers. Download CSV for the offering. The report uses the eligibility snapshot captured when each session opened; “no check-in recorded” is explicitly unconfirmed, not an absence decision. Student accounts cannot access the report. This increment is implemented locally; database-backed authorization/reconciliation and browser review are pending.

Prerequisites: Node 24, npm and running Docker Desktop with Linux containers. From `apps/attendance`:

```text
npm ci
npm run configure
npm run db:start
npm run db:setup
npm run dev
```

Open **http://localhost:3000** (use this hostname, not `127.0.0.1`, because request-origin validation is exact). `npm run configure` creates ignored `.env.local` with random development secrets and preserves an existing file. Do not commit or share it. The development database is on loopback port 55432 with a persistent Docker volume. Seeding is additive and does not reset saved attendance or replace account passwords. Schema setup adds the account password-change flag without deleting or rewriting records.

Synthetic accounts:

| Entry | Account | Purpose |
|---|---|---|
| `/lecturer` | `lecturer` | Assigned instructor |
| `/student` | `student` | Enrolled learner Amara |
| `/student` | `student2` | Enrolled learner Tobi, no delegated authority |
| `/student` | `outsider` | Non-enrolled rejection check |
| `/student` | `other` | Cross-tenant rejection check |
| `/lecturer` | `unassigned` | No teaching assignment |

All seeded accounts use the generated `DEMO_PASSWORD` in `.env.local`. This shared password is a synthetic testing convenience, never a production credential scheme. Credentials are stored as salted scrypt hashes; browser sessions use random server-held, hashed tokens and HttpOnly cookies. Changing the configuration password does not reset existing credentials.

Local owner walkthrough recovery (2026-10-28): the stored local passwords for `administrator`, `lecturer` and `student` were reset to the configured `DEMO_PASSWORD_ADMINISTRATOR` value. The other synthetic accounts continue to use `DEMO_PASSWORD`. This updated only the local PostgreSQL volume; it did not change hosted Vercel/Supabase credentials. The setup script preserves stored hashes on rerun.

For a production-build local check: `npm run build`, then `npm start`. Both default scripts bind to loopback. Stop the application with Ctrl+C. `docker compose --env-file .env.local stop` stops PostgreSQL without deleting records. Do not delete the volume to troubleshoot without understanding the loss of saved demonstration data.

## Walk through both sides

1. Sign in as `lecturer`. Select the assigned course, enter a session title and create it.
2. Open attendance. This captures the two eligible synthetic learners and opens a 30-minute window.
3. The lecturer receives a server-issued QR that expires within 30 seconds and refreshes every 24 seconds. The register starts empty.
4. In a separate browser profile or private window, sign in as `student`. One browser profile shares cookies across tabs; two ordinary tabs cannot represent different accounts simultaneously.
5. For same-machine testing, open the lecturer's **Developer test link** in that student browser within its validity window. It carries exactly the same challenge as the QR. For camera testing, use the secure-device requirements below.
6. The student reviews and confirms. Only a server-confirmed receipt displays success. The lecturer's register refreshes every three seconds.
7. Retry or reload: no second record is created. Sign out and back in: the saved record remains. A saved exact retry can recover its receipt after closure; an unsaved expired challenge requires rescanning.
8. Close the session. New check-ins are blocked; the register and audit remain.

There is no role-switcher that grants access, no seeded attendance, no fake analytics and no one-click client-side “present” flag. The only attendance number is the actual saved count against the opening roster. Test activity created during UI verification remains visible and labelled synthetic.

## Phone and camera boundary

Both lecturer and student interfaces have narrow-screen layouts. In-app camera scanning uses `getUserMedia` and a QR decoder; native phone-camera links are also supported. Permission is requested only after choosing Scan.

**Physical two-device testing is not yet verified.** A laptop's `localhost` is not the phone's host. A phone needs a trusted HTTPS origin reachable by both devices; set `APP_ORIGIN` to that exact origin, rebuild/restart, and arrange protected serving separately. Do not solve this by exposing this development database, bypassing certificate warnings, disabling origin checks, or presenting plain LAN HTTP as secure. No tunnel, cloud hosting, firewall rule or public deployment has been created. Development sign-in and data controls need review before any public exposure.

QR does **not** measure distance, establish physical presence, prevent forwarding while valid, or prevent credential sharing. These are explicit evaluation risks, not completed controls. Bluetooth or location signals would need separate capability, privacy and threat reviews.

## Development policy and limitations

- Identity, credentials, tenant membership, institutional number, teaching assignment and enrollment are separate records. This is not complete identity linking, SSO, onboarding or multi-membership selection.
- Eligibility is captured on opening; current enrollment and active membership are also checked. New enrollment does not silently alter the snapshot. Enrollment withdrawal blocks a new submission, without removing the original record.
- Submissions serialize on the attendance session, with a unique learner/session constraint. Receipt and audit are in one transaction. This is intentionally simple, not a proven large-class throughput design.
- A classroom challenge is multi-user, not globally single-use. Duplicate use by the same learner has no second effect. There is no separate attendance grant from the browser.
- Results are challenge-verified and not institutionally approved. Missing check-in is not an automatic absence determination. No API exists to overwrite attendance outcomes.
- Failed requests show an unconfirmed/error state. Pending student challenge is retained in tab storage, not passwords or official truth. It can expire. Offline attendance authority and lecturer form autosave are not implemented.
- HOC delegation, administrator controls, corrections/disputes, formal approval, imports, exports, reporting, enrollment-management UI and general policy configuration are deferred, not removed from the plan.
- Local sign-in has request-origin checks, database-backed rate limits and eight-hour sessions. It has no account recovery, MFA, SSO or production abuse evaluation. Database owner privileges, retention, CSP hardening, backup/restore, trusted deployment, operational monitoring and threat review need further work before real data or release.
- The SQL initialization is additive and idempotent for this development schema only; it is not a production migration system. ORM choice remains open.

## Verification

```text
npm run typecheck
npm test
npm run build
```

Automated tests use a fresh randomly named schema and remove only that schema afterwards; they do not clear the demonstration records. They invoke actual HTTP route handlers and PostgreSQL, not an in-memory imitation. This is server integration coverage, not browser end-to-end coverage.

2026-10-23 results: 11 scenario subtests plus their enclosing test passed (12 reported tests); typecheck and optimized build passed. Cases include login/role checks, origin protection, teaching assignment, cross-tenant access, enrollment, expiry, invalid/cross-session challenges, parallel retries, revocation, closure, audit and saved-receipt recovery. Dependency audit reported no known vulnerabilities at installation; this is not a security certification.

Browser walkthrough on 2026-10-23: lecturer signed in, created and opened `Synthetic walkthrough · first class`; student authenticated using the QR's actual developer link, confirmed, received a saved receipt, and retained it after refresh. Lecturer signed back in and saw Amara recorded, Tobi unrecorded, and the actual count of 1/2, then closed the session without losing those records. Phone-width (390 px) lecturer/student layouts and desktop-width (1280 px) lecturer layout were inspected; no horizontal overflow was observed. Accounts were switched sequentially in the test browser, not simultaneously on two devices. No camera scan was claimed by this link-based walkthrough.

Outstanding release checks: paired devices over HTTPS, physical QR camera decoding, permission denial/unavailability, actual interrupted network/restart behavior, comprehensive accessibility, and institutional threat/policy review. These do not become verified just because code compiles.

References: [workflow](../../docs/ATTENDANCE_WORKFLOW_SPEC.md), [EXP-ATT-001](../../docs/DECISIONS.md#exp-att-001--connected-synthetic-attendance-experiment), [roadmap](../../docs/ROADMAP.md#att-slice-001--connected-synthetic-attendance-increment), [traceability](../../docs/TRACEABILITY.md).
