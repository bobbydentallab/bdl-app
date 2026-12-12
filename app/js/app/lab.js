// Lab side for BDL staff and the owner: the mockup's Work Board with real cases.
// Steps go to the API (lab.gs), which checks who may do what (QC = owner only) and emails the doctor.

BDL.lab = null;
const BDL_LAB_NAV = ['board', 'ospros', 'osortho'];        // menus that work with real data so far

function bdlUiLabCase(s) {
  const c = bdlUiCase(s, s.doctorName);
  c.delivery = s.delivery === 'Courier' ? 'Courier' : s.delivery === 'Internal (PROSmile)' ? 'By hand' : 'Self pickup';
  c.clinic = s.clinicName;
  c.owner = s.handledBy || '';
  c.team = s.team || { D: '', P: '', F: '' };
  c.fee = Number(s.fee) || 0;
  c.photos = true; c.ph = [];                               // finished photos come in a later block
  c.label = ['Shipped', 'Delivered'].includes(c.status);
  const due = s.due || s.urgent;
  if (due && !['Shipped', 'Delivered'].includes(c.status)) {
    const days = Math.floor((new Date(due) - new Date(new Date().toDateString())) / 864e5);
    c.dueKind = days < 0 ? 'late' : days <= 1 ? 'soon' : '';
  }
  c.stageLog = (s.log || []).filter(l => l.by).map(l => ({ stage: l.action, by: l.by, at: bdlFmt(l.when) }));
  return c;
}

function bdlLabFill(r) {
  BDL.lab = r;
  bdlWipe();
  ['OJOBS', 'PRINTQ', 'SHIPMENTS', 'ANN', 'AL_BATCHES'].forEach(n => { try { const x = eval(n); if (Array.isArray(x)) x.splice(0); } catch (e) {} });
  CURRENT_STAFF = r.me.name;
  STAFF.splice(0, STAFF.length, ...r.staff.map(s => ({ n: s.name, id: s.id, role: s.role })));
  r.cases.forEach(c => {
    CASES.push(bdlUiLabCase(c));
    if (!DOCTORS[c.doctorName]) DOCTORS[c.doctorName] = { clinic: c.clinicName || '', email: '' };   // screens look up the doctor's clinic
    CLINICIAN[c.doctorName] = CLINICIAN[c.doctorName] || String(c.doctorName || '').toUpperCase();
  });
  const idBox = document.querySelector('#staffApp .identity');
  if (idBox) idBox.innerHTML = '<b>' + esc(r.me.name) + '</b><small>' + esc(r.me.isOwner ? 'Owner · Lab' : (r.me.role || 'Lab')) + '</small>';
}

// Open the lab side. Anyone in the Staff tab (Active), or the owner.
async function bdlLabStart() {
  bdlGate.loading('Loading the work board…');
  const r = await BDL.api('labCases');
  bdlLabFill(r);
  document.body.classList.add('bdl-lab');
  ROLE = 'staff';                                            // not setRole(): that opens the clinic "My Day" (demo roster)
  ['doctor', 'staff', 'owner'].forEach(x => document.getElementById(x + 'App').classList.toggle('hidden', x !== 'staff'));
  bdlLabMenus();
  staffShow('board');
  bdlGate.hide();
}

function bdlLabMenus() {
  document.querySelectorAll('#staffApp .nav').forEach(n => {
    const v = (n.id || '').replace('stNav-', '');
    n.style.display = BDL_LAB_NAV.includes(v) ? '' : 'none';
  });
  ['clPills', 'attChip'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
  const note = document.querySelector('#staffApp .side-note');
  if (note) note.innerHTML = '<b>Coming next</b>Shipments, case chat, finished photos, stock and clock-in are added in the next blocks.';
  const side = document.querySelector('#staffApp .side');
  if (side && !document.getElementById('bdlLabOut')) {
    const both = (BDL.me.roles || []).includes('doctor');
    const own = BDL.lab && BDL.lab.me && BDL.lab.me.isOwner;
    side.insertAdjacentHTML('beforeend', (both ? '<button class="bdl-signout" onclick="bdlSwitchSide(\'doctor\')">🩺 Doctor portal</button>' : '') +
      (own ? '<button class="bdl-signout" onclick="bdlSwitchSide(\'planner\')">📐 Planner portal</button>' : '') +
      '<button id="bdlLabOut" class="bdl-signout" onclick="if(confirm(\'Sign out of BDL on this device?\'))BDL.signOut()">Sign out</button>');
  }
}

function bdlSwitchSide(side) {
  if (side === 'planner' && document.body.classList.contains('bdl-lab') && typeof bdlTxList === 'function') return bdlTxList();
  localStorage.setItem('bdl.role', side === 'doctor' ? 'doctor' : 'staff');
  if (side === 'planner') localStorage.setItem('bdl.open', 'txplan'); else localStorage.removeItem('bdl.open');
  location.reload();
}

// Send one step to the API, then redraw with the fresh cases.
async function bdlLabStep(code, step, extra, hostId) {
  bdlBusy('Saving…');
  try {
    const r = await BDL.api('caseAction', Object.assign({ caseId: code, step: step }, extra || {}));
    bdlLabFill(r);
    bdlBusy(null);
    if (hostId && document.getElementById(hostId)) renderCaseDetail(hostId, code, 'staff');
    else staffShow(STAFF_VIEW === 'detail' ? 'board' : STAFF_VIEW);
    toast('Saved');
  } catch (e) {
    bdlBusy(null);
    alert(e.message);
  }
}

// Only the lab menus that work: anything else falls back to the Work Board.
const _bdlLabShow = staffShow;
staffShow = function (v) {
  if (document.body.classList.contains('bdl-lab') && v !== 'detail' && !BDL_LAB_NAV.includes(v)) v = 'board';
  const out = _bdlLabShow(v);
  if (document.body.classList.contains('bdl-lab'))                     // shipments + completed list: next block
    document.querySelectorAll('#staffContent button').forEach(b => { if (/Ready · label|Completed cases/.test(b.textContent)) b.classList.add('bdl-later'); });
  return out;
};

// ---- the mockup's buttons, now saving for real ----
acceptJob = function (code) { bdlLabStep(code, 'accept'); };
advance = function (code, to, hostId) {
  const step = { 'Accepted': 'accept', 'In Production': 'start', 'QC': 'toQC' }[to];
  if (step) bdlLabStep(code, step, null, hostId);
};
filesIssue = function (code, hostId) {
  const sel = document.getElementById(hostId + '-issue');
  const extra = prompt('Anything to add for the doctor? (optional)', '');
  if (extra === null) return;
  bdlLabStep(code, 'issue', { note: (sel ? sel.value : 'Files issue') + (extra ? ' — ' + extra : '') }, hostId);
};
qcPass = function (code, hostId) {
  if ([...document.querySelectorAll('.qc-' + hostId)].some(b => !b.checked)) { alert('Tick every QC item first.'); return; }
  bdlLabStep(code, 'qcPass', null, hostId);
};
function bdlQcFail(code, hostId) {
  const n = prompt('What needs fixing? (goes back to production)');
  if (n) bdlLabStep(code, 'qcFail', { note: n }, hostId);
}
ship = function (code, hostId) {
  const t = (document.getElementById(hostId + '-trk') || {}).value || '';
  if (!t.trim()) { alert('Enter the tracking number.'); return; }
  const cost = (document.getElementById(hostId + '-cost') || {}).value;
  if (cost === undefined || cost === '' || Number(cost) < 0) { alert('Enter the courier cost (RM). Type 0 if free.'); return; }
  const c = findCase(code);
  if (c && !c.label && !confirm('Label not printed yet. Mark as shipped anyway?')) return;
  bdlLabStep(code, 'dispatch', { courier: (document.getElementById(hostId + '-courier') || {}).value || '', tracking: t.trim(), cost: Number(cost) }, hostId);
};
collect = function (code, hostId) {
  const n = (document.getElementById(hostId + '-col') || {}).value || '';
  if (!n.trim()) { alert('Enter who collected it.'); return; }
  const c = findCase(code);
  if (c && !c.label && !confirm('Label not printed yet. Mark as collected anyway?')) return;
  bdlLabStep(code, 'dispatch', { collector: n.trim() }, hostId);
};
takeOver = function (code, hostId) {
  const r = prompt('Why are you taking over this case?', '');
  if (r === null) return;
  bdlLabStep(code, 'takeOver', { note: r }, hostId);
};
assignTeam = function (code, k, v, hostId) {
  if (k === 'owner') {                                     // "Handled by" = whoever takes the case
    if (v !== CURRENT_STAFF) { alert('Each person takes a case for themselves: use "Take over".'); renderCaseDetail(hostId, code, 'staff'); return; }
    return bdlLabStep(code, 'takeOver', { note: 'Assigned' }, hostId);
  }
  const s = STAFF.find(x => x.n === v);
  bdlLabStep(code, 'team', { role: k, staffId: s ? s.id : '' }, hostId);
};

// The owner does the final QC from the same screen.
const _bdlLabActions = labActions;
labActions = function (c, hostId, role) {
  if (role === 'staff' && BDL.lab && BDL.lab.me.isOwner && c.status === 'QC') {
    return _bdlLabActions(c, hostId, 'owner').replace('</button></div>',
      `</button> <button class="btn" onclick="bdlQcFail('${c.code}','${hostId}')">✗ Back to production</button></div>`);
  }
  return _bdlLabActions(c, hostId, role);
};

// Messages are wired in a later block: don't let staff type into a box that is not saved yet.
const _bdlLabRcd = renderCaseDetail;
renderCaseDetail = function (hostId, code, role) {
  _bdlLabRcd(hostId, code, role);
  if (role === 'doctor' || !document.body.classList.contains('bdl-lab')) return;
  const host = document.getElementById(hostId);
  if (host) [...host.querySelectorAll('.card')].forEach(cd => {      // finished photos: next block
    if (/^\s*Finished photos/.test((cd.querySelector('h3') || {}).textContent || '')) cd.classList.add('bdl-later');
  });
  const c = findCase(code);
  if (host && c) host.querySelectorAll('.quick-bar *').forEach(el => {                 // "Handled by" = who took the case
    if (!el.children.length && /^Handled by /.test(el.textContent)) el.textContent = 'Handled by ' + (c.owner || '—');
  });
  const col = document.getElementById(hostId + '-col');                  // By hand (PROSmile): lab staff carry it up, no name needed
  if (col && c && c.delivery === 'By hand') {
    const card = col.closest('.grid'), act = card && card.nextElementSibling;
    if (card) card.outerHTML = '<p style="margin:4px 0 8px;line-height:1.6"><b>By hand</b><span style="display:block">Lab staff bring it up to the PROSmile surgery.</span></p>';
    if (act) act.innerHTML = '<span class="muted" style="font-size:12px">No shipping charge.</span><button class="btn primary" onclick="bdlHandDone(\'' + c.code + '\',\'' + hostId + '\')">Mark delivered</button>';
  }
  const trk = document.getElementById(hostId + '-trk');                  // Block B: courier cost goes on the invoice
  if (trk && !document.getElementById(hostId + '-cost')) {
    trk.insertAdjacentHTML('afterend', '<input id="' + hostId + '-cost" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Courier cost RM (0 if free)" style="margin-top:6px">');
  }
  const comp = host && host.querySelector('.composer');
  if (comp && !host.querySelector('.bdl-soon')) {
    comp.insertAdjacentHTML('beforebegin', '<p class="muted bdl-soon" style="font-size:12px">Case chat is coming in the next block. For now, use “Files issue → notify doctor”.</p>');
    comp.style.display = 'none';
    const q = host.querySelector('.quick'); if (q) q.style.display = 'none';
  }
};

function bdlHandDone(code, hostId) {
  if (!confirm('Delivered by hand to the PROSmile surgery?')) return;
  bdlLabStep(code, 'dispatch', {}, hostId);
}
