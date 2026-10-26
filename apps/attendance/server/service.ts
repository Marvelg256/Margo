import {createHash,randomBytes,randomUUID,scryptSync,timingSafeEqual} from 'node:crypto';
import type {PoolClient} from 'pg';
import QRCode from 'qrcode';
import {pool,transaction} from './db.ts';
import {applicationOrigin} from './config.ts';

export class Failure extends Error { status:number; constructor(status:number,message:string){super(message);this.status=status;} }
export const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
export const origin=()=>applicationOrigin();
type Actor={id:string;tenant:string;role:string;name:string};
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
  const [salt,expected]=(user?.password_hash || 'unrecognized:'+ '0'.repeat(128)).split(':');
  const actual=scryptSync(password,salt,64);
  if(!user || !timingSafeEqual(actual,Buffer.from(expected,'hex')) || !user.active || user.role!==entry) throw new Failure(401,'Sign-in failed. Check your account, password and entry point.');
  const token=randomBytes(32).toString('hex');
  await pool.query("INSERT INTO logins VALUES($1,$2,$3,now()+interval '8 hours')",[digest(token),user.identity_id,user.tenant_id]);
  return token;
}
export async function authenticate(request:Request):Promise<Actor> {
  const token=request.headers.get('cookie')?.match(/(?:^|;\s*)margo_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if(!token) throw new Failure(401,'Please sign in.');
  const {rows}=await pool.query(`SELECT i.id,i.name,m.tenant_id AS tenant,m.role FROM logins l JOIN identities i ON i.id=l.identity_id
    JOIN memberships m ON m.identity_id=l.identity_id AND m.tenant_id=l.tenant_id WHERE l.token_hash=$1 AND l.expires_at>now() AND m.active`,[digest(token)]);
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
    const eligible=await db.query(`SELECT 1 FROM eligible e JOIN enrollments r ON r.tenant_id=e.tenant_id AND r.identity_id=e.identity_id AND r.offering_id=$4
      WHERE e.tenant_id=$1 AND e.session_id=$2 AND e.identity_id=$3 AND r.active`,[actor.tenant,id,actor.id,session.offering_id]);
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
