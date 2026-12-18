'use client';
import {useState,type InputHTMLAttributes} from 'react';

type Props=Omit<InputHTMLAttributes<HTMLInputElement>,'type'>&{passwordLabel:string};

export default function PasswordInput({passwordLabel,...props}:Props){
 const [visible,setVisible]=useState(false);
 return <span className="password-entry"><input {...props} type={visible?'text':'password'}/><button type="button" className="password-visibility" aria-label={`${visible?'Hide':'Show'} ${passwordLabel}`} aria-pressed={visible} onClick={()=>setVisible(value=>!value)}>{visible?'Hide':'Show'}</button></span>;
}
