import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import pg from 'pg';

test('runtime grants allow recording but forbid history, identity and schema changes',async()=>{
  // All objects and role creation are transactional and rolled back, never persisted.
  const suffix=randomBytes(8).toString('hex');
  const schema='test_priv_'+suffix,role='test_runtime_'+suffix;
  const db=new pg.Client({connectionString:process.env.DATABASE_URL});
  await db.connect();
  try {
    await db.query('BEGIN');
    await db.query(`CREATE SCHEMA ${schema}`);
    await db.query(`SET LOCAL search_path TO ${schema}`);
    await db.query(await readFile(new URL('../server/schema.sql',import.meta.url),'utf8'));
    const grants=(await readFile(new URL('../server/runtime-role.sql',import.meta.url),'utf8'))
      .replaceAll('margo_runtime',role).replace('ON SCHEMA public','ON SCHEMA '+schema);
    await db.query(grants);
    await db.query("INSERT INTO identities VALUES('learner','Synthetic'); INSERT INTO tenants VALUES('tenant','Synthetic'); INSERT INTO credentials(identity_id,login,password_hash) VALUES('learner','learner','placeholder'); INSERT INTO memberships VALUES('tenant','learner','student',true,'SYN-1'); INSERT INTO periods VALUES('tenant','p','Period'); INSERT INTO courses VALUES('tenant','c','Course'); INSERT INTO offerings VALUES('tenant','o','c','p','Class'); INSERT INTO enrollments VALUES('tenant','o','learner',true)");
    await db.query(`SET LOCAL ROLE ${role}`);
    await db.query("SELECT * FROM credentials");
    await db.query("INSERT INTO sessions(tenant_id,id,offering_id,title,creator,state) VALUES('tenant','s','o','Test','learner','draft')");
    await db.query("UPDATE sessions SET state='open' WHERE id='s'");
    await db.query("SELECT * FROM sessions FOR UPDATE");
    await db.query("INSERT INTO eligible VALUES('tenant','s','learner'); INSERT INTO challenges VALUES('token','tenant','s',now()+interval '30 seconds'); INSERT INTO attendance(tenant_id,session_id,identity_id,challenge_hash) VALUES('tenant','s','learner','token'); INSERT INTO audit(tenant_id,actor,action,target,outcome) VALUES('tenant','learner','record','s','saved')");
    await db.query("UPDATE credentials SET password_hash='new-hash',must_change_password=true WHERE identity_id='learner'");
    await db.query("UPDATE enrollments SET active=false WHERE identity_id='learner'");
    for(const sql of ["DELETE FROM attendance","UPDATE attendance SET approval='approved'","DELETE FROM audit","UPDATE credentials SET login='bad'","UPDATE enrollments SET identity_id='other'",`CREATE TABLE ${schema}.forbidden(id text)`]) {
      await db.query('SAVEPOINT denied');
      await assert.rejects(db.query(sql),(error:unknown)=>(error as {code?:string}).code==='42501');
      await db.query('ROLLBACK TO SAVEPOINT denied');
    }
    assert.equal((await db.query('SELECT count(*) FROM attendance')).rows[0].count,'1');
  } finally {await db.query('ROLLBACK');await db.end();}
});
