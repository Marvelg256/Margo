import {authenticate,login,digest,origin,Failure,dashboard,adminDashboard,createAccount,createSession,operate,issueChallenge,submit,sessionDetail,reportOfferings,offeringReport,reportSession,offeringExport,accountStatus,changePassword,skipPasswordChange,resetAccountPassword,setEnrollment} from '../../../server/service.ts';
import {pool} from '../../../server/db.ts';
import {attendanceWorkbook} from '../../../server/xlsx.ts';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200,headers:Record<string,string>={})=>Response.json(body,{status,headers:{'Cache-Control':'no-store',...headers}});
const cookie=(token:string,age:number)=>`margo_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${origin().startsWith('https:')?'; Secure':''}`;
const csvCell=(value:unknown)=>{
  const raw=value instanceof Date?value.toISOString():String(value??'');
  const safe=/^\s*[=+\-@]/.test(raw)?`'${raw}`:raw;
  return `"${safe.replaceAll('"','""')}"`;
};
async function handle(request:Request) {
  try {
    const path=new URL(request.url).pathname.replace('/api/','').split('/');
    const post=request.method==='POST';
    let body:Record<string,unknown>={};
    if(post) {
      if(request.headers.get('origin')!==origin()) throw new Failure(403,'Untrusted request origin.');
      if(!request.headers.get('content-type')?.startsWith('application/json')) throw new Failure(415,'JSON required.');
      const reader=request.body?.getReader(); let text='',size=0; const decoder=new TextDecoder();
      if(reader){while(true){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.byteLength;
        if(size>4096){await reader.cancel();throw new Failure(413,'Request too large.');}
        text+=decoder.decode(chunk.value,{stream:true});}text+=decoder.decode();}
      try {body=JSON.parse(text);} catch {throw new Failure(400,'Invalid JSON.');}
      if(!body || Array.isArray(body) || typeof body!=='object') throw new Failure(400,'Invalid request.');
    }
    const field=(key:string,max=160)=>{const value=body[key];if(typeof value!=='string'||!value.trim()||value.length>max) throw new Failure(400,`Invalid ${key}.`);return value.trim();};
    if(path[0]==='login' && post) {
      const result=await login(field('login',80),field('password',256),field('entry',20));
      return json({ok:true,mustChangePassword:result.mustChangePassword},200,{'Set-Cookie':cookie(result.token,28800)});
    }
    const actor=await authenticate(request);
    if(actor.must_change_password&&!(path[0]==='account'&&(path[1]==='change-password'||path[1]==='skip-password-change'||path[1]==='status'))&&path[0]!=='logout') throw new Failure(403,'Choose whether to change your temporary password now or later.');
    if(path[0]==='account'&&path[1]==='status'&&!post) return json(accountStatus(actor));
    if(path[0]==='account'&&path[1]==='change-password'&&post) {
      await changePassword(actor,field('currentPassword',256),field('newPassword',256));
      return json({ok:true},200,{'Set-Cookie':cookie('',0)});
    }
    if(path[0]==='account'&&path[1]==='skip-password-change'&&post) return json(await skipPasswordChange(actor));
    if(path[0]==='logout' && post) {
      const token=request.headers.get('cookie')?.match(/margo_session=([a-f0-9]{64})/)?.[1] || '';
      await pool.query('DELETE FROM logins WHERE token_hash=$1',[digest(token)]);
      return json({ok:true},200,{'Set-Cookie':cookie('',0)});
    }
    if(path[0]==='dashboard' && !post) return json(await dashboard(actor));
    if(path[0]==='admin' && path[1]==='dashboard' && !post) return json(await adminDashboard(actor));
    if(path[0]==='reports' && !post) {
      if(path.length===1) return json(await reportOfferings(actor));
      if(path[1]==='offering' && path.length===3) return json(await offeringReport(actor,path[2]));
      if(path[1]==='session' && path.length===3) return json(await reportSession(actor,path[2]));
      if(path[1]==='offering' && path.length===4 && path[3]==='export.csv') {
        const rows=await offeringExport(actor,path[2]);
        const header=['Course','Offering','Academic period','Session','Session created at','Opened at','Closed at','Student','Institutional ID','Attendance status','Recorded at','Verification method','Provenance','Institutional approval'];
        const output=[header,...rows.map(row=>[
          row.course,row.offering,row.period,row.session,row.created_at,row.opened_at,row.closed_at,row.name,row.institutional_id,
          row.recorded_at?'check-in recorded':'no check-in recorded — unconfirmed',row.recorded_at,row.method,row.provenance,row.approval
        ])].map(values=>values.map(csvCell).join(',')).join('\r\n');
        return new Response(`\uFEFF${output}\r\n`,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="margo-attendance-report.csv"','Cache-Control':'no-store'}});
      }
      if(path[1]==='offering' && path.length===4 && path[3]==='export.xlsx') {
        const [rows,context]=await Promise.all([offeringExport(actor,path[2]),offeringReport(actor,path[2])]);
        const file=attendanceWorkbook(rows,context.course.course,context.course.label,context.course.period);
        return new Response(new Uint8Array(file),{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':'attachment; filename="margo-attendance-report.xlsx"','Cache-Control':'no-store'}});
      }
    }
    if(path[0]==='admin' && path[1]==='accounts' && post) {
      if(path.length===4&&path[3]==='reset-password') return json(await resetAccountPassword(actor,path[2]));
      if(path.length!==2) throw new Failure(404,'Not found.');
      const role=field('role',20),name=field('name',120),loginName=field('login',40),institutionalId=field('institutionalId',40);
      return json(await createAccount(actor,{role,name,login:loginName,institutionalId}),201);
    }
    if(path[0]==='admin'&&path[1]==='enrollments'&&post) {
      const active=body.active;
      if(typeof active!=='boolean') throw new Failure(400,'Invalid active status.');
      return json(await setEnrollment(actor,field('identityId',120),field('offeringId',120),active));
    }
    if(path[0]==='sessions') {
      if(path.length===1 && post) return json(await createSession(actor,field('offering'),field('title',100)),201);
      const id=path[1]; if(!id || id.length>80) throw new Failure(400,'Invalid session.');
      if(path.length===2 && !post) return json(await sessionDetail(actor,id));
      if(post && ['open','close'].includes(path[2])) return json(await operate(actor,id,path[2]));
      if(post && path[2]==='challenge') return json(await issueChallenge(actor,id));
      if(post && path[2]==='submit') {const result=await submit(actor,id,field('challenge',64)); return json(result,result.status);}
    }
    return json({message:'Not found.'},404);
  } catch(error) {
    if(error instanceof Failure) return json({message:error.message},error.status);
    if((error as {code?:string}).code==='23505') return json({message:'An attendance window is already open for this offering.'},409);
    console.error('Attendance request failed:',error instanceof Error?error.message:'unknown error');
    return json({message:'The server could not confirm this operation. Refresh or retry; do not assume it was saved.'},503);
  }
}
export const GET=handle;
export const POST=handle;
