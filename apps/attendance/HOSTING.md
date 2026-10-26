# Hosted synthetic attendance test

Status: prepared for Vercel and Supabase evaluation; not deployed or cloud-verified.
This extends ATT-SLICE-001 for the owner's paired-device tests. It does not approve
institutional use, finalize DR-001–003, or establish a permanent hosting provider.

## Before publishing

1. Use an isolated Supabase test project with synthetic data only. Disable its Data
   API before initializing these tables. Supabase Auth, Storage and Realtime are not
   used by this slice. Do not connect institutional systems.
2. Privately create ignored `.env.hosted` in this directory. Set `DATABASE_URL` to
   the setup administrator's direct connection (or session pooler on IPv4), not
   the transaction pooler. Remove URL SSL parameters; the application verifies
   remote TLS certificates. Set `DATABASE_CA_CERT` to the provider's trusted PEM
   certificate if its chain requires it. Never disable certificate verification.
3. Set six distinct random passwords of at least 16 characters in that file:
   `DEMO_PASSWORD_LECTURER`, `DEMO_PASSWORD_STUDENT`, `DEMO_PASSWORD_STUDENT2`,
   `DEMO_PASSWORD_OUTSIDER`, `DEMO_PASSWORD_OTHER`, `DEMO_PASSWORD_UNASSIGNED`.
   These are setup-only secrets, not Vercel environment variables. Never reuse the
   local shared password. Run `node --env-file=.env.hosted scripts/setup.ts` once.
   Setup preserves existing records and passwords; it is not a password reset.
4. Apply `server/runtime-role.sql` through the trusted database administrator
   connection. Privately give `margo_runtime` LOGIN and a strong unique password
   using the database administrator's secure workflow. Do not commit that SQL
   password statement. Confirm it has no owner/admin role memberships. Runtime
   privileges allow the application's operations, but no attendance/audit edits
   or deletes, credential changes, enrollment changes or schema creation.
5. Keep the Data API disabled. The SQL also revokes PUBLIC, anon and authenticated
   access to the slice's tables. Tenant boundaries are enforced by the server;
   the shared runtime role is not a per-tenant database isolation mechanism.

Do not run the integration suite against the hosted database: it provisions and
removes disposable schemas and is intended for the local development database.

## Vercel configuration

Push the application before selecting its root directory in the GitHub import.

| Setting | Value |
| --- | --- |
| Repository | Marvelg256/Margo |
| Root directory | apps/attendance |
| Framework | Next.js |
| Node | 24.x (also declared in package.json) |
| Install | npm ci |
| Build | npm run build |
| Output | Next.js default |
| Function region | dub1, in vercel.json; matches the current Ireland test database |

Server-only environment variables for this test project's Production environment:

- `DATABASE_URL`: Supabase transaction-pooler connection (port 6543) using the
  restricted runtime role, not the setup administrator. Obtain the host and
  project-qualified username from Supabase's connection guidance; do not guess.
- `APP_ORIGIN`: exact assigned stable HTTPS origin, without a trailing slash.
  QR links and request validation use this value. Each separately hosted test
  environment needs its own origin; do not copy a production origin into previews.
- `DB_POOL_MAX=1`: initial limit per application instance; total connections still
  depend on instance count and the Supabase pooler.
- `DATABASE_CA_CERT`: trusted provider certificate if required, as above.

No `NEXT_PUBLIC_` database secrets, Supabase service keys, `DEMO_PASSWORD*`, or
administrator connection should be uploaded. Do not import local `.env.local`.
Leave previews without database credentials until a separate test environment is
intentionally configured. Build may fail without DATABASE_URL: configure the
restricted connection before the first build. No setup or seeding runs at build.

The current Vercel account's storage warning may still block deployment. Only an
actual deployment result resolves that question. Do not upgrade or delete other
projects as part of this setup. Hobby use must meet Vercel's noncommercial terms;
no permanent free institutional/commercial hosting entitlement is assumed.

## Release checks and rollback

Run `npm test`, `npm run typecheck`, and `npm run build` locally first. Before adding
real data, a separate security and institutional review is mandatory; this test
does not support recovery/MFA, HOC/admin workflows, corrections or approvals.

On the hosted test, verify login using the restricted database role; lecturer
creates/opens; both Android devices sign in as different students; scan, confirm,
and see two persisted receipts in the lecturer register; retry creates no duplicate;
close blocks new submissions; logout/relogin preserves receipts. Test invalid and
expired challenges, unauthenticated access, wrong tenant/enrollment, camera denial,
and interrupted requests. Record actual results, device/browser, date and deployment
revision here before calling paired-device operation verified. A QR still can be
forwarded live and does not prove proximity.

Cloud verification: **NOT RUN**. Physical Android scan: **NOT RUN**.

Local verification on 2026-10-26: all 15 reported tests passed (11 attendance
scenarios plus their parent, two hosting configuration tests, one database
privilege test); TypeScript checks and optimized Next.js build passed. The
privilege test applies the runtime grants in a disposable transactional context,
records attendance/audit, and confirms history edits/deletes, credential and
enrollment changes, and schema creation are denied. These results do not verify
Supabase project settings, a remote TLS handshake, or Vercel quota availability.

If the release fails, stop the test deployment or revert application code to the
last verified revision. Preserve database records; do not drop tables or reset the
database as a rollback. This additive setup is not a production migration system.

References: [Supabase connections](https://supabase.com/docs/guides/database/connecting-to-postgres),
[pg TLS configuration](https://node-postgres.com/features/ssl),
[Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines).
