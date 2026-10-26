// Browser-only experience layer. Demo entry is not authentication.
let experienceMode = 'signed-out';
const baseRender = render;
const profiles = { student: 'Amara Mensah · Student', hoc: 'Tobi Adebayo · Student / HOC', lecturer: 'Dr. Okafor · Lecturer', admin: 'Mrs. Bello · Department administrator' };
const entry = document.querySelector('#entry');
const mobileNav = document.createElement('nav');
mobileNav.className = 'mobile-tabbar'; mobileNav.setAttribute('aria-label', 'Mobile navigation');
document.querySelector('.shell').append(mobileNav);
document.querySelector('.header-right').insertAdjacentHTML('beforeend', '<span class="account-caption" id="account-caption"></span><button class="account-button" data-action="sign-out">Exit demo</button>');
document.querySelector('.shell header').insertAdjacentHTML('afterend', '<div class="workspace-banner"><span>Fictional institution · Local prototype</span><strong id="workspace-mode">Personal workspace</strong></div>');

function showEntry(group = 'student') {
  experienceMode = 'signed-out'; document.body.classList.add('signed-out'); entry.hidden = false;
  const options = group === 'student' ? ['student', 'hoc'] : ['lecturer', 'admin'];
  entry.innerHTML = `<div class="entry-shell"><div class="entry-story"><a class="brand" href="#today"><span class="brand-icon">m</span> margo.</a><div class="entry-kicker">YOUR ACADEMIC WORLD, CONNECTED</div><h1>Show up.<br>Find your rhythm.<br><em>Go further.</em></h1><p>A home for your classes, your learning, and the people who make it all happen.</p><div class="entry-timeline"><div><strong>01</strong><small>Your classroom</small></div><div><strong>02</strong><small>Your learning</small></div><div><strong>03</strong><small>Your community</small></div></div></div><div class="entry-card-wrap"><div class="entry-card"><span class="eyebrow">NORTHFIELD INSTITUTE · FICTIONAL</span><h2>Your space is waiting.</h2><p>Preview the sign-in journey with a fictional account. No password or personal information is needed.</p><div class="entry-tabs"><button data-action="entry-student" class="${group === 'student' ? 'selected' : ''}">Student</button><button data-action="entry-staff" class="${group === 'staff' ? 'selected' : ''}">Lecturer & administrator</button></div><label class="field" for="demo-profile">Demo account</label><select id="demo-profile">${options.map(id => `<option value="${id}">${profiles[id]}</option>`).join('')}</select><button class="primary" data-action="enter-account">Enter demo workspace →</button><p class="demo-disclosure">This is a simulated entry screen. Real sign-in will establish your identity and granted permissions; choosing a title will never grant authority.</p><button class="owner-link" data-action="owner-preview">Owner walkthrough · explore all four perspectives</button><div class="entry-footer">Synthetic data only · No real authentication</div></div></div></div>`;
}
function enterWorkspace(id, mode) {
  if (!profiles[id]) return;
  role = id; page = 'today'; experienceMode = mode; offline = false;
  document.body.classList.remove('signed-out'); entry.hidden = true;
  $('#role').value = role; location.hash = 'today'; render();
}
function issueDemoCode() {
  state.demoCode = String(Math.floor(100000 + Math.random() * 900000));
  state.demoCodeExpires = Date.now() + 60000;
  save();
}
function currentCodeValid() { return state.demoCode && Date.now() < state.demoCodeExpires; }
function studentProof() {
  if (state.submitted) return '<div class="receipt"><span class="receipt-icon">✓</span><div><b>Recorded after instructor confirmation</b><small>Synthetic result. Your original events remain in the activity history.</small></div></div>';
  if (state.method === 'Lecturer-led register') return '<div class="proof-panel"><h3>Your lecturer is taking attendance.</h3><p>This session uses the lecturer-led register. You cannot mark yourself present. Your record appears after the lecturer confirms it.</p><span class="pill gray">Awaiting instructor confirmation</span></div>';
  if (state.reviewPending) return '<div class="review-banner"><b>Evidence submitted. Awaiting review.</b><br>Your request is visible to the lecturer. Submitting this code does not prove physical presence or mark you present.</div>';
  return `<div class="proof-panel"><h3>Join the active session</h3><p>Ask your lecturer for the current six-digit demo code. It expires after 60 seconds. This client-side simulation can be bypassed and is not production verification.</p><label for="attendance-code">Session code</label><input id="attendance-code" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="000000" value="${escapeHtml(state.codeDraft || '')}"><p id="proof-error" class="proof-error" role="status"></p><div class="actions">${btn('send-evidence',state.pending?'Resume evidence submission':'Submit for review','primary',state.session!=='open')}${btn('connection',offline?'Reconnect demo':'Simulate interruption','secondary')}</div><p>${offline?'Connection interrupted in this simulation. Your input can be saved locally; no attendance is confirmed.':'Submission is checked against the current demo session, then sent for instructor review.'}</p></div>`;
}
render = function () {
  baseRender();
  const bar = document.querySelector('.prototype-bar');
  bar.hidden = experienceMode !== 'owner'; bar.classList.add('owner-bar');
  bar.querySelector('b').textContent = 'Owner walkthrough';
  $('#reset').hidden = experienceMode !== 'owner';
  $('#account-caption').textContent = profiles[role];
  $('#workspace-mode').textContent = role === 'hoc' ? 'Student · delegated HOC tasks' : role === 'admin' ? 'Computing department scope' : role === 'lecturer' ? 'Assigned course workspace' : 'Student workspace';
  mobileNav.innerHTML = Array.from(document.querySelectorAll('#nav a')).map(a => `<a href="${a.getAttribute('href')}" class="${a.className}" ${a.classList.contains('active')?'aria-current="page"':''}>${icon(a.getAttribute('href').slice(1))}<span>${({'#today':'Today','#courses':'Courses','#attendance':role==='hoc'?'Tasks':'Attendance','#materials':'Materials','#audit':'Activity'})[a.getAttribute('href')]}</span></a>`).join('');
  document.querySelectorAll('.spark,.small-orbit').forEach(el => el.remove());
  if (page !== 'attendance') return;
  if (role === 'student') {
    const button = document.querySelector('[data-action="submit"]');
    if (button) {
      const actions = button.parentElement;
      const correction = actions.querySelector('[data-action="correct"]');
      const description = actions.previousElementSibling;
      // Replace the old self-recording path with method-specific evidence/confirmation.
      if (description?.tagName === 'P') description.remove();
      const status = document.querySelector('.session-panel .section-heading .pill');
      if (status) status.textContent = state.submitted ? 'Recorded in demo' : state.reviewPending ? 'Awaiting review' : state.pending ? 'Draft saved locally' : 'Not recorded';
      actions.innerHTML = ''; if (correction) actions.append(correction);
      actions.insertAdjacentHTML('beforebegin', studentProof());
    }
  }
  if (canManage() && state.session === 'open') {
    const panel = document.querySelector('.session-panel');
    if (state.method === 'Lecturer-led register') {
      panel.insertAdjacentHTML('beforeend', `<div class="proof-panel"><h3>Lecturer-led register</h3><p>Confirm Amara only after checking attendance. This demonstrates an instructor action, not an automatic verification result.</p>${btn('record-learner',state.submitted?'Amara recorded':'Confirm Amara’s attendance','primary',state.submitted)}</div>`);
    } else {
      panel.insertAdjacentHTML('beforeend', `<div class="proof-panel"><h3>Session code · demonstration only</h3><p>Share this code within the fictional class. Short expiry limits reuse; it does not stop live sharing.</p><strong class="code">${currentCodeValid()?state.demoCode:'Expired'}</strong><p id="code-expiry"></p>${btn('refresh-code','Issue a fresh demo code','secondary')}</div>`);
    }
  }
  if (canManage() && state.reviewPending && !state.submitted) {
    document.querySelector('.session-panel').insertAdjacentHTML('beforeend', `<div class="proof-panel"><h3>Amara · Evidence needs review</h3><p>A valid code was submitted. Review before recording attendance. The submission alone does not establish presence.</p><div class="actions">${btn('accept-evidence','Confirm attendance')}${btn('reject-evidence','Reject evidence','secondary')}</div></div>`);
  }
  updateCountdown();
};
function updateCountdown(){const label=$('#code-expiry');if(label)label.textContent=currentCodeValid()?`Expires in ${Math.ceil((state.demoCodeExpires-Date.now())/1000)} seconds. Prototype-only timer.`:'Expired. Issue a fresh code before another submission.';const code=document.querySelector('.code');if(code&&!currentCodeValid())code.textContent='Expired';}
setInterval(updateCountdown,1000);
document.addEventListener('input',e=>{if(e.target.id==='attendance-code'){state.codeDraft=e.target.value.replace(/\D/g,'').slice(0,6);save();}});
const originalRoleChange=$('#role').onchange;
$('#role').onchange=e=>{if(experienceMode==='owner')originalRoleChange(e);else $('#role').value=role;};
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;
  const handled=['entry-student','entry-staff','enter-account','owner-preview','sign-out','send-evidence','record-learner','accept-evidence','reject-evidence','refresh-code','submit'];
  if(handled.includes(action)){e.stopImmediatePropagation();e.preventDefault();}
  if(action==='entry-student')return showEntry('student');
  if(action==='entry-staff')return showEntry('staff');
  if(action==='enter-account')return enterWorkspace($('#demo-profile').value,'account');
  if(action==='owner-preview')return enterWorkspace('lecturer','owner');
  if(action==='sign-out'){if($('#dialog').open)$('#dialog').close();return showEntry();}
  // Disable the previous one-click submission action, including stale UI elements.
  if(action==='submit')return;
  if(experienceMode==='signed-out'){e.stopImmediatePropagation();return;}
  if(action==='open'&&canOperate()&&state.session==='scheduled')issueDemoCode();
  if(action==='refresh-code'&&canManage()&&state.session==='open'){issueDemoCode();render();toast('Fresh demo code issued. Previous code is invalid.');}
  if(action==='send-evidence'&&role==='student'&&!state.submitted&&!state.reviewPending){
    const error=$('#proof-error'); const fail=message=>{if(error)error.textContent=message;else toast(message);};
    if(state.method==='Lecturer-led register')return fail('Your lecturer must record attendance for this method.');
    if(state.session!=='open')return fail('The session is closed. Your draft cannot be submitted.');
    state.codeDraft=$('#attendance-code')?.value.trim()||state.codeDraft||'';
    if(offline){state.pending=true;save();render();return toast('Draft saved locally. Reconnect to submit; nothing is confirmed.');}
    if(!currentCodeValid())return fail('The code expired. Ask for the current code; your draft is preserved.');
    if(state.codeDraft!==state.demoCode)return fail('That code does not match the active demo session.');
    state.pending=false;state.reviewPending=true;state.codeDraft='';log('Amara submitted demo evidence; awaiting instructor review');render();toast('Evidence submitted for review. Attendance is not yet recorded.');
  }
  if(action==='record-learner'&&canManage()&&state.session==='open'&&state.method==='Lecturer-led register'&&!state.submitted){state.submitted=true;state.pending=false;log('Instructor confirmed Amara on the digital register');render();toast('Instructor confirmation recorded in the demo.');}
  if(action==='accept-evidence'&&canManage()&&state.reviewPending&&!state.submitted){state.submitted=true;state.reviewPending=false;state.pending=false;log('Instructor reviewed evidence and confirmed Amara’s attendance');render();toast('Reviewed attendance recorded.');}
  if(action==='reject-evidence'&&canManage()&&state.reviewPending&&!state.submitted){state.reviewPending=false;state.pending=false;log('Instructor rejected demo evidence; no attendance recorded');render();toast('Evidence rejected. History retained.');}
},true);
showEntry();
