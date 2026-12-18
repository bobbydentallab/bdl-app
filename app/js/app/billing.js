// Block B — Billing with real data.
// Doctor: Billing / Payment shows real invoices; the receipt is uploaded to the lab's Drive.
// Dr Bobby (lab side): "Billing & Invoices" to view receipts and Verify / Reject / Mark paid.
// Rules: whole invoices only (no partial payment); paying too much by mistake = refund in 7–14 working days.

let BDL_BILL = null;          // last answer of "billing" (doctor) or "ownerBilling" (owner)
let BDL_RC_FILE = null;       // receipt picked in the upload box: { name, type, data }

// Server invoice → the shape the screens use.
function bdlInvUi(i) {
  const cases = [...new Set((i.lines || []).map(l => l.case).filter(Boolean))];
  return {
    no: i.no, code: cases[0] || '', codes: cases, doctor: i.doctorName, clinicName: i.clinicName, amt: Number(i.total) || 0,
    issued: bdlFmt(i.issued, false), issuedAt: i.issued, age: Number(i.age) || 0, status: i.status,
    paidOn: i.paidAt ? bdlFmt(i.paidAt, false) : '', payId: i.payment || undefined, reminders: i.reminders || 0,
    dueLabel: i.due ? bdlFmt(i.due, false) : '—', lines: i.lines || []
  };
}
function bdlPayUi(p) {
  return { id: p.id, doctor: p.doctorName, invoices: p.invoices, total: p.total, received: p.total, receipt: p.hasReceipt ? 'Receipt' : '',
    hasReceipt: p.hasReceipt, ref: p.ref || '', when: bdlFmt(p.when), status: p.status, note: p.note || '' };
}

function bdlBillFill(r) {
  BDL_BILL = r;
  INVOICES.splice(0, INVOICES.length, ...r.invoices.map(bdlInvUi));
  PAYMENTS.splice(0, PAYMENTS.length, ...r.payments.map(bdlPayUi));
  r.invoices.forEach(i => { if (!DOCTORS[i.doctorName]) DOCTORS[i.doctorName] = { clinic: i.clinicName, email: '', override: false }; });
  if (r.bank) Object.assign(BANK, { name: r.bank.name || BANK.name, acc: r.bank.acc || BANK.acc, holder: r.bank.holder || BANK.holder });
  if (r.credit) BDL_CREDIT = r.credit;
  if (typeof PAY_SEL !== 'undefined') PAY_SEL.clear();
}

// Due date and credit state come from the server (the mockup's helpers only knew 2026).
dueDate = i => i.dueLabel || '—';
let BDL_CREDIT = null;
const _bdlCreditOf = creditOf;
creditOf = function (doc) {
  const c = doc === CURRENT_DOCTOR ? BDL_CREDIT : null;
  if (!c) return _bdlCreditOf(doc);
  let state = 'OK';
  if (c.reason) state = c.override ? 'Override' : 'On Hold';
  else if (c.out >= c.limit * 0.8 || c.oldestDays >= c.maxDays - 7) state = 'Warning';
  return { out: c.out, oldest: c.oldestDays, state: state, count: INVOICES.filter(i => i.doctor === doc && i.status !== 'Paid').length,
    clinic: DR_ACTIVE_CLINIC || (DOCTORS[doc] || {}).clinic, clinicOut: c.clinicOut, reason: c.reason === 'clinic' ? 'clinic' : 'doctor' };
};
const _bdlFillB = bdlFill;
bdlFill = function (me, cases) {
  _bdlFillB(me, cases);
  BDL_CREDIT = me.credit || null;
  if (me.credit) { CREDIT.maxRM = me.credit.limit; CREDIT.maxDays = me.credit.maxDays; CLINIC_LIMIT = me.credit.clinicLimit; }
};

// ---- Doctor: Billing / Payment ----
const _bdlShowBilling = showDoctorBilling;
showDoctorBilling = async function () {
  _bdlShowBilling();
  try {
    bdlBillFill(await BDL.api('billing'));
    renderDoctorBilling();
  } catch (e) { alert(e.message); }
};

// The upload box: keep the picked file (read as base64) for the API.
const _bdlSubmitReceipt = submitReceipt;
submitReceipt = function () {
  const f = document.getElementById('rcptFile');
  const file = f && f.files && f.files[0];
  if (!file) { alert('Choose the receipt photo or PDF first.'); return; }
  if (file.size > 8 * 1024 * 1024) { alert('Receipt file is too big (max 8 MB).'); return; }
  if (!INVOICES.some(i => PAY_SEL.has(i.no) && i.status === 'Unpaid')) { alert('Tick the invoices you are paying first.'); return; }
  const rd = new FileReader();
  rd.onload = () => {
    BDL_RC_FILE = { name: file.name, type: file.type || (/\.pdf$/i.test(file.name) ? 'application/pdf' : 'image/jpeg'), data: String(rd.result).split(',')[1] };
    _bdlSubmitReceipt();
  };
  rd.readAsDataURL(file);
};

// Step 2: the doctor types the amount (nothing is read from the receipt automatically).
const _bdlRc2 = rcStep2;
rcStep2 = function () {
  _bdlRc2();
  const card = document.getElementById('v32ModalCard') || document;
  const h = card.querySelector('h2'); if (h) h.textContent = 'How much did you transfer?';
  card.querySelectorAll('p.muted').forEach(p => { if (/Read automatically/.test(p.textContent)) p.textContent = 'Type the amount exactly as on the bank receipt.'; });
  card.querySelectorAll('.st-quick').forEach(x => x.remove());
};

// Step 3: paid more than due → refund (no credit / tip options).
const _bdlRc3 = rcStep3;
rcStep3 = function () {
  const d = Math.round((RC.amt - RC.due) * 100) / 100;
  if (d <= 0.009) return _bdlRc3();
  openModal(`<div class="eyebrow">STEP 3 OF 3 · MORE THAN THE INVOICES</div><h2 style="margin:4px 0">You paid ${rm(d)} more than due</h2>
    <p class="muted">Invoices: ${rm(RC.due)} · transferred: ${rm(RC.amt)}. If this was a mistake, we will refund the extra <b>${rm(d)}</b> to you within <b>7–14 working days</b>.</p>
    <div class="actions"><button class="btn" onclick="rcStep2()">Back · fix the amount</button><button class="btn primary" onclick="rcFinish(RC.sel,${d},'refund')">Confirm</button></div>`);
};

// Save: upload the receipt, invoices become "Verifying receipt" until Dr Bobby verifies.
rcFinish = async function (picks, extra, mode, less) {
  if (!BDL_RC_FILE) { alert('Choose the receipt again.'); return; }
  bdlBusy('Sending your receipt…');
  try {
    const r = await BDL.api('submitPayment', { invoices: picks, amount: RC.amt, ref: RC.ref || '', file: BDL_RC_FILE });
    bdlBillFill(r);
    BDL_RC_FILE = null;
    bdlBusy(null);
    const ex = Number(r.extra) || 0;
    openModal(`<div style="text-align:center;padding:10px"><div class="done-tick">✓</div><h2>Thank you — receipt sent</h2>
      <p class="muted">Dr Bobby will verify it against the bank statement. You get an email when it is verified.${less ? ' Invoices you did not tick stay unpaid.' : ''}</p>
      ${ex > 0 ? `<p class="muted">You paid ${rm(ex)} more than due — we will refund it within 7–14 working days.</p>` : ''}
      <button class="btn primary" onclick="closeModal();renderDoctorBilling()">Done</button></div>`);
  } catch (e) { bdlBusy(null); alert(e.message); }
};

// Invoice view with the real lines, billed to the clinic, cc the doctor.
viewInvoice = function (no) {
  const i = INVOICES.find(x => x.no === no); if (!i) return;
  const rows = i.lines.map(l => `<tr><td>${esc(l.case)}<br><small class="muted">${esc(l.desc)}</small></td><td style="text-align:right">${rm(l.amt)}</td></tr>`).join('');
  openModal(`<div class="inv" id="bdlInvPrint"><div class="dash-head"><div><img src="assets/bdl-logo-dark.png" alt="Bobby Dental Lab" style="height:46px;background:#111;padding:6px;border-radius:6px"><div class="muted" style="font-size:12px;margin-top:4px">${esc(BANK.holder)}</div></div><div style="text-align:right"><b style="font-size:18px">INVOICE</b><div class="muted">${esc(i.no)}</div></div></div>
    <div class="cd-grid" style="margin:18px 0"><div><small class="muted">BILL TO</small><br><b>${esc(i.clinicName || '')}</b><br><small>cc ${esc(i.doctor)}</small></div><div style="text-align:right"><small class="muted">ISSUED</small><br><b>${esc(i.issued)}</b><br><small class="muted">Due ${esc(i.dueLabel)}</small></div></div>
    <table class="otable"><thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="price-total"><span>Total</span><b>${rm(i.amt)}</b></div>
    <p class="muted" style="font-size:12px">Bank transfer: ${esc(BANK.name)} · ${esc(BANK.acc)} · ${esc(BANK.holder)}. Put ${esc(i.no)} in the transfer remarks. Status: ${esc(i.status)}${i.paidOn ? ' on ' + esc(i.paidOn) : ''}.</p></div>
    <div class="actions"><button class="btn" onclick="closeModal()">Close</button><button class="btn" onclick="bdlPrintInvoice()">Print / Save PDF</button></div>`);
};
function bdlPrintInvoice() {
  const el = document.getElementById('bdlInvPrint'); if (!el) return;
  const w = window.open('', '_blank'); if (!w) { alert('Allow pop-ups to print.'); return; }
  const css = [...document.querySelectorAll('link[rel=stylesheet]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join('');
  w.document.write(`<!DOCTYPE html><html><head><title>Invoice</title>${css}<style>body{background:#fff;padding:24px}</style></head><body>${el.outerHTML}<script>setTimeout(()=>print(),600)<\/script></body></html>`);
  w.document.close();
}

// ---- Dr Bobby: Billing & Invoices (lab side) ----
async function bdlOwnerBill() {
  bdlBusy('Loading invoices…');
  try {
    bdlBillFill(await BDL.api('ownerBilling'));
    bdlBusy(null);
    bdlOwnerBillDraw();
  } catch (e) { bdlBusy(null); alert(e.message); }
}
function bdlOwnerBillDraw() {
  STAFF_VIEW = 'bill';
  document.querySelectorAll('#staffApp .nav').forEach(n => n.classList.toggle('active', n.id === 'stNav-pay'));
  const top = document.getElementById('stTop'); if (top) top.textContent = 'BILLING & INVOICES';
  const ver = PAYMENTS.filter(p => p.status === 'Verifying');
  const sorted = INVOICES.slice().sort((a, b) => (INV_SORT === 'new' ? -1 : 1) * (new Date(a.issuedAt) - new Date(b.issuedAt) || a.no.localeCompare(b.no)));
  document.getElementById('staffContent').innerHTML = `<div class="eyebrow">OWNER</div><h1 style="margin:6px 0">Billing &amp; Invoices</h1>
  <div class="actions" style="justify-content:flex-start;flex-wrap:wrap;margin:4px 0 8px"><button class="btn sm primary" onclick="ACC.tab='new';staffShow('accounts')">+ Invoice (not a case)</button><button class="btn sm" onclick="ACC.tab='credit';staffShow('accounts')">🧾 Accounts</button></div>
  <p class="muted" style="margin:0 0 12px">Only you verify payments — check each receipt against the bank before you press Verify. Invoices are issued automatically when a case is dispatched.</p>
  <div class="card" style="max-width:none;border-color:${ver.length ? 'var(--gold)' : 'var(--line)'}"><h3 style="margin-top:0">Receipts to verify (${ver.length})</h3>${ver.length ? `<div style="overflow-x:auto"><table class="otable"><thead><tr><th>Uploaded</th><th>Doctor</th><th>Invoices</th><th>Transferred</th><th>Receipt</th><th></th></tr></thead><tbody>${ver.map(p => {
    const due = p.invoices.reduce((n, no) => n + ((INVOICES.find(x => x.no === no) || {}).amt || 0), 0);
    return `<tr><td>${esc(p.when)}${p.ref ? `<br><small class="muted">${esc(p.ref)}</small>` : ''}</td><td><b>${esc(p.doctor)}</b></td>
      <td>${p.invoices.map(no => `${esc(no)} · ${rm((INVOICES.find(x => x.no === no) || {}).amt || 0)}`).join('<br>')}<br><small class="muted">Due ${rm(due)}</small></td>
      <td><b style="font-size:16px">${rm(p.total)}</b>${p.note ? `<br><small style="color:#b45309">${esc(p.note)}</small>` : ''}</td>
      <td>${p.hasReceipt ? `<button class="btn sm" onclick="bdlViewReceipt('${p.id}')">📎 View</button>` : '—'}</td>
      <td style="text-align:right;white-space:nowrap"><button class="btn" onclick="bdlDecide('${p.id}','reject')">Reject</button> <button class="btn primary" onclick="bdlDecide('${p.id}','verify')">✓ Verify</button></td></tr>`;
  }).join('')}</tbody></table></div>` : '<p class="muted" style="margin:0">Nothing to verify.</p>'}</div>
  <div class="card" style="max-width:none"><div class="dash-head"><h3 style="margin:0">All invoices (${INVOICES.length})</h3><div class="mc-pills"><button class="mc-pill ${INV_SORT === 'new' ? 'on' : ''}" onclick="INV_SORT='new';bdlOwnerBillDraw()">Newest first</button><button class="mc-pill ${INV_SORT === 'old' ? 'on' : ''}" onclick="INV_SORT='old';bdlOwnerBillDraw()">Oldest first</button></div></div>
  ${INVOICES.length ? `<div style="overflow-x:auto;margin-top:10px"><table class="otable"><thead><tr><th>Issued</th><th>Invoice</th><th>Doctor · Clinic</th><th>Case</th><th>Amount</th><th>Status</th><th>Paid on</th><th></th></tr></thead><tbody>${sorted.map(i => `<tr><td>${esc(i.issued)}</td><td><a href="#" class="inv-link" onclick="viewInvoice('${i.no}');return false">${esc(i.no)}</a></td><td>${esc(i.doctor)}<br><small class="muted">${esc(i.clinicName || '')}</small></td><td>${esc(i.codes.join(', '))}</td><td><b>${rm(i.amt)}</b></td><td>${invPill(i)}</td><td>${esc(i.paidOn || '—')}</td><td style="text-align:right;white-space:nowrap">${i.status === 'Unpaid' ? `<button class="btn" onclick="bdlMarkPaid('${i.no}')">Mark paid</button> <button class="btn sm" title="Cancel invoice" onclick="accCancel('${i.no}')">✕</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No invoices yet. An invoice is made when a case is dispatched.</p>'}</div>`;
}
async function bdlDecide(id, decision) {
  let reason = '';
  if (decision === 'reject') {
    reason = prompt('Why is this receipt rejected? (the doctor sees this)', 'Amount does not match the bank');
    if (!reason) return;
  } else if (!confirm('Verify ' + id + '? Only press this after you see the money in the bank.')) return;
  bdlBusy('Saving…');
  try { bdlBillFill(await BDL.api('decidePayment', { id: id, decision: decision, reason: reason })); bdlBusy(null); bdlOwnerBillDraw(); toast(decision === 'verify' ? 'Verified · invoices paid' : 'Rejected · doctor emailed'); }
  catch (e) { bdlBusy(null); alert(e.message); }
}
async function bdlMarkPaid(no) {
  const i = INVOICES.find(x => x.no === no);
  const note = prompt('Mark ' + no + ' (' + rm(i.amt) + ') as paid without a receipt?\nOptional note (e.g. cash, seen in bank on 3 Jan):', '');
  if (note === null) return;
  bdlBusy('Saving…');
  try { bdlBillFill(await BDL.api('markPaid', { no: no, note: note })); bdlBusy(null); bdlOwnerBillDraw(); toast('Marked paid'); }
  catch (e) { bdlBusy(null); alert(e.message); }
}
async function bdlViewReceipt(id) {
  bdlBusy('Opening receipt…');
  try {
    const r = await BDL.api('receiptFile', { id: id });
    bdlBusy(null);
    const bin = atob(r.data), arr = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
    const url = URL.createObjectURL(new Blob([arr], { type: r.type }));
    openModal(`<div class="eyebrow">RECEIPT · ${esc(id)}</div>` + (/pdf/.test(r.type)
      ? `<iframe src="${url}" style="width:100%;height:70vh;border:1px solid var(--line);border-radius:8px"></iframe>`
      : `<img src="${url}" alt="Receipt" style="max-width:100%;max-height:70vh;display:block;margin:10px auto;border-radius:8px">`) +
      `<div class="actions"><a class="btn" href="${url}" download="${esc(r.name)}">Download</a><button class="btn primary" onclick="closeModal()">Close</button></div>`);
  } catch (e) { bdlBusy(null); alert(e.message); }
}

// Owner gets the "Billing & Invoices" menu on the lab side.
const _bdlLabMenusB = bdlLabMenus;
bdlLabMenus = function () {
  _bdlLabMenusB();
  const n = document.getElementById('stNav-pay');
  if (n && (BDL.me.roles || []).includes('owner')) {
    n.innerHTML = '▤ <span>Billing &amp; Invoices</span><span class="nav-badge" id="stPayBadge"></span>';
    n.setAttribute('onclick', 'bdlOwnerBill()');
    n.classList.add('bdl-owner-nav');
    n.style.display = '';
  }
};
