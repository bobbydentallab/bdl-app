// Clear Aligner production (server: batches.gs). Dr Bobby makes a batch (tray range per jaw) → invoice issued;
// staff move it Printing → … → Ready to ship; QC is Dr Bobby's; ship only when the invoice is paid.
let ALB = { d: null, tab: 'work' };
bdlPage({ id: 'aligner', portal: ['lab', 'owner'], icon: '◎', label: 'Clear Aligner', after: 'board', ownerAfter: 'pay', show: async () => { ALB.d = await BDL.api('aligner'); albDraw(); } });

const albRange = b => [b.uFrom ? `U ${b.uFrom}–${b.uTo}${b.uTotal ? ' / ' + b.uTotal : ''}` : '', b.lFrom ? `L ${b.lFrom}–${b.lTo}${b.lTotal ? ' / ' + b.lTotal : ''}` : ''].filter(String).join(' · ');
function albTab(t) { ALB.tab = t; albDraw(); }
function albTrain(b, stages) {
  const i = stages.indexOf(b.stage);
  return `<div class="alb-train">${stages.map((s, k) => `<span class="${k < i ? 'done' : k === i ? 'now' : ''}" title="${esc(s)}">${k < i ? '✓' : k + 1}</span>`).join('')}</div><small class="muted">Now: <b>${esc(b.stage)}</b>${b.by ? ' · ' + esc(b.by) : ''}</small>`;
}
function albCard(b) {
  const d = ALB.d, last = b.stage === 'Shipped', ready = b.stage === 'Ready to ship', qc = b.stage === 'QC';
  return `<div class="card" style="max-width:none"><div class="dash-head"><div><b>${esc(b.patient)}</b> · ${esc(b.kind === 'Refabricate' ? 'Refabricate' : (b.kind === 'Refinement' ? 'Refinement ' : 'Batch ') + b.no)}${b.practice ? ' 🧪' : ''}
      <small class="muted" style="display:block">${esc(b.caseId)} · ${esc(b.doctor)} · ${esc(albRange(b))}</small></div>
      <em class="pill ${b.paid ? 'ready' : 'pending'}">${b.invoice ? (b.paid ? 'Paid' : 'Unpaid · ' + esc(b.invoice)) : 'No invoice'}</em></div>
    ${albTrain(b, d.stages)}${b.note ? `<small style="display:block;margin-top:4px">📝 ${esc(b.note)}</small>` : ''}
    ${last ? `<p class="muted" style="margin:6px 0 0">Shipped ${esc(bdlD(b.shippedAt))} · ${esc(b.shipment)}</p>` : `<div class="actions" style="justify-content:flex-start;flex-wrap:wrap;margin-top:8px">
      ${b.stage !== d.stages[0] ? `<button class="btn sm" onclick="albStage('${b.id}',true,this)">← Back</button>` : ''}
      ${ready ? `<button class="btn sm primary" ${b.paid ? '' : 'disabled title="Waiting for payment"'} onclick="albShip('${b.id}')">🚚 Ship</button>${b.paid ? '' : '<small class="muted">Ships after the invoice is paid.</small>'}`
        : qc && !d.isOwner ? '<small class="muted">Waiting for Dr Bobby’s QC.</small>' : `<button class="btn sm primary" onclick="albStage('${b.id}',false,this)">${qc ? '✓ QC passed' : 'Next: ' + esc(d.stages[d.stages.indexOf(b.stage) + 1])} →</button>`}
      <button class="btn sm" onclick="albLabels('${b.id}')">🏷 Tray labels</button>
      ${d.isOwner ? `<button class="btn sm" onclick="if(confirm('Cancel this batch? (cancel its invoice in Billing yourself)'))albStage('${b.id}','cancel',this)">Cancel</button>` : ''}</div>`}</div>`;
}
function albDraw() {
  const d = ALB.d, el = document.getElementById('staffContent'); if (!d || STAFF_VIEW !== 'aligner') return;
  const work = d.batches.filter(b => b.stage !== 'Shipped'), done = d.batches.filter(b => b.stage === 'Shipped');
  const tabs = [['work', `In production (${work.length})`], ['done', `Shipped (${done.length})`]].concat(d.isOwner ? [['new', `+ New batch (${(d.ready || []).length})`]] : []);
  let body = '';
  if (ALB.tab === 'work') body = work.map(albCard).join('') || '<p class="muted">No batches in production.</p>';
  if (ALB.tab === 'done') body = done.map(albCard).join('') || '<p class="muted">None in the last 30 days.</p>';
  if (ALB.tab === 'new') body = `<p class="muted" style="margin:0 0 8px">Cases with an approved plan. Make a batch: the invoice goes to the clinic at once.</p>` + ((d.ready || []).map(r => `<div class="card" style="max-width:none"><div class="dash-head"><div><b>${esc(r.patient)}</b><small class="muted" style="display:block">${esc(r.caseId)} · ${esc(r.doctor)} · plan U ${r.uTotal} / L ${r.lTotal} · ${r.batches} batch${r.batches === 1 ? '' : 'es'} so far</small></div>
    <button class="btn sm primary" onclick="albNew('${r.caseId}')">Make batch</button></div></div>`).join('') || '<p class="muted">No approved plans yet.</p>');
  el.innerHTML = `<div class="eyebrow">${document.body.classList.contains('bdl-p-owner') ? 'OWNER PORTAL' : 'STAFF PORTAL'}</div><h1 style="margin:6px 0">Clear Aligner · Production</h1>
    <p class="muted" style="margin:0;line-height:1.6"><span style="display:block">One staff handles one whole batch.</span><span style="display:block">QC is Dr Bobby’s. A batch ships only after its invoice is paid.</span></p>
    ${bdlTabs(ALB.tab, tabs, 'albTab')}${body}`;
}
const albDone = r => { ALB.d = r; closeModal(); toast('Saved'); albDraw(); };
function albStage(id, back, btn) { bdlSave(btn, 'alignerStage', back === 'cancel' ? { id, cancel: true } : { id, back }, albDone); }
function albFee() {
  const f = ALB.d.fees, k = bdlVal('anK'), n = (a, b) => { a = +bdlVal(a) || 0; b = +bdlVal(b) || 0; return a && b >= a ? b - a + 1 : 0; };
  const u = n('anUF', 'anUT'), l = n('anLF', 'anLT'), first = k === 'Batch' && ALB.first;
  const fee = k === 'Refabricate' ? f.refab * (u + l) : [u, l].reduce((s, x) => s + (x ? Math.ceil(x / 10) * f.perJaw + (first ? f.acc : 0) : 0), 0);
  const e = document.getElementById('anCalc'); if (e) e.textContent = bdlRM(fee) + (k === 'Refabricate' ? ` (${u + l} tray × ${bdlRM(f.refab)})` : `${first ? ' · incl. accessories ' + bdlRM(f.acc) + '/jaw (first batch)' : ''}`);
}
function albNew(caseId) {
  const r = ALB.d.ready.find(x => x.caseId === caseId); ALB.first = r.batches === 0;
  const to = (from, tot) => tot ? Math.min(from + 9, tot) : '';
  openModal(`<div class="eyebrow">NEW BATCH · ${esc(caseId)}</div><h2 style="margin:4px 0 10px">${esc(r.patient)}</h2>
    ${bdlField('anK', 'Kind', 'Batch', { options: [['Batch', 'Production batch'], ['Refinement', 'Refinement'], ['Refabricate', 'Refabricate tray(s)']] })}
    <div class="grid">${bdlField('anUF', 'Upper from', r.nextU <= r.uTotal ? r.nextU : '', { type: 'number' })}${bdlField('anUT', 'Upper to', r.nextU <= r.uTotal ? to(r.nextU, r.uTotal) : '', { type: 'number' })}</div>
    <div class="grid">${bdlField('anLF', 'Lower from', r.nextL <= r.lTotal ? r.nextL : '', { type: 'number' })}${bdlField('anLT', 'Lower to', r.nextL <= r.lTotal ? to(r.nextL, r.lTotal) : '', { type: 'number' })}</div>
    <div class="grid">${bdlField('anUN', 'Upper total sets', r.uTotal, { type: 'number' })}${bdlField('anLN', 'Lower total sets', r.lTotal, { type: 'number' })}</div>
    <p style="margin:6px 0">Invoice: <b id="anCalc"></b></p>${bdlField('anFee', 'Different amount (RM) · empty = as calculated', '', { type: 'number' })}
    ${bdlField('anNote', 'Note for staff (optional)', '')}<small class="muted">Leave a jaw empty if it has no trays in this batch.</small>
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'alignerBatchNew',{caseId:'${caseId}',kind:bdlVal('anK'),uFrom:bdlVal('anUF'),uTo:bdlVal('anUT'),lFrom:bdlVal('anLF'),lTo:bdlVal('anLT'),uTotal:bdlVal('anUN'),lTotal:bdlVal('anLN'),fee:bdlVal('anFee'),note:bdlVal('anNote')},r=>{ALB.tab='work';albDone(r)})">Make batch + invoice</button></div>`);
  document.getElementById('v32ModalCard').addEventListener('input', albFee); document.getElementById('v32ModalCard').addEventListener('change', albFee); albFee();
}
function albShip(id) {
  const b = ALB.d.batches.find(x => x.id === id);
  openModal(`<div class="eyebrow">SHIP · ${esc(b.caseId)}</div><h2 style="margin:4px 0 10px">${esc(b.patient)} · batch ${b.no}</h2>
    ${bdlField('asM', 'How', 'Courier', { options: ['Courier', 'Self collection', 'Internal (PROSmile)'] })}
    <div class="grid">${bdlField('asC', 'Courier', 'J&T')}${bdlField('asT', 'Tracking no', '')}</div>${bdlField('asK', 'Actual courier cost (RM)', '', { type: 'number' })}
    <small class="muted">Courier cost goes on its own invoice (waived for PROSmile).</small>
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'alignerShip',{id:'${id}',method:bdlVal('asM'),courier:bdlVal('asC'),tracking:bdlVal('asT'),cost:bdlVal('asK')},albDone)">Ship</button></div>`);
}
// One label per tray step (upper + lower on the same label), the mockup's thermal label sheet.
function albLabels(id) {
  const b = ALB.d.batches.find(x => x.id === id), labels = [];
  const lo = Math.min(b.uFrom || 1e9, b.lFrom || 1e9), hi = Math.max(b.uTo || 0, b.lTo || 0);
  for (let t = lo; t <= hi; t++) {
    const u = b.uFrom && t >= b.uFrom && t <= b.uTo ? `${t} / ${b.uTotal || b.uTo}` : '– / –', l = b.lFrom && t >= b.lFrom && t <= b.lTo ? `${t} / ${b.lTotal || b.lTo}` : '– / –';
    labels.push(labelHTML({ name: String(b.patient).toUpperCase(), clinician: String(b.doctor).toUpperCase(), code: b.caseId, lines: [`<span>UPPER</span> ${u}<small>START DATE :</small>`, `<span>LOWER</span> ${l}<small>START DATE :</small>`] }));
  }
  openLabelSheet(labels, `${b.patient} · batch ${b.no} · ${albRange(b)}`, () => toast(labels.length + ' labels'));
}
(function () { const s = document.createElement('style'); s.textContent = '.alb-train{display:flex;gap:4px;margin:8px 0 2px}.alb-train span{flex:1;text-align:center;font-size:11px;font-weight:700;padding:4px 0;border-radius:6px;background:#eef0f3;color:#8a93a3}.alb-train span.done{background:#e6f5ec;color:#26734a}.alb-train span.now{background:#c9a24a;color:#111}'; document.head.appendChild(s); })();
