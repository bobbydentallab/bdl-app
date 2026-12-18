// Lab staff: My Work (start page), My History, Scan job ticket, Finished photos (staff add, doctor sees).

// ---------- My Work ----------
bdlPage({ id: 'home', portal: 'lab', icon: '⌂', label: 'My Work', show: async el => {
  const me = (BDL.lab && BDL.lab.me) || {};
  const open = CASES.filter(c => !['Shipped', 'Delivered'].includes(c.status));
  const mine = open.filter(c => c.owner && c.owner === me.name);
  const free = open.filter(c => !c.owner);
  const row = c => `<tr><td><b>${esc(c.code)}</b><small style="display:block" class="muted">${esc(c.patient)}</small></td>
    <td>${esc(c.service || '')}<small style="display:block" class="muted">${esc(c.doctor || '')}</small></td>
    <td><span class="pill">${esc(c.status)}</span>${c.dueKind === 'late' ? ' <b style="color:#b00">Late</b>' : c.dueKind === 'soon' ? ' <b style="color:#a60">Due soon</b>' : ''}</td>
    <td style="text-align:right"><button class="btn sm" onclick="staffOpen('${esc(c.code)}')">Open</button></td></tr>`;
  const tbl = (list, none) => list.length ? `<div class="table-wrap"><table class="table"><tbody>${list.map(row).join('')}</tbody></table></div>` : `<p class="muted">${none}</p>`;
  el.innerHTML = `<div class="dash-grid" id="wkTiles"></div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">My cases (${mine.length})</h3>${tbl(mine, 'Nothing in your hands now.')}</div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">Up for grabs (${free.length})</h3>${tbl(free.slice(0, 15), 'No new case waiting.')}</div>
    <div class="card" style="max-width:none" id="wkMore"><p class="muted">Loading team target…</p></div>`;
  const [t, s, u] = await Promise.all([BDL.api('teamProgress').catch(() => null), BDL.api('stock').catch(() => null), BDL.api('updates', { side: 'st' }).catch(() => null)]);
  const low = s ? s.items.filter(i => i.active && i.min && i.qty <= i.min) : [];
  const tiles = document.getElementById('wkTiles');
  if (tiles) tiles.innerHTML = [['My cases', mine.length], ['Up for grabs', free.length], ['Low stock', low.length], ['Unread updates', u ? u.unread : 0]]
    .map(([n, v]) => `<div class="card stat" style="margin:0"><small class="muted">${n}</small><b style="font-size:24px;display:block">${v}</b></div>`).join('');
  const more = document.getElementById('wkMore'); if (!more) return;
  more.innerHTML = (t ? `<h3 style="margin-top:0">Team target · ${esc(t.month)}</h3>
      <div style="background:#eee;border-radius:8px;height:14px;overflow:hidden"><div style="width:${t.pct}%;height:100%;background:#c9a227"></div></div>
      <p style="margin:8px 0">${bdlRM(t.sales)} of ${bdlRM(t.target)} (${t.pct}%).</p>
      <p class="muted" style="margin:0">${t.reached ? 'Target reached 🎉 Bonus ' + bdlRM(t.bonus) + ' each with salary.' : 'Reach the target and everyone gets ' + bdlRM(t.bonus) + '.'}</p>` : '') +
    (low.length ? `<h3>Low stock</h3><p>${low.map(i => esc(i.name) + ' (' + i.qty + ' ' + esc(i.unit || '') + ')').join('<br>')}</p><button class="btn" onclick="staffShow('stock')">▣ Open Stock</button> ` : '') +
    (u && u.unread ? `<button class="btn primary" onclick="staffShow('updates')">📣 ${u.unread} unread update${u.unread > 1 ? 's' : ''}</button>` : '');
} });

// ---------- My History ----------
let HIS = { month: '', staff: '' };
bdlPage({ id: 'hist', portal: ['lab', 'owner'], icon: '⟲', label: 'My History', after: 'ship', ownerAfter: 'reports', show: () => hisDraw() });
async function hisDraw() {
  const el = document.getElementById('staffContent');
  const r = await BDL.api('myHistory', { month: HIS.month, staff: HIS.staff });
  HIS.month = r.month;
  const months = []; for (let i = 0; i < 12; i++) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')); }
  const did = { Designer: 'Design', Printer: 'Print', Finisher: 'Finish', Handled: 'Handled' };
  el.innerHTML = `<div class="card" style="max-width:none"><div class="grid">
      ${bdlField('hisM', 'Month', r.month, { options: months })}
      ${r.staff ? bdlField('hisS', 'Staff', HIS.staff, { options: [['', 'Me']].concat(r.staff.map(s => [s.id, s.name])) }) : ''}
    </div><p style="margin:8px 0 0"><b>${esc(r.name || '')}</b> · ${r.cases.length} case${r.cases.length === 1 ? '' : 's'} dispatched${r.batches.length ? ' · ' + r.batches.length + ' aligner batch(es) shipped' : ''}.</p>
    <p class="muted" style="margin:4px 0 0">Team sales ${bdlRM(r.team.sales)} of ${bdlRM(r.team.target)}${r.team.reached ? ' · target reached, bonus ' + bdlRM(r.team.bonus) : ''}.</p></div>
    <div class="card" style="max-width:none">${r.cases.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Case</th><th>Work</th><th>My part</th><th>Dispatched</th></tr></thead><tbody>${r.cases.map(c => `<tr>
      <td><b>${esc(c.caseId)}</b><small class="muted" style="display:block">${esc(c.patient || '')} · ${esc(c.doctor)}</small></td>
      <td>${esc(c.service || '')}<small class="muted" style="display:block">${esc(c.detail || '')}</small></td>
      <td>${c.did.map(x => did[x] || x).join(', ')}</td><td>${bdlD(c.dispatched)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No case dispatched this month yet.</p>'}</div>`;
  document.getElementById('hisM').onchange = e => { HIS.month = e.target.value; staffShow('hist'); };
  const s = document.getElementById('hisS'); if (s) s.onchange = e => { HIS.staff = e.target.value; staffShow('hist'); };
}

// ---------- Scan job ticket ----------
// The job ticket QR holds the case code. Camera reads it (BarcodeDetector on Android Chrome); else type the code.
bdlPage({ id: 'scan', portal: 'lab', icon: '⌗', label: 'Scan job ticket', after: 'board', show: el => {
  el.innerHTML = `<div class="card"><h3 style="margin-top:0">Scan job ticket</h3>
    <p class="muted">Point the camera at the QR on the ticket.<br>The case opens by itself.</p>
    <video id="scVid" playsinline muted style="width:100%;max-height:320px;background:#111;border-radius:10px;display:none"></video>
    <button class="btn primary" id="scGo" onclick="scanStart()">📷 Start camera</button>
    <div class="field" style="margin-top:14px"><label for="scCode">Or type the case code</label><input id="scCode" placeholder="e.g. BDL-0012" autocapitalize="characters"></div>
    <button class="btn" onclick="scanOpen(bdlVal('scCode'))">Open case</button></div>`;
  document.getElementById('scCode').onkeydown = e => { if (e.key === 'Enter') scanOpen(bdlVal('scCode')); };
} });
window.scanTicket = () => staffShow('scan');
let SC_STREAM = null;
function scanStop() { if (SC_STREAM) SC_STREAM.getTracks().forEach(t => t.stop()); SC_STREAM = null; }
async function scanStart() {
  if (!('BarcodeDetector' in window)) { alert('This phone cannot read QR here.\nType the case code below instead.'); return; }
  const v = document.getElementById('scVid');
  try { SC_STREAM = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); }
  catch (e) { alert('Camera not allowed. Type the case code below.'); return; }
  v.srcObject = SC_STREAM; v.style.display = 'block'; await v.play(); document.getElementById('scGo').style.display = 'none';
  const det = new BarcodeDetector({ formats: ['qr_code'] });
  const tick = async () => {
    if (!SC_STREAM || STAFF_VIEW !== 'scan') return scanStop();
    try { const f = await det.detect(v); if (f.length) { scanStop(); return scanOpen(f[0].rawValue); } } catch (e) {}
    setTimeout(tick, 300);
  };
  tick();
}
function scanOpen(raw) {
  const t = String(raw || '').trim().toUpperCase(); if (!t) return;
  const c = CASES.find(x => t === x.code.toUpperCase()) || CASES.find(x => t.includes(x.code.toUpperCase()));
  if (!c) { alert('No open case with code ' + t + '.'); return; }
  staffOpen(c.code);
}

// ---------- Finished photos ----------
const PH_CACHE = {};
function phSmall(file) {           // phone photo → JPEG about 1280 px, base64 without the data: prefix
  return new Promise((ok, bad) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 1280 / Math.max(img.width, img.height)); const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); ok(cv.toDataURL('image/jpeg', 0.8).split(',')[1]); };
    img.onerror = () => bad(new Error('Not a photo.'));
    img.src = url;
  });
}
function phGrid(list) {
  return list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px">${list.map(p =>
    `<a href="data:image/jpeg;base64,${p.data}" target="_blank" rel="noopener"><img src="data:image/jpeg;base64,${p.data}" alt="Finished photo" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px"></a>`).join('')}</div>` : '<p class="muted" style="margin:0">No photo yet.</p>';
}
async function phLoad(code, box, staff) {
  try { const r = PH_CACHE[code] || await BDL.api('casePhotos', { caseId: code }); PH_CACHE[code] = r; phPaint(code, box, staff); }
  catch (e) { box.querySelector('.ph-body').innerHTML = '<p class="muted">' + esc(e.message) + '</p>'; }
}
function phPaint(code, box, staff) {
  const list = (PH_CACHE[code] || {}).photos || [];
  if (!staff && !list.length) { box.remove(); return; }
  box.querySelector('.ph-body').innerHTML = phGrid(list) + (staff && list.length < 8 ? `<label class="btn" style="margin-top:10px;display:inline-block">📷 Add photo<input type="file" accept="image/*" capture="environment" hidden onchange="phAdd('${esc(code)}',this)"></label>` : '');
}
async function phAdd(code, input) {
  const f = input.files && input.files[0]; if (!f) return;
  bdlBusy('Uploading photo…');
  try { const data = await phSmall(f); PH_CACHE[code] = await BDL.api('photoAdd', { caseId: code, name: f.name, data }); toast('Photo saved'); }
  catch (e) { alert('Not saved: ' + e.message); }
  bdlBusy(null);
  const box = document.getElementById('phBox-' + code); if (box) phPaint(code, box, true);
}
const _bdlPhRcd = renderCaseDetail;
renderCaseDetail = function (hostId, code, role) {
  _bdlPhRcd(hostId, code, role);
  const host = document.getElementById(hostId), c = findCase(code);
  if (!host || !c || typeof BDL === 'undefined' || !BDL.me) return;
  const staff = role !== 'doctor' && document.body.classList.contains('bdl-lab');
  if (!staff && role !== 'doctor') return;
  if (!staff && !['Ready to Dispatch', 'Shipped', 'Delivered'].includes(c.status)) return;   // doctor: only once it is made
  host.querySelectorAll('.card').forEach(cd => { if (/^\s*Finished photos/.test((cd.querySelector('h3') || {}).textContent || '')) cd.remove(); });
  const col = host.querySelector('.cd-grid > div') || host;
  col.insertAdjacentHTML('afterbegin', `<div class="card" id="phBox-${esc(code)}" style="margin:0 0 12px;max-width:none"><h3 style="margin-top:0">Finished photos</h3><div class="ph-body"><p class="muted" style="margin:0">Loading…</p></div></div>`);
  phLoad(code, document.getElementById('phBox-' + code), staff);
};
