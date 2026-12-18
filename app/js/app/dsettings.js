// Doctor Settings with real data: My profile · Clinic · Doctors & menus (clinic owner) · Notifications.
let DSET = { tab: 'me', clinic: null, cid: '' };
const dsOwner = () => ((BDL.me && BDL.me.clinics) || []).some(c => c.role === 'Owner' && c.status === 'Active') || ((BDL.me && BDL.me.adminClinics) || []).length > 0;

showDoctorSettings = async function (tab) {
  if (typeof tab === 'string') DSET.tab = tab;
  docNav('navSettings', 'SETTINGS'); document.getElementById('docBillingView').classList.remove('hidden');
  const el = document.getElementById('docBilling');
  const own = dsOwner();
  const tabs = [['me', 'My profile'], ['clinic', 'Clinic'], ...(own ? [['team', 'Doctors & menus']] : []), ['noti', 'This phone']];
  if (!tabs.some(t => t[0] === DSET.tab)) DSET.tab = 'me';
  el.innerHTML = `<div class="eyebrow">SETTINGS</div><h1 style="margin:6px 0">Settings</h1>${bdlTabs(DSET.tab, tabs, 'showDoctorSettings')}<div class="card" id="dsBody" style="max-width:none"><div class="spin"></div><b>Loading…</b></div>`;
  const body = document.getElementById('dsBody');
  try { body.innerHTML = await dsTab(DSET.tab, own); }
  catch (e) { body.innerHTML = '<b>Could not load.</b><p class="muted">' + esc(e.message) + '</p>'; }
};

async function dsTab(t, own) {
  const d = BDL.me.doctor || {}, home = (BDL.me.clinics || []).find(c => c.id === d.clinic) || (BDL.me.clinics || [])[0] || {};
  if (t === 'me') return `<div class="grid">${bdlField('dsN', 'Name', d.name)}${bdlField('dsP', 'Phone', d.phone, { type: 'tel' })}</div>
    <div class="grid" style="margin-top:12px">${bdlField('dsM', 'MDC no', d.mdc)}<div class="field"><label>Login (Google account)</label><input class="readonly" readonly value="${esc(d.email || '')}"></div></div>
    <p class="muted" style="margin:10px 0">Clinic: <b>${esc(home.name || '—')}</b>${home.role === 'Owner' ? ' (billing owner)' : ''}.<br>To move to another clinic, ask the lab.</p>
    <div class="actions"><span></span><button class="btn primary" onclick="bdlSave(this,'myProfileSave',{name:bdlVal('dsN'),phone:bdlVal('dsP'),mdc:bdlVal('dsM')},r=>{BDL.me=r;toast('Saved')})">Save</button></div>`;
  if (t === 'clinic') {
    if (!own) return `<p><b>${esc(home.name || '—')}</b></p><p class="muted" style="line-height:1.7">${esc(home.address || 'No address yet.')}<br>Phone: ${esc(home.phone || '—')}<br>Invoices go to: ${esc(home.billingEmail || '—')}<br>Billing owner: ${esc(home.owner || '—')}</p><p class="muted">Only the clinic owner can change these.</p>`;
    const r = await dsLoad(); const c = r.clinic;
    return `${dsPick(r)}<div class="grid"><div class="field"><label>Clinic name</label><input class="readonly" readonly value="${esc(c.name || '')}"></div>${bdlField('dcP', 'Clinic phone', c.phone, { type: 'tel' })}</div>
      ${bdlField('dcA', 'Address (cases are shipped here)', c.address, { area: 1 })}
      <div class="grid">${bdlField('dcC', 'Company name (on invoices)', c.company)}${bdlField('dcS', 'SSM no', c.ssm)}</div>
      <p class="muted" style="margin:10px 0">Invoices go to <b>${esc(c.billingEmail || '—')}</b>.<br>To change the clinic name, invoice email or billing owner, ask the lab.</p>
      <div class="actions"><span></span><button class="btn primary" onclick="bdlSave(this,'myClinicSave',{clinicId:DSET.cid,phone:bdlVal('dcP'),address:bdlVal('dcA'),company:bdlVal('dcC'),ssm:bdlVal('dcS')},r=>{DSET.clinic=r;toast('Saved')})">Save</button></div>`;
  }
  if (t === 'team') {
    const r = await dsLoad();
    return `${dsPick(r)}<p class="muted" style="margin:0 0 10px">Choose what each doctor in your clinic can see.<br>Hidden menus are greyed out for that doctor.</p>
      ${r.doctors.map(x => `<div style="border-top:1px solid #eee;padding:10px 0"><b>${esc(x.name)}</b> <small class="muted">${esc(x.email || '')} · ${esc(x.role)}${x.status !== 'Active' ? ' · ' + esc(x.status) : ''}</small>
        ${x.me ? '<small class="muted" style="display:block">You see every menu.</small>' : `<div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:6px">
          <label class="setting-row" style="margin:0"><input type="checkbox" ${x.hideBilling ? '' : 'checked'} onchange="dsMenu('${x.id}',this)" data-k="billing"> Billing & payment</label>
          <label class="setting-row" style="margin:0"><input type="checkbox" ${x.hidePrices ? '' : 'checked'} onchange="dsMenu('${x.id}',this)" data-k="prices"> Price list</label></div>`}</div>`).join('')}`;
  }
  return `<p style="margin-top:0"><b>Email</b><br><span class="muted">Case updates, invoices and messages always go to ${esc(d.email || 'your email')}.</span></p>` + bdlPhoneCard();
}
async function dsLoad() {
  if (!DSET.clinic || (DSET.cid && DSET.clinic.clinic.id !== DSET.cid)) DSET.clinic = await BDL.api('myClinic', { clinicId: DSET.cid });
  DSET.cid = DSET.clinic.clinic.id; return DSET.clinic;
}
function dsPick(r) {
  return r.clinics.length > 1 ? `<div style="margin-bottom:10px">${bdlField('dsC', 'Clinic', DSET.cid, { options: r.clinics.map(c => [c.id, c.name]) })}</div>`.replace('<select', '<select onchange="DSET.cid=this.value;DSET.clinic=null;showDoctorSettings()"') : '';
}
async function dsMenu(id, box) {
  const row = box.closest('div');
  const get = k => row.querySelector('[data-k="' + k + '"]').checked;
  box.disabled = true;
  try { DSET.clinic = await BDL.api('doctorMenus', { clinicId: DSET.cid, doctorId: id, hideBilling: !get('billing'), hidePrices: !get('prices') }); toast('Saved'); }
  catch (e) { box.checked = !box.checked; alert('Not saved: ' + e.message); }
  box.disabled = false;
}

// Menus the clinic owner (or the lab) hid for this doctor: greyed out, with a note.
const _dsSide = bdlSideExtras;
bdlSideExtras = function () {
  _dsSide.apply(this, arguments);
  const d = (BDL.me && BDL.me.doctor) || {};
  [['navBilling', d.hideBilling], ['navPrice', d.hidePrices]].forEach(([id, off]) => {
    const b = document.getElementById(id); if (!b) return;
    b.style.display = '';
    b.style.opacity = off ? '.4' : '';
    if (off && !b.dataset.dsOff) { b.dataset.dsOff = b.getAttribute('onclick') || ''; b.setAttribute('onclick', "alert('Your clinic owner manages this menu.')"); }
    if (!off && b.dataset.dsOff !== undefined) { b.setAttribute('onclick', b.dataset.dsOff); delete b.dataset.dsOff; }
  });
};
