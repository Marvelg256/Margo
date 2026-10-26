import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomBytes,scryptSync} from 'node:crypto';
import pg from 'pg';

// Each run owns a fresh schema. It never clears the demonstration's records.
const schema='test_'+randomBytes(8).toString('hex');
const admin=new pg.Pool({connectionString:process.env.DATABASE_URL});
await admin.query(`CREATE SCHEMA ${schema}`);
const url=new URL(process.env.DATABASE_URL!);url.searchParams.set('options','-c search_path='+schema);process.env.DATABASE_URL=url.toString();
const {pool}=await import('../server/db.ts');
const {POST,GET}=await import('../app/api/[...path]/route.ts');
const {digest}=await import('../server/service.ts');
await pool.query(await readFile(new URL('../server/schema.sql',import.meta.url),'utf8'));
const password='test-password-only-2026',salt=randomBytes(16).toString('hex'),hash=salt+':'+scryptSync(password,salt,64).toString('hex');
for(const tenant of ['a','b']){
  await pool.query('INSERT INTO tenants VALUES($1,$1)',[tenant]);
  await pool.query("INSERT INTO periods VALUES($1,'period','Configured term')",[tenant]);
  await pool.query("INSERT INTO courses VALUES($1,'course','Course')",[tenant]);
  await pool.query("INSERT INTO offerings VALUES($1,'offering','course','period','Class')",[tenant]);
}
for(const [id,role,tenant] of [['teacher','lecturer','a'],['learner','student','a'],['learner2','student','a'],['outsider','student','a'],['foreign','student','b'],['unassigned','lecturer','a']]){
  await pool.query('INSERT INTO identities VALUES($1,$1)',[id]);
  await pool.query('INSERT INTO credentials VALUES($1,$1,$2)',[id,hash]);
  await pool.query('INSERT INTO memberships VALUES($1,$2,$3,true,$2)',[tenant,id,role]);
  if(['learner','learner2','foreign'].includes(id))await pool.query("INSERT INTO enrollments VALUES($1,'offering',$2,true)",[tenant,id]);
}
await pool.query("INSERT INTO teaching VALUES('a','offering','teacher')");
after(async()=>{await pool.end();await admin.query(`DROP SCHEMA ${schema} CASCADE`);await admin.end();});
type Client=(path:string,body?:unknown,headers?:Record<string,string>)=>Promise<Response>;
function client():Client{let cookie='';return async(path,body,extra={})=>{
  const request=new Request('http://localhost:3000/api/'+path,{method:body===undefined?'GET':'POST',headers:{origin:process.env.APP_ORIGIN!,cookie,'Content-Type':'application/json',...extra},body:body===undefined?undefined:JSON.stringify(body)});
  const response=await (body===undefined?GET:POST)(request);const received=response.headers.get('set-cookie');if(received)cookie=received.split(';')[0];return response;
};}
test('server-authoritative attendance vertical slice',async t=>{
  const teacher=client(),student=client(),second=client(),outsider=client(),foreign=client(),unassigned=client();
  let id='',challenge='',receipt='';
  await t.test('sign-in checks credentials and role; private endpoints require authentication',async()=>{
    assert.equal((await client()('dashboard')).status,401);
    assert.equal((await teacher('login',{login:'teacher',password:'wrong',entry:'lecturer'})).status,401);
    assert.equal((await student('login',{login:'learner',password,entry:'lecturer'})).status,401);
    for(const [call,name,entry] of [[teacher,'teacher','lecturer'],[student,'learner','student'],[second,'learner2','student'],[outsider,'outsider','student'],[foreign,'foreign','student'],[unassigned,'unassigned','lecturer']] as const){
      const response=await call('login',{login:name,password,entry});assert.equal(response.status,200);assert.match(response.headers.get('set-cookie')!,/HttpOnly; SameSite=Strict/);
    }
  });
  await t.test('origin, role and teaching relationship cannot be bypassed',async()=>{
    const body={offering:'offering',title:'Synthetic lesson'};
    assert.equal((await teacher('sessions',body,{origin:'https://evil.example'})).status,403);
    assert.equal((await student('sessions',body)).status,403);
    assert.equal((await unassigned('sessions',body)).status,403);
    const response=await teacher('sessions',body);assert.equal(response.status,201);id=(await response.json()).id;
    assert.equal((await teacher(`sessions/${id}/challenge`,{})).status,409);
    assert.equal((await teacher(`sessions/${id}/open`,{})).status,200);
    assert.equal((await teacher(`sessions/${id}/open`,{})).status,409);
  });
  await t.test('QR carries a server-issued challenge; student cannot issue or read register',async()=>{
    assert.equal((await student(`sessions/${id}/challenge`,{})).status,403);
    assert.equal((await student(`sessions/${id}`)).status,403);
    const response=await teacher(`sessions/${id}/challenge`,{});assert.equal(response.status,200);
    const result=await response.json();assert.match(result.image,/^data:image\/png;base64,/);
    challenge=new URLSearchParams(new URL(result.url).hash.slice(1)).get('challenge')!;
    assert.ok(new Date(result.expiresAt).getTime()-Date.now()<=30000);
  });
  await t.test('cross-tenant and unenrolled submissions fail; altered token fails',async()=>{
    assert.equal((await foreign(`sessions/${id}/submit`,{challenge})).status,404);
    assert.equal((await outsider(`sessions/${id}/submit`,{challenge})).status,403);
    assert.equal((await student(`sessions/${id}/submit`,{challenge:'a'.repeat(64)})).status,422);
    const board=await (await foreign('dashboard')).json();assert.equal(board.sessions.length,0);
  });
  await t.test('expired challenge cannot create a record',async()=>{
    await pool.query("UPDATE challenges SET expires_at=now()-interval '1 second' WHERE token_hash=$1",[digest(challenge)]);
    assert.equal((await student(`sessions/${id}/submit`,{challenge})).status,422);
    const fresh=await (await teacher(`sessions/${id}/challenge`,{})).json();challenge=new URLSearchParams(new URL(fresh.url).hash.slice(1)).get('challenge')!;
  });
  await t.test('parallel retries create one record and return the same saved receipt',async()=>{
    const responses=await Promise.all(Array.from({length:5},()=>student(`sessions/${id}/submit`,{challenge})));
    const values=await Promise.all(responses.map(r=>r.json()));assert.ok(responses.every(r=>r.status===200));
    assert.equal(values.filter(v=>!v.duplicate).length,1);receipt=values[0].recordedAt;assert.ok(values.every(v=>v.recordedAt===receipt));
    const count=await pool.query('SELECT count(*)::int AS n FROM attendance');assert.equal(count.rows[0].n,1);
    const detail=await (await teacher(`sessions/${id}`)).json();assert.equal(detail.roster.filter((r:{recorded_at:string})=>r.recorded_at).length,1);
  });
  await t.test('membership revocation blocks access without deleting history',async()=>{
    await pool.query("UPDATE memberships SET active=false WHERE tenant_id='a' AND identity_id='learner'");
    assert.equal((await student('dashboard')).status,401);
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM attendance')).rows[0].n,1);
    await pool.query("UPDATE memberships SET active=true WHERE tenant_id='a' AND identity_id='learner'");
  });
  await t.test('withdrawal blocks new check-in; restored eligibility can use shared classroom QR',async()=>{
    await pool.query("UPDATE enrollments SET active=false WHERE tenant_id='a' AND identity_id='learner2'");
    assert.equal((await second(`sessions/${id}/submit`,{challenge})).status,403);
    await pool.query("UPDATE enrollments SET active=true WHERE tenant_id='a' AND identity_id='learner2'");
    assert.equal((await second(`sessions/${id}/submit`,{challenge})).status,200);
  });
  await t.test('closed session rejects new challenges but acknowledges previously saved retry',async()=>{
    assert.equal((await teacher(`sessions/${id}/close`,{})).status,200);
    assert.equal((await teacher(`sessions/${id}/challenge`,{})).status,409);
    const retry=await (await student(`sessions/${id}/submit`,{challenge})).json();assert.equal(retry.duplicate,true);assert.equal(retry.recordedAt,receipt);
    assert.equal((await second(`sessions/${id}/submit`,{challenge:'b'.repeat(64)})).status,409);
  });
  await t.test('cross-session challenge fails and expired session rejects even an unexpired token',async()=>{
    const next=await (await teacher('sessions',{offering:'offering',title:'Next lesson'})).json();
    assert.equal((await teacher(`sessions/${next.id}/open`,{})).status,200);
    assert.equal((await student(`sessions/${next.id}/submit`,{challenge})).status,422);
    const fresh=await (await teacher(`sessions/${next.id}/challenge`,{})).json();const token=new URLSearchParams(new URL(fresh.url).hash.slice(1)).get('challenge');
    await pool.query("UPDATE sessions SET expires_at=now()-interval '1 second' WHERE id=$1",[next.id]);
    assert.equal((await student(`sessions/${next.id}/submit`,{challenge:token})).status,409);
  });
  await t.test('receipt is visible after fresh sign-in; audit preserves successful and denied operations',async()=>{
    const newClient=client();await newClient('login',{login:'learner',password,entry:'student'});
    const board=await (await newClient('dashboard')).json();assert.equal(board.sessions.find((s:{id:string})=>s.id===id).receipt,receipt);
    const audit=await pool.query("SELECT action FROM audit WHERE tenant_id='a' AND target=$1",[id]);
    for(const action of ['session.created','session.open','challenge.issued','attendance.recorded','attempt.rejected','attempt.duplicate','session.close'])assert.ok(audit.rows.some(r=>r.action===action),action);
    assert.equal((await newClient('logout',{})).status,200);assert.equal((await newClient('dashboard')).status,401);
  });
});
