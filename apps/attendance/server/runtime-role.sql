-- Run after schema initialization, as the owner, in the isolated synthetic test DB.
-- This creates a privilege role without credentials. An operator must privately
-- enable LOGIN and set its password before using it in the runtime connection.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='margo_runtime') THEN
    CREATE ROLE margo_runtime NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
  END IF;
END $$;
GRANT USAGE ON SCHEMA public TO margo_runtime;
REVOKE ALL ON identities, credentials, tenants, memberships, periods, courses,
  offerings, teaching, enrollments, logins, rate_limits, sessions, eligible,
  challenges, attendance, audit FROM PUBLIC;
-- Remove Supabase's Data API role access to this slice's tables, if present.
DO $$ DECLARE api_role text; BEGIN
  FOREACH api_role IN ARRAY ARRAY['anon','authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname=api_role) THEN
      EXECUTE format('REVOKE ALL ON identities, credentials, tenants, memberships, periods, courses, offerings, teaching, enrollments, logins, rate_limits, sessions, eligible, challenges, attendance, audit FROM %I', api_role);
    END IF;
  END LOOP;
END $$;
GRANT SELECT ON identities, credentials, tenants, memberships, periods, courses,
  offerings, teaching, enrollments, logins, rate_limits, sessions, eligible,
  challenges, attendance, audit TO margo_runtime;
GRANT INSERT, DELETE ON logins TO margo_runtime;
GRANT INSERT ON identities, credentials, memberships TO margo_runtime;
GRANT UPDATE(password_hash,must_change_password) ON credentials TO margo_runtime;
GRANT INSERT ON enrollments TO margo_runtime;
GRANT UPDATE(active) ON enrollments TO margo_runtime;
GRANT INSERT, UPDATE ON rate_limits, sessions TO margo_runtime;
GRANT INSERT ON eligible, challenges, attendance, audit TO margo_runtime;
GRANT USAGE ON SEQUENCE audit_id_seq TO margo_runtime;
-- Runtime can change only password-hash/change-required fields and enrollment status.
-- Historical attendance/audit records remain immutable through this role.
-- Tenant isolation remains application-enforced; this is not per-tenant RLS.
