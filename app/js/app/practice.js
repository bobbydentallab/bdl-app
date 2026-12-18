// Practice cases: a new doctor gets up to 10 practice submissions to learn the app (the lab does not make them).
// "Start real cases" deletes them. Dr Bobby (owner) can delete any case from its case page.

function bdlPracticeOn() { return !!(BDL.me && BDL.me.practice && BDL.me.practice.on); }
function bdlPracticeLeft() {
  const p = (BDL.me && BDL.me.practice) || {};
  const used = Math.max(p.used || 0, p.on && !bdlPracticeIsOwner() && typeof CASES !== 'undefined' ? CASES.filter(c => /^PRAC-/.test(c.code)).length : 0);
  return Math.max((p.max || 10) - used, 0);
}
function bdlPracticeIsOwner() { return ((BDL.me && BDL.me.roles) || []).indexOf('owner') >= 0; }

// Practice mode works like a staging site: only practice cases (PRAC-…) are shown, with an orange bar on top.
// Real mode shows only real cases. Nothing is deleted when switching.
const _bdlPracFill = bdlFill;
bdlFill = function (me, cases) {
  const prac = bdlPracticeOn();
  return _bdlPracFill(me, (cases || []).filter(c => /^PRAC-/.test(c.id) === prac));
};

function bdlPracticeBanner() {                                     // the orange bar (doctor portal only)
  const main = document.querySelector('#doctorApp .main'); if (!main) return;
  let bar = document.getElementById('bdlPracBar');
  const old = document.getElementById('bdlPracBox'); if (old) old.remove();
  document.body.classList.toggle('bdl-prac', bdlPracticeOn());
  if (!bdlPracticeOn()) { if (bar) bar.remove(); return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'bdlPracBar'; }
  const top = main.querySelector('.top');                          // a slim strip under the top bar: the photo menu stays free
  if (top && bar.previousElementSibling !== top) top.after(bar); else if (!top && !bar.parentNode) main.insertBefore(bar, main.firstChild);
  const left = bdlPracticeLeft();
  bar.innerHTML = `<div><b>🧪 Practice mode</b><small>${left} of ${BDL.me.practice.max} left · ${bdlPracticeIsOwner() ? 'only you see these on the Lab side' : 'not sent to the lab, not charged'}</small></div>
    <button onclick="bdlModeSet(false)">Real cases</button>`;
}
const _bdlPracDash = showDashboard;
showDashboard = function () { _bdlPracDash.apply(this, arguments); bdlPracticeBanner(); bdlModeSide(); setTimeout(bdlModeAsk, 300); };

// Side menu: a small switch, so the doctor can change mode any time.
function bdlModeSide() {
  const side = document.querySelector('#doctorApp .side'); if (!side) return;
  let b = document.getElementById('bdlModeBtn');
  const canPractice = bdlPracticeOn() || bdlPracticeLeft() > 0 || bdlPracticeIsOwner();
  if (!canPractice) { if (b) b.remove(); return; }
  if (!b) {
    b = document.createElement('button'); b.id = 'bdlModeBtn'; b.className = 'bdl-signout';
    const out = document.getElementById('bdlSignOut'); out ? side.insertBefore(b, out) : side.appendChild(b);
  }
  b.textContent = bdlPracticeOn() ? '🦷 Switch to real cases' : '🧪 Practice mode';
  b.onclick = () => bdlModeSet(!bdlPracticeOn());
}

// On opening the portal: "Real cases or practice?" — until the doctor has sent a real case.
function bdlModeAsk(force) {
  if (!force) {
    if (sessionStorage.getItem('bdl.modeAsked') || !BDL.me || !BDL.me.practice) return;
    if (document.getElementById('doctorApp').classList.contains('hidden') || document.body.classList.contains('bdl-lab')) return;
    if (BDL.me.practice.real || (bdlPracticeLeft() <= 0 && !bdlPracticeIsOwner())) return;
    const m = document.getElementById('v32Modal');
    if (m && m.classList.contains('open')) { setTimeout(bdlModeAsk, 1000); return; }     // T&C first
  }
  sessionStorage.setItem('bdl.modeAsked', '1');
  const left = bdlPracticeIsOwner() && bdlPracticeLeft() <= 0 ? BDL.me.practice.max : bdlPracticeLeft();
  openModal(`<div class="eyebrow">WELCOME TO BDL</div><h2 style="margin:4px 0 12px">How do you want to start?</h2>
    <button class="bdl-mode-card" onclick="bdlModeSet(false)"><b>🦷 Real cases</b>
      <span>Cases go to the lab, are made, and are charged.</span></button>
    <button class="bdl-mode-card prac" onclick="bdlModeSet(true)"><b>🧪 Practice mode</b>
      <span>Try the app with dummy cases.</span><span>Not sent to the lab. Nothing is charged.</span>
      <span><b>${left} of ${BDL.me.practice.max}</b> practice cases left.</span></button>
    <p class="muted" style="font-size:12px;margin:10px 0 0;line-height:1.6"><span style="display:block">You can switch any time from the menu.</span></p>`);
}

async function bdlModeSet(on) {
  closeModal();
  if (on === bdlPracticeOn()) { bdlPracticeBanner(); return; }
  try {
    const r = await BDL.api('practiceMode', { on: on });
    BDL.me = r.me;
    await bdlLoad();
    toast(on ? 'Practice mode is on. Cases are not sent to the lab.' : 'Real cases. Cases go to the lab and are charged.');
  } catch (e) { alert('Could not switch: ' + e.message); }
}
function bdlPracticeStart() { return bdlModeSet(true); }       // old name (owner portal)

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
