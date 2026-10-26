// Lightweight interaction checks; not a substitute for browser/layout review.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const nodes = new Map();
const node = (id) => {
  if (!nodes.has(id)) nodes.set(id, { innerHTML: '', textContent: '', style: {}, value: '', showModal() {}, close() {} });
  return nodes.get(id);
};
let click;
const ctx = vm.createContext({
  document: { querySelector: node, addEventListener: (_, handler) => { click = handler; } },
  window: {}, location: { hash: '' }, localStorage: { getItem: () => null, setItem() {} },
  setTimeout: () => 0, clearTimeout() {}, console,
});
vm.runInContext(fs.readFileSync(__dirname + '/app.js', 'utf8'), ctx);
const read = (expression) => vm.runInContext(expression, ctx);
const act = (action) => click({ target: { closest: () => ({ dataset: { action } }) } });
const switchRole = (value) => node('#role').onchange({ target: { value } });
act('open'); assert.equal(read('state.session'), 'scheduled');
switchRole('hoc'); act('open'); assert.equal(read('state.session'), 'scheduled');
switchRole('lecturer'); act('delegate'); assert.equal(read('state.delegated'), true);
switchRole('hoc'); act('open'); assert.equal(read('state.session'), 'open');
switchRole('student'); act('connection'); act('submit');
assert.equal(read('state.pending'), true); assert.equal(read('state.submitted'), false);
act('connection'); act('submit'); assert.equal(read('state.submitted'), true);
const logCount = read('state.log.length'); act('submit'); assert.equal(read('state.log.length'), logCount);
act('correct'); node('#reason').value = 'Synthetic review request'; node('#dialog-form').onsubmit({ preventDefault() {} });
switchRole('hoc'); act('approve'); assert.equal(read('state.correction.status'), 'pending');
switchRole('admin'); act('approve'); node('#reviewReason').value = 'Reviewed fictional evidence'; node('#dialog-form').onsubmit({ preventDefault() {} });
assert.equal(read('state.correction.status'), 'approved');
act('close'); assert.equal(read('state.session'), 'closed'); assert.equal(read('state.submitted'), true);
console.log('PASS: delegation, role limits, resume, duplicate prevention, review, and record preservation. Browser rendering not covered.');
