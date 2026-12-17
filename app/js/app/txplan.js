// Clear aligner Tx plan screens (mockup V77).
// Planner portal: lab side, owner only ("Tx Plan" menu). Doctor: a "Treatment plan" card on his aligner case page.
// The visit schedule is set by the planner only; the doctor approves or asks for a revision (no limit).

const TXP = { list: [], cur: null, plan: null, arch: null, prev: null, t1: 0, t2: 0, busy: false };
const TX_STEPS = ['Records in', 'Planning', 'Sent to Dr', 'Approved', 'STL sent'];

(function () {
  const s = document.createElement('style');
  s.textContent = `
.tx-train{display:flex;gap:2px;margin:8px 0 2px}.tx-train span{flex:1;text-align:center;font-size:10px;font-weight:700;padding:5px 2px;background:#ececec;color:#888}
.tx-train span:first-child{border-radius:8px 0 0 8px}.tx-train span:last-child{border-radius:0 8px 8px 0}.tx-train .past{background:#111;color:#fff}.tx-train .cur{background:#C9A13A;color:#111}
.tx-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;margin:10px 0;padding:12px;max-width:760px}.tx-card.gold{border:1.5px solid #C9A13A}.tx-card.red{border-color:#e7b9b0;background:#fdf3f0}
.tx-card h3{margin:0 0 8px;font-size:15px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tx-n{width:24px;height:24px;border-radius:50%;background:#C9A13A;display:inline-grid;place-items:center;font-weight:800;font-size:13px;flex:none}
.tx-mut{color:#6b7280;font-size:12px}.tx-row{display:block}
.tx-l{display:block;font-size:12px;font-weight:700;color:#444;margin:8px 0 3px}
.tx-card input,.tx-card select,.tx-card textarea{font:inherit;border:1px solid #cfd3da;border-radius:10px;padding:8px 9px;width:100%;background:#fff;box-sizing:border-box}
.tx-g3{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.tx-ipr{display:grid;grid-template-columns:1.4fr .8fr .9fr 24px;gap:5px;align-items:center;margin:4px 0}.tx-ipr input,.tx-ipr select{padding:7px}
.tx-x{border:0;background:none;color:#b3261e;font-weight:800;cursor:pointer;font-size:15px}
.tx-up{display:block;border:2px dashed #cfd3da;border-radius:12px;padding:12px;text-align:center;cursor:pointer;background:#fff}.tx-up.done{border-color:#2e8b57;background:#f0faf3}
.tx-up input{display:none}
.tx-vis{border:1px solid #e5e7eb;border-radius:12px;padding:8px;margin:8px 0;background:#fafaf8}
.tx-vh{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.tx-vh input{width:64px;padding:6px}
.tx-vis ul{margin:6px 0 0;padding-left:18px;font-size:13px}
.tx-pdf{background:#9aa0a6;border-radius:12px;padding:8px;min-height:120px;color:#fff;font-size:12px}
.tx-list{display:grid;gap:8px;max-width:760px}.tx-item{display:flex;justify-content:space-between;gap:8px;align-items:center;text-align:left;background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:12px;cursor:pointer;font:inherit}
.tx-pill{display:inline-block;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:800;background:#eee;white-space:nowrap}
.tx-pill.p1{background:#fff1cc;color:#7a5a00}.tx-pill.p2{background:#e7eefc;color:#1d4b9b}.tx-pill.p3{background:#dff3e6;color:#1d6b3a}.tx-pill.p4{background:#111;color:#fff}
.tx-log{list-style:none;margin:6px 0 0;padding:0}.tx-log li{border-left:3px solid #C9A13A;padding:3px 0 6px 10px;margin:0 0 4px;font-size:12.5px}.tx-log small{display:block;color:#6b7280}
.tx-video{width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#111}
.tx-bar{height:6px;background:#eee;border-radius:3px;overflow:hidden;margin-top:6px}.tx-bar i{display:block;height:100%;background:#C9A13A;width:0}`;
  document.head.appendChild(s);
})();

const txTrain = st => `<div class="tx-train">${TX_STEPS.map((s, k) => { const i = TX_STEPS.indexOf(st); return `<span class="${k < i ? 'past' : k === i ? 'cur' : ''}">${s}</span>`; }).join('')}</div>`;
const txPill = st => `<span class="tx-pill p${TX_STEPS.indexOf(st)}">${esc(st)}</span>`;
const txWhen = d => { if (!d) return ''; const x = new Date(d); return isNaN(x) ? '' : bdlFmt(x); };
const txLog = log => `<ul class="tx-log">${(log || []).slice().reverse().map(l => `<li><small>${esc(txWhen(l.when))} · ${esc(l.by || '')}${l.version ? ' · ' + esc(l.version) : ''}</small>${esc(l.action)}${l.note ? '<br>' + esc(l.note) : ''}</li>`).join('') || '<li>No activity yet.</li>'}</ul>`;

// Planner upload: the file goes straight into the case folder (same pieces as the case form).
async function txUpload(caseId, file, name, barId) {
  const { uploadUrl } = await BDL.api('planUpload', { caseId: caseId, fileName: name, fileSize: file.size });
  let start = 0;
  while (start < file.size) {
    const end = Math.min(start + BDL_CHUNK, file.size);
    for (let tries = 1; ; tries++) {
      try { await bdlPutChunk(uploadUrl, file, start, end, sent => { const b = document.getElementById(barId); if (b) b.style.width = (100 * sent / file.size).toFixed(0) + '%'; }); break; }
      catch (e) { if (tries >= 4) throw e; await new Promise(r => setTimeout(r, 2000 * tries)); }
    }
    start = end;
  }
}

// ================= Planner portal (lab side) =================
function txNav() {
  if (!(BDL.lab && BDL.lab.me && BDL.lab.me.isOwner) || document.getElementById('stNav-txplan')) return;
  const board = document.getElementById('stNav-board'); if (!board) return;
  if (BDL_LAB_NAV.indexOf('txplan') < 0) BDL_LAB_NAV.push('txplan');
  board.insertAdjacentHTML('afterend', '<button class="nav bdl-owner-nav" id="stNav-txplan" onclick="bdlTxList()">📐 <span>Tx Plan</span></button>');
}
const _txLabMenus = bdlLabMenus;
bdlLabMenus = function () { txNav(); return _txLabMenus.apply(this, arguments); };

function txScreen(html, title) {
  document.querySelectorAll('#staffApp .nav').forEach(n => n.classList.toggle('active', n.id === 'stNav-txplan'));
  const top = document.getElementById('stTop'); if (top) top.textContent = 'PLANNER PORTAL / ' + title;
  const box = document.getElementById('staffContent'); box.innerHTML = html; window.scrollTo(0, 0);
  if (typeof closeSide === 'function') try { closeSide(); } catch (e) {}
}

async function bdlTxList() {
  txScreen('<p class="tx-mut">Loading Tx plans…</p>', 'TX PLAN');
  try { TXP.list = (await BDL.api('plannerList')).plans; } catch (e) { return txScreen('<p>' + esc(e.message) + '</p>', 'TX PLAN'); }
  const todo = TXP.list.filter(p => ['Records in', 'Planning', 'Approved'].indexOf(p.status) >= 0).length;
  txScreen(`<div class="eyebrow">PLANNER PORTAL</div><h1 style="margin:6px 0">My Tx Plans</h1>
    <p class="tx-mut" style="margin-top:0">${todo} need your action.<br>${TXP.list.filter(p => p.status === 'Sent to Dr').length} waiting for the doctor.</p>
    <div class="tx-list">${TXP.list.map(p => `<button class="tx-item" onclick="bdlTxOpen('${esc(p.caseId)}')"><span><b>${esc(p.patient)}</b><br><small class="tx-mut">${esc(p.caseId)} · ${esc(p.doctor)} · ${esc(p.clinic)}</small>${p.note && p.status === 'Planning' ? '<br><small style="color:#9b2c20">Revision asked</small>' : ''}</span><span>${txPill(p.status)}${p.version ? `<br><small class="tx-mut">v${p.version}</small>` : ''}</span></button>`).join('') || '<p class="tx-mut">No clear aligner cases yet.</p>'}</div>`, 'TX PLAN');
}

async function bdlTxOpen(caseId) {
  txScreen('<p class="tx-mut">Opening…</p>', 'TX PLAN');
  try {
    const r = await BDL.api('planGet', { caseId: caseId });
    TXP.cur = r; TXP.arch = null;
    TXP.plan = r.plan || { U: (r.last && r.last.U) || 0, L: (r.last && r.last.L) || 0, days: 7, max: 6, nv: +r.iprVisitsHint || 3, ipr: [], visits: [], video: '', arch: '', extra: '' };
    TXP.prev = r.last && r.status !== 'Sent to Dr' ? r.last : (r.sent && r.sent.length > 1 ? r.sent[r.sent.length - 2] : null);
    if (TXP.plan.arch) { try { TXP.arch = TX.b64((await BDL.api('planFile', { caseId: caseId, name: TXP.plan.arch })).data); } catch (e) { TXP.arch = null; } }
  } catch (e) { return txScreen('<p>' + esc(e.message) + '</p>', 'TX PLAN'); }
  txDraw();
}

const txEdit = () => TXP.cur && ['Records in', 'Planning'].indexOf(TXP.cur.status) >= 0;
function txDraw() {
  const r = TXP.cur, p = TXP.plan, ed = txEdit(), dis = ed ? '' : 'disabled', nv = (r.version || 0) + (ed ? 1 : 0);
  let h = `<button class="btn" onclick="bdlTxList()">← All Tx plans</button>
  <div class="tx-card"><div class="eyebrow">${esc(r.caseId)} · ${esc(r.clinic)}</div><h2 style="margin:4px 0">${esc(r.patient)} · ${esc(r.doctor)}</h2>${txTrain(r.status)}</div>
  <div class="tx-card"><h3>Records ${txPill(r.status)}</h3>
    <span class="tx-row">${esc(r.filesFrom || 'Files in the case folder')} · <a href="${esc(r.folder)}" target="_blank" rel="noopener">open folder ↗</a></span>
    ${r.detail ? `<span class="tx-row tx-mut">${esc(r.detail)}</span>` : ''}${r.notes ? `<span class="tx-row tx-mut">Notes: ${esc(r.notes)}</span>` : ''}
    ${r.iprVisitsHint ? `<span class="tx-row tx-mut">${esc(r.doctor)} prefers <b>${esc(r.iprVisitsHint)} IPR visits</b> (hint only).</span>` : ''}</div>`;
  if (r.status === 'Planning' && r.note) h += `<div class="tx-card red"><h3>Revision asked by ${esc(r.doctor)}</h3><div>“${esc(r.note)}”</div><div class="tx-mut">Change the plan below, then send version ${nv}.</div></div>`;
  if (r.status === 'Sent to Dr') h += `<div class="tx-card gold"><h3>Waiting for ${esc(r.doctor)}</h3><div>Version ${r.version} sent ${esc(txWhen(r.last && r.last.at))}.</div><div class="tx-mut">The doctor got an email.<br>Nothing can be changed until the doctor answers.</div></div>`;
  if (r.status === 'Approved') h += `<div class="tx-card gold"><h3>✓ Approved by ${esc(r.doctor)}</h3><div>${r.invoice ? 'Invoice ' + esc(r.invoice) + ' (Tx plan) issued.' : 'No invoice (fee is 0).'}</div><div class="tx-mut">Next: upload the STL files, then send them to production.</div>
    <label class="tx-up" id="txStlUp">⬆ Tap to upload STL files (Upper + Lower)<input type="file" multiple accept=".stl,.zip" onchange="txStl(this)"></label><div class="tx-bar"><i id="txStlBar"></i></div><div id="txStlList" class="tx-mut"></div>
    <button class="btn primary" style="width:100%;margin-top:10px" onclick="txStlSent()">✓ STL sent — start production</button></div>`;
  if (r.status === 'STL sent') h += `<div class="tx-card gold"><h3>✓ STL sent — in production</h3><div class="tx-mut">Production batches come in the next block.</div></div>`;
  h += `<div class="tx-card ${ed ? 'gold' : ''}"><h3><span class="tx-n">1</span>Plan from ArchForm</h3>
    ${ed ? `<label class="tx-up ${p.arch ? 'done' : ''}">${p.arch ? '✓ ' + esc(p.arch) + '<br><small class="tx-mut">Tap to replace</small>' : '⬆ Tap to add the ArchForm IPR report (PDF)<br><small class="tx-mut">The sets and IPR fill in by themselves</small>'}<input type="file" accept="application/pdf,.pdf" onchange="txArch(this)"></label>` : ''}
    <div class="tx-g3" style="margin-top:6px"><div><label class="tx-l">Upper sets</label><input type="number" min="0" value="${p.U || ''}" ${dis} oninput="TXP.plan.U=+this.value||0;txChanged()"></div>
    <div><label class="tx-l">Lower sets</label><input type="number" min="0" value="${p.L || ''}" ${dis} oninput="TXP.plan.L=+this.value||0;txChanged()"></div>
    <div><label class="tx-l">Days / set</label><select ${dis} onchange="TXP.plan.days=+this.value;txChanged()">${[7, 10, 14].map(n => `<option ${n === (p.days || 7) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div><label class="tx-l">Max sets / collection</label><input type="number" min="1" value="${p.max || 6}" ${dis} oninput="TXP.plan.max=+this.value||6;txChanged()"></div></div>
    <label class="tx-l">Screen-record video (3D)</label>
    ${ed ? `<label class="tx-up ${p.video ? 'done' : ''}">${p.video ? '✓ ' + esc(p.video) + '<br><small class="tx-mut">Tap to replace</small>' : '⬆ Tap to upload the screen recording'}<input type="file" accept="video/*" onchange="txVideo(this)"></label><div class="tx-bar"><i id="txVidBar"></i></div>` : `<div>${esc(p.video || '—')}</div>`}
    <label class="tx-l">IPR (from the report — change anything)</label><div id="txIpr"></div></div>
  <div class="tx-card ${ed ? 'gold' : ''}"><h3><span class="tx-n">2</span>IPR visits</h3>
    ${ed ? `<div style="display:flex;gap:8px;align-items:end"><div style="flex:1"><label class="tx-l">How many visits</label><select onchange="TXP.plan.nv=+this.value">${[1, 2, 3, 4, 5, 6].map(n => `<option ${n === (p.nv || 3) ? 'selected' : ''}>${n}</option>`).join('')}</select></div><button class="btn primary" onclick="txAuto()">Auto-plan visits</button></div>
    <div class="tx-mut" style="margin-top:4px">IPR is done at the visit before its collision.<br>Change the last set of any visit below.<br>The next visit starts after it.</div>` : ''}
    <div id="txVis"></div></div>
  <div class="tx-card ${ed ? 'gold' : ''}"><h3><span class="tx-n">3</span>Tx plan PDF <span class="tx-mut">${ed ? '(updates as you type)' : ''}</span></h3>
    <div class="tx-pdf" id="txPdf">Making the PDF…</div>
    <label class="tx-l">Extra note on the PDF (optional)</label><input value="${esc(p.extra || '')}" ${dis} placeholder="e.g. 45/43 = ArchForm 45/44 slot (44 missing)" oninput="TXP.plan.extra=this.value;txChanged()">
    <button class="btn" style="width:100%;margin-top:10px" onclick="txDownload()">⬇ Download PDF</button>
    ${ed ? `<button class="btn primary" style="width:100%;margin-top:10px" onclick="txSend()">Send plan v${nv} to ${esc(r.doctor)} →</button><div class="tx-mut" style="margin-top:6px">The doctor sees the video and this PDF.<br>Only you can change the schedule.</div>` : ''}</div>
  <div class="tx-card"><h3>Activity</h3>${txLog(r.log)}</div>`;
  txScreen(h, 'TX PLAN');
  txIprDraw(); txVisDraw(); txPdfDraw();
}

function txIprDraw() {
  const box = document.getElementById('txIpr'); if (!box) return;
  const ed = txEdit(), dis = ed ? '' : 'disabled', ipr = TXP.plan.ipr || [];
  box.innerHTML = `<div class="tx-ipr tx-mut" style="font-weight:700"><span>Contact</span><span>mm</span><span>Collision #</span><span></span></div>` +
    ipr.map((x, k) => `<div class="tx-ipr"><input value="${esc(x.c)}" placeholder="11/21" ${dis} oninput="TXP.plan.ipr[${k}].c=this.value;txChanged()">
      <input value="${esc(x.mm)}" inputmode="decimal" ${dis} oninput="TXP.plan.ipr[${k}].mm=this.value;txChanged()">
      <input type="number" min="1" value="${esc(x.col)}" ${dis} oninput="TXP.plan.ipr[${k}].col=+this.value||0;txChanged()">
      ${ed ? `<button class="tx-x" onclick="TXP.plan.ipr.splice(${k},1);txIprDraw();txChanged()">✕</button>` : '<span></span>'}</div>`).join('') +
    (ed ? `<button class="link linkbtn" style="background:none;border:0;color:#8a6a1f;font-weight:700;cursor:pointer;padding:6px 0" onclick="TXP.plan.ipr.push({c:'',mm:'0.2',col:''});txIprDraw()">＋ Add IPR</button>` : '') +
    (ipr.length ? '' : '<div class="tx-mut">No IPR yet. Add the ArchForm report, or add them by hand.</div>');
}

function txVisDraw() {
  const box = document.getElementById('txVis'); if (!box) return;
  const ed = txEdit(), sch = TX.schedule(TXP.plan), total = Math.max(TXP.plan.U || 0, TXP.plan.L || 0);
  if (!(TXP.plan.visits || []).length) { box.innerHTML = '<div class="tx-mut" style="margin-top:8px">Tap “Auto-plan visits” to make the schedule.</div>'; return; }
  // A visit starts the set after the last visit ended (fixed). The planner sets where each visit ends.
  box.innerHTML = sch.map((v, k) => `<div class="tx-vis"><div class="tx-vh"><b>${esc(v.name)}</b><span style="flex:1"></span>${ed && k > 0 ? `<button class="tx-x" onclick="txDelVisit(${k})">✕</button>` : ''}</div>
      <div class="tx-vh" style="margin-top:4px"><span class="tx-mut">Sets</span><b>${v.from}</b><span class="tx-mut">to</span>
      ${k < sch.length - 1 && ed ? `<input type="number" min="${v.from}" max="${total - 1}" value="${v.to}" onchange="txSetTo(${k},+this.value)">` : `<b>${v.to}</b>`}
      <span class="tx-mut">(${v.to - v.from + 1} set${v.to === v.from ? '' : 's'})</span></div>
      <ul>${v.ipr.map(x => `<li>${esc(x.c)} (${TX.archOf(x.c) === 'U' ? 'Upper' : 'Lower'}) · <b>${esc(x.mm)} mm</b><br><span class="tx-mut">Before #${v.from} · Collision #${esc(x.col)}</span></li>`).join('') || '<li class="tx-mut">No IPR at this visit</li>'}</ul></div>`).join('') +
    (ed ? `<button style="background:none;border:0;color:#8a6a1f;font-weight:700;cursor:pointer;padding:6px 0" onclick="txAddVisit()">＋ Add visit</button>` : '');
}
function txStarts() { return TX.schedule(TXP.plan).map(v => ({ from: v.from })); }
// Visit k now ends at set n: the next visit starts at n+1 (later visits keep their own ends where possible).
function txSetTo(k, n) {
  const s = txStarts(), total = Math.max(TXP.plan.U || 0, TXP.plan.L || 0);
  n = Math.max(s[k].from, Math.min(total - 1, n || 0));
  s[k + 1].from = n + 1;
  for (let i = k + 2; i < s.length; i++) if (s[i].from <= s[i - 1].from) s[i].from = s[i - 1].from + 1;
  TXP.plan.visits = s.filter(v => v.from <= total); txVisDraw(); txChanged(true);
}
function txDelVisit(k) { const s = txStarts(); s.splice(k, 1); TXP.plan.visits = s; txVisDraw(); txChanged(true); }
// A new visit splits the last one in half.
function txAddVisit() {
  const s = txStarts(), total = Math.max(TXP.plan.U || 0, TXP.plan.L || 0), last = s[s.length - 1].from;
  if (last + 1 > total) return alert('No sets left for another visit.');
  s.push({ from: last + Math.max(1, Math.ceil((total - last + 1) / 2)) }); TXP.plan.visits = s; txVisDraw(); txChanged(true);
}
function txAuto() {
  const p = TXP.plan;
  if (!Math.max(p.U || 0, p.L || 0)) return alert('Enter the number of sets first.');
  p.visits = TX.autoVisits(p, p.nv || 3, p.max || 6);
  txVisDraw(); txChanged(true); toast('Visits planned — check the PDF');
}

// Any change: redraw the schedule + PDF soon, save the draft a little later.
function txChanged(now) {
  clearTimeout(TXP.t1); clearTimeout(TXP.t2);
  TXP.t1 = setTimeout(() => { txVisDraw(); txPdfDraw(); }, now ? 50 : 600);
  if (txEdit()) TXP.t2 = setTimeout(txSave, 2500);
}
async function txSave() {
  if (!txEdit()) return;
  try { const r = await BDL.api('planSave', { caseId: TXP.cur.caseId, plan: TXP.plan }); if (TXP.cur.status === 'Records in' && r.status) { TXP.cur.status = r.status; } } catch (e) { toast('Not saved: ' + e.message); }
}
async function txBuild(draft) {
  const r = TXP.cur, ver = (r.version || 0) + (txEdit() ? 1 : 0);
  return TX.buildPdf(TXP.arch, TXP.plan, { ver: ver, draft: draft, caseId: r.caseId, patient: r.patient, doctor: r.doctor, clinic: r.clinic, prev: TXP.prev });
}
async function txPdfDraw() {
  const box = document.getElementById('txPdf'); if (!box) return;
  try { const bytes = await txBuild(txEdit()); TXP.bytes = bytes; await TX.render(bytes, box); }
  catch (e) { box.textContent = 'Could not make the PDF: ' + e.message; }
}
function txDownload() {
  if (!TXP.bytes) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([TXP.bytes], { type: 'application/pdf' }));
  a.download = TXP.cur.caseId + ' Tx plan.pdf'; document.body.appendChild(a); a.click(); a.remove();
}
async function txArch(input) {
  const f = input.files[0]; if (!f) return;
  bdlBusy('<b>Reading the ArchForm report…</b>');
  try {
    const bytes = new Uint8Array(await f.arrayBuffer()), a = await TX.parseArchForm(bytes);
    const p = TXP.plan;
    if (!a.ipr.length && !confirm('No IPR found in this PDF. Use it anyway?')) { bdlBusy(null); return; }
    if (a.patient && TXP.cur.patient && a.patient.split(' ')[0].toLowerCase() !== TXP.cur.patient.split(' ')[0].toLowerCase() &&
      !confirm('The report is for "' + a.patient + '" but this case is "' + TXP.cur.patient + '". Use it anyway?')) { bdlBusy(null); return; }
    TXP.arch = bytes; p.ipr = a.ipr; if (a.U) p.U = a.U; if (a.L) p.L = a.L;
    const name = 'ArchForm IPR v' + ((TXP.cur.version || 0) + 1) + '.pdf';
    bdlBusy('<b>Saving the report to the case folder…</b>');
    await txUpload(TXP.cur.caseId, new File([bytes], name, { type: 'application/pdf' }), name);
    p.arch = name;
    if (!(p.visits || []).length && a.ipr.length) p.visits = TX.autoVisits(p, p.nv || 3, p.max || 6);
    bdlBusy(null); txDraw(); txSave(); toast(a.ipr.length + ' IPR found · ' + (a.U || 0) + 'U / ' + (a.L || 0) + 'L');
  } catch (e) { bdlBusy(null); alert('Could not read the report: ' + e.message); }
}
async function txVideo(input) {
  const f = input.files[0]; if (!f) return;
  const ext = (f.name.split('.').pop() || 'mp4').toLowerCase(), name = 'Video v' + ((TXP.cur.version || 0) + 1) + '.' + ext;
  try { await txUpload(TXP.cur.caseId, f, name, 'txVidBar'); TXP.plan.video = name; txSave(); txDraw(); toast('Video uploaded'); }
  catch (e) { alert('Video not uploaded: ' + e.message); }
}
async function txSend() {
  const r = TXP.cur, p = TXP.plan;
  if (!p.video) return alert('Upload the screen-record video first.');
  if (!Math.max(p.U || 0, p.L || 0)) return alert('Enter the number of sets.');
  if (!(p.visits || []).length) return alert('Plan the visits first (tap Auto-plan visits).');
  if (!confirm('Send plan v' + ((r.version || 0) + 1) + ' to ' + r.doctor + '?')) return;
  bdlBusy('<b>Making the Tx plan PDF…</b>');
  try {
    clearTimeout(TXP.t2);
    const bytes = await txBuild(false), name = 'Tx plan v' + ((r.version || 0) + 1) + '.pdf';
    bdlBusy('<b>Saving the PDF…</b>');
    await txUpload(r.caseId, new File([bytes], name, { type: 'application/pdf' }), name);
    bdlBusy('<b>Sending to ' + esc(r.doctor) + '…</b>');
    TXP.cur = await BDL.api('planSend', { caseId: r.caseId, plan: p, video: p.video, pdf: name });
    TXP.plan = TXP.cur.plan || p; TXP.prev = TXP.cur.sent.length > 1 ? TXP.cur.sent[TXP.cur.sent.length - 2] : null;
    bdlBusy(null); txDraw(); toast('Sent — ' + r.doctor + ' emailed');
  } catch (e) { bdlBusy(null); alert('Not sent: ' + e.message); }
}
async function txStl(input) {
  const files = [...input.files]; const list = document.getElementById('txStlList');
  for (let i = 0; i < files.length; i++) {
    if (list) list.textContent = 'Uploading ' + (i + 1) + ' of ' + files.length + ' · ' + files[i].name;
    try { await txUpload(TXP.cur.caseId, files[i], files[i].name, 'txStlBar'); }
    catch (e) { alert(files[i].name + ' not uploaded: ' + e.message); return; }
  }
  TXP.stl = (TXP.stl || 0) + files.length;
  if (list) list.textContent = '✓ ' + TXP.stl + ' file(s) uploaded to the case folder';
  const up = document.getElementById('txStlUp'); if (up) up.classList.add('done');
}
async function txStlSent() {
  if (!TXP.stl && !confirm('No STL uploaded here. Did you put them in the case folder yourself?')) return;
  try { TXP.cur = await BDL.api('planStl', { caseId: TXP.cur.caseId }); txDraw(); toast('Sent to production'); }
  catch (e) { alert(e.message); }
}

// ================= Doctor: "Treatment plan" card on the aligner case page =================
const _txRcd = renderCaseDetail;
renderCaseDetail = function (hostId, code, role) {
  _txRcd.apply(this, arguments);
  if (role !== 'doctor' || document.body.classList.contains('bdl-lab')) return;
  const c = findCase(code), host = document.getElementById(hostId);
  if (!c || !host || !/aligner/i.test(c.service || '') || /^PRAC-/.test(code)) return;
  const html = '<div class="tx-card gold" id="txDr" style="max-width:none"><h3>Treatment plan</h3><div class="tx-mut">Loading…</div></div>';
  const first = host.querySelector('.card');                      // under the case title, above Tracking
  if (first) first.insertAdjacentHTML('beforebegin', html); else host.insertAdjacentHTML('afterbegin', html);
  txDrLoad(code);
};
async function txDrLoad(code) {
  let r;
  try { r = await BDL.api('planGet', { caseId: code }); } catch (e) { const b = document.getElementById('txDr'); if (b) b.innerHTML = '<h3>Treatment plan</h3><div class="tx-mut">' + esc(e.message) + '</div>'; return; }
  const box = document.getElementById('txDr'); if (!box) return;
  const last = r.last;
  if (!last) { box.innerHTML = `<h3>Treatment plan</h3>${txTrain(r.status || 'Records in')}<div>Dr Bobby is planning this case.</div><div class="tx-mut">You get an email when the plan is ready.</div>`; return; }
  box.innerHTML = `<h3>Treatment plan v${last.v} ${txPill(r.status)}</h3>${txTrain(r.status)}
    <div>${last.U} upper sets · ${last.L} lower sets</div><div class="tx-mut">Sent ${esc(txWhen(last.at))}.</div>
    <label class="tx-l">3D video</label><iframe class="tx-video" src="https://drive.google.com/file/d/${encodeURIComponent(last.videoId)}/preview" allow="autoplay; fullscreen" allowfullscreen></iframe>
    <label class="tx-l">Tx plan PDF</label><div class="tx-pdf" id="txDrPdf">Loading the PDF…</div>
    <button class="btn" style="width:100%;margin-top:8px" onclick="txDrDownload()">⬇ Download PDF</button>
    ${r.status === 'Sent to Dr' ? `<div style="margin-top:12px"><div class="tx-mut">The visit schedule is set by the planner.<br>To change it, ask for a revision and say what you need.</div>
      <button class="btn primary" style="width:100%;margin-top:10px" onclick="txDecide('${esc(r.caseId)}',true)">✓ Approve plan v${last.v}</button>
      <label class="tx-l">Or ask for changes</label><textarea id="txRvNote" rows="3" placeholder="e.g. I can only see the patient 2 times — please combine the IPR."></textarea>
      <button class="btn" style="width:100%;margin-top:8px" onclick="txDecide('${esc(r.caseId)}',false)">Request revision</button>
      <div class="tx-mut" style="margin-top:6px">Approving issues the Tx plan invoice to your clinic.</div></div>` : ''}
    ${r.status === 'Planning' && r.note ? `<div class="notice" style="margin-top:10px">Revision asked: “${esc(r.note)}”<br>Dr Bobby will send a new version.</div>` : ''}
    ${['Approved', 'STL sent'].indexOf(r.status) >= 0 ? `<div class="notice" style="margin-top:10px">✓ You approved v${last.v}.${r.invoice ? '<br>Invoice ' + esc(r.invoice) + ' is in Billing.' : ''}</div>` : ''}
    ${(r.batches || []).length ? `<label class="tx-l">Production batches</label>${r.batches.map(b => `<div class="tx-mut" style="padding:6px 0;border-bottom:1px solid #eee"><b>${b.kind === 'Refabricate' ? 'Refabricate' : (b.kind === 'Refinement' ? 'Refinement ' : 'Batch ') + b.no}</b> · ${[b.uFrom ? 'U ' + b.uFrom + '–' + b.uTo : '', b.lFrom ? 'L ' + b.lFrom + '–' + b.lTo : ''].filter(String).join(' · ')} · ${esc(b.stage)}${b.invoice ? ' · ' + esc(b.invoice) + (b.paid ? ' (paid)' : ' — <b>please pay before it ships</b>') : ''}</div>`).join('')}` : ''}
    <label class="tx-l">History</label>${txLog(r.log)}`;
  try { const f = await BDL.api('planFile', { caseId: r.caseId }); TXP.drBytes = TX.b64(f.data); TXP.drName = r.caseId + ' Tx plan v' + last.v + '.pdf'; await TX.render(TXP.drBytes, document.getElementById('txDrPdf')); }
  catch (e) { const b = document.getElementById('txDrPdf'); if (b) b.textContent = 'Could not load the PDF: ' + e.message; }
}
function txDrDownload() {
  if (!TXP.drBytes) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([TXP.drBytes], { type: 'application/pdf' }));
  a.download = TXP.drName; document.body.appendChild(a); a.click(); a.remove();
}
async function txDecide(caseId, ok) {
  const note = ((document.getElementById('txRvNote') || {}).value || '').trim();
  if (!ok && !note) return alert('Say what you would like changed.');
  if (ok && !confirm('Approve this plan? The Tx plan invoice is issued to your clinic.')) return;
  bdlBusy('<b>Saving…</b>');
  try { await BDL.api('planDecide', { caseId: caseId, ok: ok, note: note }); bdlBusy(null); toast(ok ? 'Approved — thank you' : 'Sent to Dr Bobby'); txDrLoadAgain(caseId); }
  catch (e) { bdlBusy(null); alert(e.message); }
}
function txDrLoadAgain(code) { const b = document.getElementById('txDr'); if (b) { b.innerHTML = '<h3>Treatment plan</h3><div class="tx-mut">Loading…</div>'; txDrLoad(code); } }

// "⇄ Planner portal": open the lab side straight on the Tx Plan list.
const _txLabStart = bdlLabStart;
bdlLabStart = async function () {
  await _txLabStart.apply(this, arguments);
  if (localStorage.getItem('bdl.open') === 'txplan') { localStorage.removeItem('bdl.open'); bdlTxList(); }
};
