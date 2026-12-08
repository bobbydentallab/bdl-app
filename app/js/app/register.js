// First login (one time): your details incl. MDC no → your clinic (pick, or register your own) → T&C.
const bdlReg = { step: 1, data: {}, clinics: [], pick: '', newClinic: false };

function bdlRegister(me) {
  bdlReg.data = { name: (me.user && me.user.name) || '', phone: '', mdc: '' };
  bdlReg.step = 1; bdlReg.pick = ''; bdlReg.newClinic = false;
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
