import {readFile} from 'node:fs/promises';
import {randomBytes,scryptSync} from 'node:crypto';
import {pool,transaction} from '../server/db.ts';
const local=['localhost','127.0.0.1','[::1]'].includes(new URL(process.env.DATABASE_URL!).hostname);
const accounts=['administrator','lecturer','student','student2','outsider','other','unassigned'];
const passwords=new Map(accounts.map(id=>[id,process.env['DEMO_PASSWORD_'+id.toUpperCase()] ?? (local ? process.env.DEMO_PASSWORD : undefined)]));
if ([...passwords.values()].some(value=>!value || value.length<(local?10:16))) throw new Error(`Provide a password of at least ${local?10:16} characters for each synthetic account.`);
if (!local && new Set(passwords.values()).size!==accounts.length) throw new Error('Hosted synthetic accounts must have distinct passwords.');
try {
  await transaction(async db=>{
    await db.query(await readFile(new URL('../server/schema.sql',import.meta.url),'utf8'));
    for (const tenant of ['demo','other']) {
      await db.query('INSERT INTO tenants VALUES ($1,$2) ON CONFLICT DO NOTHING',[tenant,tenant==='demo'?'Example Learning Institute':'Other Example Institute']);
      await db.query('INSERT INTO periods VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',[tenant,'period-1','Learning period 1']);
      await db.query('INSERT INTO courses VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',[tenant,'computing','Introduction to computing']);
      await db.query('INSERT INTO offerings VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING',[tenant,'computing-1','computing','period-1','Group A']);
    }
    for (const [id,name,role,tenant,enrolled] of [
      ['administrator','Example institution administrator','admin','demo',false],
      ['lecturer','Dr. Ada Okafor','lecturer','demo',false],['student','Amara Okon','student','demo',true],
      ['student2','Tobi Ade','student','demo',true],['outsider','Non-enrolled learner','student','demo',false],
      ['other','Other institution learner','student','other',true],['unassigned','Unassigned lecturer','lecturer','demo',false]
    ] as const) {
      const salt=randomBytes(16).toString('hex');
      const hash=salt+':'+scryptSync(passwords.get(id)!,salt,64).toString('hex');
      await db.query('INSERT INTO identities VALUES ($1,$2) ON CONFLICT DO NOTHING',[id,name]);
      await db.query('INSERT INTO credentials(identity_id,login,password_hash) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',[id,id,hash]);
      await db.query('INSERT INTO memberships VALUES ($1,$2,$3,true,$4) ON CONFLICT DO NOTHING',[tenant,id,role,`SYN-${id}`]);
      if (id==='lecturer') await db.query('INSERT INTO teaching VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',[tenant,'computing-1',id]);
      if (enrolled) await db.query('INSERT INTO enrollments VALUES ($1,$2,$3,true) ON CONFLICT DO NOTHING',[tenant,'computing-1',id]);
    }
  });
  console.log('Synthetic context ready. Use the privately configured account passwords. Existing data and passwords preserved.');
} finally { await pool.end(); }
