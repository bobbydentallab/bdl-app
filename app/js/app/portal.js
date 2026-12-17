// Four portals for Dr Bobby (owner): 👑 Owner · 🩺 Doctor · 🔬 Lab · 📐 Planner.
// Doctor = exactly what other doctors see. Lab = what staff see (+ QC pass for the owner).
// Owner = admin tools. Planner = clear aligner Tx plans. Staff who are also doctors keep Doctor ⇄ Lab.
// Owner, Lab and Planner share the lab screen frame; each shows only its own menus.

const BDL_PORTAL_NAV = {
  lab: ['board', 'msgs', 'ship', 'print', 'ospros', 'osortho'],
  owner: ['owdash', 'pay', 'prices'],
  planner: ['txplan']
};
const bdlPortal = () => ({ staff: 'lab', owner: 'owner', planner: 'planner' })[localStorage.getItem('bdl.role')] || 'lab';
const bdlOwnerMe = () => ((BDL.me && BDL.me.roles) || []).includes('owner');

bdlSwitchSide = function (side) {
  localStorage.setItem('bdl.role', side === 'doctor' ? 'doctor' : side === 'lab' ? 'staff' : side);
  localStorage.removeItem('bdl.open');
  location.reload();
};

// The switch buttons at the bottom of the menu.
function bdlPortalButtons(side, here) {
  if (!side) return;
  side.querySelectorAll('button[onclick*="bdlSwitchSide"]').forEach(b => b.remove());
  const r = (BDL.me && BDL.me.roles) || [];
  const list = bdlOwnerMe() ? [['owner', '👑', 'Owner portal'], ['doctor', '🩺', 'Doctor portal'], ['lab', '🔬', 'Lab portal'], ['planner', '📐', 'Planner portal']]
    : [['doctor', '🩺', 'Doctor portal'], ['lab', '🔬', 'Lab portal']].filter(x => x[0] === 'doctor' ? r.includes('doctor') : r.includes('staff'));
  const out = side.querySelector('#bdlLabOut, #bdlSignOut');
  const html = list.filter(x => x[0] !== here).map(([k, i, t]) => `<button class="bdl-signout bdl-portal-btn" onclick="bdlSwitchSide('${k}')">${i} ${t}</button>`).join('');
  if (out) out.insertAdjacentHTML('beforebegin', html); else side.insertAdjacentHTML('beforeend', html);
}

// Lab frame: show only this portal's menus.
const _bdlPoMenus = bdlLabMenus;
bdlLabMenus = function () {
  _bdlPoMenus.apply(this, arguments);
  const p = bdlOwnerMe() ? bdlPortal() : 'lab';
  document.body.classList.remove('bdl-p-lab', 'bdl-p-owner', 'bdl-p-planner');
  document.body.classList.add('bdl-p-' + p);
  const pay = document.getElementById('stNav-pay');
  if (pay && !document.getElementById('stNav-owdash'))
    pay.insertAdjacentHTML('beforebegin', '<button class="nav bdl-owner-nav" id="stNav-owdash" onclick="staffShow(\'owdash\')">👑 <span>Dashboard</span></button>');
  if (pay && !document.getElementById('stNav-prices'))                         // prices.js
    pay.insertAdjacentHTML('afterend', '<button class="nav bdl-owner-nav" id="stNav-prices" onclick="staffShow(\'prices\')">💲 <span>Price list</span></button>');
  document.querySelectorAll('#staffApp .side .nav').forEach(n => {           // allowed menus pass app.css; the rest: CSS below
    if (BDL_PORTAL_NAV[p].includes((n.id || '').replace('stNav-', ''))) { n.classList.add('bdl-owner-nav'); n.style.removeProperty('display'); }
  });
  const note = document.querySelector('#staffApp .side-note'); if (note) note.style.display = p === 'lab' ? '' : 'none';
  const idBox = document.querySelector('#staffApp .identity small');
  if (idBox && bdlOwnerMe()) idBox.textContent = { lab: 'Lab portal', owner: 'Owner portal', planner: 'Planner portal' }[p];
  bdlPortalButtons(document.querySelector('#staffApp .side'), p);
};

// Open each portal on its own first screen.
const _bdlPoStart = bdlLabStart;
bdlLabStart = async function () {
  await _bdlPoStart.apply(this, arguments);
  const p = bdlOwnerMe() ? bdlPortal() : 'lab';
  if (p === 'owner') staffShow('owdash');
  if (p === 'planner') bdlTxList();
};

// Doctor portal: the same as every other doctor (owner extras go to the Owner portal).
const _bdlPoSide = bdlSideExtras;
bdlSideExtras = function () {
  _bdlPoSide.apply(this, arguments);
  bdlPortalButtons(document.querySelector('#doctorApp .side'), 'doctor');
};
// "Delete case" only in the Owner portal.
bdlIsOwner = function () { return bdlOwnerMe() && document.body.classList.contains('bdl-p-owner'); };

// ---- Owner dashboard ----
function bdlOwnerDashHTML() {
  const n = s => CASES.filter(c => c.status === s).length;
  const pr = (BDL.me && BDL.me.practice) || {};
  const tile = (label, v, btn) => `<div class="dash-card"><span class="dash-label">${label}</span><strong>${v}</strong>${btn || ''}</div>`;
  const rows = CASES.slice(0, 40).map(c => `<tr><td><b>${esc(c.code)}</b><br><small>${esc(c.patient)}</small></td><td>${esc(c.doctor)}</td><td>${esc(c.status)}</td>
    <td style="text-align:right"><button class="btn sm" onclick="staffOpen('${esc(c.code)}')">Open</button></td></tr>`).join('');
  return `<div class="eyebrow">OWNER PORTAL</div><h1 style="margin:6px 0">Dashboard</h1>
    <div class="dash-grid">${tile('Waiting for your QC', n('QC'), n('QC') ? '<button class="btn sm primary" onclick="bdlSwitchSide(\'lab\')">Go to Lab portal</button>' : '')}
      ${tile('New cases to accept', n('Pending Acceptance'))}${tile('In production', n('Accepted') + n('In Production'))}${tile('Ready to dispatch', n('Ready to Dispatch'))}</div>
    <div class="card" style="max-width:none"><div class="dash-head"><h3 style="margin:0">💰 Billing & Invoices</h3><button class="btn sm primary" onclick="bdlOwnerBill()">Open</button></div>
      <p class="muted" style="margin:6px 0 0">Verify receipts, mark paid, see open invoices.</p></div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">🧪 Practice mode (your doctor account)</h3>
      <p style="margin:0 0 8px;line-height:1.6"><span style="display:block">${pr.on ? 'On: ' + (pr.used || 0) + ' of ' + (pr.max || 10) + ' practice cases used.' : 'Off.'}</span>
        <span style="display:block">Switch it in the Doctor portal: menu → 🧪 Practice mode.</span><span style="display:block">Orange bar on top = practice.</span>
        <span style="display:block">Your practice cases show here and on the Lab side with 🧪. No emails, no invoices.</span></p>
      <button class="btn" onclick="bdlSwitchSide('doctor')">🩺 Open Doctor portal</button></div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">Cases (open + last 14 days)</h3><p class="muted" style="margin:0 0 6px">Open a case to see it or 🗑 delete it.</p>
      ${rows ? `<table class="otable"><tbody>${rows}</tbody></table>` : '<p class="muted">No cases.</p>'}</div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">Coming next here</h3><p class="muted" style="margin:0;line-height:1.6">
      <span style="display:block">Settings.</span><span style="display:block">Reports and staff commission.</span><span style="display:block">Accounts and the monthly export.</span><span style="display:block">Quotation for in-house lab setup.</span></p></div>`;
}
const _bdlPoShow = staffShow;
staffShow = function (v) {
  if (v === 'owdash' && document.body.classList.contains('bdl-lab')) {
    STAFF_VIEW = 'owdash';
    document.querySelectorAll('#staffApp .nav').forEach(n => n.classList.toggle('active', n.id === 'stNav-owdash'));
    const t = document.getElementById('stTop'); if (t) t.textContent = 'OWNER PORTAL / DASHBOARD';
    document.getElementById('staffContent').innerHTML = bdlOwnerDashHTML();
    window.scrollTo(0, 0);
    return;
  }
  if (document.body.classList.contains('bdl-p-owner') && v === 'board') v = 'owdash';   // "Back to Work Board" in the Owner portal
  return _bdlPoShow.apply(this, arguments);
};

// Each portal hides every other menu (a style sheet, so the mockup's own menu code cannot show them again).
function bdlPortalCss() {                                                     // ownerkit.js calls it again when a page is added
  let st = document.getElementById('bdlPortalCss');
  if (!st) { st = document.createElement('style'); st.id = 'bdlPortalCss'; document.head.appendChild(st); }
  st.textContent = Object.keys(BDL_PORTAL_NAV).map(p => 'body.bdl-p-' + p + ' #staffApp .side .nav' +
    BDL_PORTAL_NAV[p].map(v => ':not(#stNav-' + v + ')').join('') + '{display:none!important}').join('\n');
}
bdlPortalCss();
