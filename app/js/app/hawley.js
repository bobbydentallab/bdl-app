// Hawley retainer in the case form (mockup V76): picture sticks to the top,
// Customise tabs right under it, Upper/Lower can have different designs,
// patient can design it on the public page and send back a link.
(function () {
  const K = window.HWK;
  let D = { U: K.neu(), L: null }, SAME = true, ARCH = 'U';
  D.L = D.U;
  const jaws = () => retJaws();                       // ['U'], ['L'] or ['U','L']
  const both = () => RET.jaw === 'Both';
  const diff = () => both() && !SAME;
  const curArch = () => diff() ? ARCH : (RET.jaw === 'Lower' ? 'L' : 'U');
  const cur = () => diff() ? D[ARCH] : D.U;
  const P = k => (PL.find(p => p.dept === 'Hawley Retainer' && p.item === k) || { versions: [{ price: 0 }] }).versions.slice(-1)[0].price;
  const extras = h => (h.two ? 1 : 0) + (h.gl.length ? 1 : 0) + (h.txOn && h.text ? 1 : 0) + h.chars.length;
  const price = h => P('Standard') + (h.two ? P('Custom colour') : 0) + (h.gl.length ? P('Add glitter') : 0) + (h.txOn && h.text ? P('Add text') : 0) + h.chars.length * P('Add character') + K.compCount(h) * P('Add component');
  const designs = () => diff() ? [['U', D.U], ['L', D.L]] : jaws().map(a => [a, D.U]);
  const total = () => designs().reduce((s, [, h]) => s + price(h), 0);
  window.bdlHawley = { designs, same: () => !diff() };

  function sync() { K.cur = cur(); K.ctx.lower = curArch() === 'L'; HW = K.cur; }
  function pics() {
    if (diff()) return K.svg(D[ARCH], ARCH, { comp: true, label: true });
    if (both()) return `<div class="hk-two">${K.svg(D.U, 'U', { comp: true, label: true })}${K.svg(D.U, 'L', { comp: true, label: true })}</div>`;
    return K.svg(D.U, curArch(), { comp: true, label: true });
  }
  const dots = h => `<i style="background:${K.PL.find(c => c[0] === h.plate)[2]}"></i>${h.two ? `<i style="background:${K.PL.find(c => c[0] === h.plate2)[2]}"></i>` : ''}`;
  function prev() {
    const h = cur(), n = extras(h), c = K.compCount(h);
    const sw = diff() ? `<div class="hk-arch">${['U', 'L'].map(a => `<button type="button" class="${ARCH === a ? 'on' : ''}" onclick="bdlHwArch('${a}')">${a === 'U' ? 'Upper' : 'Lower'} ${dots(D[a])}</button>`).join('')}</div><div class="hk-saved">✓ Both designs are kept — switching never loses one</div>` : '';
    return `${pics()}<div class="hk-pr">${sw}<small>Per jaw</small><b>${rm(price(h))}</b><small>${n} extra${n === 1 ? '' : 's'} · ${c} component${c === 1 ? '' : 's'}</small></div>`;
  }
  function inner() {
    sync();
    const h = cur();
    return (both() ? `<label class="hk-same"><input type="checkbox" ${SAME ? '' : 'checked'} onchange="bdlHwSame(!this.checked)"> Upper and lower are different</label>` : '') +
      `<div class="hk-prev" id="hkPrev">${prev()}</div><div id="hkTabs">${K.tabs()}</div>` +
      `<details class="hk-cmp" ${K.compCount(h) ? 'open' : ''}><summary>Components <span class="muted">(each ${rm(P('Add component'))})</span></summary>${K.compHTML()}</details>` +
      `<div class="hk-import"><b>Let the patient design it</b><small class="hk-hint">Send the patient the design page. They send back their design link — paste it here.</small>
        <div class="hk-row"><button type="button" class="hk-btn" onclick="bdlHwSend()">📤 Send design page to patient</button></div>
        <div class="hk-row"><input id="hkImp" placeholder="Paste the patient's design link"><button type="button" class="hk-btn blk" onclick="bdlHwImport()">Use</button></div></div>`;
  }
  function draw() { const b = document.getElementById('hkBox'); if (b) b.innerHTML = inner(); if (typeof wzUpdateEst === 'function') wzUpdateEst(); }
  K.onChange = function (typing) {
    if (!typing) return draw();
    sync();
    const p = document.getElementById('hkPrev'); if (p) p.innerHTML = prev();
    const t = document.querySelector('#hkTabs .hk-tabs'); if (t) { const tmp = document.createElement('div'); tmp.innerHTML = K.tabs(); t.replaceWith(tmp.querySelector('.hk-tabs')); }
    if (typeof wzUpdateEst === 'function') wzUpdateEst();
  };
  window.bdlHwArch = function (a) {
    if (a !== ARCH) toast((ARCH === 'U' ? 'Upper' : 'Lower') + ' design saved ✓');
    ARCH = a; draw();
  };
  window.bdlHwSame = function (same) {
    SAME = same;
    if (same) { D.L = D.U; ARCH = 'U'; } else { D.L = K.clone(D.U); }
    draw();
  };
  const pageUrl = () => new URL('../hawley/', location.href).href;
  window.bdlHwSend = function () {
    const url = pageUrl(), text = 'Design your Hawley retainer here, then send the design back to me: ' + url;
    if (navigator.share) { navigator.share({ title: 'Design your Hawley retainer', text, url }).catch(() => {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Link copied — paste it to the patient'), () => prompt('Copy this link for the patient:', url));
  };
  window.bdlHwImport = function () {
    const v = (document.getElementById('hkImp') || {}).value || '';
    const h = K.load(v);
    if (!h) { warnBox(['That is not a Hawley design link. Ask the patient to tap "Send to my dentist" again.']); return; }
    const t = cur(); h.comp = t.comp;                // components stay the doctor's choice
    Object.keys(t).forEach(k => delete t[k]); Object.assign(t, h);
    draw(); toast('Patient design loaded ✓' + (diff() ? ' (' + (ARCH === 'U' ? 'Upper' : 'Lower') + ')' : ''));
  };

  // the old designer is replaced by the new one
  hawleyHTML = function () { return `<div id="hkBox">${inner()}</div>`; };
  const _rr = retRender;
  retRender = function () {
    _rr.apply(this, arguments);
    if (RET.type !== 'Hawley') return;
    document.querySelectorAll('#retBody .r-step label.lbl').forEach(l => { if (/^Design it/.test(l.textContent)) { l.textContent = 'Design it'; const st = l.closest('.r-step'); if (st) st.classList.add('hk-step'); } });
  };
  const _ws = wzStart;
  wzStart = function () { D = { U: K.neu(), L: null }; D.L = D.U; SAME = true; ARCH = 'U'; K.ui.tab = 'plate'; K.ui.sub = 1; return _ws.apply(this, arguments); };

  const isHw = () => WZ.svc === 'Retainer' && RET.type === 'Hawley';
  const _est = wzEstimate;
  wzEstimate = function () {
    if (!isHw()) return _est.apply(this, arguments);
    const n = jaws().length;
    if (!n) return { v: 0, note: 'choose the arch' };
    return { v: total(), note: diff() ? `Upper ${rm(price(D.U))} + Lower ${rm(price(D.L))}` : `${n} jaw × ${rm(price(D.U))}` };
  };
  const _bd = wzBreakdown;
  wzBreakdown = function () {
    if (!isHw()) return _bd.apply(this, arguments);
    const r = [];
    designs().forEach(([a, h]) => {
      const j = a === 'U' ? 'Upper' : 'Lower';
      r.push([`${j} · Hawley standard`, P('Standard')]);
      if (h.two) r.push([`${j} · 2nd colour`, P('Custom colour')]);
      if (h.gl.length) r.push([`${j} · Glitter`, P('Add glitter')]);
      if (h.txOn && h.text) r.push([`${j} · Text`, P('Add text')]);
      if (h.chars.length) r.push([`${j} · Character × ${h.chars.length}`, h.chars.length * P('Add character')]);
      if (K.compCount(h)) r.push([`${j} · Components × ${K.compCount(h)}`, K.compCount(h) * P('Add component')]);
    });
    return r;
  };
  const _dl = wzDetailLines;
  wzDetailLines = function () {
    if (!isHw()) return _dl.apply(this, arguments);
    if (diff()) return ['Hawley · Both (different designs)'].concat(K.lines(D.U, '  Upper · '), K.lines(D.L, '  Lower · '));
    return ['Hawley · ' + RET.jaw + (both() ? ' (same design)' : '')].concat(K.lines(D.U));
  };
  const _ms = wzMissing;
  wzMissing = function () {
    const m = _ms.apply(this, arguments) || [];
    if (!isHw() || !jaws().length) return m;
    designs().forEach(([a, h], i) => {
      if (diff() === false && i > 0) return;
      const j = diff() ? (a === 'U' ? 'Upper: ' : 'Lower: ') : '';
      if (h.txOn && !h.text.trim()) m.push(j + 'Type the name for the text, or untick "Add text".');
      if (h.two && h.pat === 'F' && !h.patNote.trim()) m.push(j + 'Describe the colour pattern (pattern F).');
      if (h.chars.includes('other') && !h.chOther.trim()) m.push(j + 'Type which character you want (Other character).');
    });
    return m;
  };
  const _tat = wzTatDays;
  wzTatDays = function () {
    const d = _tat.apply(this, arguments);
    return isHw() && designs().some(([, h]) => K.hasOther(h)) ? Math.max(d, 84) : d;  // pre-order: up to 14 weeks (6 working days a week)
  };
})();
