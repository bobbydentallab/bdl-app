// Practice cases: a new doctor gets up to 10 practice submissions to learn the app (the lab does not make them).
// "Start real cases" deletes them. Dr Bobby (owner) can delete any case from its case page.

function bdlPracticeOn() { return !!(BDL.me && BDL.me.practice && BDL.me.practice.on); }

function bdlPracticeBanner() {
  const view = document.getElementById('dashboardView'); if (!view) return;
  let box = document.getElementById('bdlPracBox');
  if (!bdlPracticeOn()) {
    if (!bdlIsOwner()) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('div'); box.id = 'bdlPracBox'; view.insertBefore(box, view.firstChild); }
    box.innerHTML = `<div class="notice" style="margin:10px 0;line-height:1.6">🧪 <b>Owner practice mode</b>
      <span style="display:block">Try cases on both sides: you send them here, and only you see them on the lab side and Tx Plan.</span>
      <span style="display:block">No emails, no invoices, staff do not see them.</span>
      <button class="btn" style="margin-top:8px" onclick="bdlPracticeStart()">Turn on practice mode</button></div>`;
    return;
  }
  if (!box) { box = document.createElement('div'); box.id = 'bdlPracBox'; view.insertBefore(box, view.firstChild); }
  const p = BDL.me.practice;
  const used = Math.max(p.used, CASES.filter(c => /^PRAC-/.test(c.code)).length);
  box.innerHTML = `<div class="notice" style="margin:10px 0;line-height:1.6">🧪 <b>Practice mode</b>
    <span style="display:block">You have used ${Math.min(used, p.max)} of ${p.max} practice cases.</span>
    <span style="display:block">${bdlIsOwner() ? 'Only you see them on the lab side and Tx Plan.' : 'The lab does not make practice cases.'}</span>
    <span style="display:block">Ready for real patients? Tap the button below.</span>
    <button class="btn primary" style="margin-top:8px" onclick="bdlStartReal()">Start real cases</button></div>`;
}
const _bdlPracDash = showDashboard;
showDashboard = function () { _bdlPracDash.apply(this, arguments); bdlPracticeBanner(); };

function bdlStartReal() {
  const n = CASES.filter(c => /^PRAC-/.test(c.code)).length;
  openModal(`<div class="eyebrow">START REAL CASES</div><h2 style="margin:4px 0">Ready for real patients?</h2>
    <p style="line-height:1.6"><span style="display:block">Your ${n} practice case${n === 1 ? '' : 's'} will be deleted.</span>
    <span style="display:block">Every case after this goes to the lab and is charged.</span>
    <span style="display:block">This cannot be undone.</span></p>
    <div class="actions"><button class="btn" onclick="closeModal()">Not yet</button><button class="btn primary" id="bdlRealGo" onclick="bdlStartRealGo()">Start real cases</button></div>`);
}
async function bdlStartRealGo() {
  const b = document.getElementById('bdlRealGo'); if (b) { b.disabled = true; b.textContent = 'Please wait…'; }
  try {
    const r = await BDL.api('startRealCases');
    BDL.me = r.me;
    closeModal();
    await bdlLoad();
    toast('Practice cases deleted. You can now send real cases.');
  } catch (e) { closeModal(); alert('Could not start real cases: ' + e.message); }
}

// Review page: say clearly that this one is practice.
const _bdlPracRev = wzRenderReview;
wzRenderReview = function () {
  _bdlPracRev.apply(this, arguments);
  const p3 = document.getElementById('wzP3'); if (!p3) return;
  const old = document.getElementById('bdlPracRev'); if (old) old.remove();
  if (bdlPracticeOn()) p3.insertAdjacentHTML('afterbegin', '<div id="bdlPracRev" class="notice" style="margin-bottom:10px;line-height:1.6">🧪 <b>This is a practice case</b><span style="display:block">The lab does not make it and nothing is charged.</span></div>');
};

// ---- owner: delete a case (dummy or mistake) ----
function bdlIsOwner() {
  return (BDL.lab && BDL.lab.me && BDL.lab.me.isOwner) || ((BDL.me && BDL.me.roles) || []).indexOf('owner') >= 0;
}
const _bdlPracRcd = renderCaseDetail;
renderCaseDetail = function (hostId, code, role) {
  _bdlPracRcd.apply(this, arguments);
  const host = document.getElementById(hostId);
  if (!host || !bdlIsOwner() || host.querySelector('.bdl-del')) return;
  host.insertAdjacentHTML('beforeend', `<div class="bdl-del" style="margin:18px 0 8px;text-align:center"><button class="btn" style="color:#b3261e;border-color:#e6b8b5" onclick="bdlDeleteCase('${esc(code)}')">🗑 Delete case</button><small class="muted" style="display:block;margin-top:4px">Owner only.<br>For practice cases or mistakes.</small></div>`);
};
function bdlDeleteCase(code) {
  const c = findCase(code) || {};
  openModal(`<div class="eyebrow">DELETE CASE</div><h2 style="margin:4px 0">${esc(code)}</h2>
    <p style="line-height:1.6"><span style="display:block">Patient: <b>${esc(c.patient || '')}</b></span>
    <span style="display:block">The case and its history are removed from the Sheet.</span>
    <span style="display:block">Its files go to the Drive bin.</span>
    <span style="display:block">This cannot be undone.</span></p>
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" id="bdlDelGo" style="background:#b3261e;border-color:#b3261e" onclick="bdlDeleteGo('${esc(code)}')">Delete</button></div>`);
}
async function bdlDeleteGo(code) {
  const b = document.getElementById('bdlDelGo'); if (b) { b.disabled = true; b.textContent = 'Deleting…'; }
  try {
    await BDL.api('deleteCase', { caseId: code });
    closeModal();
    const i = CASES.findIndex(c => c.code === code); if (i >= 0) CASES.splice(i, 1);
    if (document.body.classList.contains('bdl-lab')) staffShow('board'); else await bdlLoad();
    toast('Case ' + code + ' deleted.');
  } catch (e) { closeModal(); alert('Not deleted: ' + e.message); }
}

async function bdlPracticeStart() {
  try {
    const r = await BDL.api('practiceStart');
    BDL.me = r.me;
    bdlPracticeBanner();
    toast('Practice mode is on. New cases are practice cases.');
  } catch (e) { alert('Could not turn on practice mode: ' + e.message); }
}
