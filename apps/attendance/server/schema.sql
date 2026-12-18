-- Synthetic vertical-slice schema, not an approved production domain model.
CREATE TABLE IF NOT EXISTS identities (id text PRIMARY KEY, name text NOT NULL);
CREATE TABLE IF NOT EXISTS credentials (identity_id text PRIMARY KEY REFERENCES identities, login text UNIQUE NOT NULL, password_hash text NOT NULL);
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS must_change_password boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS tenants (id text PRIMARY KEY, name text NOT NULL);
CREATE TABLE IF NOT EXISTS memberships (tenant_id text REFERENCES tenants, identity_id text REFERENCES identities, role text NOT NULL CHECK(role IN ('admin','lecturer','student')), active boolean NOT NULL DEFAULT true, institutional_id text NOT NULL, PRIMARY KEY(tenant_id,identity_id), UNIQUE(tenant_id,institutional_id));
DO $$ BEGIN
  ALTER TABLE memberships DROP CONSTRAINT IF EXISTS memberships_role_check;
  ALTER TABLE memberships ADD CONSTRAINT memberships_role_check CHECK(role IN ('admin','lecturer','student'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
CREATE TABLE IF NOT EXISTS periods (tenant_id text REFERENCES tenants, id text, label text NOT NULL, PRIMARY KEY(tenant_id,id));
CREATE TABLE IF NOT EXISTS courses (tenant_id text REFERENCES tenants, id text, name text NOT NULL, PRIMARY KEY(tenant_id,id));
CREATE TABLE IF NOT EXISTS offerings (tenant_id text, id text, course_id text NOT NULL, period_id text NOT NULL, label text NOT NULL, PRIMARY KEY(tenant_id,id), FOREIGN KEY(tenant_id,course_id) REFERENCES courses, FOREIGN KEY(tenant_id,period_id) REFERENCES periods);
CREATE TABLE IF NOT EXISTS teaching (tenant_id text, offering_id text, identity_id text, PRIMARY KEY(tenant_id,offering_id,identity_id), FOREIGN KEY(tenant_id,offering_id) REFERENCES offerings, FOREIGN KEY(tenant_id,identity_id) REFERENCES memberships);
CREATE TABLE IF NOT EXISTS enrollments (tenant_id text, offering_id text, identity_id text, active boolean NOT NULL DEFAULT true, PRIMARY KEY(tenant_id,offering_id,identity_id), FOREIGN KEY(tenant_id,offering_id) REFERENCES offerings, FOREIGN KEY(tenant_id,identity_id) REFERENCES memberships);
CREATE TABLE IF NOT EXISTS logins (token_hash text PRIMARY KEY, identity_id text REFERENCES identities, tenant_id text REFERENCES tenants, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS rate_limits (bucket text PRIMARY KEY, attempts integer NOT NULL, until_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (tenant_id text, id text, offering_id text NOT NULL, title text NOT NULL, creator text NOT NULL, state text NOT NULL CHECK(state IN ('draft','open','closed')), created_at timestamptz NOT NULL DEFAULT now(), opened_at timestamptz, expires_at timestamptz, closed_at timestamptz, PRIMARY KEY(tenant_id,id), FOREIGN KEY(tenant_id,offering_id) REFERENCES offerings, FOREIGN KEY(tenant_id,creator) REFERENCES memberships);
CREATE UNIQUE INDEX IF NOT EXISTS one_open_session ON sessions(tenant_id,offering_id) WHERE state='open';
CREATE TABLE IF NOT EXISTS eligible (tenant_id text, session_id text, identity_id text, PRIMARY KEY(tenant_id,session_id,identity_id), FOREIGN KEY(tenant_id,session_id) REFERENCES sessions, FOREIGN KEY(tenant_id,identity_id) REFERENCES memberships);
CREATE TABLE IF NOT EXISTS challenges (token_hash text PRIMARY KEY, tenant_id text NOT NULL, session_id text NOT NULL, expires_at timestamptz NOT NULL, FOREIGN KEY(tenant_id,session_id) REFERENCES sessions);
CREATE TABLE IF NOT EXISTS attendance (tenant_id text, session_id text, identity_id text, challenge_hash text REFERENCES challenges, recorded_at timestamptz NOT NULL DEFAULT now(), method text NOT NULL DEFAULT 'qr-challenge-v1', provenance text NOT NULL DEFAULT 'synthetic-native', approval text NOT NULL DEFAULT 'not-institutionally-approved', PRIMARY KEY(tenant_id,session_id,identity_id), FOREIGN KEY(tenant_id,session_id,identity_id) REFERENCES eligible);
CREATE TABLE IF NOT EXISTS audit (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tenant_id text NOT NULL, actor text NOT NULL, action text NOT NULL, target text NOT NULL, outcome text NOT NULL, recorded_at timestamptz NOT NULL DEFAULT now());
