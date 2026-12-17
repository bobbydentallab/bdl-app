// Print designs (Print Station → ✏️ Edit designs, owner only). Server: print.gs (setting PRINT_DESIGNS, tab StockLabels).
// Each print (job ticket, case label, box label, collection slip, stock label, own labels) is a list of rows:
// a case / shipment / label field, own text, QR, logo, line or space, each with size, bold, centre, box.
// Paper size and margins per design (the receipt printer prints only 72 of its 80 mm, so keep a right margin).

const PD_SIZES = { XS: 5.6, S: 7, M: 9, L: 13, XL: 18, XXL: 26 };           // pt
const PD_QR = { S: 12, M: 17, L: 24, XL: 32, XS: 9, XXL: 40 };              // mm
const PD_LOGO = { XS: 4, S: 6, M: 9, L: 13, XL: 18, XXL: 24 };              // mm high
const PD_GAP = { XS: .5, S: 1, M: 2, L: 4, XL: 8, XXL: 12 };                // mm

const PD_FIELDS = {
  case: { code: 'Case ID', patient: 'Patient', doctor: 'Doctor', clinic: 'Clinic', service: 'Service', detail: 'Details', due: 'Due date',
    delivery: 'Return', handledBy: 'Accepted by', notes: 'Notes', urgent: 'Urgent (only when urgent)', design: 'Design approval (only when needed)', today: 'Today’s date' },
  ship: { shipId: 'Shipment ID', colId: 'Collection ID', clinic: 'Clinic', doctor: 'Doctor', address: 'Clinic address', phone: 'Phone',
    cases: 'Cases in the box', count: 'Number of cases', labName: 'Lab name', labAddress: 'Lab address', labPhone: 'Lab phone', today: 'Today’s date' },
  stock: { name: 'Name', subtitle: 'Subtitle', exp: 'EXP date', net: 'Net weight', storage: 'Storage text', warning: 'Warning text', today: 'Today’s date' },
  custom: { today: 'Today’s date' }
};
const PD_LABEL = { code: 'Case', patient: 'Patient', doctor: 'Doctor', clinic: 'Clinic', service: 'Service', detail: 'Details', due: 'Due', delivery: 'Return',
  handledBy: 'Accepted by', notes: 'Notes', shipId: 'Shipment', colId: 'Collection ID', address: 'Address', phone: 'Phone', count: 'Cases', net: 'Net', exp: 'EXP', today: 'Date' };

const PD_KINDS = { 'Job ticket': 'case', 'Case label': 'case', 'Box label': 'ship', 'Collection slip': 'ship', 'Stock label': 'stock' };
const R = (t, o) => Object.assign({ t: t, size: 'S', align: 'l' }, o || {});
const PD_DEF = {
  'Job ticket': { w: 80, h: 60, m: [2, 8, 2, 3], rows: [R('qr', { size: 'M', align: 'corner' }), R('field', { f: 'code', size: 'XL', bold: 1 }),
    R('field', { f: 'patient', size: 'M', bold: 1 }), R('field', { f: 'doctor' }), R('field', { f: 'clinic' }), R('line'),
    R('field', { f: 'service', label: 1, bold: 1 }), R('field', { f: 'detail' }), R('field', { f: 'due', label: 1, bold: 1 }), R('field', { f: 'delivery', label: 1 }),
    R('field', { f: 'urgent', bold: 1, box: 1, align: 'c' }), R('field', { f: 'design', bold: 1, box: 1, align: 'c' })] },
  'Case label': { w: 100, h: 75, m: [4, 4, 4, 4], rows: [R('text', { text: 'NAME', size: 'XS', bold: 1, align: 'c' }), R('field', { f: 'patient', size: 'XL', bold: 1, align: 'c', up: 1 }),
    R('text', { text: 'CLINICIAN', size: 'XS', bold: 1, align: 'c' }), R('field', { f: 'doctor', size: 'M', bold: 1, align: 'c', up: 1 }),
    R('text', { text: 'ITEM', size: 'XS', bold: 1, align: 'c' }), R('field', { f: 'service', size: 'M', bold: 1, align: 'c', up: 1 }),
    R('text', { text: 'DATE', size: 'XS', bold: 1, align: 'c' }), R('field', { f: 'today', size: 'M', bold: 1, align: 'c' }), R('gap', { size: 'L' }),
    R('logo', { size: 'L' }), R('field', { f: 'code', align: 'r' })] },
  'Box label': { w: 80, h: 60, m: [3, 8, 3, 3], rows: [R('text', { text: 'BOBBY DENTAL LAB', bold: 1 }), R('line'), R('text', { text: 'TO', size: 'XS', bold: 1 }),
    R('field', { f: 'clinic', size: 'L', bold: 1 }), R('field', { f: 'doctor', size: 'M', bold: 1 }), R('field', { f: 'address' }), R('field', { f: 'phone', size: 'M', bold: 1 }),
    R('text', { text: 'FROM', size: 'XS', bold: 1 }), R('field', { f: 'labName', bold: 1 }), R('field', { f: 'labAddress', size: 'XS' }), R('field', { f: 'labPhone', size: 'XS' })] },
  'Collection slip': { w: 80, h: 60, m: [3, 8, 3, 3], rows: [R('text', { text: 'BOBBY DENTAL LAB · SELF COLLECTION', bold: 1, align: 'c' }), R('line'),
    R('field', { f: 'colId', size: 'XXL', bold: 1, align: 'c', box: 1 }), R('field', { f: 'doctor', size: 'M', bold: 1, align: 'c' }), R('field', { f: 'clinic', align: 'c' }),
    R('field', { f: 'cases', align: 'c' }), R('text', { text: 'Collect from the BDL box · show this Collection ID', size: 'XS', align: 'c' })] },
  'Stock label': { w: 80, h: 60, m: [3, 8, 3, 3], rows: [R('field', { f: 'name', size: 'XL', bold: 1, align: 'c' }), R('field', { f: 'subtitle', align: 'c' }),
    R('field', { f: 'exp', size: 'L', align: 'c' }), R('field', { f: 'net', size: 'L', bold: 1, align: 'c' }), R('field', { f: 'storage', size: 'XS', align: 'c' }),
    R('field', { f: 'warning', size: 'XS', align: 'c' })] }
};
const PD_NEW = () => ({ name: 'New label', w: 80, h: 60, m: [3, 8, 3, 3], rows: [R('text', { text: 'BOBBY DENTAL LAB', size: 'L', bold: 1, align: 'c' }), R('field', { f: 'today', align: 'c' })] });

const pdSaved = () => (BDL_PR.data && BDL_PR.data.designs) || {};
const pdGroup = key => PD_KINDS[key] || 'custom';
const pdGet = key => JSON.parse(JSON.stringify(pdSaved()[key] || PD_DEF[key] || PD_NEW()));
const pdCustoms = () => Object.keys(pdSaved()).filter(k => !PD_KINDS[k]);
const pdName = key => PD_KINDS[key] ? key : (pdSaved()[key] || {}).name || key;

// Values of one print job for its design.
function pdVals(group, j, lab) {
  const today = prD(new Date());
  if (group === 'case') { const c = j.c || {};
    return { code: c.code, patient: c.patient, doctor: c.doctor, clinic: c.clinic, service: c.service, detail: c.detail, due: prD(c.due),
      delivery: c.delivery === 'Internal (PROSmile)' ? 'By hand' : c.delivery, handledBy: c.handledBy || j.by, notes: c.notes,
      urgent: c.urgent ? 'URGENT · BY ' + prD(c.urgent) : '', design: c.design ? 'DESIGN APPROVAL REQUIRED' : '', today: today, _qr: c.code };
  }
  if (group === 'ship') { const s = j.s || {}, cs = s.cases || [];
    return { shipId: s.id, colId: s.colId, clinic: s.clinic, doctor: s.doctor, address: s.address, phone: s.clinicPhone || s.phone,
      cases: { html: cs.map(x => prE(x.code + ' ' + x.patient)).join('<br>') }, count: cs.length ? cs.length + ' case' + (cs.length === 1 ? '' : 's') : '',
      labName: lab.name, labAddress: lab.address, labPhone: lab.phone, today: today, _qr: s.colId || s.id };
  }
  if (group === 'stock') { const l = j.l || {};
    return { name: l.name, subtitle: l.subtitle, exp: l.exp ? 'EXP : ' + l.exp : '', net: l.net, storage: l.storage, warning: l.warning, today: today, _qr: l.name };
  }
  return { today: today };
}
function pdSample(group) {
  const due = new Date(Date.now() + 3 * 864e5);
  if (group === 'case') return { c: { code: 'BDL-0123', patient: 'Nur Aisyah 1234', doctor: 'Dr Sample', clinic: 'Klinik Pergigian Sample', service: 'Night Guard',
    detail: 'Upper · 2.0 mm (essential)', due: due, delivery: 'Courier', handledBy: 'Daus', urgent: due, design: true }, by: 'Daus' };
  if (group === 'ship') return { s: { id: 'S-0001', colId: 'C-0001', clinic: 'Klinik Pergigian Sample', doctor: 'Dr Sample', address: 'No 1, Jalan Sample, 25000 Kuantan',
    clinicPhone: '012-345 6789', cases: [{ code: 'BDL-0123', patient: 'Nur Aisyah 1234' }, { code: 'BDL-0124', patient: 'Ahmad 5678' }] } };
  if (group === 'stock') { const l = ((BDL_PR.data || {}).allLabels || [])[0] || { name: 'MODEL RESIN', subtitle: 'INVISIBLE DENTURE BASE RESIN', net: '1KG', storage: 'Store in a dry place.', warning: 'Avoid skin contact.' };
    return { l: Object.assign({}, l, { exp: '12/2027' }) };
  }
  return {};
}

// One design + values → HTML (mm units, black only).
function pdHTML(d, v, outline) {
  const m = (d.m || [0, 0, 0, 0]).map(Number), corner = (d.rows || []).find(r => r.t === 'qr' && r.align === 'corner');
  let beforeLine = !!corner;
  const al = a => ({ c: 'center', r: 'right' })[a] || 'left';
  const rows = (d.rows || []).map(r => {
    const st = `font-size:${PD_SIZES[r.size] || 7}pt;font-weight:${r.bold ? 900 : 400};text-align:${al(r.align)};line-height:1.2;${r.up ? 'text-transform:uppercase;' : ''}`
      + `${r.box ? 'border:.5mm solid #000;padding:.3mm 1mm;margin:.6mm 0;' : ''}${beforeLine ? `margin-right:${PD_QR[corner.size] + 1}mm;` : ''}overflow-wrap:anywhere`;
    if (r.t === 'line') { beforeLine = false; return '<div style="border-bottom:.4mm solid #000;margin:1mm 0"></div>'; }
    if (r.t === 'gap') return `<div style="height:${PD_GAP[r.size] || 1}mm"></div>`;
    if (r.t === 'logo') return `<div style="text-align:${al(r.align)}"><img src="assets/bdl-logo-thermal.png" alt="" style="height:${PD_LOGO[r.size] || 9}mm;filter:grayscale(1) contrast(1.6)"></div>`;
    if (r.t === 'qr') {
      const q = prQR(String(r.text || v._qr || 'BDL'), 200).replace(/width="\d+" height="\d+"/, `width="${PD_QR[r.size] || 17}mm" height="${PD_QR[r.size] || 17}mm"`);
      return r.align === 'corner' ? `<div style="position:absolute;top:${m[0]}mm;right:${m[1]}mm;line-height:0">${q}</div>` : `<div style="text-align:${al(r.align)};line-height:0">${q}</div>`;
    }
    let val = r.t === 'text' ? prE(r.text || '').replace(/\n/g, '<br>') : v[r.f];
    if (val && typeof val === 'object') val = val.html; else if (r.t === 'field') val = prE(val == null ? '' : String(val));
    if (!val) return '';
    if (r.t === 'field' && r.label) return `<div style="${st};display:flex;justify-content:space-between;gap:2mm;border-bottom:.2mm dashed #000"><span style="font-weight:400">${prE(PD_LABEL[r.f] || '')}</span><span style="text-align:right">${val}</span></div>`;
    return `<div style="${st}">${val}</div>`;
  }).join('');
  return `<div style="position:relative;box-sizing:border-box;width:${d.w}mm;height:${d.h}mm;padding:${m[0]}mm ${m[1]}mm ${m[2]}mm ${m[3]}mm;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff">`
    + (outline ? `<div style="position:absolute;inset:${m[0]}mm ${m[1]}mm ${m[2]}mm ${m[3]}mm;border:.3mm dashed #000"></div>` : '') + rows + '</div>';
}
function pdPage(d, v, outline) {                                     // → [size key, html] for bdlPrintJobs
  const k = 'pd' + d.w + 'x' + d.h;
  PR_SIZE[k] = d.w + 'mm ' + d.h + 'mm';
  return [k, pdHTML(d, v, outline).replace(/^<div style="/, '<div style="margin:0;')];
}

// Printing uses the designs (saved ones, else the defaults). Courier list keeps its own layout.
const _pdJob = prJob;
prJob = function (j, lab) {
  if (j.kind === 'Test') {
    const key = (j.data || {}).design || ((j.data || {}).size === 'receipt' ? 'Job ticket' : 'Stock label');
    const d = pdGet(key), g = pdGroup(key);
    return pdPage(d, Object.assign(pdVals(g, pdSample(g), lab || {}), { _qr: 'BDL TEST' }), true);
  }
  const key = j.kind === 'Custom label' ? j.ref : j.kind;
  if (!PD_KINDS[key] && !pdSaved()[key]) return _pdJob(j, lab);
  return pdPage(pdGet(key), pdVals(pdGroup(key), j, lab || {}), false);
};

// ---------- Print Station: Edit designs button (owner) + own labels card ----------
const bdlIsOwnerLab = () => !!(BDL.lab && BDL.lab.me && BDL.lab.me.isOwner);
const _pdStation = printStationHTML;
printStationHTML = function () {
  let h = _pdStation();
  if (!BDL_PR.data) return h;
  if (bdlIsOwnerLab()) h = h.replace('<h1 style="margin:6px 0">Print Station</h1>', '<h1 style="margin:6px 0">Print Station</h1><button class="btn sm" style="margin:0 0 6px" onclick="pdOpen()">✏️ Edit designs</button>');
  const cu = pdCustoms();
  if (cu.length) h = h.replace('<div class="card" style="max-width:none"><h3 style="margin-top:0">Other</h3>', `<div class="card" style="max-width:none"><h3 style="margin-top:0">🏷 Own labels</h3>
    <div class="grid"><div class="field"><label for="pdCu">Label</label><select id="pdCu">${cu.map(k => `<option value="${prE(k)}">${prE(pdName(k))}</option>`).join('')}</select></div>
    <div class="field"><label for="pdCuN">How many</label><input id="pdCuN" type="number" min="1" max="50" value="1"></div></div>
    <div class="actions"><span></span><button class="btn primary" onclick="bdlPrAdd({kind:'Custom label',ref:document.getElementById('pdCu').value,copies:+document.getElementById('pdCuN').value||1},'Label')">Print label</button></div></div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">Other</h3>`);
  return h.replace('Wording comes from the StockLabels tab in the Sheet.', bdlIsOwnerLab() ? 'Wording: ✏️ Edit designs → Stock label.' : '');
};

// ---------- the editor ----------
const PD = { key: 'Job ticket', d: null };
function pdOpen(key) {
  if (!BDL_PR.data) return;
  PD.key = key || PD.key; PD.d = pdGet(PD.key);
  STAFF_VIEW = 'printdesign';
  const t = document.getElementById('stTop'); if (t) t.textContent = 'STAFF PORTAL / PRINT DESIGNS';
  pdDraw(); window.scrollTo(0, 0);
}
function pdOptions(group, r) {
  const f = PD_FIELDS[group], cur = r.t === 'field' ? 'f:' + r.f : r.t;
  const o = Object.keys(f).map(k => [`f:${k}`, f[k]]).concat([['text', '✍️ Own text'], ['qr', '▦ QR code'], ['logo', '🖼 Logo'], ['line', '— Line'], ['gap', '↕ Space']]);
  return o.map(([v, l]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${prE(l)}</option>`).join('');
}
function pdDraw() {
  const d = PD.d, g = pdGroup(PD.key), cu = pdCustoms(), num = (id, v, lab) => `<div class="field"><label for="${id}">${lab}</label><input id="${id}" type="number" step="0.5" value="${v}" oninput="pdNum()"></div>`;
  const sel = (n, opts, cur) => `<select data-k="${n}" onchange="pdRow(this)">${opts.map(([v, l]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
  const rows = d.rows.map((r, i) => `<div class="pd-row" data-i="${i}">
    <div class="pd-r1"><select data-k="type" onchange="pdRow(this)">${pdOptions(g, r)}</select>
      <button class="btn sm" title="Up" onclick="pdMove(${i},-1)">↑</button><button class="btn sm" title="Down" onclick="pdMove(${i},1)">↓</button><button class="btn sm" title="Delete" onclick="pdMove(${i},0)">🗑</button></div>
    ${r.t === 'text' || r.t === 'qr' ? `<textarea data-k="text" rows="${r.t === 'qr' ? 1 : 2}" placeholder="${r.t === 'qr' ? 'QR text (empty = case / collection ID)' : 'Your text'}" oninput="pdRow(this)">${prE(r.text || '')}</textarea>` : ''}
    ${r.t === 'line' ? '' : `<div class="pd-r2">${sel('size', Object.keys(PD_SIZES).map(s => [s, s]), r.size)}
      ${sel('align', [['l', 'Left'], ['c', 'Centre'], ['r', 'Right']].concat(r.t === 'qr' ? [['corner', 'Top-right corner']] : []), r.align)}
      ${r.t === 'field' || r.t === 'text' ? `<label><input type="checkbox" data-k="bold" ${r.bold ? 'checked' : ''} onchange="pdRow(this)"> Bold</label>
      <label><input type="checkbox" data-k="up" ${r.up ? 'checked' : ''} onchange="pdRow(this)"> ABC</label><label><input type="checkbox" data-k="box" ${r.box ? 'checked' : ''} onchange="pdRow(this)"> Box</label>` : ''}
      ${r.t === 'field' && PD_LABEL[r.f] ? `<label><input type="checkbox" data-k="label" ${r.label ? 'checked' : ''} onchange="pdRow(this)"> With title</label>` : ''}</div>`}</div>`).join('');
  const labels = g === 'stock' ? `<div class="card" style="max-width:none"><h3 style="margin-top:0">Stock labels (wording)</h3>
    ${(BDL_PR.data.allLabels || []).map(l => `<div class="kv"><span><b>${prE(l.name)}</b> ${prE(l.subtitle || '')} · ${prE(l.net || '')}${l.active ? '' : ' <small class="muted">(hidden)</small>'}</span><button class="btn sm" onclick="pdLabel('${prE(l.id)}')">Edit</button></div>`).join('') || '<p class="muted">None yet.</p>'}
    <div class="actions"><span></span><button class="btn" onclick="pdLabel('')">+ New stock label</button></div></div>` : '';
  document.getElementById('staffContent').innerHTML = `<div class="eyebrow">PRINT STATION</div><div class="dash-head"><div><h1 style="margin:6px 0">Print designs</h1>
    <p class="muted" style="margin:0;line-height:1.6"><span style="display:block">Choose what to change. The preview shows the real size.</span><span style="display:block">Save, then tap Test print.</span></p></div>
    <button class="btn" onclick="staffShow('print')">← Print Station</button></div>
    <div class="field"><label for="pdSel">Design</label><select id="pdSel" onchange="pdOpen(this.value==='__new'?pdNewKey():this.value)">
      ${Object.keys(PD_KINDS).concat(cu).map(k => `<option value="${prE(k)}"${k === PD.key ? ' selected' : ''}>${prE(pdName(k))}${pdSaved()[k] ? '' : ' (default)'}</option>`).join('')}
      ${PD_KINDS[PD.key] || cu.indexOf(PD.key) >= 0 ? '' : `<option value="${prE(PD.key)}" selected>${prE(d.name || 'New label')} (not saved)</option>`}<option value="__new">➕ New label…</option></select></div>
    <div class="pd-wrap"><div class="pd-prev"><div id="pdPrev"></div><small class="muted">Dashed box = printed area (inside the margins).</small></div>
    <div class="pd-edit">
      ${g === 'custom' ? `<div class="field"><label for="pdNm">Label name</label><input id="pdNm" value="${prE(d.name || '')}" oninput="PD.d.name=this.value"></div>` : ''}
      <div class="grid">${num('pdW', d.w, 'Paper width (mm)')}${num('pdH', d.h, 'Paper height (mm)')}</div>
      <div class="pd-m">${num('pdM0', d.m[0], 'Top')}${num('pdM1', d.m[1], 'Right')}${num('pdM2', d.m[2], 'Bottom')}${num('pdM3', d.m[3], 'Left')}</div>
      <small class="muted" style="display:block;margin:-4px 0 10px">Margins in mm. Text cut on the right? Make Right bigger.</small>
      <h3 style="margin:8px 0">Rows (top to bottom)</h3>${rows}
      <button class="btn" onclick="pdAdd()">+ Add row</button>
      <div class="actions" style="flex-wrap:wrap;gap:8px"><button class="btn" style="color:#b3261e" onclick="pdReset()">${g === 'custom' ? '🗑 Delete label' : '↺ Back to default'}</button>
        <span style="flex:1"></span><button class="btn" onclick="pdTest()">🖨 Test print</button><button class="btn primary" id="pdSave" onclick="pdSave()">Save</button></div>
    </div></div>${labels}`;
  pdPreview();
}
function pdPreview() {
  const el = document.getElementById('pdPrev'); if (!el) return;
  const g = pdGroup(PD.key), d = PD.d, px = d.w * 3.78, k = Math.min(1.6, (el.parentElement.clientWidth - 28) / px) || 1;
  el.style.height = (d.h * 3.78 * k + 4) + 'px';
  el.innerHTML = `<div style="transform:scale(${k});transform-origin:0 0;width:${px}px;box-shadow:0 1px 6px rgba(0,0,0,.25)">${pdHTML(d, pdVals(g, pdSample(g), BDL_PR.data.lab || {}), true)}</div>`;
}
function pdNum() {
  const v = id => Number(document.getElementById(id).value) || 0;
  PD.d.w = v('pdW'); PD.d.h = v('pdH'); PD.d.m = [v('pdM0'), v('pdM1'), v('pdM2'), v('pdM3')];
  pdPreview();
}
function pdRow(el) {
  const i = +el.closest('.pd-row').dataset.i, r = PD.d.rows[i], k = el.dataset.k;
  if (k === 'type') {
    const v = el.value;
    if (v.startsWith('f:')) { r.t = 'field'; r.f = v.slice(2); } else { r.t = v; delete r.f; }
    if (r.t === 'qr' && !PD_QR[r.size]) r.size = 'M';
    return pdDraw();
  }
  if (el.type === 'checkbox') r[k] = el.checked ? 1 : 0; else r[k] = el.value;
  if (k === 'align') return pdDraw();
  pdPreview();
}
function pdMove(i, dir) {
  const rows = PD.d.rows;
  if (dir === 0) rows.splice(i, 1);
  else { const j = i + dir; if (j < 0 || j >= rows.length) return; [rows[i], rows[j]] = [rows[j], rows[i]]; }
  pdDraw();
}
function pdAdd() { PD.d.rows.push(R('text', { text: 'New text' })); pdDraw(); }
function pdNewKey() { let n = 1; while (pdSaved()['X' + n]) n++; PD.d = PD_NEW(); return 'X' + n; }
async function pdSave() {
  const b = document.getElementById('pdSave'); b.disabled = true; b.textContent = 'Saving…';
  try {
    if (pdGroup(PD.key) === 'custom' && !String(PD.d.name || '').trim()) throw new Error('Type the label name.');
    const r = await BDL.api('printDesignSave', { key: PD.key, design: PD.d });
    BDL_PR.data.designs = r.designs; toast('Design saved'); pdOpen(PD.key);
  } catch (e) { alert('Not saved: ' + e.message); b.disabled = false; b.textContent = 'Save'; }
}
async function pdReset() {
  const custom = pdGroup(PD.key) === 'custom';
  if (!confirm(custom ? 'Delete this label design?' : 'Go back to the default design? Your changes to it are removed.')) return;
  try {
    if (pdSaved()[PD.key]) { const r = await BDL.api('printDesignSave', { key: PD.key, design: null }); BDL_PR.data.designs = r.designs; }
    toast(custom ? 'Label deleted' : 'Default design back');
    pdOpen(custom ? 'Job ticket' : PD.key);
  } catch (e) { alert('Not done: ' + e.message); }
}
async function pdTest() {
  if (JSON.stringify(PD.d) !== JSON.stringify(pdGet(PD.key))) { alert('Save first, then Test print.'); return; }
  try {
    await BDL.api('printAdd', { kind: 'Test', design: PD.key });
    toast(bdlIsPrintPC() ? 'Test print added' : 'Test print sent to the Print PC');
    if (bdlIsPrintPC()) { await bdlPrLoad(false); const j = BDL_PR.data.queued.find(x => x.kind === 'Test'); if (j) bdlPrNow(j.id); }
  } catch (e) { alert(e.message); }
}

// Stock label wording
function pdLabel(id) {
  const l = (BDL_PR.data.allLabels || []).find(x => x.id === id) || { name: '', subtitle: '', net: '', storage: '', warning: '', active: true };
  const f = (k, lab, ta) => `<div class="field"><label for="sl_${k}">${lab}</label>${ta ? `<textarea id="sl_${k}" rows="3">${prE(l[k] || '')}</textarea>` : `<input id="sl_${k}" value="${prE(l[k] || '')}">`}</div>`;
  openModal(`<div class="eyebrow">STOCK LABEL</div><h2 style="margin:4px 0 10px">${id ? 'Edit label' : 'New stock label'}</h2>
    ${f('name', 'Name (big)')}${f('subtitle', 'Subtitle')}${f('net', 'Net weight, e.g. 1KG')}${f('storage', 'Storage text', 1)}${f('warning', 'Warning text', 1)}
    <label class="setting-row"><input type="checkbox" id="sl_active" ${l.active ? 'checked' : ''}> Show in the Print Station list</label>
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="pdLabelSave('${prE(id)}')">Save</button></div>`);
}
async function pdLabelSave(id) {
  const v = k => document.getElementById('sl_' + k).value;
  try {
    const r = await BDL.api('stockLabelSave', { id: id, name: v('name'), subtitle: v('subtitle'), net: v('net'), storage: v('storage'), warning: v('warning'), active: document.getElementById('sl_active').checked });
    BDL_PR.data = Object.assign(BDL_PR.data, r); closeModal(); toast('Label saved'); pdDraw();
  } catch (e) { alert('Not saved: ' + e.message); }
}
