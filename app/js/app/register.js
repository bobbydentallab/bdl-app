// First login (one time): your details incl. MDC no → your clinic (pick, or register your own) → T&C.
const bdlReg = { step: 1, data: {}, clinics: [], pick: '', newClinic: false };

// mode 'doctorOwner' goes straight to "Register my clinic" on step 2.
function bdlRegister(me, mode) {
  bdlReg.data = { name: (me.user && me.user.name) || '', phone: '', mdc: '' };
  bdlReg.step = 1; bdlReg.pick = ''; bdlReg.newClinic = mode === 'doctorOwner';
  bdlRegDraw();
  BDL.api('clinics').then(r => { bdlReg.clinics = r.clinics; if (bdlReg.step === 2) bdlRegDraw(); }).catch(() => {});
}

function bdlRegDraw(err) {
  const d = bdlReg.data, e = err ? '<div class="err">' + esc(err) + '</div>' : '';
  const f = (id, label, val, ph, extra) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" value="${esc(val || '')}" placeholder="${ph || ''}" ${extra || ''}></div>`;
  if (bdlReg.step === 1) {
    bdlGate.show(`<div class="eyebrow">FIRST LOGIN · 1 OF 3</div><h2>Your details</h2><p class="muted">Signed in as ${esc(BDL.me.user.email)}</p>
      ${f('rgName', 'Full name (as on MDC) *', d.name, 'e.g. Dr Aisyah binti Omar')}
      ${f('rgPhone', 'Phone (WhatsApp) *', d.phone, 'e.g. 012-345 6789', 'inputmode="tel"')}
      ${f('rgMdc', 'MDC registration no *', d.mdc, 'Required to use the portal')}${e}
      <div class="gate-actions"><button class="btn" onclick="BDL.signOut()">Sign out</button><button class="btn primary" onclick="bdlRegNext()">Next →</button></div>`);
    return;
  }
  const list = bdlReg.clinics.map(c => `<button class="clinic-opt ${bdlReg.pick === c.id ? 'on' : ''}" onclick="bdlReg.pick='${c.id}';bdlReg.newClinic=false;bdlRegDraw()"><b>${esc(c.name)}</b><small>billing owner: ${esc(c.owner || '—')}</small></button>`).join('') || '<p class="muted">No clinics registered yet.</p>';
  const nc = bdlReg.data.clinic || {};
  const form = bdlReg.newClinic ? `<div class="card" style="margin-top:10px;padding:14px"><b>Register my clinic</b> <small class="muted">— you become its billing owner. Invoices go to the clinic.</small>
      ${f('ncName', 'Clinic name *', nc.name, 'e.g. Klinik Pergigian Aisyah')}
      ${f('ncShort', 'Short name (2–3 letters)', nc.short, 'e.g. KPA', 'maxlength="3"')}
      ${f('ncCompany', 'Company name (for invoices) *', nc.company, 'e.g. Aisyah Dental Sdn Bhd')}
      ${f('ncSsm', 'SSM no *', nc.ssm, 'e.g. 202301012345')}
      <div class="field"><label for="ncAddress">Clinic address (for courier) *</label><textarea id="ncAddress" rows="3">${esc(nc.address || '')}</textarea></div>
      ${f('ncPhone', 'Clinic phone *', nc.phone, '', 'inputmode="tel"')}
      ${f('ncEmail', 'Billing email (invoices go here) *', nc.billingEmail, 'accounts@…', 'inputmode="email"')}</div>` : '';
  bdlGate.show(`<div class="eyebrow">FIRST LOGIN · 2 OF 3</div><h2>Who pays for your cases?</h2><p class="muted">Choose your clinic. Invoices go to the clinic, cc you. This is set once — to change it later, contact the lab.</p>
    ${list}<button class="clinic-opt ${bdlReg.newClinic ? 'on' : ''}" onclick="bdlRegKeep();bdlReg.newClinic=true;bdlReg.pick='';bdlRegDraw()"><b>＋ Register my clinic</b><small>My clinic is not in the list and I am its owner</small></button>
    ${form}${bdlReg.pick ? '<p class="muted" style="font-size:12px">The clinic owner (or the lab) approves you before your first case.</p>' : ''}${e}
    <div class="gate-actions"><button class="btn" onclick="bdlRegKeep();bdlReg.step=1;bdlRegDraw()">← Back</button><button class="btn primary" onclick="bdlRegSave()">Register</button></div>`);
}

function bdlRegNext() {
  const v = id => document.getElementById(id).value.trim();
  bdlReg.data.name = v('rgName'); bdlReg.data.phone = v('rgPhone'); bdlReg.data.mdc = v('rgMdc');
  if (!bdlReg.data.name || !bdlReg.data.phone) return bdlRegDraw('Please fill in your name and phone.');
  if (bdlReg.data.mdc.length < 3) return bdlRegDraw('Your MDC registration number is required to use the portal.');
  bdlReg.step = 2; bdlRegDraw();
}

// keeps what was typed in the clinic form while redrawing
function bdlRegKeep() {
  if (!document.getElementById('ncName')) return;
  const v = id => document.getElementById(id).value.trim();
  bdlReg.data.clinic = { name: v('ncName'), short: v('ncShort'), company: v('ncCompany'), ssm: v('ncSsm'), address: v('ncAddress'), phone: v('ncPhone'), billingEmail: v('ncEmail') };
}

async function bdlRegSave() {
  bdlRegKeep();
  const req = { name: bdlReg.data.name, phone: bdlReg.data.phone, mdc: bdlReg.data.mdc };
  if (bdlReg.newClinic) {
    const c = bdlReg.data.clinic;
    if (['name', 'company', 'ssm', 'address', 'phone', 'billingEmail'].some(k => !c[k])) return bdlRegDraw('Please fill in every clinic field marked *.');
    req.newClinic = c;
  } else if (bdlReg.pick) req.clinicId = bdlReg.pick;
  else return bdlRegDraw('Choose your clinic, or register your own.');
  bdlGate.loading('Registering…');
  try {
    BDL.me = await BDL.api('register', req);
    await bdlLoad();
    bdlGate.hide();
    tncGate(true);              // 3 of 3: T&C (saved by the hook in boot.js)
  } catch (e) { bdlReg.step = 2; bdlRegDraw(e.message); }
}

// Clinic admin (not a doctor): registers the clinic only. The clinic's billing email = this Google account.
function bdlAdminRegister(err) {
  const nc = bdlReg.data.clinic || {}, e = err ? '<div class="err">' + esc(err) + '</div>' : '';
  const f = (id, label, val, ph, extra) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" value="${esc(val || '')}" placeholder="${ph || ''}" ${extra || ''}></div>`;
  bdlGate.show(`<div class="eyebrow">CLINIC ADMIN · ONE TIME</div><h2>Register your clinic</h2>
    <p class="muted">Invoices for every doctor of this clinic go to <b>${esc(BDL.me.user.email)}</b> (the account you signed in with).</p>
    ${f('ncName', 'Clinic name *', nc.name, 'e.g. Klinik Pergigian Aisyah')}
    ${f('ncShort', 'Short name (2–3 letters)', nc.short, 'e.g. KPA', 'maxlength="3"')}
    ${f('ncCompany', 'Company name (for invoices) *', nc.company, 'e.g. Aisyah Dental Sdn Bhd')}
    ${f('ncSsm', 'SSM no *', nc.ssm, 'e.g. 202301012345')}
    <div class="field"><label for="ncAddress">Clinic address (for courier) *</label><textarea id="ncAddress" rows="3">${esc(nc.address || '')}</textarea></div>
    ${f('ncPhone', 'Clinic phone *', nc.phone, '', 'inputmode="tel"')}${e}
    <div class="gate-actions"><button class="btn" onclick="BDL.signOut()">Sign out</button><button class="btn primary" onclick="bdlAdminSave()">Register clinic</button></div>`);
}

async function bdlAdminSave() {
  const v = id => document.getElementById(id).value.trim();
  const c = { name: v('ncName'), short: v('ncShort'), company: v('ncCompany'), ssm: v('ncSsm'), address: v('ncAddress'), phone: v('ncPhone') };
  bdlReg.data.clinic = c;
  if (['name', 'company', 'ssm', 'address', 'phone'].some(k => !c[k])) return bdlAdminRegister('Please fill in every field marked *.');
  bdlGate.loading('Registering your clinic…');
  try { BDL.me = await BDL.api('register', { as: 'admin', newClinic: c }); bdlAdminHome(); }
  catch (e) { bdlAdminRegister(e.message); }
}

// Clinic admin home (full screens come later: pay invoices for all doctors, approve doctors who join).
function bdlAdminHome() {
  const cs = BDL.me.adminClinics || [];
  bdlGate.show(`<div class="eyebrow">CLINIC ADMIN</div><h2>${esc(cs.map(c => c.name).join(', '))}</h2>
    ${cs.map(c => `<div class="card" style="padding:12px;margin-top:10px"><b>${esc(c.company || '')}</b> · SSM ${esc(c.ssm || '')}<br><small class="muted">${esc(c.address || '')} · ${esc(c.phone || '')}</small></div>`).join('')}
    ${bdlJoinCard(BDL.me.joinRequests)}
    <div class="notice" style="margin-top:12px">✓ Your clinic is registered. Doctors can now choose <b>${esc(cs.map(c => c.name).join(', '))}</b> when they first sign in.</div>
    <p class="muted" style="margin-top:12px"><b>Coming next for clinic admins:</b> invoices and payment for all your doctors, approving doctors who join your clinic, monthly statement.</p>
    <div class="gate-actions"><button class="btn" onclick="BDL.signOut()">Sign out</button><button class="btn" onclick="bdlBoot()">Refresh</button></div>`);
}

// BDL staff: the staff screens come in Phase 3.
function bdlStaffHome() {
  const st = BDL.me.staff;
  bdlGate.show(st ? `<div class="eyebrow">BDL STAFF</div><h2>Hi ${esc(st.name)}</h2><p class="muted">${esc(st.role || '')}</p>
      <div class="notice">The lab staff screens (case board, print station, clock in) are being built (Phase 3).</div>
      <div class="gate-actions"><button class="btn" onclick="BDL.signOut()">Sign out</button><span></span></div>`
    : `<div class="eyebrow">BDL STAFF</div><h2>Not registered yet</h2>
      <div class="err">${esc(BDL.me.user.email)} is not in the BDL staff list.</div>
      <p class="muted">Ask Dr Bobby to add this Gmail in the <b>Staff</b> tab (Active ✓), then tap Refresh. Or sign out and choose another account.</p>
      <div class="gate-actions"><button class="btn" onclick="localStorage.removeItem('bdl.role');BDL.signOut()">Sign out</button><button class="btn primary" onclick="bdlBoot()">Refresh</button></div>`);
}

// Doctors asking to join my clinic: shown to the clinic admin and to the clinic's owner doctor.
function bdlJoinCard(list) {
  if (!list || !list.length) return '';
  return `<div class="card" id="bdlJoinCard" style="padding:14px;margin:12px 0;border:2px solid var(--gold)"><b>Doctors asking to join your clinic</b>
    <p class="muted" style="margin:4px 0 8px;font-size:12px">Approve only doctors who work at your clinic. Their cases will be invoiced to the clinic.</p>
    ${list.map(r => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #eee;padding:8px 0">
      <div><b>${esc(r.name || '')}</b><br><small class="muted">MDC ${esc(r.mdc || '')} · ${esc(r.email || '')} · ${esc(r.phone || '')}${list.some(x => x.clinic !== r.clinic) ? ' · ' + esc(r.clinic) : ''}</small></div>
      <span style="display:flex;gap:6px"><button class="btn sm" onclick="bdlApprove('${r.doctorId}','${r.clinicId}',false)">Not ours</button><button class="btn sm primary" onclick="bdlApprove('${r.doctorId}','${r.clinicId}',true)">Approve</button></span></div>`).join('')}</div>`;
}

async function bdlApprove(doctorId, clinicId, ok) {
  if (!ok && !confirm('Refuse this doctor? They will not be able to submit cases under your clinic.')) return;
  try {
    BDL.me = await BDL.api('approveDoctor', { doctorId: doctorId, clinicId: clinicId, ok: ok });
    if (BDL.me.registered) { bdlJoinBanner(); toast(ok ? 'Doctor approved' : 'Request refused'); } else bdlAdminHome();
  } catch (e) { alert(e.message); }
}

// On the doctor dashboard: join requests to approve, or "waiting for approval" for my own request.
function bdlJoinBanner() {
  const view = document.getElementById('dashboardView');
  if (!view || !BDL.me || !BDL.me.registered) return;
  let box = document.getElementById('bdlJoinBox');
  if (!box) { box = document.createElement('div'); box.id = 'bdlJoinBox'; const b = document.getElementById('docBanner'); view.insertBefore(box, b); }
  const waiting = (BDL.me.clinics || []).filter(c => c.status === 'Pending');
  box.innerHTML = bdlJoinCard(BDL.me.joinRequests) + waiting.map(c =>
    `<div class="notice" style="margin:10px 0">⏳ Waiting for <b>${esc(c.name)}</b> to approve you (clinic admin or owner). You can look around, but cases can be submitted only after approval.</div>`).join('');
}
