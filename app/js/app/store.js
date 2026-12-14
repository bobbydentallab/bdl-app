// Puts real data from the BDL API into the screens' data stores (the screens come from the mockup).
// The mockup ships with demo patients and invoices; they are emptied first so only real data shows.

const BDL_DEMO_STORES = ['alignerDemoCases', 'refDemoPatients', 'CASES', 'INVOICES', 'NOTI', 'PAYMENTS', 'ANN', 'AL_BATCHES',
  'REMAKES', 'WEAR', 'ALMSG', 'TX_PLANS', 'REPLY', 'DRAFTS', 'SHIPMENTS', 'APPROVAL_LOG', 'CLINICS_REG', 'DR_CLINICS',
  'DOCTORS', 'TNC_ACC', 'DR_CREDIT', 'CLINICIAN', 'RCV', 'RFB', 'IPRD'];

function bdlWipe() {
  BDL_DEMO_STORES.forEach(name => {
    let x;
    try { x = eval(name); } catch (e) { return; }      // store not in this version of the screens
    if (Array.isArray(x)) x.splice(0);
    else if (x && typeof x === 'object') Object.keys(x).forEach(k => delete x[k]);
  });
}

// me = answer of the "me" action; cases = answer of "myCases"
function bdlFill(me, cases) {
  bdlWipe();
  const d = me.doctor, name = d.name;
  CURRENT_DOCTOR = name;
  const active = me.clinics.filter(c => c.status === 'Active');
  const home = me.clinics.find(c => c.id === d.clinic) || me.clinics[0] || {};
  const cur = active.find(c => c.name === DR_ACTIVE_CLINIC) || active.find(c => c.id === d.clinic) || active[0] || home;
  DR_ACTIVE_CLINIC = cur.name || '';
  DOCTORS[name] = { clinic: home.name || '', email: d.email, override: !!(me.credit && me.credit.override) };
  CLINICIAN[name] = name.toUpperCase();
  DR_CREDIT[name] = 0;
  TNC_ACC[name] = Object.assign({}, me.terms || {});
  DR_CLINICS[name] = active.map(c => c.name);
  me.clinics.forEach(c => CLINICS_REG.push({ name: c.name, short: c.short || (c.name || '').slice(0, 2).toUpperCase(), owner: c.owner }));

  Object.assign(DR_PROFILE, { name: name, clinic: home.name || '', address: home.address || '', phone: d.phone, gmail: d.email, email1: d.email });
  Object.assign(CLINIC, { name: home.name || '', invoiceEmail: home.billingEmail || '', phone: home.phone || '',
    addresses: [{ label: 'Main clinic', text: home.address || '', def: true }],
    doctors: [{ name: name, email: d.email, role: home.role === 'Owner' ? 'owner' : 'doctor', prices: !d.hidePrices, status: d.status }] });
  try { AS_DOC = name; SHIP_TO = 0; } catch (e) {}

  const s = me.settings || {};
  if (s.CREDIT_LIMIT_DOCTOR) CREDIT.maxRM = Number(s.CREDIT_LIMIT_DOCTOR);
  if (s.CREDIT_DAYS) CREDIT.maxDays = Number(s.CREDIT_DAYS);
  if (s.CREDIT_LIMIT_CLINIC) CLINIC_LIMIT = Number(s.CREDIT_LIMIT_CLINIC);

  // Lab bank account comes from the Sheet tab Settings (never the mockup's sample).
  Object.assign(BANK, { name: s.BANK_NAME || 'Bank details', acc: s.BANK_ACC || 'ask the lab', holder: s.BANK_HOLDER || 'Bobby Dental Lab' });

  cases.forEach(c => CASES.push(bdlUiCase(c, name)));

  const w = document.getElementById('bdlWelcome');
  if (w) w.textContent = name;
  const badge = document.getElementById('drMsgBadge');
  if (badge && typeof drThreads === 'function') badge.textContent = drThreads().reduce((a, t) => a + t.unread, 0) || '';
  const idBox = document.querySelector('#doctorApp .identity');
  if (idBox) idBox.innerHTML = '<b>' + esc(name) + '</b><small>' + esc(DR_ACTIVE_CLINIC) + '</small>';
}

const BDL_SHORT = { 'Fixed Prosthodontic': 'Fixed Prostho', 'Removable Prosthodontic': 'Removable Prostho', 'Clear Aligner': 'Clear Aligner', 'Retainer': 'Retainer', 'Others': 'Others' };

// Sheet case → the shape the screens use.
function bdlUiCase(s, doctorName) {
  const f = s.form || {};
  const log = {};
  (s.log || []).forEach(l => { log[l.action === 'Received' ? 'Delivered' : l.action] = bdlFmt(l.when); });
  if (!log['Pending Acceptance']) log['Pending Acceptance'] = bdlFmt(s.receivedAt);
  return Object.assign({}, f, {
    code: s.id, patient: s.patient, pid: f.pid || '', doctor: doctorName,
    service: f.service || BDL_SHORT[s.service] || s.service, detail: s.detail || f.detail || '', sub: s.filesFrom || f.sub || '',
    delivery: f.delivery || (s.delivery === 'Self collection' ? 'Self pickup' : s.delivery === 'Internal (PROSmile)' ? 'By hand' : 'Courier'),
    status: s.status === 'Received' ? 'Delivered' : s.status,
    due: s.due ? bdlFmt(s.due, false) : (f.due || ''), dueKind: '', fee: Number(s.fee) || 0,
    team: { D: '', P: '', F: '' }, log: log, ship: bdlShipOf(s), shipText: s.shipment || '', msgs: bdlUiMsgs(s.msgs), clinic: s.clinic,
    design: typeof bdlUiDesign === 'function' ? bdlUiDesign(s.design) : undefined
  });
}

// Server messages → the thread shape the screens use. isNew = the other side has not opened it yet.
function bdlUiMsgs(list) {
  return (list || []).map(m => ({ id: m.id, from: m.from, who: m.who, when: bdlFmt(m.when), text: m.text, isNew: !m.read }));
}

// "J&T Express JT123456" → courier + tracking; "Collected by Aminah" → collector.
function bdlShipOf(s) {
  const t = String(s.shipment || '').trim();
  if (!t) return {};
  if (/^Collected by /.test(t)) return { collector: t.replace(/^Collected by /, '') };
  let m = /^Collection ID (\S+)/.exec(t);                       // in the BDL box
  if (m) return { courier: 'BDL collection box', tracking: m[1] };
  m = /^Collection (\S+) · collected by (.+)$/.exec(t);
  if (m) return { collector: m[2] + ' (' + m[1] + ')' };
  if (/^By hand/.test(t)) return { collector: 'lab staff (by hand)' };
  const i = t.lastIndexOf(' ');
  return i > 0 ? { courier: t.slice(0, i), tracking: t.slice(i + 1) } : { tracking: t };
}
