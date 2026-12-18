'use client';
import {useState} from 'react';
import PasswordInput from './password-input';

export default function PasswordForm({required=false,signInHref='/student',onSkip}:{required?:boolean;signInHref?:string;onSkip?:()=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[done,setDone]=useState(false);
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError('');setDone(false);
  const form=new FormData(event.currentTarget),currentPassword=String(form.get('currentPassword')||''),newPassword=String(form.get('newPassword')||''),confirm=String(form.get('confirm')||'');
  if(newPassword!==confirm){setError('The new passwords do not match.');setBusy(false);return;}
  try{const response=await fetch('/api/account/change-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({currentPassword,newPassword})});const result=await response.json();if(!response.ok)throw new Error(result.message||'Password could not be changed.');event.currentTarget.reset();setDone(true);}
  catch(e){setError(e instanceof Error?e.message:'Password could not be changed.');}
  finally{setBusy(false);}
 }
 async function skip(){setBusy(true);setError('');try{const response=await fetch('/api/account/skip-password-change',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({})});const result=await response.json();if(!response.ok)throw new Error(result.message||'Could not continue.');onSkip?.();}catch(e){setError(e instanceof Error?e.message:'Could not continue.');}finally{setBusy(false);}}
 if(done)return <section className="password-panel password-success"><p className="eyebrow">ACCOUNT SECURITY</p><h2>Password changed.</h2><p>You’ve been signed out for security. Sign in again with your new password to continue.</p><a className="password-signin-link" href={signInHref}>Sign in again →</a></section>;
 return <section className="password-panel"><p className="eyebrow">ACCOUNT SECURITY</p><h2>{required?'Change your temporary password?':'Change your password'}</h2><p>{required?'You can change it now, or skip and change it later from Account security. Your temporary password will keep working until you change it.':'Use your current password to confirm the change. No administrator or lecturer can view it.'}</p><form onSubmit={submit}>
  <label>Current password<PasswordInput name="currentPassword" passwordLabel="current password" autoComplete="current-password" required/></label>
  <label>New password<PasswordInput name="newPassword" passwordLabel="new password" autoComplete="new-password" minLength={10} maxLength={256} required/><small>Use at least 10 characters.</small></label>
  <label>Confirm new password<PasswordInput name="confirm" passwordLabel="password confirmation" autoComplete="new-password" minLength={10} maxLength={256} required/></label>
  <button disabled={busy}>{busy?'Updating…':'Save new password →'}</button>
 </form>{required&&<button type="button" className="secondary" disabled={busy} onClick={()=>void skip()}>Skip for now</button>}{error&&<p className="error" role="alert">{error}</p>}</section>;
}
