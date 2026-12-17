// Print Station (lab side, menu 🖨 Print Station). Server: print.gs (PrintQueue tab).
// Phones add print jobs (accept → job ticket, pack → box label / collection slip, case label, stock label).
// The lab PC ticks "This computer is the Print PC": it checks every 15 s and prints by itself
// (Chrome started with --kiosk-printing → no print dialog). Kinds not in Settings PRINT_AUTO wait for a tap.

BDL_LAB_NAV.push('print');
const BDL_PR = { data: null, timer: null, busy: false, last: null, err: '' };
const bdlIsPrintPC = () => localStorage.getItem('bdl.printpc') === '1';
const prE = s => esc(s == null ? '' : String(s));
const prD = d => d ? bdlFmt(d, false) : '';

// ---------- templates (black only: direct thermal) ----------
const PR_CSS = `*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff}
.pg{page-break-after:always;overflow:hidden;position:relative}.pg:last-child{page-break-after:auto}
.st{width:80mm;height:60mm;padding:3mm}.big{width:100mm;height:75mm;padding:4mm}
.rc{width:72mm;padding:2mm 1mm 6mm}
.jt{width:80mm;height:60mm;padding:2.5mm 3mm}.jt .top{display:flex;gap:2mm;align-items:flex-start}.jt .qr{margin:0}.jt .qr svg{width:17mm;height:17mm}
.jt .code{font-size:13pt;font-weight:900;line-height:1.05}.jt .r{display:flex;justify-content:space-between;gap:2mm;font-size:7.5pt;line-height:1.3;border-bottom:.2mm dashed #000}.jt .r b{text-align:right;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:48mm}
.jt .flag{margin-top:1mm;font-size:7.5pt;padding:.3mm}
.hd{display:flex;justify-content:space-between;align-items:baseline;font-size:7pt;font-weight:900;letter-spacing:.06em;border-bottom:.4mm solid #000;padding-bottom:1mm}
.cap{font-size:6pt;font-weight:700;letter-spacing:.06em;margin-top:1.5mm}
.l1{font-size:15pt;font-weight:900;line-height:1.05;overflow-wrap:anywhere}
.l2{font-size:9pt;font-weight:700}.sm{font-size:7pt;line-height:1.3}
.row{display:flex;justify-content:space-between;gap:2mm;font-size:9pt;padding:.8mm 0;border-bottom:.2mm dashed #000}.row span{font-weight:400}.row b{text-align:right}
.flag{margin-top:2mm;border:.6mm solid #000;text-align:center;font-weight:900;font-size:10pt;padding:1mm}
.qr{display:flex;justify-content:center;margin:2mm 0}.qr svg{width:26mm;height:26mm}
.colid{font-size:30pt;font-weight:900;text-align:center;background:#000;color:#fff;border-radius:2mm;margin:1.5mm 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.logo{display:block;margin:0 auto 1mm;max-width:46mm;filter:grayscale(1) contrast(1.6)}
.sl{display:flex;flex-direction:column;justify-content:center;text-align:center;height:100%}
.sl .n{font-size:17pt;font-weight:900;letter-spacing:.02em}.sl .s{font-size:8pt;margin-top:.5mm}
.sl .e{font-size:13pt;margin-top:2mm}.sl .w{font-size:12pt;font-weight:700}
.sl .t{font-size:5.6pt;line-height:1.25;margin-top:1mm}.sl .wa{display:flex;gap:1.5mm;align-items:center;text-align:left;font-size:5.6pt;line-height:1.25;margin-top:1mm}
.sl .wa i{font-style:normal;font-size:13pt;line-height:1}`;
const PR_SIZE = { st: '80mm 60mm', jt: '80mm 60mm', big: '100mm 75mm', rc: null };   // job ticket paper: 80 × 60 mm   // receipt: the driver's paper setting
const prQR = (t, px) => typeof qrMini === 'function' ? qrMini(t, px || 98) : '';

function prJob(j, lab) {
  const c = j.c || {}, s = j.s || {}, l = j.l || {};
  if (j.kind === 'Job ticket') return ['jt', `<div class="top"><div class="qr">${prQR(c.code, 64)}</div><div style="flex:1;min-width:0">
    <div class="code">${prE(c.code)}</div><div style="font-size:9pt;font-weight:700;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${prE(c.patient)}</div>
    <div class="sm">${prE(c.doctor)} · ${prE(c.clinic)}</div></div></div>
    <div class="r"><span>Service</span><b>${prE(c.service)}</b></div>
    <div class="sm" style="max-height:7mm;overflow:hidden">${prE(c.detail)}</div>
    <div class="r"><span>Due</span><b>${prE(prD(c.due) || '—')}</b></div><div class="r"><span>Return</span><b>${prE(c.delivery === 'Internal (PROSmile)' ? 'By hand' : c.delivery)}</b></div>
    ${c.urgent ? `<div class="flag">URGENT · BY ${prE(prD(c.urgent))}</div>` : c.design ? '<div class="flag">DESIGN APPROVAL REQUIRED</div>' : ''}`];
  if (j.kind === 'Case label') return ['big', `<div style="display:flex;flex-direction:column;height:100%;text-align:center">
    <div class="cap" style="margin:0">NAME</div><div class="l1">${prE(String(c.patient || '').toUpperCase())}</div>
    <div class="cap">CLINICIAN</div><div class="l2">${prE(String(c.doctor || '').toUpperCase())}</div>
    <div class="cap">ITEM</div><div class="l2">${prE(String(c.detail || c.service || '').split(' · ').slice(0, 2).join(' · ').toUpperCase())}</div>
    <div class="cap">DATE</div><div class="l2">${prE(prD(new Date()).toUpperCase())}</div>
    <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end"><img src="assets/bdl-logo-thermal.png" style="height:14mm;filter:grayscale(1) contrast(1.6)" alt=""><span class="sm">${prE(c.code)}</span></div></div>`];
  if (j.kind === 'Box label') return ['st', `<div class="hd"><span>BOBBY DENTAL LAB</span><span>${prE(s.id)} · ${(s.cases || []).length} case${(s.cases || []).length === 1 ? '' : 's'}</span></div>
    <div class="cap">TO</div><div class="l1" style="font-size:12pt">${prE(s.clinic)}</div><div class="l2">${prE(s.doctor)}</div>
    <div class="sm">${prE(s.address)}</div><div class="l2">${prE(s.clinicPhone || s.phone)}</div>
    <div class="cap">FROM</div><div class="sm"><b>${prE(lab.name)}</b> ${prE(lab.address)} ${prE(lab.phone)}</div>
    <div class="sm" style="margin-top:1mm">${(s.cases || []).map(x => prE(x.code + ' ' + x.patient)).join(' · ')}</div>`];
  if (j.kind === 'Collection slip') return ['st', `<div class="hd"><span>BOBBY DENTAL LAB</span><span>SELF COLLECTION</span></div>
    <div class="colid">${prE(s.colId)}</div><div class="l2" style="text-align:center">${prE(s.doctor)} · ${prE(s.clinic)}</div>
    <div class="sm" style="text-align:center;margin-top:1mm">${(s.cases || []).map(x => prE(x.code + ' ' + x.patient)).join('<br>')}</div>
    <div class="sm" style="text-align:center;margin-top:1mm">Collect from the BDL box · show this Collection ID</div>`];
  if (j.kind === 'Stock label') return ['st', `<div class="sl"><div class="n">${prE(l.name)}</div><div class="s">${prE(l.subtitle)}</div>
    ${l.exp ? `<div class="e">EXP : ${prE(l.exp)}</div>` : ''}<div class="w">${prE(l.net)}</div><div class="t">${prE(l.storage)}</div>
    ${l.warning ? `<div class="wa"><i>⚠</i><span>${prE(l.warning)}</span></div>` : ''}</div>`];
  if (j.kind === 'Courier list') { const list = (j.data || {}).list || [];
    return ['rc', `<img class="logo" src="assets/bdl-logo-thermal.png" alt=""><div class="l2" style="text-align:center">COURIER PICKUP · ${prE(prD(new Date()))}</div>
    ${list.map(x => `<div class="row"><span>${prE(x.id)} · ${prE(x.doctor)}<br>${prE(x.clinic)}</span><b>${x.cases} case${x.cases === 1 ? '' : 's'}</b></div>`).join('') || '<div class="sm">Nothing packed.</div>'}
    <div class="row"><span>Parcels</span><b>${list.length}</b></div><div class="sm" style="margin-top:4mm">Courier sign: ____________________</div>`]; }
  const big = (j.data || {}).size === 'receipt';
  return [big ? 'jt' : 'st', `<div class="hd"><span>BOBBY DENTAL LAB</span><span>TEST</span></div><div class="l1" style="margin-top:3mm">Test print</div>
    <div class="sm">${big ? 'Receipt printer (job tickets)' : 'Label printer 80 × 60 mm'} · ${prE(new Date().toLocaleString())}</div><div class="qr">${prQR('BDL TEST')}</div>`];
}

// One print = one hidden iframe. Resolves after the print call returns (kiosk printing: no dialog).
function bdlPrintJobs(jobs, lab) {
  const groups = {};
  jobs.forEach(j => { const [sz, html] = prJob(j, lab || {}); (groups[sz] = groups[sz] || []).push(...Array(j.copies || 1).fill(`<div class="pg ${sz}">${html}</div>`)); });
  return Object.keys(groups).reduce((p, sz) => p.then(() => new Promise(done => {
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(f);
    const page = PR_SIZE[sz] ? `@page{size:${PR_SIZE[sz]};margin:0}` : '@page{margin:0}';
    f.srcdoc = `<!DOCTYPE html><html><head><base href="${location.href.replace(/[^/]*$/, '')}"><style>${PR_CSS}${page}</style></head><body>${groups[sz].join('')}</body></html>`;
    f.onload = () => setTimeout(() => {
      try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { BDL_PR.err = e.message; }
      setTimeout(() => { f.remove(); done(); }, 800);
    }, 400);                                                     // logo image loads
  })), Promise.resolve());
}

// ---------- the Print Station screen ----------
async function bdlPrLoad(auto) {
  if (BDL_PR.busy) return;
  BDL_PR.busy = true;
  try {
    const r = await BDL.api('printQueue');
    BDL_PR.data = r; BDL_PR.last = new Date(); BDL_PR.err = '';
    if (auto && bdlIsPrintPC()) {
      const go = r.queued.filter(j => r.auto.includes(j.kind) || j.kind === 'Test');   // a test sent from a phone prints by itself too
      if (go.length) { await bdlPrintJobs(go, r.lab); await BDL.api('printDone', { ids: go.map(j => j.id) }); r.queued = r.queued.filter(j => !go.includes(j)); r.recent.unshift(...go); }
    }
  } catch (e) { BDL_PR.err = e.message; }
  BDL_PR.busy = false;
  if (STAFF_VIEW === 'print' && document.getElementById('prBox')) document.getElementById('staffContent').innerHTML = printStationHTML();
}
function bdlPrTick() {
  clearInterval(BDL_PR.timer);
  BDL_PR.timer = setInterval(() => {
    if (STAFF_VIEW !== 'print' || !document.body.classList.contains('bdl-lab')) return;
    if (document.hidden && !bdlIsPrintPC()) return;
    bdlPrLoad(true);
  }, 15000);
}
async function bdlPrNow(id, fromRecent) {
  const r = BDL_PR.data; if (!r) return;
  const j = (fromRecent ? r.recent : r.queued).find(x => x.id === id); if (!j) return;
  await bdlPrintJobs([j], r.lab);
  if (!fromRecent) { await BDL.api('printDone', { ids: [id] }).catch(() => {}); }
  toast('Sent to the printer'); bdlPrLoad(false);
}
async function bdlPrAll() {
  const r = BDL_PR.data; if (!r || !r.queued.length) return;
  const q = r.queued.slice();
  await bdlPrintJobs(q, r.lab); await BDL.api('printDone', { ids: q.map(j => j.id) }).catch(() => {});
  toast(q.length + ' printed'); bdlPrLoad(false);
}
async function bdlPrAdd(body, label) {
  bdlBusy('Sending…');
  try {
    await BDL.api('printAdd', body);
    bdlBusy(null);
    toast(bdlIsPrintPC() ? label + ' added' : label + ' sent to the Print PC');
    await bdlPrLoad(false);
    if (bdlIsPrintPC()) { const j = BDL_PR.data.queued.find(x => x.kind === body.kind); if (j) bdlPrNow(j.id); }
  } catch (e) { bdlBusy(null); alert(e.message); }
}
function bdlPrStock() {
  const v = k => (document.getElementById(k) || {}).value || '';
  if (!v('prSl')) { warnBox(['Choose a label.']); return; }
  bdlPrAdd({ kind: 'Stock label', ref: v('prSl'), exp: v('prExp').replace(/-/g, '/'), copies: Number(v('prQty')) || 1 }, 'Stock label');
}
function bdlPrSetPC(on) { localStorage.setItem('bdl.printpc', on ? '1' : '0'); toast(on ? 'This computer prints by itself now' : 'Auto print off on this device'); staffShow('print'); }

printStationHTML = function () {
  const r = BDL_PR.data;
  if (!r) { setTimeout(() => bdlPrLoad(true), 50); return '<div id="prBox"><p class="muted">Loading the print queue…</p></div>'; }
  const pc = bdlIsPrintPC();
  const row = (j, recent) => `<tr><td>${prE(bdlFmt(recent ? j.printedAt || j.at : j.at))}</td><td>${prE(j.kind)}${j.copies > 1 ? ' ×' + j.copies : ''}</td>
    <td>${prE(j.ref)}${j.l ? '<br><small>' + prE(j.l.name) + '</small>' : ''}</td><td>${prE(j.by)}</td>
    <td style="text-align:right"><button class="btn sm ${recent ? '' : 'primary'}" onclick="bdlPrNow('${j.id}',${recent})">${recent ? 'Reprint' : 'Print'}</button></td></tr>`;
  return `<div id="prBox"><div class="eyebrow">STAFF PORTAL · LAB PC</div><div class="dash-head"><div><h1 style="margin:6px 0">Print Station</h1>
    <p class="muted" style="margin:0;line-height:1.6"><span style="display:block">Job tickets print by themselves on the Print PC.</span><span style="display:block">Labels and slips wait here: tap Print.</span></p></div>
    <em class="pill ${BDL_PR.err ? 'overdue' : 'ready'}">${BDL_PR.err ? '⚠ ' + prE(BDL_PR.err) : '● Checked ' + prE(BDL_PR.last ? BDL_PR.last.toLocaleTimeString() : '')}</em></div>
  <label class="setting-row" style="margin:12px 0;border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;gap:10px;align-items:center">
    <input type="checkbox" ${pc ? 'checked' : ''} onchange="bdlPrSetPC(this.checked)" style="width:20px;height:20px">
    <span><b>This computer is the Print PC</b><small class="muted" style="display:block">Checks every 15 s and prints ${prE(r.auto.join(', ') || 'nothing')} by itself.</small></span></label>
  <div class="card" style="max-width:none"><div class="dash-head"><h3 style="margin:0">Waiting to print (${r.queued.length})</h3>${r.queued.length > 1 ? '<button class="btn sm primary" onclick="bdlPrAll()">Print all</button>' : ''}</div>
    ${r.queued.length ? `<table class="otable"><tbody>${r.queued.map(j => row(j, false)).join('')}</tbody></table>` : '<p class="muted">Nothing waiting.</p>'}</div>
  <div class="card" style="max-width:none"><h3 style="margin-top:0">🏷 Stock label · 80 × 60 mm</h3>
    <div class="grid3"><div class="field"><label>Label</label><select id="prSl">${r.labels.map(l => `<option value="${prE(l.id)}">${prE(l.name)}${l.subtitle ? ' · ' + prE(l.subtitle) : ''} · ${prE(l.net)}</option>`).join('')}</select></div>
    <div class="field"><label>EXP date</label><input id="prExp" type="date"></div><div class="field"><label>How many</label><input id="prQty" type="number" min="1" max="50" value="1"></div></div>
    <div class="actions"><small class="muted">Wording comes from the StockLabels tab in the Sheet.</small><button class="btn primary" onclick="bdlPrStock()">Print stock label</button></div></div>
  <div class="card" style="max-width:none"><h3 style="margin-top:0">Other</h3><div class="actions" style="justify-content:flex-start;flex-wrap:wrap">
    <button class="btn" onclick="bdlPrAdd({kind:'Courier list'},'Courier list')">🚚 Today's courier list</button>
    <button class="btn" onclick="bdlPrAdd({kind:'Test',size:'label'},'Test label')">Test label printer</button>
    <button class="btn" onclick="bdlPrAdd({kind:'Test',size:'receipt'},'Test ticket')">Test receipt printer</button></div></div>
  <div class="card" style="max-width:none"><h3 style="margin-top:0">Printed recently</h3>${r.recent.length ? `<table class="otable"><tbody>${r.recent.slice(0, 15).map(j => row(j, true)).join('')}</tbody></table>` : '<p class="muted">None yet.</p>'}</div>
  <details class="card" style="max-width:none"><summary><b>One-time setup on the lab PC</b></summary><ol style="font-size:13px;line-height:1.6">
    <li>Make a Chrome shortcut with <code>--kiosk-printing</code> at the end of Target, so it prints without the dialog.</li>
    <li>Set the receipt printer as the Windows default printer (job tickets print by themselves).</li>
    <li>Sign in, open 🖨 Print Station, tick "This computer is the Print PC" and leave it open.</li>
    <li>Labels (80 × 60 mm) and slips: tap Print and choose the label printer once; Chrome remembers it.</li></ol>
    <small class="muted">If the PC is off, jobs wait here and print when it is back.</small></details></div>`;
};

const _bdlPrShow = staffShow;
staffShow = function (v) {                                  // the mockup moved printing to a separate app: draw it here
  if (v !== 'print' || !document.body.classList.contains('bdl-lab')) return _bdlPrShow.apply(this, arguments);
  STAFF_VIEW = 'print';
  document.querySelectorAll('#staffApp .nav').forEach(n => n.classList.toggle('active', n.id === 'stNav-print'));
  const t = document.getElementById('stTop'); if (t) t.textContent = 'STAFF PORTAL / PRINT STATION';
  document.getElementById('staffContent').innerHTML = printStationHTML();
  window.scrollTo(0, 0);
  bdlPrTick();
};
// Menu button (the mockup's lab menu has none any more).
const _bdlPrMenus = bdlLabMenus;
bdlLabMenus = function () {
  const ship = document.getElementById('stNav-ship');
  let pb = document.getElementById('stNav-print');                     // the mockup has a hidden one: show it after Shipments
  if (!pb && ship) { ship.insertAdjacentHTML('afterend', '<button class="nav" id="stNav-print" onclick="staffShow(\'print\')">🖨 <span>Print Station</span></button>'); pb = document.getElementById('stNav-print'); }
  if (pb) { pb.classList.remove('hidden-nav'); if (ship && ship.nextElementSibling !== pb) ship.after(pb); }
  return _bdlPrMenus.apply(this, arguments);
};
// The Print PC opens straight on the Print Station.
const _bdlPrStart = bdlLabStart;
bdlLabStart = async function () {
  await _bdlPrStart.apply(this, arguments);
  if (bdlIsPrintPC() && !localStorage.getItem('bdl.open')) staffShow('print');
};

// Case page "Print label": goes to the Print PC queue (the label printer is there).
printLabel = function (code) {
  const c = findCase(code); if (!c) return;
  bdlPrAdd({ kind: 'Case label', ref: code }, 'Case label').then(() => { c.label = true; if (document.getElementById('staffCaseDetail')) renderCaseDetail('staffCaseDetail', code, 'staff'); });
};
