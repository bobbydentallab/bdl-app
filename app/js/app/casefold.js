// New case, step 2 "Case form" as fold-up sections (mockup V71, layout 1 — Dr Bobby, 12 Dec 2026).
// 1 What are we making?  2 Case details  3 How do you send the case?  4 Delivery
// One section open at a time; a finished section folds to one line with its answer and "Change".
// The questions themselves are the existing V69 forms: their elements are moved into the sections, not rebuilt.

// ---- the case tree: Retainer → Essix / Hawley, Removable → Repair ----
(function () {
  const pro = WZ_GROUPS.find(g => g.g === 'Prosthodontic');
  const rem = pro && pro.subs.find(s => s.l === 'Removable');
  if (rem && !rem.kids.some(k => k.l === 'Repair')) {
    rem.kids.push({ l: 'Repair', h: 'Broken · add tooth · clasp · mesh · reline', svc: 'Others', oth: 'Repair' });
    rem.h = 'Denture · Special tray · Bite rim · Repair';
  }
  pro && (pro.hint = 'Crowns, bridges, dentures, repairs');
  const ort = WZ_GROUPS.find(g => g.g === 'Orthodontic');
  const ret = ort && ort.subs.find(s => s.l === 'Retainer');
  if (ret && !ret.kids) {
    ret.kids = [{ l: 'Essix', h: 'Clear vacuum-formed', svc: 'Retainer', ret: 'Essix' }, { l: 'Hawley', h: 'Acrylic plate + wire', svc: 'Retainer', ret: 'Hawley' }];
    delete ret.svc;
  }
})();
const _cfApply = wzApply;
wzApply = function (x) {
  _cfApply(x);
  if (x && x.ret) { RET.type = x.ret; retRender(); document.querySelectorAll('#retBody .r-step').forEach((s, i) => { if (i === 0) s.style.display = 'none'; else { const n = s.querySelector('.r-n'); if (n) n.textContent = i; } }); }
};

// ---- Repair (Others form). Prices from the price list (group "Conventional Acrylic Denture · Repair"; Owner portal → Price list) ----
const REPAIR_ITEMS = [['broken', 'Broken / cracked', 0, false], ['add', 'Add tooth', 12, true], ['reattach', 'Reattach tooth', 10, true],
  ['clasp', 'Add clasp', 25, true], ['mesh', 'Add mesh', 25, false], ['reline', 'Reline', 50, false], ['rebase', 'Rebase', 100, false]];
const REP_GROUP = 'Conventional Acrylic Denture · Repair';
function repPrice(item, dflt) {                                   // price valid today, else the default above
  const p = PL.find(x => x.dept === REP_GROUP && x.item === item);
  const v = p && (typeof priceAt === 'function' ? priceAt(p) : p.versions[p.versions.length - 1]);
  return v ? Number(v.price) : dflt;
}
const repStdFee = () => repPrice('Standard repair fee', 50);
const repItemPrice = k => { const r = REPAIR_ITEMS.find(x => x[0] === k); return k === 'broken' ? 0 : repPrice(r[1], r[2]); };
let REP = { jaw: '', n: {} };
const repStd = () => ['broken', 'add', 'reattach', 'clasp', 'mesh'].some(k => REP.n[k]);
function repTotal() {
  let v = repStd() ? repStdFee() : 0;
  REPAIR_ITEMS.forEach(([k, , , count]) => { if (REP.n[k]) v += repItemPrice(k) * (count ? REP.n[k] : 1); });
  return v;
}
function repSet(k, v) { REP.n[k] = Math.max(0, v); othRender(); }
const _cfOth = othRender;
othRender = function () {
  if (OTH.type !== 'Repair') { REP = { jaw: '', n: {} }; return _cfOth(); }
  const b = document.getElementById('othBody'); if (!b) return;
  const keep = (document.getElementById('wzOthNotes') || {}).value || '';
  b.innerHTML = `<h3 style="margin-top:0">Denture repair</h3>
   <label class="lbl">Which denture?</label><div class="opt-pills">${['Upper', 'Lower'].map(a => `<label class="opt"><input type="radio" name="repJaw" ${REP.jaw === a ? 'checked' : ''} onchange="REP.jaw='${a}';OTH.jaws={U:${a === 'Upper'},L:${a === 'Lower'}};othRender()"> ${a}</label>`).join('')}</div>
   <label class="lbl" style="margin-top:12px">What to repair <span class="muted" style="font-weight:normal">(tap all that apply)</span></label>
   <div class="rep-list">${REPAIR_ITEMS.map(([k, l, , count]) => {
     const n = REP.n[k] || 0, p = repItemPrice(k);
     return `<div class="rep-row ${n ? 'on' : ''}"><div><b>${l}</b><small>${k === 'reline' || k === 'rebase' ? rm(p) + ' · no standard fee' : k === 'broken' ? 'standard repair fee' : '+' + rm(p) + (count ? ' each' : ' · max 1')}</small></div>
       ${count ? `<div class="rep-n"><button type="button" onclick="repSet('${k}',${n - 1})">−</button><b>${n}</b><button type="button" onclick="repSet('${k}',${n + 1})">＋</button></div>`
         : `<button type="button" class="rep-t" onclick="repSet('${k}',${n ? 0 : 1})">${n ? '✓' : '＋'}</button>`}</div>`;
   }).join('')}</div>
   <p class="muted" style="font-size:12px;margin:8px 0 0">Standard repair fee ${rm(repStdFee())} + items. Ready in 1 working day.</p>
   <div class="field" style="margin-top:14px"><label for="wzOthNotes">Instructions to lab <span class="muted" style="font-weight:normal">(optional)</span></label><textarea id="wzOthNotes" rows="3"></textarea></div>`;
  document.getElementById('wzOthNotes').value = keep;
};
const _cfEst = wzEstimate;
wzEstimate = function () {
  if (WZ.svc === 'Others' && OTH.type === 'Repair') return { v: repTotal(), note: REP.jaw ? REP.jaw + ' denture' : 'choose the denture' };
  return _cfEst();
};
const _cfLines = wzDetailLines;
wzDetailLines = function () {
  if (WZ.svc === 'Others' && OTH.type === 'Repair') {
    return ['Denture repair · ' + (REP.jaw || '—')].concat(REPAIR_ITEMS.filter(([k]) => REP.n[k]).map(([k, l, , c]) => '  ' + l + (c ? ' × ' + REP.n[k] : '')));
  }
  return _cfLines();
};
const _cfMiss = wzMissing;
wzMissing = function () {
  if (WZ.svc === 'Others' && OTH.type === 'Repair') {
    const m = _cfMiss().filter(x => !/^Choose the item/.test(x));
    if (!REP.jaw) m.push('Repair: choose the upper or lower denture.');
    if (!REPAIR_ITEMS.some(([k]) => REP.n[k])) m.push('Repair: tap what needs repairing.');
    return m;
  }
  // Fixed, design only (no arch to fabricate): no shade and no shade photo needed (Dr Bobby, 14 Dec 2026).
  if (WZ.svc === 'Fixed Prosthodontic' && teeth.size &&
      !['upper', 'lower'].some(a => (a === 'upper' ? upper : lower).some(x => teeth.has(x)) && fixedArch[a].service === 'Fabricate'))
    return _cfMiss().filter(x => !/shade|photo/i.test(x));
  return _cfMiss();
};
const _cfTat = wzTatDays;
wzTatDays = function () { return WZ.svc === 'Others' && OTH.type === 'Repair' ? 1 : _cfTat(); };

// ---- "What are we making?" as steps: department → category → type ----
wzGroupDraw = function () {
  const el = document.getElementById('wzGroup'); if (!el) return;
  const G = WZ_GROUPS.find(x => x.g === WZG.g), S = G && G.subs ? G.subs.find(x => x.l === WZG.s) : null;
  const path = [WZG.g, WZG.s, WZG.k].filter(Boolean);
  let opts = null, title = '', pick = '';
  if (!G) { opts = WZ_GROUPS.map(x => ({ l: x.g, h: x.hint })); title = '1 · Choose a department'; pick = 'wzPickG'; }
  else if (G.subs && !S) { opts = G.subs; title = '2 · Choose a category'; pick = 'wzPickS'; }
  else if (S && S.kids && !WZG.k) { opts = S.kids; title = '3 · Choose a type'; pick = 'wzPickK'; }
  el.innerHTML = (path.length ? `<div class="cf-crumb">${path.map((p, i) => (i ? '<i>›</i>' : '') + `<b>${esc(p)}</b>`).join('')}<button type="button" onclick="cfRestart()">Start again</button></div>` : '') +
    (opts ? `<div class="cf-q">${title}</div>` + opts.map(o => `<button type="button" class="cf-opt ${o.soon ? 'soon' : ''}" ${o.soon ? 'disabled' : ''} onclick="${pick}('${o.l}')"><div><b>${esc(o.l)}</b>${o.h ? `<small>${esc(o.h)}</small>` : ''}</div><span>${o.soon ? 'soon' : '›'}</span></button>`).join('') : '');
  cfRefresh();
};
function cfRestart() {
  WZG = { g: '', s: '', k: '' }; WZ.svc = '';
  document.querySelectorAll('#wzForms > *').forEach(f => f.classList.add('hidden'));
  wzGroupDraw();
}
['wzPickG', 'wzPickS', 'wzPickK'].forEach(n => {
  const f = window[n];
  window[n] = function () { const before = WZ.svc; f.apply(this, arguments); if (cfMade()) cfOpen('det'); else if (before && !WZ.svc) cfOpen('make'); };
});

// ---- the sections ----
let CF_OPEN = 'make';
const cfMade = () => !!WZ.svc && (!WZ_GROUPS.find(x => x.g === WZG.g) || true) && cfLeaf();
function cfLeaf() {
  const G = WZ_GROUPS.find(x => x.g === WZG.g); if (!G) return false;
  if (!G.subs) return true;
  const S = G.subs.find(x => x.l === WZG.s); if (!S) return false;
  return !S.kids || !!WZG.k;
}
const cfSubMissing = m => /submission|scanner|scan file|stl|courier|ship/i.test(m);
const CF_SECS = [
  { id: 'make', t: 'What are we making?', done: () => cfMade(), sum: () => [WZG.g, WZG.s, WZG.k].filter(Boolean).join(' › ') },
  { id: 'det', t: 'Case details', done: () => cfMade() && !wzMissing().some(m => !cfSubMissing(m)), sum: () => { try { return wzDetailLines().map(s => s.trim()).filter(Boolean).slice(0, 6); } catch (e) { return ''; } }, btn: true },
  { id: 'send', t: 'How do you send the case?', done: () => { const r = document.querySelector('input[name="submissionMethod"]:checked'); return !!r && !(/upload to portal/.test(r.value) && !((document.getElementById('scanUp') || {}).files || []).length && !(typeof BDL_FILES !== 'undefined' && BDL_FILES.size)); },
    sum: () => { const r = document.querySelector('input[name="submissionMethod"]:checked'); if (!r) return ''; const b = r.closest('label').querySelector('b').textContent; return /cloud/.test(r.value) ? [b, (document.getElementById('scannerBrand') || {}).value || ''] : b; }, btn: true },
  { id: 'del', t: 'Delivery', done: () => !!document.querySelector('input[name="wzDelivery"]:checked'),
    sum: () => { const r = document.querySelector('input[name="wzDelivery"]:checked'); if (!r) return ''; const s = document.getElementById('wzShipSel'); return r.value === 'Courier' && s && s.selectedIndex >= 0 ? [r.value, s.options[s.selectedIndex].text] : r.value; }, btn: true }
];

// Build the sections once and move the existing form parts into them.
function cfBuild() {
  const p2 = document.getElementById('wzP2'); if (!p2 || document.getElementById('cfWrap')) return;
  const groupCard = document.getElementById('wzGroup') && document.getElementById('wzGroup').closest('.card');
  const files = document.getElementById('wzFiles');
  const delField = document.querySelector('input[name="wzDelivery"]') && document.querySelector('input[name="wzDelivery"]').closest('.field');
  const wrap = document.createElement('div'); wrap.id = 'cfWrap';
  wrap.innerHTML = CF_SECS.map((s, i) => `<div class="cf-acc" id="cf-${s.id}"><div class="cf-h" onclick="cfToggle('${s.id}')"><span class="cf-n">${i + 1}</span><div class="cf-ht"><b>${s.t}</b><small></small></div><span class="cf-ch">Change</span></div><div class="cf-b"></div>${s.btn ? `<div class="cf-done"><button type="button" class="btn primary" onclick="cfNext('${s.id}')">Done ✓</button></div>` : ''}</div>`).join('');
  p2.insertBefore(wrap, p2.firstChild);
  const body = id => wrap.querySelector('#cf-' + id + ' .cf-b');
  ['wzGroup', 'wzRedoNote'].forEach(id => { const e = document.getElementById(id); if (e) body('make').appendChild(e); });
  body('det').appendChild(document.getElementById('wzForms'));
  body('send').appendChild(document.getElementById('wzSubMount'));
  if (delField) { delField.style.marginTop = '0'; const l = delField.querySelector(':scope > label'); if (l) l.style.display = 'none'; body('del').appendChild(delField); }
  if (groupCard) groupCard.style.display = 'none';
  if (files) files.style.display = 'none';
  wrap.addEventListener('change', () => setTimeout(cfRefresh, 30));
  wrap.addEventListener('click', () => setTimeout(cfRefresh, 30));
  wrap.addEventListener('input', () => setTimeout(cfRefresh, 30));
  // a delivery choice folds Delivery straight away (one tap)
  delField && delField.querySelectorAll('input[name="wzDelivery"]').forEach(r => r.addEventListener('change', () => { if (r.value !== 'Courier') setTimeout(() => cfNext('del'), 80); }));
}
function cfOpen(id) { CF_OPEN = id; cfRefresh(); const el = document.getElementById('cf-' + id); if (el) setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); }
function cfToggle(id) { if (id !== 'make' && !cfMade()) return; CF_OPEN = CF_OPEN === id ? '' : id; cfRefresh(); }
function cfNext(id) {
  const s = CF_SECS.find(x => x.id === id);
  if (!s.done()) {
    if (id === 'det') warnBox(wzMissing().filter(m => !cfSubMissing(m)));
    else if (id === 'send') warnBox(['Choose how you are sending the case' + (document.querySelector('input[name="submissionMethod"]:checked') ? ' and attach the scan files.' : '.')]);
    return;
  }
  const nxt = CF_SECS.find(x => x.id !== id && !x.done());
  CF_OPEN = nxt ? nxt.id : '';
  cfRefresh();
  const el = document.getElementById(nxt ? 'cf-' + nxt.id : 'cfWrap');
  if (el) setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
}
function cfRefresh() {
  const wrap = document.getElementById('cfWrap'); if (!wrap) return;
  CF_SECS.forEach((s, i) => {
    const el = document.getElementById('cf-' + s.id), open = CF_OPEN === s.id, done = s.done();
    const ready = s.id === 'make' || cfMade();
    el.className = 'cf-acc' + (open ? ' open' : '') + (done && !open ? ' done' : '') + (!ready ? ' locked' : '');
    el.querySelector('.cf-n').textContent = done && !open ? '✓' : i + 1;
    const txt = open ? (s.id === 'make' ? 'Tap one' : 'Answer below') : done ? s.sum() : ready ? 'Tap to answer' : 'After the step above';
    // one item per row (never one long sentence)
    el.querySelector('.cf-ht small').innerHTML = [].concat(txt).filter(Boolean).map(x => '<span style="display:block">' + esc(x) + '</span>').join('');
  });
}
const _cfLayout = wzLayout;
wzLayout = function () { _cfLayout(); cfBuild(); cfRefresh(); };
const _cfStart = wzStart;
wzStart = function () {
  REP = { jaw: '', n: {} };
  const r = _cfStart.apply(this, arguments);
  CF_OPEN = 'make'; cfBuild(); cfRefresh();
  return r;
};
// Review: anything missing opens its section instead of a long list.
const _cfGo = wzGo;
wzGo = function (n) {
  if (n === 3 && document.getElementById('cfWrap')) {
    const bad = CF_SECS.find(s => !s.done());
    if (bad) { cfOpen(bad.id); cfNext(bad.id); return; }
  }
  return _cfGo(n);
};
