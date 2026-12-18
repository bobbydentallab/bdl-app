// Owner portal → 👥 Doctors & Staff (server: people.gs). Staff accounts, doctors (status, credit, menus, clinic), clinics.
let PPL = { data: null, tab: 'staff', q: '' };
bdlPage({ id: 'people', portal: 'owner', icon: '👥', label: 'Doctors & Staff', after: 'owdash', show: async el => {
  PPL.data = await BDL.api('people'); pplDraw();
} });

function pplTab(t) { PPL.tab = t; pplDraw(); }
function pplDraw() {
  const d = PPL.data, el = document.getElementById('staffContent'); if (!d || STAFF_VIEW !== 'people') return;
  const q = PPL.q.toLowerCase(), hit = s => !q || s.toLowerCase().includes(q);
  const pend = d.doctors.filter(x => x.status === 'Pending').length;
  let body = '';
  if (PPL.tab === 'staff') body = `<div class="actions" style="margin:0 0 10px"><small class="muted">Staff sign in with the Gmail you put here.</small><button class="btn primary" onclick="pplStaff('')">+ Add staff</button></div>
    ${d.staff.filter(s => hit(s.name + ' ' + s.email)).map(s => `<div class="card pp-card" style="max-width:none"><div class="dash-head"><div><b>${esc(s.name)}</b> <em class="pill ${s.active ? 'ready' : 'overdue'}">${s.active ? 'Active' : 'Inactive'}</em>
      <small class="muted" style="display:block">${esc(s.role || '')} · ${esc(s.email)}${s.phone ? ' · ' + esc(s.phone) : ''}</small></div><button class="btn sm" onclick="pplStaff('${s.id}')">Edit</button></div></div>`).join('') || '<p class="muted">No staff yet.</p>'}`;
  if (PPL.tab === 'doctors') body = d.doctors.filter(x => hit(x.name + ' ' + x.email + ' ' + x.clinicName)).sort((a, b) => (a.status === 'Pending' ? -1 : 0) - (b.status === 'Pending' ? -1 : 0))
    .map(x => `<div class="card pp-card" style="max-width:none"><div class="dash-head"><div><b>${esc(x.name)}</b> <em class="pill ${x.status === 'Active' ? 'ready' : x.status === 'Pending' ? 'pending' : 'overdue'}">${esc(x.status)}</em>
      <small class="muted" style="display:block">${esc(x.clinicName || 'No clinic')} · ${esc(x.email)}</small>
      <small style="display:block">${x.cases} case${x.cases === 1 ? '' : 's'} · owing ${bdlRM(x.owing)} / limit ${bdlRM(x.credit === '' ? d.defaults.doctor : x.credit)}${x.override ? ' · <b>override on</b>' : ''}${x.hideBilling ? ' · billing hidden' : ''}${x.hidePrices ? ' · prices hidden' : ''}</small></div>
      <button class="btn sm ${x.status === 'Pending' ? 'primary' : ''}" onclick="pplDoc('${x.id}')">${x.status === 'Pending' ? 'Review' : 'Edit'}</button></div></div>`).join('') || '<p class="muted">No doctors yet.</p>';
  if (PPL.tab === 'clinics') body = `<div class="actions" style="margin:0 0 10px"><small class="muted">Clinics register themselves. Add one here for a non-clinic customer (e.g. resin buyer, lab setup).</small><button class="btn primary" onclick="pplClinic('')">+ Add customer</button></div>` + d.clinics.filter(c => hit(c.name + ' ' + (c.billing || ''))).map(c => `<div class="card pp-card" style="max-width:none"><div class="dash-head"><div><b>${esc(c.name)}</b> <em class="pill ${c.status === 'Active' ? 'ready' : 'overdue'}">${esc(c.status || '')}</em>${c.internal ? ' <em class="pill">Internal</em>' : ''}
      <small class="muted" style="display:block">Owner: ${esc(c.owner || '—')} · invoices to ${esc(c.billing || '—')}</small>
      <small style="display:block">Owing ${bdlRM(c.owing)} / limit ${bdlRM(c.credit === '' ? d.defaults.clinic : c.credit)}</small></div>
      <button class="btn sm" onclick="pplClinic('${c.id}')">Edit</button></div></div>`).join('') || '<p class="muted">No clinics yet.</p>';
  el.innerHTML = `<div class="eyebrow">OWNER PORTAL</div><div class="dash-head"><div><h1 style="margin:6px 0">Doctors &amp; Staff</h1>
    <p class="muted" style="margin:0">Staff accounts, doctors and clinics.</p></div></div>
    ${bdlTabs(PPL.tab, [['staff', `🛠 Staff (${d.staff.filter(s => s.active).length})`], ['doctors', `🦷 Doctors (${d.doctors.length})${pend ? ' · ' + pend + ' new' : ''}`], ['clinics', `🏥 Clinics (${d.clinics.length})`]], 'pplTab')}
    <input class="pl-search" placeholder="Search name or email…" value="${esc(PPL.q)}" oninput="PPL.q=this.value;pplDraw();const e=document.querySelector('.pl-search');e.focus();e.setSelectionRange(e.value.length,e.value.length)">${body}`;
}
const pplDone = r => { PPL.data = r; closeModal(); toast('Saved'); pplDraw(); };

function pplStaff(id) {
  const s = PPL.data.staff.find(x => x.id === id) || { name: '', email: '', role: PPL.data.roles[0], phone: '', active: true };
  openModal(`<div class="eyebrow">STAFF</div><h2 style="margin:4px 0 10px">${id ? esc(s.name) : 'Add staff'}</h2>
    ${bdlField('psN', 'Name', s.name)}${bdlField('psE', 'Gmail (to sign in)', s.email, { type: 'email' })}
    <div class="grid">${bdlField('psR', 'Role', s.role, { options: PPL.data.roles })}${bdlField('psP', 'Phone', s.phone)}</div>
    ${bdlField('psA', 'Active (can sign in)', s.active, { check: 1 })}
    <p class="muted" style="font-size:12px">They choose 🛠 BDL staff and sign in with this Gmail.</p>
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'staffSave',{id:'${id}',name:bdlVal('psN'),email:bdlVal('psE'),role:bdlVal('psR'),phone:bdlVal('psP'),active:bdlVal('psA')},pplDone)">Save</button></div>`);
}
function pplDoc(id) {
  const x = PPL.data.doctors.find(v => v.id === id); if (!x) return;
  openModal(`<div class="eyebrow">DOCTOR</div><h2 style="margin:4px 0 4px">${esc(x.name)}</h2><p class="muted" style="margin:0 0 10px">${esc(x.email)}${x.phone ? ' · ' + esc(x.phone) : ''}${x.mdc ? ' · MDC ' + esc(x.mdc) : ''}</p>
    <div class="grid">${bdlField('pdS', 'Status', x.status, { options: PPL.data.statuses })}${bdlField('pdC', 'Clinic (pays the invoices)', x.clinic, { options: [['', '—']].concat(PPL.data.clinics.map(c => [c.id, c.name])) })}</div>
    ${bdlField('pdL', `Credit limit (RM) · empty = default ${PPL.data.defaults.doctor}`, x.credit, { type: 'number' })}
    ${bdlField('pdO', 'Override: allow new cases even when over the limit', x.override, { check: 1 })}
    ${bdlField('pdB', 'Hide Billing menu for this doctor', x.hideBilling, { check: 1 })}${bdlField('pdP', 'Hide Price list for this doctor', x.hidePrices, { check: 1 })}
    <p class="muted" style="font-size:12px">Owing now ${bdlRM(x.owing)} · ${x.cases} real case${x.cases === 1 ? '' : 's'}.</p>
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'doctorSave',{id:'${id}',status:bdlVal('pdS'),clinic:bdlVal('pdC'),credit:bdlVal('pdL'),override:bdlVal('pdO'),hideBilling:bdlVal('pdB'),hidePrices:bdlVal('pdP')},pplDone)">Save</button></div>`);
}
function pplClinic(id) {
  const c = PPL.data.clinics.find(v => v.id === id) || { name: '', short: '', status: 'Active', company: '', ssm: '', address: '', phone: '', billing: '', credit: '', internal: false };
  openModal(`<div class="eyebrow">${id ? 'CLINIC' : 'NEW CUSTOMER'}</div><h2 style="margin:4px 0 10px">${id ? esc(c.name) : 'Add customer'}</h2>
    ${bdlField('pcN', 'Clinic name', c.name)}<div class="grid">${bdlField('pcS', 'Short name', c.short)}${bdlField('pcT', 'Status', c.status, { options: PPL.data.statuses })}</div>
    <div class="grid">${bdlField('pcCo', 'Company name', c.company)}${bdlField('pcSsm', 'SSM no', c.ssm)}</div>
    ${bdlField('pcA', 'Address (box label)', c.address, { area: 1, rows: 2 })}<div class="grid">${bdlField('pcP', 'Phone', c.phone)}${bdlField('pcB', 'Billing email (invoices)', c.billing, { type: 'email' })}</div>
    ${bdlField('pcL', `Credit limit (RM) · empty = default ${PPL.data.defaults.clinic}`, c.credit, { type: 'number' })}
    ${bdlField('pcI', 'Internal clinic (PROSmile): shipping waived, no clinic quota', c.internal, { check: 1 })}
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'clinicSave',{id:'${id}',name:bdlVal('pcN'),short:bdlVal('pcS'),status:bdlVal('pcT'),company:bdlVal('pcCo'),ssm:bdlVal('pcSsm'),address:bdlVal('pcA'),phone:bdlVal('pcP'),billing:bdlVal('pcB'),credit:bdlVal('pcL'),internal:bdlVal('pcI')},pplDone)">Save</button></div>`);
}

// Doctor portal: the lab admin (or clinic owner) can hide Billing for a doctor.
const _pplSide = bdlSideExtras;
bdlSideExtras = function () {
  _pplSide.apply(this, arguments);
  const d = (BDL.me && BDL.me.doctor) || {}, nb = document.getElementById('navBilling');
  if (nb) nb.style.display = d.hideBilling ? 'none' : '';
};
