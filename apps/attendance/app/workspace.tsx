'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import jsQR from 'jsqr';
type Session={id:string;title:string;offering_id:string;state:string;eligible_count:number;checkins:number;receipt:string|null;expires_at:string|null};
type Dashboard={actor:{id:string;name:string;role:string};offerings:{id:string;name:string;label:string;period:string}[];sessions:Session[]};
type Detail={roster:{name:string;institutional_id:string;recorded_at:string|null;approval:string|null}[];events:{action:string;outcome:string;recorded_at:string}[]};
type Challenge={image:string;url:string;expiresAt:string};
type Scan={session:string;challenge:string};
class ApiError extends Error {status:number; constructor(message:string,status:number){super(message);this.status=status;}}
async function api<T>(path:string,body?:unknown):Promise<T>{
  const response=await fetch('/api/'+path,{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
  const data=await response.json();if(!response.ok)throw new ApiError(data.message||'Request failed.',response.status);return data;
}
const time=(value:string)=>new Date(value).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});
function Camera({onScan,onClose}:{onScan:(text:string)=>void;onClose:()=>void}){
  const video=useRef<HTMLVideoElement>(null); const [error,setError]=useState('');
  useEffect(()=>{
    let cancelled=false,stream:MediaStream|undefined,timer:ReturnType<typeof setTimeout>;
    const canvas=document.createElement('canvas'),context=canvas.getContext('2d',{willReadFrequently:true});
    async function start(){try{
      if(!navigator.mediaDevices?.getUserMedia) throw new Error('Camera scanning needs HTTPS (or localhost). Use your phone camera to open the QR link on a reachable secure deployment.');
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
      if(cancelled){stream.getTracks().forEach(track=>track.stop());return;}
      if(video.current){video.current.srcObject=stream;await video.current.play();}
      function tick(){
        if(cancelled)return;
        const source=video.current;
        if(source&&source.readyState>=2&&source.videoWidth&&context){
          canvas.width=Math.min(800,source.videoWidth);canvas.height=Math.round(source.videoHeight*canvas.width/source.videoWidth);
          context.drawImage(source,0,0,canvas.width,canvas.height);
          const pixels=context.getImageData(0,0,canvas.width,canvas.height),code=jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:'dontInvert'});
          if(code){onScan(code.data);return;}
        }
        timer=setTimeout(tick,180);
      }tick();
    }catch(e){setError(e instanceof Error?e.message:'Camera unavailable.');}}void start();
    return()=>{cancelled=true;clearTimeout(timer);stream?.getTracks().forEach(track=>track.stop());};
  },[onScan]);
  return <div className="scanner"><video ref={video} muted playsInline aria-label="QR camera preview"/>{error?<p role="alert">{error}</p>:<p>Point your camera at the lecturer’s current QR.</p>}<button className="secondary" onClick={onClose}>Close camera</button></div>;
}
export default function Workspace({entry}:{entry:'student'|'lecturer'}){
  const [data,setData]=useState<Dashboard|null>(null),[ready,setReady]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
  const [selected,setSelected]=useState(''),[detail,setDetail]=useState<Detail|null>(null),[qr,setQr]=useState<Challenge|null>(null),[now,setNow]=useState(Date.now());
  const [scan,setScan]=useState<Scan|null>(null),[camera,setCamera]=useState(false),[receipt,setReceipt]=useState(''),[lastSync,setLastSync]=useState('');
  const active=data?.sessions.find(s=>s.id===selected);
  const acceptScan=useCallback((text:string)=>{
    setCamera(false);
    try{
      const url=new URL(text,location.origin);if(url.origin!==location.origin||url.pathname!=='/student')throw new Error('This QR does not belong to this MARGO workspace.');
      const params=new URLSearchParams(url.hash.slice(1)),session=params.get('session'),challenge=params.get('challenge');
      if(!session||!challenge||!/^[a-f0-9]{64}$/.test(challenge))throw new Error('No valid attendance challenge found.');
      const value={session,challenge};setScan(value);setReceipt('');setError('');sessionStorage.setItem('margo.pending',JSON.stringify(value));
      history.replaceState(null,'',location.pathname);
    }catch(e){setError(e instanceof Error?e.message:'Invalid QR.');}
  },[]);
  useEffect(()=>{
    if(entry==='student'){
      if(location.hash)acceptScan(location.href);
      else {try{const saved=sessionStorage.getItem('margo.pending');if(saved){const value=JSON.parse(saved);if(typeof value.session==='string'&&/^[a-f0-9]{64}$/.test(value.challenge))setScan(value);}}catch{/* malformed local draft is ignored */}}
      const hashChanged=()=>{if(location.hash)acceptScan(location.href);};
      addEventListener('hashchange',hashChanged);
      return()=>removeEventListener('hashchange',hashChanged);
    }
  },[entry,acceptScan]);
  const refresh=useCallback(async()=>{
    try{const value=await api<Dashboard>('dashboard');setData(value);setLastSync(new Date().toISOString());}
    catch(e){if(e instanceof ApiError&&e.status===401)setData(null);else setError(e instanceof Error?e.message:'Connection lost. Previously shown records may be stale.');}
    finally{setReady(true);}
  },[]);
  useEffect(()=>{void refresh();const timer=setInterval(()=>void refresh(),3000);return()=>clearInterval(timer);},[refresh]);
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
  useEffect(()=>{
    if(!selected||data?.actor.role!=='lecturer')return;
    let cancelled=false;
    const update=async()=>{try{const value=await api<Detail>('sessions/'+selected);if(!cancelled)setDetail(value);}catch(e){if(!cancelled)setError(e instanceof Error?e.message:'Register unavailable.');}};
    setDetail(null);void update();const timer=setInterval(()=>void update(),3000);return()=>{cancelled=true;clearInterval(timer);};
  },[selected,data?.actor.role]);
  useEffect(()=>{
    setQr(null);if(!selected||active?.state!=='open'||data?.actor.role!=='lecturer')return;
    let cancelled=false;
    const rotate=async()=>{try{const value=await api<Challenge>('sessions/'+selected+'/challenge',{});if(!cancelled){setNow(Date.now());setQr(value);}}catch(e){if(!cancelled){setQr(null);setError(e instanceof Error?e.message:'Could not refresh QR.');}}};
    void rotate();const timer=setInterval(()=>void rotate(),24000);return()=>{cancelled=true;clearInterval(timer);};
  },[selected,active?.state,data?.actor.role]);
  async function run(work:()=>Promise<void>){setBusy(true);setError('');setNotice('');try{await work();await refresh();}catch(e){setError(e instanceof Error?e.message:'Connection failed. This operation is not confirmed; retry safely.');}finally{setBusy(false);}}
  async function logout(){await run(async()=>{await api('logout',{});setData(null);setSelected('');setQr(null);setReceipt('');setScan(null);sessionStorage.removeItem('margo.pending');});}
  if(!ready)return <main className="loading">Connecting to your attendance workspace…</main>;
  if(!data)return <main className="login-shell"><a className="brand" href="/"><span className="brandmark">m</span> MARGO</a><section className="login-card"><p className="eyebrow">{entry==='lecturer'?'THE TEACHING DESK':'YOUR LEARNING JOURNEY'}</p><h1>{entry==='lecturer'?'Welcome to class.':'Your class is waiting.'}</h1><p>Sign in to the {entry} workspace. Your permissions come from the server, not this screen.</p><form onSubmit={event=>{event.preventDefault();const form=new FormData(event.currentTarget);void run(async()=>{await api('login',{entry,login:form.get('login'),password:form.get('password')});});}}><label>Account<input name="login" autoComplete="username" required placeholder={entry==='lecturer'?'lecturer':'student'}/></label><label>Password<input name="password" type="password" autoComplete="current-password" required/></label><button disabled={busy}>{busy?'Signing in…':'Sign in →'}</button></form>{error&&<p className="error" role="alert">{error}</p>}<p className="footnote">Synthetic accounts only. Find the development password in your local configuration. No self-registration or institutional SSO yet.</p>{scan&&<p className="notice">QR captured. Sign in to review it; you may need to rescan if it expires.</p>}<a href={entry==='lecturer'?'/student':'/lecturer'}>Looking for the {entry==='lecturer'?'student':'lecturer'} entrance?</a></section></main>;
  if(data.actor.role!==entry)return <main className="login-shell"><h1>You are signed in as {data.actor.role}.</h1><p>Opening a different address does not grant another role.</p><a href={'/'+data.actor.role}>Go to your workspace →</a><button onClick={()=>void logout()}>Sign out to use another account</button></main>;
  const selectedOffering=data.offerings.find(o=>o.id===active?.offering_id);
  const remaining=qr?Math.min(30,Math.max(0,Math.ceil((new Date(qr.expiresAt).getTime()-now)/1000))):0;
  return <div className="shell"><header className="topbar"><a className="brand" href="/"><span className="brandmark">m</span> MARGO</a><span className="lab">SYNTHETIC WORKSPACE</span><button className="text-button" onClick={()=>void logout()}>Sign out</button></header><main className="workspace"><div className="page-heading"><div><p className="eyebrow">{entry==='lecturer'?'THE TEACHING DESK':'STUDENT ATTENDANCE'}</p><h1>{entry==='lecturer'?'A clear picture of your class.':'Here for your next step.'}</h1><p>{data.actor.name} <span className="dot">·</span> {entry==='lecturer'?'Create. Open. Review.':'Scan. Confirm. Keep your receipt.'}</p></div><span className="sync">Last refreshed {lastSync?time(lastSync):'—'}</span></div><div aria-live="polite">{error&&<p className="error">{error}</p>}{notice&&<p className="notice">{notice}</p>}</div>
  {entry==='lecturer'?<div className="teacher-layout"><aside className="session-panel"><h2>Sessions <span className="count">{data.sessions.length}</span></h2><form className="create-form" onSubmit={event=>{event.preventDefault();const form=new FormData(event.currentTarget);void run(async()=>{const value=await api<{id:string}>('sessions',{offering:form.get('offering'),title:form.get('title')});setSelected(value.id);});}}><label>Course offering<select name="offering" required>{data.offerings.map(o=><option key={o.id} value={o.id}>{o.name} · {o.label}</option>)}</select></label><label>Session title<input name="title" maxLength={100} placeholder="e.g. Introduction & discussion" required/></label><button disabled={busy||!data.offerings.length}>＋ Create session</button></form><div className="session-list">{data.sessions.map(s=><button className={'session-item '+(selected===s.id?'selected':'')} key={s.id} onClick={()=>setSelected(s.id)}><span className={'badge '+s.state}>{s.state}</span><strong>{s.title}</strong><small>{s.checkins} check-ins · {s.eligible_count} on opening roster</small></button>)}</div></aside><section className="session-main">{!active?<div className="empty-state"><div className="empty-symbol">▤</div><h2>Start with one class.</h2><p>Create a session, then open its attendance window. Nothing is pre-recorded: the register fills only when a student submits a valid challenge.</p></div>:<><div className="section-heading"><div><p className="eyebrow">{selectedOffering?.period} / {selectedOffering?.label}</p><h2>{active.title}</h2></div><span className={'badge '+active.state}>{active.state}</span></div><div className="window-actions">{active.state==='draft'&&<button disabled={busy} onClick={()=>void run(async()=>{await api('sessions/'+selected+'/open',{});})}>Open attendance · 30 minutes</button>}{active.state==='open'&&<button className="danger" disabled={busy} onClick={()=>void run(async()=>{await api('sessions/'+selected+'/close',{});})}>Close attendance</button>}<p>{active.state==='draft'?'Opening captures the eligible roster for this session.':active.expires_at?'Window ends '+time(active.expires_at):''}</p></div>{active.state==='open'&&<div className="qr-panel"><div className="qr-frame">{qr&&remaining>0?<img width="300" height="300" src={qr.image} alt="Scan this rotating attendance QR"/>:<div className="qr-placeholder">Waiting for a fresh QR…</div>}</div><div><span className="eyebrow">LIVE CHALLENGE</span><h3>Scan from your own account.</h3><p>Students sign in on their phones, scan, then confirm submission.</p><span className="countdown">{remaining>0?`${remaining}s remaining`:'Refreshing challenge'}</span><p className="footnote">Rotates every 24 seconds. A forwarded live QR can still be used remotely. This does not measure distance.</p>{qr&&remaining>0&&<details><summary>Developer test link</summary><p>Open in a separate browser profile signed in as a student. This is the same short-lived challenge—not an alternative verification method.</p><input aria-label="Current challenge link" readOnly value={qr.url} onFocus={e=>e.target.select()}/></details>}</div></div>}<section className="register"><div className="section-heading"><h3>Class register</h3><span className="count">{active.checkins} / {active.eligible_count} recorded</span></div><p className="footnote">Recorded means challenge-verified, not institutionally approved. No check-in is not an automatic absence decision.</p>{detail?.roster.map(row=><div className="roster-row" key={row.institutional_id}><div className="avatar">{row.name.slice(0,1)}</div><div><strong>{row.name}</strong><small>{row.institutional_id}</small></div><div className="record-state"><span className={'badge '+(row.recorded_at?'accepted':'')}>{row.recorded_at?'Recorded':'No check-in'}</span>{row.recorded_at&&<small>{time(row.recorded_at)}</small>}</div></div>)}{!detail&&<p>Loading saved records…</p>}</section><details className="activity"><summary>Session activity · latest 20 events</summary>{detail?.events.map((event,index)=><div key={index}><small>{time(event.recorded_at)}</small><strong>{event.action}</strong><p>{event.outcome}</p></div>)}</details></>}</section></div>:<div className="student-layout"><section className="checkin-card"><p className="eyebrow">IN THE CLASSROOM</p><h2>Your attendance,<br/>with a saved receipt.</h2><p>Sign in before scanning so you have time to submit the lecturer’s current challenge.</p>{camera?<Camera onScan={acceptScan} onClose={()=>setCamera(false)}/>:<button onClick={()=>{setError('');setCamera(true);}}>◎ Scan lecturer’s QR</button>}{scan&&!receipt&&<div className="confirmation"><h3>QR captured</h3><p>{data.sessions.find(s=>s.id===scan.session)?.title||'Check the course with your lecturer.'}</p><p>Submitting records a challenge-verified check-in. It does not establish physical presence or institutional approval.</p><button disabled={busy} onClick={()=>void run(async()=>{const result=await api<{recordedAt:string;duplicate:boolean}>('sessions/'+scan.session+'/submit',{challenge:scan.challenge});setReceipt(result.recordedAt);sessionStorage.removeItem('margo.pending');setNotice(result.duplicate?'Your existing receipt was recovered. No duplicate record was created.':'The server saved your check-in.');})}>{busy?'Waiting for server confirmation…':'Confirm / retry check-in'}</button><p className="footnote">If the connection drops, retry this request. An expired unsaved challenge requires a new scan.</p></div>}{receipt&&<div className="receipt"><span>✓ SERVER RECEIPT</span><h3>Check-in recorded.</h3><p>{time(receipt)}</p><small>Challenge-verified · not institutionally approved</small></div>}<details><summary>Using your phone’s camera instead?</summary><p>Scan the QR using the phone camera and open its link. Your phone must reach this same application through HTTPS. A localhost address on the lecturer’s laptop is not reachable from your phone.</p></details></section><section className="student-sessions"><div className="section-heading"><h2>Your sessions</h2><span className="badge">Live server records</span></div>{!data.sessions.length&&<p>No sessions yet. Your lecturer will open one for your course.</p>}{data.sessions.map(session=><article className="student-session" key={session.id}><span className={'badge '+session.state}>{session.state}</span><h3>{session.title}</h3><p>{data.offerings.find(o=>o.id===session.offering_id)?.name}</p>{session.receipt?<div className="saved">✓ Recorded at {time(session.receipt)}<small>Not institutionally approved</small></div>:<p className="footnote">No saved check-in. {session.state==='open'?'Scan the lecturer’s QR.':'Ask your lecturer if you need help.'}</p>}</article>)}</section></div>}
  <footer>Development slice · Synthetic data only · QR is evidence, not proof of proximity.</footer></main></div>;
}
