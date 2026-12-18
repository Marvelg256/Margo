'use client';
import PasswordForm from './password-form';

type Profile={name:string;role:string;login:string;institutional_id:string};

function initials(name:string){
 const parts=name.trim().split(/\s+/).filter(Boolean);
 return parts.length>1?`${parts[0][0]}${parts.at(-1)?.[0]}`.toUpperCase():(parts[0]||'M').slice(0,2).toUpperCase();
}

export default function ProfileMenu({profile,signInHref}:{profile:Profile;signInHref:string}){
 const mark=initials(profile.name);
 return <details className="profile-menu">
  <summary aria-label="Open profile and account settings"><span className="profile-avatar" aria-hidden="true">{mark}</span><span className="profile-menu-label"><strong>My profile</strong><small>{profile.name}</small></span></summary>
  <section className="profile-card" aria-label="Profile details">
   <div className="profile-card-heading"><span className="profile-avatar profile-avatar-large" aria-hidden="true">{mark}</span><div><h2>{profile.name}</h2><span className="badge">{profile.role}</span></div></div>
   <dl className="profile-details"><div><dt>Full name</dt><dd>{profile.name}</dd></div><div><dt>Account login</dt><dd>{profile.login}</dd></div><div><dt>Institutional ID</dt><dd>{profile.institutional_id}</dd></div></dl>
   <p className="profile-photo-note">Profile image is optional. This demo uses initials and does not upload or store a photo.</p>
   <details className="profile-security"><summary>Account security · Change password</summary><PasswordForm signInHref={signInHref}/></details>
  </section>
 </details>;
}
