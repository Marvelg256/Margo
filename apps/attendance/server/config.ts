import type {PoolConfig} from 'pg';

type Environment = Record<string, string | undefined>;
export function databaseConfig(env: Environment = process.env): PoolConfig {
  const value = env.DATABASE_URL;
  if (!value) throw new Error('DATABASE_URL is required.');
  const url = new URL(value);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('DATABASE_URL must be PostgreSQL.');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (env.VERCEL && local) throw new Error('Hosted deployments cannot use a loopback database.');
  // URL SSL parameters override pg's SSL object; reject them rather than weaken verification.
  if ([...url.searchParams.keys()].some(key => key.toLowerCase().startsWith('ssl'))) {
    throw new Error('Remove SSL URL parameters; certificate verification is configured by the application.');
  }
  const max = Number(env.DB_POOL_MAX ?? (local ? 8 : 1));
  if (!Number.isInteger(max) || max < 1 || max > 8) throw new Error('DB_POOL_MAX must be an integer from 1 to 8.');
  return {
    connectionString: value, max, connectionTimeoutMillis: 10000, idleTimeoutMillis: 10000,
    ssl: local ? false : {rejectUnauthorized: true, ...(env.DATABASE_CA_CERT ? {ca: env.DATABASE_CA_CERT.replace(/\\n/g, '\n')} : {})}
  };
}

export function applicationOrigin(env: Environment = process.env): string {
  const value = env.APP_ORIGIN ?? (env.VERCEL ? '' : 'http://localhost:3000');
  if (!value) throw new Error('APP_ORIGIN is required on Vercel.');
  const url = new URL(value);
  if (url.origin !== value || url.username || url.password) throw new Error('APP_ORIGIN must be an exact origin without a trailing slash.');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(local && !env.VERCEL && url.protocol === 'http:')) {
    throw new Error('APP_ORIGIN must use HTTPS outside local development.');
  }
  return value;
}
