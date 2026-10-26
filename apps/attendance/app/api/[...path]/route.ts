import {authenticate,login,digest,origin,Failure,dashboard,createSession,operate,issueChallenge,submit,sessionDetail} from '../../../server/service.ts';
import {pool} from '../../../server/db.ts';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200,headers:Record<string,string>={})=>Response.json(body,{status,headers:{'Cache-Control':'no-store',...headers}});
const cookie=(token:string,age:number)=>`margo_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${origin().startsWith('https:')?'; Secure':''}`;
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
      const token=await login(field('login',80),field('password',256),field('entry',20));
      return json({ok:true},200,{'Set-Cookie':cookie(token,28800)});
    }
    const actor=await authenticate(request);
    if(path[0]==='logout' && post) {
      const token=request.headers.get('cookie')?.match(/margo_session=([a-f0-9]{64})/)?.[1] || '';
      await pool.query('DELETE FROM logins WHERE token_hash=$1',[digest(token)]);
      return json({ok:true},200,{'Set-Cookie':cookie('',0)});
    }
    if(path[0]==='dashboard' && !post) return json(await dashboard(actor));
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
