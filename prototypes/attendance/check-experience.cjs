// State/interaction checks with a minimal DOM adapter. Does not verify layout.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const nodes = new Map(), listeners = [];
function element() { return {innerHTML:'',textContent:'',value:'',hidden:false,style:{},classList:{add(){},remove(){},contains(){return false;}},setAttribute(){},insertAdjacentHTML(){},append(){},querySelector(){return element();},showModal(){this.open=true;},close(){this.open=false;}}; }
const node = id => {if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
const ctx = vm.createContext({document:{querySelector:node,querySelectorAll:()=>[],createElement:element,body:element(),addEventListener:(type,handler,capture)=>{if(type==='click')listeners.push({handler,capture});}},window:{},location:{hash:''},localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,console});
for(const f of ['app.js','experience.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),ctx);
// Tests exercise handlers/state without pretending the adapter renders HTML.
vm.runInContext('render = function() {}',ctx);
const read = code => vm.runInContext(code,ctx);
function act(action){let stopped=false;const e={target:{closest:()=>({dataset:{action}})},preventDefault(){},stopImmediatePropagation(){stopped=true;}};for(const l of [...listeners].sort((a,b)=>Number(!!b.capture)-Number(!!a.capture))){l.handler(e);if(stopped)break;}}
function enter(id,mode='account'){read(`enterWorkspace('${id}', '${mode}')`);}
act('open');assert.equal(read('state.session'),'scheduled');
enter('student');node('#role').onchange({target:{value:'admin'}});assert.equal(read('role'),'student');
enter('lecturer','owner');act('delegate');enter('hoc');act('open');assert.equal(read('state.session'),'open');
act('record-learner');assert.equal(read('state.submitted'),false);
enter('student');act('submit');assert.equal(read('state.submitted'),false);
act('send-evidence');assert.equal(read('state.submitted'),false); // Manual register never accepts self-recording.
enter('lecturer');act('record-learner');assert.equal(read('state.submitted'),true);
read("state=initial();state.method='Student-assisted verification';");act('open');
enter('student');node('#attendance-code').value='wrong';act('send-evidence');assert.ok(!read('state.reviewPending'));
act('connection');node('#attendance-code').value=read('state.demoCode');act('send-evidence');assert.equal(read('state.pending'),true);assert.equal(read('state.submitted'),false);
act('connection');read('state.demoCodeExpires=Date.now()-1');act('send-evidence');assert.ok(!read('state.reviewPending'));
enter('lecturer');act('refresh-code');const code=read('state.demoCode');enter('student');node('#attendance-code').value=code;act('send-evidence');assert.equal(read('state.reviewPending'),true);assert.equal(read('state.submitted'),false);
const length=read('state.log.length');act('send-evidence');assert.equal(read('state.log.length'),length);
enter('hoc');act('accept-evidence');assert.equal(read('state.submitted'),false);
enter('admin');act('accept-evidence');assert.equal(read('state.submitted'),true);assert.equal(read('state.reviewPending'),false);
act('close');assert.equal(read('state.session'),'closed');assert.equal(read('state.submitted'),true);
enter('student');act('correct');node('#reason').value='Please review this fictional record.';node('#dialog-form').onsubmit({preventDefault(){}});
enter('hoc');act('approve');assert.equal(read('state.correction.status'),'pending');
enter('admin');act('approve');node('#reviewReason').value='Reviewed the fictional evidence.';node('#dialog-form').onsubmit({preventDefault(){}});assert.equal(read('state.correction.status'),'approved');
act('sign-out');assert.equal(read('experienceMode'),'signed-out');
console.log('PASS: account/owner separation, HOC limits, manual register, code validation/expiry, interruption/resume, review gating, duplicate prevention, corrections, closure, sign-out. Visual layout not verified.');
