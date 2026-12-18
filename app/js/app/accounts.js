// Owner: 🧾 Accounts (server: accounts.gs) — credit control + reminders, statements, invoice (not a case), quotations, SQL export.
let ACC = { tab: 'credit', d: null, people: null, lines: null, quote: null };
bdlPage({ id: 'accounts', portal: 'owner', icon: '🧾', label: 'Accounts', ownerAfter: 'pay', after: 'pay', show: async () => { await accLoad(); accDraw(); } });

async function accLoad() {
  if (ACC.tab === 'credit') ACC.d = await BDL.api('creditControl');
  if (['state', 'new', 'quotes'].includes(ACC.tab) && !ACC.people) ACC.people = await BDL.api('people');
  if (ACC.tab === 'quotes') ACC.q = await BDL.api('quotes');
}
async function accTab(t) { ACC.tab = t; const el = document.getElementById('staffContent'); el.insertAdjacentHTML('beforeend', '<div class="spin"></div>'); try { await accLoad(); } catch (e) { alert(e.message); } accDraw(); }
const accClinicOpts = () => (ACC.people ? ACC.people.clinics : []).map(c => [c.id, c.name]);
function accDraw() {
  const el = document.getElementById('staffContent'); if (STAFF_VIEW !== 'accounts') return;
  let body = '';
  if (ACC.tab === 'credit') {
    const d = ACC.d;
    body = `<div class="card" style="max-width:none"><div class="dash-head"><div><b>Automatic reminders</b><small class="muted" style="display:block">Overdue invoices get an email every few days (⚙ Settings). Checked daily at 9 am.</small></div>
        <button class="btn sm ${d.reminders ? '' : 'primary'}" onclick="bdlSave(this,'remindAuto',{on:${!d.reminders}},r=>{ACC.d=r;toast('${d.reminders ? 'Reminders off' : 'Reminders on'}');accDraw()})">${d.reminders ? 'Turn off' : 'Turn on'}</button></div></div>
      <div class="card" style="max-width:none"><div class="dash-head"><h3 style="margin:0">Overdue (${d.overdue.length}) · over ${d.days} days</h3>${d.overdue.length ? `<button class="btn sm primary" onclick="if(confirm('Email a reminder for every overdue invoice?'))bdlSave(this,'remindNow',{all:true},r=>{ACC.d=r;toast(r.sent+' reminders sent');accDraw()})">Remind all</button>` : ''}</div>
        ${d.overdue.map(i => `<div class="update-row"><div><b>${esc(i.no)} · ${bdlRM(i.total)}</b><small>${esc(i.clinicName)} · ${esc(i.doctorName)} · ${i.age} days · reminded ${i.reminders || 0}×</small></div>
          <button class="btn sm" onclick="bdlSave(this,'remindNow',{no:'${i.no}'},r=>{ACC.d=r;toast('Reminder sent');accDraw()})">Remind</button></div>`).join('') || '<p class="muted">Nothing overdue. 🎉</p>'}</div>
      <div class="card" style="max-width:none"><h3 style="margin-top:0">Clinics owing</h3>${d.clinics.map(c => `<div class="update-row"><div><b>${esc(c.name)}</b>${c.over ? ' <em class="pill overdue">Over limit</em>' : ''}${c.late ? ' <em class="pill overdue">Late</em>' : ''}
          <small>${bdlRM(c.owing)} of ${c.internal ? 'no limit (internal)' : bdlRM(c.limit)} · ${c.count} invoice${c.count === 1 ? '' : 's'} · oldest ${c.oldest} days</small></div><button class="btn sm" onclick="ACC.stClinic='${c.id}';accTab('state')">Statement</button></div>`).join('') || '<p class="muted">No clinic owes anything.</p>'}</div>
      <div class="card" style="max-width:none"><h3 style="margin-top:0">Doctors</h3>${d.doctors.map(x => `<div class="update-row"><div><b>${esc(x.name)}</b> ${x.blocked ? '<em class="pill overdue">New cases blocked</em>' : x.override ? '<em class="pill progress">Override on</em>' : ''}
          <small>${esc(x.clinic)} · ${bdlRM(x.owing)} of ${bdlRM(x.limit)} · oldest ${x.oldest} days${x.reason ? ' · reason: ' + esc({ doctor: 'doctor limit', age: 'invoice too old', clinic: 'clinic limit' }[x.reason] || x.reason) : ''}</small></div>
          <button class="btn sm" onclick="PPL.tab='doctors';staffShow('people');setTimeout(()=>pplDoc('${x.id}'),900)">Override…</button></div>`).join('') || '<p class="muted">No doctor owes anything.</p>'}</div>`;
  }
  if (ACC.tab === 'state') body = `<div class="card" style="max-width:none">${bdlField('acStC', 'Clinic / customer', ACC.stClinic || '', { options: [['', 'Choose…']].concat(accClinicOpts()) })}
      <div class="actions"><span></span><button class="btn primary" onclick="accStatement(this)">Show statement</button></div></div><div id="acStOut"></div>`;
  if (ACC.tab === 'new') {
    ACC.lines = ACC.lines || [{ desc: '', amt: '' }];
    body = `<div class="card" style="max-width:none"><p class="muted" style="margin-top:0">For things that are not a case: resin / material sale, lab setup, training. Emailed to the customer; shows in their Billing.</p>
      ${bdlField('acNC', 'Customer (clinic)', ACC.newClinic || '', { options: [['', 'Choose…']].concat(accClinicOpts()) })}<small class="muted">Not in the list? Doctors & Staff → Clinics → + Add customer.</small>
      <h4>Lines</h4>${ACC.lines.map((l, k) => `<div class="grid" style="grid-template-columns:1fr 110px 40px;align-items:end">${bdlField('acD' + k, 'What', l.desc)}${bdlField('acA' + k, 'RM', l.amt, { type: 'number' })}<button class="btn sm" onclick="accLine(${k})">🗑</button></div>`).join('')}
      <button class="btn sm" onclick="accLine(-1)">+ Line</button>
      <div class="actions"><span></span><button class="btn primary" onclick="accInvoice(this)">Make invoice</button></div></div>`;
  }
  if (ACC.tab === 'quotes') body = `<div class="actions" style="margin:0 0 8px"><small class="muted">E.g. In-house digital lab setup.</small><button class="btn primary" onclick="accQuote('')">+ New quotation</button></div>` +
    (ACC.q.quotes.map(q => `<div class="card" style="max-width:none"><div class="dash-head"><div><b>${esc(q.no)} · ${esc(q.to)}</b> <em class="pill ${q.status === 'Invoiced' ? 'ready' : 'pending'}">${esc(q.status)}</em>
      <small class="muted" style="display:block">${esc(bdlD(q.date))} · ${bdlRM(q.total)}${q.invoice ? ' · ' + esc(q.invoice) : ''}</small></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="btn sm" onclick="accQuotePrint('${q.no}')">🖨 PDF</button><button class="btn sm" onclick="accQuote('${q.no}')">✏️</button>${q.invoice ? '' : `<button class="btn sm primary" onclick="accQuoteInv('${q.no}')">Make invoice</button>`}</div></div></div>`).join('') || '<p class="muted">No quotations yet.</p>');
  if (ACC.tab === 'sql') body = `<div class="card" style="max-width:none"><p class="muted" style="margin-top:0;line-height:1.6"><span style="display:block">Monthly files for the accountant (SQL Accounting).</span><span style="display:block">Two CSV files: sales invoices and receipts.</span><span style="display:block">Account codes: ⚙ Settings → Accountant export.</span></p>
    <div class="field"><label for="acM">Month</label><input id="acM" type="month" value="${new Date().toISOString().slice(0, 7)}"></div>
    <div class="actions"><span></span><button class="btn primary" onclick="accSql(this)">⬇ Download</button></div>
    <small class="muted">Columns are a standard layout. If the accountant needs another layout, send me a sample and I will match it.</small></div>`;
  el.innerHTML = `<div class="eyebrow">OWNER PORTAL</div><h1 style="margin:6px 0">Accounts</h1>
    ${bdlTabs(ACC.tab, [['credit', 'Credit control'], ['state', 'Statements'], ['new', '+ Invoice'], ['quotes', 'Quotations'], ['sql', 'Accountant export']], 'accTab')}${body}`;
}
function accLine(k) {
  ACC.lines = ACC.lines.map((l, i) => ({ desc: bdlVal('acD' + i), amt: bdlVal('acA' + i) })); ACC.newClinic = bdlVal('acNC');
  if (k < 0) ACC.lines.push({ desc: '', amt: '' }); else ACC.lines.splice(k, 1);
  if (!ACC.lines.length) ACC.lines.push({ desc: '', amt: '' }); accDraw();
}
function accInvoice(btn) {
  const lines = ACC.lines.map((l, i) => ({ desc: bdlVal('acD' + i), amt: bdlVal('acA' + i) }));
  const tot = lines.reduce((n, l) => n + (+l.amt || 0), 0);
  if (!confirm('Make the invoice for ' + bdlRM(tot) + ' and email it?')) return;
  bdlSave(btn, 'invoiceManual', { clinic: bdlVal('acNC'), lines, quote: ACC.fromQuote || '' }, r => { bdlBillFill(r); ACC.lines = null; ACC.newClinic = ''; ACC.fromQuote = ''; toast('Invoice ' + r.made + ' made'); bdlOwnerBillDraw(); });
}
async function accCancel(no) {
  const reason = prompt('Cancel invoice ' + no + '? Reason (kept on the invoice):', ''); if (!reason) return;
  bdlBusy('Saving…');
  try { bdlBillFill(await BDL.api('invoiceCancel', { no, reason })); bdlBusy(null); bdlOwnerBillDraw(); toast('Cancelled'); } catch (e) { bdlBusy(null); alert(e.message); }
}
function accStatement(btn) {
  const id = bdlVal('acStC'); if (!id) return; ACC.stClinic = id;
  bdlSave(btn, 'statement', { clinic: id }, r => {
    ACC.st = r;
    document.getElementById('acStOut').innerHTML = `<div class="card" style="max-width:none"><div class="dash-head"><h3 style="margin:0">${esc(r.clinic.name)}</h3><b>Balance ${bdlRM(r.balance)}</b></div>
      ${r.rows.length ? `<div style="overflow-x:auto"><table class="otable"><thead><tr><th>Date</th><th>Ref</th><th>Debit</th><th>Credit</th><th>Balance</th></tr></thead><tbody>${r.rows.map(x => `<tr><td>${esc(bdlD(x.when))}</td><td>${esc(x.ref)}<br><small class="muted">${esc(x.desc)}</small></td><td>${x.debit ? bdlRM(x.debit) : ''}</td><td>${x.credit ? bdlRM(x.credit) : ''}</td><td><b>${bdlRM(x.balance)}</b></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nothing yet.</p>'}
      <div class="actions"><button class="btn" onclick="accStCsv()">⬇ CSV</button><button class="btn primary" onclick="bdlStatementPrint(ACC.st)">🖨 PDF</button></div></div>`;
  });
}
function accStCsv() { const r = ACC.st; bdlCsv('Statement ' + r.clinic.name + '.csv', [['Date', 'Ref', 'Description', 'Debit', 'Credit', 'Balance']].concat(r.rows.map(x => [bdlD(x.when), x.ref, x.desc, x.debit || '', x.credit || '', x.balance]))); }
// Printable page (Save as PDF from the print dialog).
function bdlPaper(title, inner) {
  const w = window.open('', '_blank'); if (!w) { alert('Allow pop-ups to print.'); return; }
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:13px/1.45 system-ui,Arial;color:#111;margin:28px}h1{font-size:20px;margin:0}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border-bottom:1px solid #ddd;padding:6px 4px;text-align:left}td.r,th.r{text-align:right}.top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #c9a24a;padding-bottom:10px}.muted{color:#666}img{height:54px}</style></head><body>${inner}<script>setTimeout(()=>print(),400)<\/script></body></html>`);
  w.document.close();
}
const accLabHead = (lab, title, sub) => `<div class="top"><div><img src="${location.origin + location.pathname.replace(/[^/]*$/, '')}assets/bdl-logo-light.jpg" alt=""><div><b>${esc(lab.name)}</b></div><div class="muted">${esc(lab.address || '')}${lab.phone ? ' · ' + esc(lab.phone) : ''}</div></div><div style="text-align:right"><h1>${title}</h1><div class="muted">${sub}</div></div></div>`;
function bdlStatementPrint(r) {
  bdlPaper('Statement ' + r.clinic.name, accLabHead(r.lab, 'STATEMENT', esc(new Date().toLocaleDateString('en-GB'))) +
    `<p><b>${esc(r.clinic.company || r.clinic.name)}</b><br><span class="muted">${esc(r.clinic.address)}</span></p><table><thead><tr><th>Date</th><th>Ref</th><th>Description</th><th class="r">Debit</th><th class="r">Credit</th><th class="r">Balance</th></tr></thead><tbody>${r.rows.map(x => `<tr><td>${esc(bdlD(x.when))}</td><td>${esc(x.ref)}</td><td>${esc(x.desc)}</td><td class="r">${x.debit ? x.debit.toFixed(2) : ''}</td><td class="r">${x.credit ? x.credit.toFixed(2) : ''}</td><td class="r">${x.balance.toFixed(2)}</td></tr>`).join('')}</tbody></table>
    <h3 style="text-align:right">Balance due: RM ${r.balance.toFixed(2)}</h3><p class="muted">Bank: ${esc(r.lab.bank)} · ${esc(r.lab.acc)} · ${esc(r.lab.holder)}</p>`);
}
// Quotations
const ACC_SETUP = [{ desc: 'In-house digital lab setup', amt: 3000 }, { desc: 'First session at your place', amt: 500 }];
function accQuote(no) {
  const q = (ACC.q.quotes.find(x => x.no === no)) || { to: '', attn: '', address: '', items: ACC_SETUP.slice(), note: 'Valid 30 days.' };
  ACC.qItems = q.items.map(x => Object.assign({}, x));
  const draw = () => `<div id="acQI">${ACC.qItems.map((l, k) => `<div class="grid" style="grid-template-columns:1fr 100px 40px;align-items:end">${bdlField('aqD' + k, 'Item', l.desc)}${bdlField('aqA' + k, 'RM', l.amt, { type: 'number' })}<button class="btn sm" onclick="accQLine(${k})">🗑</button></div>`).join('')}</div>`;
  ACC.qDraw = draw;
  openModal(`<div class="eyebrow">QUOTATION</div><h2 style="margin:4px 0 10px">${no || 'New quotation'}</h2>
    ${bdlField('aqT', 'To (clinic / company)', q.to)}${bdlField('aqN', 'Attn', q.attn)}${bdlField('aqAd', 'Address', q.address, { area: 1, rows: 2 })}
    <h4 style="margin:10px 0 4px">Items</h4>${draw()}<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" onclick="accQLine(-1)">+ Item</button><button class="btn sm" onclick="accQLine(-2)">+ Outside Klang Valley / East Coast RM500</button></div>
    ${bdlField('aqNo', 'Note (terms)', q.note, { area: 1, rows: 2 })}
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="accQSave('${no}',this)">Save</button></div>`);
}
function accQLine(k) {
  ACC.qItems = ACC.qItems.map((l, i) => ({ desc: bdlVal('aqD' + i), amt: bdlVal('aqA' + i) }));
  if (k === -1) ACC.qItems.push({ desc: '', amt: '' }); else if (k === -2) ACC.qItems.push({ desc: 'Outside Klang Valley / East Coast', amt: 500 }); else ACC.qItems.splice(k, 1);
  document.getElementById('acQI').outerHTML = ACC.qDraw();
}
function accQSave(no, btn) {
  const items = ACC.qItems.map((l, i) => ({ desc: bdlVal('aqD' + i), amt: bdlVal('aqA' + i) }));
  bdlSave(btn, 'quoteSave', { no, to: bdlVal('aqT'), attn: bdlVal('aqN'), address: (document.getElementById('aqAd') || {}).value, items, note: (document.getElementById('aqNo') || {}).value }, r => { ACC.q = r; closeModal(); toast('Saved'); accDraw(); });
}
function accQuotePrint(no) {
  const q = ACC.q.quotes.find(x => x.no === no), lab = ACC.q.lab;
  bdlPaper('Quotation ' + no, accLabHead(lab, 'QUOTATION', esc(no) + ' · ' + esc(bdlD(q.date))) + `<p><b>${esc(q.to)}</b>${q.attn ? '<br>Attn: ' + esc(q.attn) : ''}<br><span class="muted">${esc(q.address || '')}</span></p>
    <table><thead><tr><th>#</th><th>Item</th><th class="r">RM</th></tr></thead><tbody>${q.items.map((l, k) => `<tr><td>${k + 1}</td><td>${esc(l.desc)}</td><td class="r">${Number(l.amt).toFixed(2)}</td></tr>`).join('')}</tbody></table>
    <h3 style="text-align:right">Total: RM ${q.total.toFixed(2)}</h3>${q.note ? `<p style="white-space:pre-line">${esc(q.note)}</p>` : ''}<p class="muted">Bank: ${esc(lab.bank)} · ${esc(lab.acc)} · ${esc(lab.holder)}</p>`);
}
async function accQuoteInv(no) {
  const q = ACC.q.quotes.find(x => x.no === no);
  ACC.lines = q.items.map(x => ({ desc: x.desc, amt: x.amt })); ACC.fromQuote = no;
  const m = ACC.people.clinics.find(c => c.name.toLowerCase() === String(q.to).toLowerCase()); ACC.newClinic = m ? m.id : '';
  ACC.tab = 'new'; accDraw(); toast(m ? 'Check and make the invoice' : 'Choose the customer (add it in Doctors & Staff if new)');
}
function accSql(btn) {
  bdlSave(btn, 'sqlExport', { month: bdlVal('acM') }, r => {
    const d = x => { const t = new Date(x); return isNaN(t) ? '' : String(t.getDate()).padStart(2, '0') + '/' + String(t.getMonth() + 1).padStart(2, '0') + '/' + t.getFullYear(); };
    const sales = [['DocNo', 'DocDate', 'Code', 'CompanyName', 'Description', 'Account', 'Amount']];
    r.invoices.forEach(i => i.lines.forEach(l => sales.push([i.no, d(i.date), i.code, i.name, (l.caseId ? l.caseId + ' · ' : '') + l.desc, r.salesAcc, l.amt.toFixed(2)])));
    const rec = [['DocNo', 'DocDate', 'Code', 'CompanyName', 'Description', 'Account', 'Amount', 'Ref']];
    r.receipts.forEach(p => rec.push([p.no, d(p.date), p.code, p.name, 'Payment for ' + p.invoices, r.bankAcc, p.amt.toFixed(2), p.ref]));
    bdlCsv('BDL sales invoices ' + r.month + '.csv', sales); setTimeout(() => bdlCsv('BDL receipts ' + r.month + '.csv', rec), 600);
    toast(r.invoices.length + ' invoices · ' + r.receipts.length + ' receipts');
  });
}

// Doctor portal → Billing: the clinic's billing owner can download the clinic statement (PDF).
const _accDrBill = showDoctorBilling;
showDoctorBilling = async function () {
  await _accDrBill.apply(this, arguments);
  const own = (BDL_BILL && BDL_BILL.ownerOf) || [], host = document.getElementById('docBilling');
  if (!own.length || !host || document.getElementById('accDrSt')) return;
  const h1 = host.querySelector('h1');
  const html = `<div id="accDrSt" style="margin:4px 0 10px">${own.map(id => `<button class="btn sm" onclick="accDrStatement('${id}',this)">🧾 Statement${own.length > 1 ? ' · ' + esc(((BDL.me && BDL.me.clinics) || []).find(c => c.id === id)?.name || id) : ''} (PDF)</button>`).join(' ')}</div>`;
  if (h1) h1.insertAdjacentHTML('afterend', html); else host.insertAdjacentHTML('afterbegin', html);
};
function accDrStatement(id, btn) { bdlSave(btn, 'statement', { clinic: id }, r => bdlStatementPrint(r)); }
