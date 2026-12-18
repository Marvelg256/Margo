import {createHash,randomBytes,randomUUID,scryptSync,timingSafeEqual} from 'node:crypto';
import type {PoolClient} from 'pg';
import QRCode from 'qrcode';
import {pool,transaction} from './db.ts';
import {applicationOrigin} from './config.ts';

export class Failure extends Error { status:number; constructor(status:number,message:string){super(message);this.status=status;} }
export const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
export const origin=()=>applicationOrigin();
type Actor={id:string;tenant:string;role:string;name:string;login:string;institutional_id:string;must_change_password:boolean};
const hashPassword=(password:string)=>{const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex');};
const passwordMatches=(password:string,stored:string)=>{const [salt,expected]=stored.split(':');const actual=scryptSync(password,salt,64);return timingSafeEqual(actual,Buffer.from(expected,'hex'));};
const generatedPassword=()=>{
  const words=['Maple','River','Orbit','Cedar','Lumen','Study','Green','Atlas','Pencil','Canvas','Signal','Garden','Bright','Harbor','Campus','Silver','Lesson','Mango','Planet','Library','Cloud','Forest','Window','Orange','Journey','Morning','Kind','Focus','Novel','Bridge','Comet','Meadow'];
  const pick=()=>words[randomBytes(1)[0]%words.length];
  const digits=1_000_000+randomBytes(4).readUInt32BE(0)%9_000_000;
  return `${pick()}-${pick()}-${pick()}-${digits}`;
};
export async function audit(db:PoolClient,actor:Actor,action:string,target:string,outcome:string) {
  await db.query('INSERT INTO audit(tenant_id,actor,action,target,outcome) VALUES($1,$2,$3,$4,$5)',[actor.tenant,actor.id,action,target,outcome]);
}
async function limit(bucket:string,max:number) {
  const {rows}=await pool.query(`INSERT INTO rate_limits VALUES($1,1,now()+interval '1 minute')
    ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN rate_limits.until_at<now() THEN 1 ELSE rate_limits.attempts+1 END,
    until_at=CASE WHEN rate_limits.until_at<now() THEN now()+interval '1 minute' ELSE rate_limits.until_at END RETURNING attempts`,[bucket]);
  if(rows[0].attempts>max) throw new Failure(429,'Too many attempts. Wait one minute and retry.');
}
export async function login(loginName:string,password:string,entry:string) {
  await limit('login-total',120); await limit('login:'+digest(loginName),10);
  const {rows}=await pool.query(`SELECT c.*,m.tenant_id,m.role,m.active FROM credentials c JOIN memberships m ON m.identity_id=c.identity_id WHERE c.login=$1`,[loginName]);
  const user=rows[0];
  const fallback='unrecognized:'+ '0'.repeat(128);
  if(!passwordMatches(password,user?.password_hash||fallback) || !user?.active || user.role!==entry) throw new Failure(401,'Sign-in failed. Check your account, password and entry point.');
  const token=randomBytes(32).toString('hex');
  await pool.query("INSERT INTO logins VALUES($1,$2,$3,now()+interval '8 hours')",[digest(token),user.identity_id,user.tenant_id]);
  return {token,mustChangePassword:Boolean(user.must_change_password)};
}
export async function authenticate(request:Request):Promise<Actor> {
  const token=request.headers.get('cookie')?.match(/(?:^|;\s*)margo_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if(!token) throw new Failure(401,'Please sign in.');
  const {rows}=await pool.query(`SELECT i.id,i.name,m.tenant_id AS tenant,m.role,c.login,m.institutional_id,c.must_change_password FROM logins l JOIN identities i ON i.id=l.identity_id
    JOIN credentials c ON c.identity_id=i.id JOIN memberships m ON m.identity_id=l.identity_id AND m.tenant_id=l.tenant_id WHERE l.token_hash=$1 AND l.expires_at>now() AND m.active`,[digest(token)]);
  if(!rows[0]) throw new Failure(401,'Your session has ended. Please sign in again.');
  return rows[0];
}
async function requireTeacher(db:PoolClient,actor:Actor,offering:string) {
  if(actor.role!=='lecturer') throw new Failure(403,'Lecturer permission required.');
  const {rowCount}=await db.query('SELECT 1 FROM teaching WHERE tenant_id=$1 AND offering_id=$2 AND identity_id=$3',[actor.tenant,offering,actor.id]);
  if(!rowCount) throw new Failure(403,'You are not assigned to this course offering.');
}
export async function dashboard(actor:Actor) {
  const teacher=actor.role==='lecturer';
  const offerings=await pool.query(`SELECT o.id,o.label,c.name,p.label AS period FROM offerings o
    JOIN courses c ON c.tenant_id=o.tenant_id AND c.id=o.course_id JOIN periods p ON p.tenant_id=o.tenant_id AND p.id=o.period_id
    JOIN ${teacher?'teaching':'enrollments'} r ON r.tenant_id=o.tenant_id AND r.offering_id=o.id
    WHERE o.tenant_id=$1 AND r.identity_id=$2 ${teacher?'':'AND r.active'}`,[actor.tenant,actor.id]);
  const sessions=await pool.query(`SELECT s.id,s.title,s.offering_id,s.created_at,s.expires_at,
    CASE WHEN s.state='open' AND s.expires_at<=now() THEN 'expired' ELSE s.state END AS state,
    (SELECT count(*)::int FROM eligible e WHERE e.tenant_id=s.tenant_id AND e.session_id=s.id) AS eligible_count,
    ${teacher?"(SELECT count(*)::int FROM attendance a WHERE a.tenant_id=s.tenant_id AND a.session_id=s.id)":"NULL::integer"} AS checkins,
    (SELECT a.recorded_at FROM attendance a WHERE a.tenant_id=s.tenant_id AND a.session_id=s.id AND a.identity_id=$2) AS receipt
    FROM sessions s JOIN ${teacher?'teaching':'enrollments'} r ON r.tenant_id=s.tenant_id AND r.offering_id=s.offering_id
    WHERE s.tenant_id=$1 AND r.identity_id=$2 ${teacher?'':'AND r.active'} ORDER BY s.created_at DESC LIMIT 30`,[actor.tenant,actor.id]);
  return {actor,offerings:offerings.rows,sessions:sessions.rows};
}
export async function accountStatus(actor:Actor) { return {actor:{name:actor.name,role:actor.role},mustChangePassword:actor.must_change_password}; }
export async function skipPasswordChange(actor:Actor) {
  return transaction(async db=>{
    const updated=await db.query('UPDATE credentials SET must_change_password=false WHERE identity_id=$1 AND must_change_password RETURNING identity_id',[actor.id]);
    if(!updated.rowCount) throw new Failure(409,'There is no pending first-use password prompt.');
    await audit(db,actor,'account.password_change_prompt_skipped',actor.id,'temporary credential retained; self-service change remains available');
    return {ok:true};
  });
}
export async function adminDashboard(actor:Actor) {
  if(actor.role!=='admin') throw new Failure(403,'Administrator permission required.');
  const [accounts,offerings,enrollments]=await Promise.all([pool.query(`SELECT i.id,i.name,c.login,m.role,m.institutional_id,m.active
    FROM memberships m JOIN identities i ON i.id=m.identity_id JOIN credentials c ON c.identity_id=i.id
    WHERE m.tenant_id=$1 ORDER BY i.name`,[actor.tenant]),pool.query(`SELECT o.id,o.label,c.name AS course,p.label AS period
    FROM offerings o JOIN courses c ON c.tenant_id=o.tenant_id AND c.id=o.course_id
    JOIN periods p ON p.tenant_id=o.tenant_id AND p.id=o.period_id WHERE o.tenant_id=$1 ORDER BY p.label,c.name,o.label`,[actor.tenant]),pool.query(`SELECT e.offering_id,e.identity_id,i.name,m.institutional_id
    FROM enrollments e JOIN identities i ON i.id=e.identity_id JOIN memberships m ON m.tenant_id=e.tenant_id AND m.identity_id=e.identity_id
    WHERE e.tenant_id=$1 AND e.active AND m.active AND m.role='student' ORDER BY i.name`,[actor.tenant])]);
  return {actor:{...actor,must_change_password:false},accounts:accounts.rows,offerings:offerings.rows,enrollments:enrollments.rows};
}
async function requireReportAccess(actor:Actor,offering:string) {
  if(actor.role==='admin') {
    const result=await pool.query('SELECT 1 FROM offerings WHERE tenant_id=$1 AND id=$2',[actor.tenant,offering]);
    if(!result.rowCount) throw new Failure(404,'Course offering not found.');
    return;
  }
  if(actor.role==='lecturer') {
    const result=await pool.query('SELECT 1 FROM teaching WHERE tenant_id=$1 AND offering_id=$2 AND identity_id=$3',[actor.tenant,offering,actor.id]);
    if(!result.rowCount) throw new Failure(403,'You are not assigned to this course offering.');
    return;
  }
  throw new Failure(403,'Lecturer or administrator permission required.');
}
export async function reportOfferings(actor:Actor) {
  if(actor.role!=='lecturer'&&actor.role!=='admin') throw new Failure(403,'Lecturer or administrator permission required.');
  const result=await pool.query(`SELECT DISTINCT o.id,o.label,c.name AS course,p.label AS period
    FROM offerings o JOIN courses c ON c.tenant_id=o.tenant_id AND c.id=o.course_id
    JOIN periods p ON p.tenant_id=o.tenant_id AND p.id=o.period_id
    ${actor.role==='lecturer'?'JOIN teaching t ON t.tenant_id=o.tenant_id AND t.offering_id=o.id AND t.identity_id=$2':''}
    WHERE o.tenant_id=$1 ORDER BY p.label DESC,c.name,o.label`,actor.role==='lecturer'?[actor.tenant,actor.id]:[actor.tenant]);
  return {actor:{name:actor.name,role:actor.role},offerings:result.rows};
}
export async function offeringReport(actor:Actor,offering:string) {
  await requireReportAccess(actor,offering);
  const course=await pool.query(`SELECT o.id,o.label,c.name AS course,p.label AS period
    FROM offerings o JOIN courses c ON c.tenant_id=o.tenant_id AND c.id=o.course_id
    JOIN periods p ON p.tenant_id=o.tenant_id AND p.id=o.period_id
    WHERE o.tenant_id=$1 AND o.id=$2`,[actor.tenant,offering]);
  if(!course.rows[0]) throw new Failure(404,'Course offering not found.');
  const sessions=await pool.query(`SELECT s.id,s.title,s.state,s.created_at,s.opened_at,s.closed_at,s.expires_at,
    (SELECT count(*)::int FROM eligible e WHERE e.tenant_id=s.tenant_id AND e.session_id=s.id) AS eligible_count,
    (SELECT count(*)::int FROM attendance a WHERE a.tenant_id=s.tenant_id AND a.session_id=s.id) AS recorded_count
    FROM sessions s WHERE s.tenant_id=$1 AND s.offering_id=$2 ORDER BY s.created_at DESC`,[actor.tenant,offering]);
  const students=await pool.query(`SELECT i.id,i.name,m.institutional_id,count(*)::int AS eligible_sessions,
    count(a.identity_id)::int AS recorded_sessions,
    round(100.0*count(a.identity_id)/NULLIF(count(*),0),1)::float AS recorded_rate
    FROM eligible e JOIN sessions s ON s.tenant_id=e.tenant_id AND s.id=e.session_id
    JOIN identities i ON i.id=e.identity_id JOIN memberships m ON m.tenant_id=e.tenant_id AND m.identity_id=e.identity_id
    LEFT JOIN attendance a ON a.tenant_id=e.tenant_id AND a.session_id=e.session_id AND a.identity_id=e.identity_id
    WHERE e.tenant_id=$1 AND s.offering_id=$2
    GROUP BY i.id,i.name,m.institutional_id ORDER BY i.name`,[actor.tenant,offering]);
  return {course:course.rows[0],sessions:sessions.rows,students:students.rows};
}
export async function reportSession(actor:Actor,id:string) {
  const result=await pool.query(`SELECT s.id,s.title,s.state,s.created_at,s.opened_at,s.closed_at,s.expires_at,
    o.id AS offering_id,o.label AS offering,c.name AS course,p.label AS period
    FROM sessions s JOIN offerings o ON o.tenant_id=s.tenant_id AND o.id=s.offering_id
    JOIN courses c ON c.tenant_id=o.tenant_id AND c.id=o.course_id
    JOIN periods p ON p.tenant_id=o.tenant_id AND p.id=o.period_id
    WHERE s.tenant_id=$1 AND s.id=$2`,[actor.tenant,id]);
  const session=result.rows[0];
  if(!session) throw new Failure(404,'Session not found.');
  await requireReportAccess(actor,session.offering_id);
  const [roster,events]=await Promise.all([
    pool.query(`SELECT i.name,m.institutional_id,a.recorded_at,a.method,a.provenance,a.approval
      FROM eligible e JOIN identities i ON i.id=e.identity_id
      JOIN memberships m ON m.tenant_id=e.tenant_id AND m.identity_id=e.identity_id
      LEFT JOIN attendance a ON a.tenant_id=e.tenant_id AND a.session_id=e.session_id AND a.identity_id=e.identity_id
      WHERE e.tenant_id=$1 AND e.session_id=$2 ORDER BY i.name`,[actor.tenant,id]),
    pool.query('SELECT action,outcome,recorded_at FROM audit WHERE tenant_id=$1 AND target=$2 ORDER BY id DESC LIMIT 30',[actor.tenant,id])
  ]);
  return {session,roster:roster.rows,events:events.rows};
}
export async function offeringExport(actor:Actor,offering:string) {
  await requireReportAccess(actor,offering);
  const result=await pool.query(`SELECT c.name AS course,o.label AS offering,p.label AS period,
    s.title AS session,s.created_at,s.opened_at,s.closed_at,i.name,m.institutional_id,
    a.recorded_at,a.method,a.provenance,a.approval
    FROM sessions s JOIN offerings o ON o.tenant_id=s.tenant_id AND o.id=s.offering_id
    JOIN courses c ON c.tenant_id=o.tenant_id AND c.id=o.course_id
    JOIN periods p ON p.tenant_id=o.tenant_id AND p.id=o.period_id
    JOIN eligible e ON e.tenant_id=s.tenant_id AND e.session_id=s.id
    JOIN identities i ON i.id=e.identity_id
    JOIN memberships m ON m.tenant_id=e.tenant_id AND m.identity_id=e.identity_id
    LEFT JOIN attendance a ON a.tenant_id=e.tenant_id AND a.session_id=e.session_id AND a.identity_id=e.identity_id
    WHERE s.tenant_id=$1 AND s.offering_id=$2 ORDER BY s.created_at,i.name`,[actor.tenant,offering]);
  return result.rows;
}
export async function createAccount(actor:Actor,input:{name:string;login:string;role:string;institutionalId:string}) {
  if(actor.role!=='admin') throw new Failure(403,'Administrator permission required.');
  if(!['student','lecturer'].includes(input.role)) throw new Failure(400,'Only student or lecturer accounts can be created here.');
  if(!/^[a-z0-9][a-z0-9._-]{2,39}$/i.test(input.login)) throw new Failure(400,'Login must be 3–40 letters, numbers, dots, underscores or hyphens.');
  if(!/^[a-z0-9][a-z0-9._/-]{1,39}$/i.test(input.institutionalId)) throw new Failure(400,'Institutional ID contains unsupported characters.');
  const password=generatedPassword();
  return transaction(async db=>{
    const existing=await db.query('SELECT 1 FROM credentials WHERE login=$1',[input.login]);
    if(existing.rowCount) throw new Failure(409,'That login is already in use.');
    const existingInstitutionalId=await db.query('SELECT 1 FROM memberships WHERE tenant_id=$1 AND institutional_id=$2',[actor.tenant,input.institutionalId]);
    if(existingInstitutionalId.rowCount) throw new Failure(409,'That institutional ID is already assigned in this institution.');
    const identityId=`managed-${randomUUID()}`;
    await db.query('INSERT INTO identities(id,name) VALUES($1,$2)',[identityId,input.name]);
    await db.query('INSERT INTO credentials(identity_id,login,password_hash,must_change_password) VALUES($1,$2,$3,true)',[identityId,input.login,hashPassword(password)]);
    await db.query('INSERT INTO memberships(tenant_id,identity_id,role,active,institutional_id) VALUES($1,$2,$3,true,$4)',[actor.tenant,identityId,input.role,input.institutionalId]);
    await audit(db,actor,'account.created',identityId,`${input.role}; membership active; enrollment not assigned; credential issued once`);
    return {id:identityId,login:input.login,role:input.role,password};
  });
}
export async function changePassword(actor:Actor,currentPassword:string,newPassword:string) {
  if(newPassword.length<10||newPassword.length>256) throw new Failure(400,'Choose a password between 10 and 256 characters.');
  if(currentPassword===newPassword) throw new Failure(400,'Choose a password different from your current one.');
  return transaction(async db=>{
    const result=await db.query('SELECT password_hash FROM credentials WHERE identity_id=$1 FOR UPDATE',[actor.id]);
    if(!result.rows[0]||!passwordMatches(currentPassword,result.rows[0].password_hash)) throw new Failure(401,'Current password is incorrect.');
    await db.query('UPDATE credentials SET password_hash=$2,must_change_password=false WHERE identity_id=$1',[actor.id,hashPassword(newPassword)]);
    await db.query('DELETE FROM logins WHERE identity_id=$1',[actor.id]);
    await audit(db,actor,'account.password_changed',actor.id,'self-service; active sessions revoked');
    return {ok:true};
  });
}
export async function resetAccountPassword(actor:Actor,identityId:string) {
  if(actor.role!=='admin') throw new Failure(403,'Administrator permission required.');
  const password=generatedPassword();
  return transaction(async db=>{
    const result=await db.query(`SELECT c.login,m.role FROM memberships m JOIN credentials c ON c.identity_id=m.identity_id
      WHERE m.tenant_id=$1 AND m.identity_id=$2 AND m.active AND m.role IN ('student','lecturer') FOR UPDATE OF c`,[actor.tenant,identityId]);
    if(!result.rows[0]) throw new Failure(404,'Active student or lecturer account not found.');
    await db.query('UPDATE credentials SET password_hash=$2,must_change_password=true WHERE identity_id=$1',[identityId,hashPassword(password)]);
    await db.query('DELETE FROM logins WHERE identity_id=$1',[identityId]);
    await audit(db,actor,'account.password_reset',identityId,`${result.rows[0].role}; one-time reset credential issued; sessions revoked`);
    return {id:identityId,login:result.rows[0].login,role:result.rows[0].role,password};
  });
}
export async function setEnrollment(actor:Actor,identityId:string,offeringId:string,active:boolean) {
  if(actor.role!=='admin') throw new Failure(403,'Administrator permission required.');
  return transaction(async db=>{
    const student=await db.query(`SELECT 1 FROM memberships WHERE tenant_id=$1 AND identity_id=$2 AND role='student' AND active`,[actor.tenant,identityId]);
    if(!student.rowCount) throw new Failure(404,'Active student account not found.');
    const offering=await db.query('SELECT 1 FROM offerings WHERE tenant_id=$1 AND id=$2',[actor.tenant,offeringId]);
    if(!offering.rowCount) throw new Failure(404,'Course offering not found.');
    await db.query(`INSERT INTO enrollments(tenant_id,offering_id,identity_id,active) VALUES($1,$2,$3,$4)
      ON CONFLICT(tenant_id,offering_id,identity_id) DO UPDATE SET active=EXCLUDED.active`,[actor.tenant,offeringId,identityId,active]);
    await audit(db,actor,active?'enrollment.activated':'enrollment.deactivated',identityId,`offering=${offeringId}; active=${active}; existing session snapshots unchanged`);
    return {ok:true,active};
  });
}
export async function createSession(actor:Actor,offering:string,title:string) {
  return transaction(async db=>{
    await requireTeacher(db,actor,offering);
    const id=randomUUID();
    await db.query("INSERT INTO sessions(tenant_id,id,offering_id,title,creator,state) VALUES($1,$2,$3,$4,$5,'draft')",[actor.tenant,id,offering,title,actor.id]);
    await audit(db,actor,'session.created',id,'draft'); return {id};
  });
}
export async function operate(actor:Actor,id:string,action:string) {
  return transaction(async db=>{
    const {rows}=await db.query('SELECT * FROM sessions WHERE tenant_id=$1 AND id=$2 FOR UPDATE',[actor.tenant,id]);
    const session=rows[0]; if(!session) throw new Failure(404,'Session not found.');
    await requireTeacher(db,actor,session.offering_id);
    if(action==='open') {
      if(session.state!=='draft') throw new Failure(409,'Only draft sessions can be opened.');
      // Close elapsed sessions before enforcing one open window per offering.
      const elapsed=await db.query("UPDATE sessions SET state='closed',closed_at=now() WHERE tenant_id=$1 AND offering_id=$2 AND state='open' AND expires_at<=now() RETURNING id",[actor.tenant,session.offering_id]);
      for(const row of elapsed.rows) await audit(db,actor,'session.expired',row.id,'closed');
      await db.query(`INSERT INTO eligible SELECT e.tenant_id,$2,e.identity_id FROM enrollments e JOIN memberships m ON m.tenant_id=e.tenant_id AND m.identity_id=e.identity_id
        WHERE e.tenant_id=$1 AND e.offering_id=$3 AND e.active AND m.active`,[actor.tenant,id,session.offering_id]);
      const count=await db.query('SELECT 1 FROM eligible WHERE tenant_id=$1 AND session_id=$2 LIMIT 1',[actor.tenant,id]);
      if(!count.rowCount) throw new Failure(409,'An eligible roster is required before opening.');
      await db.query("UPDATE sessions SET state='open',opened_at=now(),expires_at=now()+interval '30 minutes' WHERE tenant_id=$1 AND id=$2",[actor.tenant,id]);
    } else if(action==='close') {
      if(session.state==='closed') return {state:'closed'};
      if(session.state!=='open') throw new Failure(409,'Only open sessions can be closed.');
      await db.query("UPDATE sessions SET state='closed',closed_at=now() WHERE tenant_id=$1 AND id=$2",[actor.tenant,id]);
    } else throw new Failure(400,'Unknown action.');
    await audit(db,actor,'session.'+action,id,'accepted'); return {state:action==='open'?'open':'closed'};
  });
}
export async function issueChallenge(actor:Actor,id:string) {
  await limit('challenge:'+actor.id,12);
  const result=await transaction(async db=>{
    const {rows}=await db.query("SELECT *,state='open' AND expires_at>now() AS available FROM sessions WHERE tenant_id=$1 AND id=$2 FOR UPDATE",[actor.tenant,id]);
    if(!rows[0]) throw new Failure(404,'Session not found.');
    await requireTeacher(db,actor,rows[0].offering_id);
    if(!rows[0].available) throw new Failure(409,'This attendance window is not open.');
    const token=randomBytes(32).toString('hex');
    const challenge=await db.query("INSERT INTO challenges VALUES($1,$2,$3,LEAST(now()+interval '30 seconds',$4)) RETURNING expires_at",[digest(token),actor.tenant,id,rows[0].expires_at]);
    await audit(db,actor,'challenge.issued',id,'30-second maximum');
    return {token,expiresAt:challenge.rows[0].expires_at};
  });
  const url=`${origin()}/student#session=${encodeURIComponent(id)}&challenge=${result.token}`;
  return {url,expiresAt:result.expiresAt,image:await QRCode.toDataURL(url,{width:340,margin:3,errorCorrectionLevel:'M'})};
}
export async function submit(actor:Actor,id:string,token:string) {
  if(actor.role!=='student') throw new Failure(403,'Student membership required.');
  await limit('submit:'+actor.tenant+':'+actor.id,30);
  return transaction(async db=>{
    const {rows}=await db.query("SELECT *,state='open' AND expires_at>now() AS available FROM sessions WHERE tenant_id=$1 AND id=$2 FOR UPDATE",[actor.tenant,id]);
    const session=rows[0];
    const reject=async(status:number,message:string)=>{await audit(db,actor,'attempt.rejected',id,message);return {status,message};};
    if(!session) return reject(404,'Session not found.');
    const eligible=await db.query(`SELECT 1 FROM eligible e JOIN memberships m ON m.tenant_id=e.tenant_id AND m.identity_id=e.identity_id AND m.active
      WHERE e.tenant_id=$1 AND e.session_id=$2 AND e.identity_id=$3`,[actor.tenant,id,actor.id]);
    if(!eligible.rowCount) return reject(403,'You are not eligible for this session. Ask the lecturer to review the roster.');
    const receipt=await db.query('SELECT recorded_at,challenge_hash FROM attendance WHERE tenant_id=$1 AND session_id=$2 AND identity_id=$3',[actor.tenant,id,actor.id]);
    if(receipt.rows[0]?.challenge_hash===digest(token)) {
      await audit(db,actor,'attempt.duplicate',id,'existing receipt returned');
      return {status:200,recordedAt:receipt.rows[0].recorded_at,duplicate:true};
    }
    if(!session.available) return reject(409,'Attendance is closed or the session has expired.');
    const challenge=await db.query('SELECT 1 FROM challenges WHERE token_hash=$1 AND tenant_id=$2 AND session_id=$3 AND expires_at>now()',[digest(token),actor.tenant,id]);
    if(!challenge.rowCount) return reject(422,'The QR challenge is invalid or expired. Scan the latest QR.');
    if(receipt.rows[0]) return {status:200,recordedAt:receipt.rows[0].recorded_at,duplicate:true};
    const record=await db.query('INSERT INTO attendance(tenant_id,session_id,identity_id,challenge_hash) VALUES($1,$2,$3,$4) RETURNING recorded_at',[actor.tenant,id,actor.id,digest(token)]);
    await audit(db,actor,'attendance.recorded',id,'challenge-verified; not institutionally approved');
    return {status:200,recordedAt:record.rows[0].recorded_at,duplicate:false};
  });
}
export async function sessionDetail(actor:Actor,id:string) {
  return transaction(async db=>{
    const {rows}=await db.query('SELECT * FROM sessions WHERE tenant_id=$1 AND id=$2',[actor.tenant,id]);
    if(!rows[0]) throw new Failure(404,'Session not found.');
    await requireTeacher(db,actor,rows[0].offering_id);
    const roster=await db.query(`SELECT i.name,m.institutional_id,a.recorded_at,a.approval FROM eligible e JOIN identities i ON i.id=e.identity_id
      JOIN memberships m ON m.tenant_id=e.tenant_id AND m.identity_id=e.identity_id LEFT JOIN attendance a ON a.tenant_id=e.tenant_id AND a.session_id=e.session_id AND a.identity_id=e.identity_id
      WHERE e.tenant_id=$1 AND e.session_id=$2 ORDER BY i.name`,[actor.tenant,id]);
    const events=await db.query('SELECT action,outcome,recorded_at FROM audit WHERE tenant_id=$1 AND target=$2 ORDER BY id DESC LIMIT 20',[actor.tenant,id]);
    return {roster:roster.rows,events:events.rows};
  });
}
