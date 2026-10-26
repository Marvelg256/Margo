import {randomBytes} from 'node:crypto';
import {writeFileSync,existsSync} from 'node:fs';
if (existsSync('.env.local')) {
  console.log('Existing .env.local preserved.');
} else {
  const password=randomBytes(24).toString('hex');
  writeFileSync('.env.local', `POSTGRES_PASSWORD=${password}\nDATABASE_URL=postgresql://margo:${password}@127.0.0.1:55432/margo_attendance\nDEMO_PASSWORD=${randomBytes(12).toString('hex')}\nAPP_ORIGIN=http://localhost:3000\n`, {flag:'wx',mode:0o600});
  console.log('Created ignored .env.local. Read DEMO_PASSWORD there to sign into the synthetic accounts.');
}
