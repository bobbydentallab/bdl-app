// Hawley retainer designer — shared by the doctor app (hawley.js) and the
// patient page (/hawley/). Same picture, same tabs, same rules in both.
// Rules: each customisation has its own max of 2 (base plate colours, glitter
// colours, characters); text max 10 letters. No combined limit.
(function () {
  const K = window.HWK = {};
  K.PL = [['jernih', 'Clear', '#CFE3EE'], ['pink', 'Pink', '#E8508A'], ['hijau', 'Dark green', '#14532D'], ['emas', 'Gold', '#C9952B'], ['biru', 'Blue', '#1D4ED8'], ['kuning', 'Yellow', '#F5D21B'], ['merah', 'Red', '#C81E1E'], ['hitam', 'Black', '#1A1A1A']];
  K.GL = [['perak', 'Silver', '#C9CDD3'], ['rose', 'Rose', '#FF6FA8'], ['ocean', 'Ocean', '#3A86FF'], ['oren', 'Orange', '#FF8A3D'], ['emas', 'Gold', '#FFD700']];
  K.TC = [['putih', 'White', '#FFFFFF'], ['hitam', 'Black', '#111111'], ['emas', 'Gold', '#D2B243']];
  K.CH = [['rama', 'Butterfly', '🦋'], ['penyu', 'Turtle', '🐢'], ['other', 'Other', '⭐']];
  K.PAT = { A: ['Left – right split', 'Colour 1 left · colour 2 right'], B: ['Front – back split', 'Colour 1 front · colour 2 back'], C: ['Centre stripe', 'Colour 1 sides · colour 2 centre'], D: ['Centre block', 'Colour 1 around · colour 2 centre'], E: ['Outer block', 'Colour 1 centre · colour 2 ends'], F: ['Other (specify)', 'Describe it below'] };
  K.TPOS = [['atas', 'Front'], ['bawah', 'Back'], ['kiri', 'Left'], ['kanan', 'Right']];
  K.CO = { f: ['Finger spring', 'Tip a tooth mesially', 99], z: ['Z-spring', 'Push a tooth buccally / labially', 99], b: ['Ball-end clasp', 'More retention', 99], ab: ['Anterior bite plane', 'Disclude the posteriors', 1], pb: ['Posterior bite plane', 'Disclude the anteriors', 1] };
  K.PREORDER = '7–14 weeks';

  K.neu = () => ({ plate: 'pink', two: false, plate2: 'jernih', pat: 'A', patNote: '', gl: [], txOn: false, text: '', tcol: 'putih', tpos: 'atas', tflip: false, chars: [], chOther: '', comp: { f: 0, z: 0, b: 0, ab: 0, pb: 0 } });
  K.clone = h => JSON.parse(JSON.stringify(h));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  K.esc = esc;
  const col = k => K.PL.find(c => c[0] === k) || K.PL[1];
  K.colName = k => col(k)[1];
  K.glName = k => (K.GL.find(g => g[0] === k) || K.GL[4])[1];
  K.chName = (k, h) => k === 'other' ? (h && h.chOther ? h.chOther : 'Other character') : (K.CH.find(c => c[0] === k) || K.CH[0])[1];
  K.compCount = h => Object.values(h.comp || {}).reduce((a, b) => a + b, 0);
  K.hasOther = h => h.chars.includes('other');

  // ---------- picture ----------
  const OUT = 'M60 215 C40 140 50 70 100 48 C130 36 170 36 200 48 C250 70 260 140 240 215';
  K.SHAPE = { U: OUT + ' C200 228 100 228 60 215 Z', L: OUT + ' C228 220 212 218 210 205 C206 150 192 96 150 92 C108 96 94 150 90 205 C88 218 72 220 60 215 Z' };
  const REG = { A: '<rect x="150" y="0" width="200" height="300"/>', B: '<rect x="0" y="128" width="300" height="200"/>', C: '<rect x="128" y="0" width="44" height="300"/>',
    D: `<path transform="translate(150 150) scale(.58) translate(-150 -138)" d="${OUT} C200 228 100 228 60 215 Z"/>`, E: '<rect x="0" y="0" width="98" height="300"/><rect x="202" y="0" width="98" height="300"/>', F: '<polygon points="262,40 262,240 40,240"/>' };
  let uid = 0;
  K.svg = function (h, arch, o) {
    o = o || {}; arch = arch === 'L' ? 'L' : 'U';
    const id = 'hk' + (++uid), c1 = col(h.plate)[2], c2 = col(h.plate2)[2];
    const two = h.two ? `<g clip-path="url(#${id})" fill="${c2}">${REG[h.pat] || ''}</g>` : '';
    let g = '';
    if (h.gl.length) { let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 90; i++) g += `<circle cx="${(55 + r() * 190).toFixed(1)}" cy="${(40 + r() * 180).toFixed(1)}" r="${(1 + r() * 1.6).toFixed(1)}" fill="${(K.GL.find(x => x[0] === h.gl[i % h.gl.length]) || K.GL[4])[2]}" opacity=".9"/>`; }
    const pos = arch === 'U' ? { atas: [150, 98, 0], bawah: [150, 182, 0], kiri: [92, 140, -90], kanan: [208, 140, 90] } : { atas: [150, 70, 0], bawah: [150, 70, 0], kiri: [150, 70, 0], kanan: [150, 70, 0] };
    const [tx, ty, rot] = pos[h.tpos] || pos.atas, ang = rot + (h.tflip ? 180 : 0);
    const t = h.txOn && h.text ? `<text transform="translate(${tx} ${ty}) rotate(${ang})" dominant-baseline="middle" text-anchor="middle" font-family="Arial,sans-serif" font-size="${arch === 'U' ? (rot ? 14 : 16) : 13}" font-weight="800" fill="${(K.TC.find(c => c[0] === h.tcol) || K.TC[0])[2]}" stroke="rgba(0,0,0,.25)" stroke-width=".5">${esc(h.text)}</text>` : '';
    const side = h.txOn && (h.tpos === 'kiri' || h.tpos === 'kanan');
    const cy = arch === 'U' ? (h.txOn && h.tpos === 'bawah' ? 135 : (side ? 100 : 185)) : 175, cx = arch === 'U' ? (side ? [132, 168] : [115, 185]) : [75, 225];
    const ch = h.chars.map((k, i) => `<text x="${cx[i]}" y="${cy}" font-size="${arch === 'U' ? 24 : 18}" text-anchor="middle">${(K.CH.find(c => c[0] === k) || K.CH[2])[2]}</text>`).join('');
    const cm = h.comp || {};
    const cp = o.comp ? [cm.f ? '<path d="M110 70 q-6 -14 6 -18" stroke="#9aa3ad" stroke-width="2.5" fill="none"/>' : '', cm.z ? '<path d="M185 72 l8 -8 l-8 -4 l8 -6" stroke="#9aa3ad" stroke-width="2.5" fill="none"/>' : '', cm.ab ? '<rect x="125" y="62" width="50" height="14" rx="6" fill="rgba(255,255,255,.55)" stroke="#999"/>' : '', cm.pb ? '<rect x="58" y="150" width="20" height="40" rx="6" fill="rgba(255,255,255,.55)" stroke="#999"/><rect x="222" y="150" width="20" height="40" rx="6" fill="rgba(255,255,255,.55)" stroke="#999"/>' : ''].join('') : '';
    return `<svg viewBox="40 22 220 212" class="${o.cls || 'hk-svg'}"><defs><clipPath id="${id}"><path d="${K.SHAPE[arch]}"/></clipPath></defs><path d="${K.SHAPE[arch]}" fill="${c1}" stroke="rgba(0,0,0,.25)"/>${two}<g clip-path="url(#${id})">${g}</g>${t}${ch}<path d="M78 72 C110 22 190 22 222 72" stroke="#B8BDC4" stroke-width="3" fill="none"/><circle cx="70" cy="200" r="7" fill="none" stroke="#B8BDC4" stroke-width="3"/><circle cx="230" cy="200" r="7" fill="none" stroke="#B8BDC4" stroke-width="3"/>${cp}${o.label ? `<text x="250" y="228" text-anchor="end" font-size="11" fill="#999" font-weight="700" font-family="Arial,sans-serif">${arch === 'U' ? 'UPPER' : 'LOWER'}</text>` : ''}</svg>`;
  };

  // ---------- tabs + panel (state: K.cur = design being edited; K.ui = {tab, sub}) ----------
  K.ui = { tab: 'plate', sub: 1 };
  K.ctx = { lower: false, comp: false };          // lower: editing a lower plate (text on the front only)
  K.onChange = () => {};
  const dot = c => `<i style="background:${c}"></i>`;
  const sw = (list, cur, fn, dis) => `<div class="hk-sw">${list.map(c => `<button type="button" class="${(Array.isArray(cur) ? cur.includes(c[0]) : cur === c[0]) ? 'on' : ''}" ${dis && dis(c) ? 'disabled' : ''} onclick="HWK.act('${fn}','${c[0]}')"><i style="background:${c[2]}"></i>${c[1]}</button>`).join('')}</div>`;
  K.tabs = function () {
    const h = K.cur, u = K.ui;
    const T = [['plate', 'Base plate', dot(col(h.plate)[2]) + (h.two ? dot(col(h.plate2)[2]) : '')],
      ['gl', 'Glitter', h.gl.length ? h.gl.map(k => dot(`radial-gradient(circle at 30% 30%,#fff,${(K.GL.find(g => g[0] === k) || K.GL[4])[2]})`)).join('') : '<em>—</em>'],
      ['tx', 'Text', h.txOn && h.text ? '<em>✓</em>' : '<em>—</em>'],
      ['ch', 'Character', h.chars.length ? '<em>' + h.chars.map(k => (K.CH.find(c => c[0] === k) || K.CH[2])[2]).join('') + '</em>' : '<em>—</em>']];
    return `<div class="hk-sec">Customise</div><div class="hk-tabs">${T.map(([k, l, v]) => `<button type="button" class="${u.tab === k ? 'on' : ''}" onclick="HWK.act('tab','${k}')"><b>${l}</b><span>${v}</span></button>`).join('')}</div><div class="hk-panel">${K.panel()}</div>`;
  };
  K.panel = function () {
    const h = K.cur, u = K.ui;
    if (u.tab === 'plate') {
      const sub = `<div class="hk-subs"><button type="button" class="${u.sub === 1 ? 'on' : ''}" onclick="HWK.act('sub',1)">${dot(col(h.plate)[2])}Colour 1</button><button type="button" class="${u.sub === 2 ? 'on' : ''}" onclick="HWK.act('sub',2)">${h.two ? dot(col(h.plate2)[2]) + 'Colour 2' : '＋ Colour 2 <small>max 2</small>'}</button>${h.two ? `<button type="button" class="${u.sub === 3 ? 'on' : ''}" onclick="HWK.act('sub',3)">Pattern ${h.pat}</button>` : ''}</div>`;
      if (u.sub === 1) return sub + sw(K.PL, h.plate, 'plate', c => h.two && c[0] === h.plate2);
      if (u.sub === 2) return sub + sw(K.PL, h.two ? h.plate2 : '', 'plate2', c => c[0] === h.plate) + (h.two ? `<button type="button" class="hk-rm" onclick="HWK.act('noTwo')">Remove colour 2</button>` : '');
      return sub + `<div class="hk-pats">${Object.entries(K.PAT).map(([p, [n, d]]) => `<button type="button" class="${h.pat === p ? 'on' : ''}" onclick="HWK.act('pat','${p}')">${K.svg(Object.assign({}, h, { gl: [], txOn: false, chars: [], pat: p }), K.ctx.lower ? 'L' : 'U', { cls: 'hk-th' })}<b>${p} · ${n}</b><small>${d}</small></button>`).join('')}</div>${h.pat === 'F' ? `<input class="hk-inp hk-free" data-k="patNote" placeholder="Describe the pattern you want" value="${esc(h.patNote)}" oninput="HWK.typed(this)">` : ''}<div class="hk-hint" style="margin-top:6px">Viewed from the top (occlusal view).</div>`;
    }
    if (u.tab === 'gl') return `<div class="hk-hint">Up to 2 glitter colours · tap again to remove</div>` + sw(K.GL.map(g => [g[0], g[1], `radial-gradient(circle at 30% 30%,#fff,${g[2]})`]), h.gl, 'gl');
    if (u.tab === 'tx') {
      const on = `<label class="hk-onoff"><input type="checkbox" ${h.txOn ? 'checked' : ''} onchange="HWK.act('txOn',this.checked)"> Add text <small>max 10 letters</small></label>`;
      if (!h.txOn) return on + '<div class="hk-hint" style="margin-top:8px">Tick to add a name. Untick to remove it — no need to delete the letters.</div>';
      return on + `<input class="hk-inp hk-name" data-k="text" maxlength="10" placeholder="Type the name" value="${esc(h.text)}" oninput="HWK.typed(this)">` +
        (K.ctx.lower ? '<div class="hk-hint" style="margin-top:6px">The lower plate is narrow — text goes on the front.</div>' : `<div class="hk-sw hk-4" style="margin-top:6px">${K.TPOS.map(([p, n]) => `<button type="button" class="${h.tpos === p ? 'on' : ''}" onclick="HWK.act('tpos','${p}')">${n}</button>`).join('')}</div>`) +
        `<button type="button" class="hk-flip ${h.tflip ? 'on' : ''}" onclick="HWK.act('tflip')">⇅ Flip the text (upside down)${h.tflip ? ' · ON' : ''}</button>` + sw(K.TC, h.tcol, 'tcol');
    }
    if (u.tab === 'ch') {
      const n = k => h.chars.filter(x => x === k).length, tot = h.chars.length;
      return `<div class="hk-hint">Up to 2 characters (2 different, or 1 character × 2)</div>${K.CH.map(c => `<div class="hk-co"><span class="hk-chn"><i>${c[2]}</i><b>${c[0] === 'other' ? `Other character<small>Pre-order · ${K.PREORDER}</small>` : c[1]}</b></span><span class="hk-qty"><button type="button" onclick="HWK.act('ch','${c[0]}',-1)" ${n(c[0]) ? '' : 'disabled'}>−</button><b>${n(c[0])}</b><button type="button" onclick="HWK.act('ch','${c[0]}',1)" ${tot < 2 ? '' : 'disabled'}>＋</button></span></div>`).join('')}` +
        (n('other') ? `<input class="hk-inp hk-free" data-k="chOther" placeholder="Which character? (e.g. Hello Kitty)" value="${esc(h.chOther)}" oninput="HWK.typed(this)"><div class="hk-pre">⏳ <b>Pre-order:</b> we order this character first. The retainer takes about <b>${K.PREORDER}</b>.</div>` : '');
    }
    return '';
  };
  K.compHTML = function () {
    const h = K.cur;
    return Object.entries(K.CO).map(([k, [n, d, mx]]) => `<div class="hk-co"><span><b>${n}</b><small>${d}</small></span><span class="hk-qty"><button type="button" onclick="HWK.act('comp','${k}',-1)" ${h.comp[k] ? '' : 'disabled'}>−</button><b>${h.comp[k]}</b><button type="button" onclick="HWK.act('comp','${k}',1)" ${h.comp[k] < mx ? '' : 'disabled'}>＋</button></span></div>`).join('') + '<small class="hk-hint">Base: plate + 1 labial bow + 2 Adams clasps.</small>';
  };
  // typing: update the design and the picture only (keeps the keyboard open)
  K.typed = function (el) {
    const k = el.dataset.k, h = K.cur;
    h[k] = k === 'text' ? el.value.toUpperCase().slice(0, 10) : el.value;
    K.onChange(true);
  };
  K.act = function (op, a, b) {
    const h = K.cur, u = K.ui;
    if (op === 'tab') u.tab = a;
    else if (op === 'sub') u.sub = a;
    else if (op === 'plate') h.plate = a;
    else if (op === 'plate2') { h.plate2 = a; if (!h.two) { h.two = true; u.sub = 3; } }
    else if (op === 'noTwo') { h.two = false; u.sub = 1; }
    else if (op === 'pat') h.pat = a;
    else if (op === 'gl') { let g = h.gl.slice(); if (g.includes(a)) g = g.filter(x => x !== a); else { g.push(a); if (g.length > 2) g.shift(); } h.gl = g; }
    else if (op === 'txOn') { h.txOn = !!a; if (a) setTimeout(() => { const i = document.querySelector('.hk-name'); if (i) i.focus(); }, 60); }
    else if (op === 'tpos') h.tpos = a;
    else if (op === 'tflip') h.tflip = !h.tflip;
    else if (op === 'tcol') h.tcol = a;
    else if (op === 'ch') { if (b > 0 && h.chars.length < 2) h.chars.push(a); if (b < 0) { const i = h.chars.lastIndexOf(a); if (i >= 0) h.chars.splice(i, 1); } }
    else if (op === 'comp') h.comp[a] = Math.max(0, Math.min(K.CO[a][2], (h.comp[a] || 0) + b));
    K.onChange(false);
  };

  // ---------- design code (lives in the patient's link: …/hawley/#code) ----------
  K.code = function (h) {
    const e = encodeURIComponent;
    return ['1', h.plate, h.two ? h.plate2 + '.' + h.pat + (h.pat === 'F' && h.patNote ? '.' + e(h.patNote) : '') : '-', h.gl.join('+') || '-',
      h.txOn && h.text ? e(h.text) + '.' + h.tpos + '.' + h.tcol + (h.tflip ? '.f' : '') : '-', h.chars.join('+') || '-', h.chars.includes('other') && h.chOther ? e(h.chOther) : '-'].join('~');
  };
  K.load = function (s) {
    s = String(s || '').trim(); const i = s.indexOf('#'); if (i >= 0) s = s.slice(i + 1);
    const p = s.split('~'); if (p[0] !== '1' || p.length < 7) return null;
    const d = decodeURIComponent, h = K.neu(), okC = k => K.PL.some(c => c[0] === k);
    if (!okC(p[1])) return null; h.plate = p[1];
    if (p[2] !== '-') { const [a, b, c] = p[2].split('.'); if (okC(a) && K.PAT[b]) { h.two = true; h.plate2 = a; h.pat = b; h.patNote = c ? d(c) : ''; } }
    if (p[3] !== '-') h.gl = p[3].split('+').filter(k => K.GL.some(g => g[0] === k)).slice(0, 2);
    if (p[4] !== '-') { const [a, b, c, f] = p[4].split('.'); h.txOn = true; h.text = d(a).toUpperCase().slice(0, 10); if (K.TPOS.some(x => x[0] === b)) h.tpos = b; if (K.TC.some(x => x[0] === c)) h.tcol = c; h.tflip = f === 'f'; }
    if (p[5] !== '-') h.chars = p[5].split('+').filter(k => K.CH.some(c => c[0] === k)).slice(0, 2);
    if (p[6] !== '-') h.chOther = d(p[6]).slice(0, 40);
    return h;
  };
  // plain-text lines for the case record / job ticket
  K.lines = function (h, ind) {
    ind = ind || '  ';
    const l = [ind + 'Plate: ' + K.colName(h.plate) + (h.two ? ' + ' + K.colName(h.plate2) + ' · pattern ' + h.pat + ' ' + K.PAT[h.pat][0] + (h.pat === 'F' && h.patNote ? ' ("' + h.patNote + '")' : '') : '')];
    if (h.gl.length) l.push(ind + 'Glitter: ' + h.gl.map(K.glName).join(' + '));
    if (h.txOn && h.text) l.push(ind + `Text: "${h.text}" · ${(K.TC.find(c => c[0] === h.tcol) || K.TC[0])[1]} · ${(K.TPOS.find(x => x[0] === h.tpos) || K.TPOS[0])[1]}${h.tflip ? ' · flipped' : ''}`);
    if (h.chars.length) l.push(ind + 'Character: ' + h.chars.map(k => K.chName(k, h)).join(' + ') + (K.hasOther(h) ? ' (PRE-ORDER)' : ''));
    const co = Object.entries(h.comp || {}).filter(x => x[1]).map(([k, v]) => K.CO[k][0] + ' ×' + v);
    if (co.length) l.push(ind + 'Components: ' + co.join(', '));
    return l;
  };

  // ---------- styles (prefixed hk- so they never touch the app) ----------
  const css = `
.hk-prev{position:sticky;top:4px;z-index:6;background:#f6f4ef;border-radius:14px;padding:6px 10px;display:flex;align-items:center;gap:10px;margin:6px 0 10px;box-shadow:0 6px 14px -10px rgba(0,0,0,.4)}
.hk-prev .hk-svg{width:150px;height:125px;flex:none}.hk-prev .hk-pr{flex:1;min-width:0}.hk-prev .hk-pr b{display:block;font-size:20px}.hk-prev .hk-pr small{display:block;color:#6b7280;font-size:11.5px}
.hk-two{display:flex;gap:2px;flex:none}.hk-two .hk-svg{width:96px;height:92px}
.hk-sec{font-weight:800;font-size:13px;margin:4px 0 6px}
.hk-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#f1f1ef;border-radius:12px;padding:4px}
.hk-tabs button{border:0;background:transparent;border-radius:9px;padding:6px 2px;cursor:pointer;font-size:11.5px;color:#182338}
.hk-tabs button b{display:block}.hk-tabs button span{display:flex;justify-content:center;gap:2px;margin-top:3px;min-height:14px}
.hk-tabs button i{width:13px;height:13px;border-radius:50%;border:1px solid rgba(0,0,0,.15)}.hk-tabs button em{font-style:normal;font-size:11px;color:#888}
.hk-tabs button.on{background:#111;color:#C9A13A}.hk-tabs button.on em{color:#fff}
.hk-panel{min-height:260px;padding:8px 0 0}
.hk-subs{display:flex;gap:6px;margin-bottom:8px}.hk-subs button{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;border:1.5px solid #e5e7eb;background:#fff;border-radius:999px;padding:7px 4px;font-weight:700;font-size:12px;cursor:pointer;color:#182338}
.hk-subs button i{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.15)}.hk-subs button small{color:#6b7280;font-weight:400}.hk-subs button.on{border-color:#111;box-shadow:0 0 0 1.5px #111 inset}
.hk-sw{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.hk-sw.hk-4 button{padding:8px 2px}
.hk-sw button{border:1.5px solid #e5e7eb;background:#fff;border-radius:10px;padding:6px 2px;cursor:pointer;font-size:11px;font-weight:700;color:#182338}
.hk-sw button i{display:block;width:26px;height:26px;border-radius:50%;margin:0 auto 3px;border:1px solid rgba(0,0,0,.15)}.hk-sw button.on{border-color:#111;box-shadow:0 0 0 2px #111 inset}.hk-sw button:disabled{opacity:.3}
.hk-pats{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.hk-pats button{border:1.5px solid #e5e7eb;background:#fff;border-radius:10px;padding:6px;cursor:pointer;text-align:center;color:#182338}
.hk-pats button.on{border-color:#111;box-shadow:0 0 0 2px #111 inset}.hk-th{width:84px;height:70px;display:block;margin:0 auto}.hk-pats b{display:block;font-size:11.5px}.hk-pats small{display:block;font-size:10.5px;color:#6b7280}
.hk-hint{font-size:11.5px;color:#6b7280;margin-bottom:6px;display:block}
.hk-rm{margin-top:8px;border:0;background:none;color:#b42318;font-weight:700;cursor:pointer;font-size:12px}
.hk-inp{width:100%;box-sizing:border-box;padding:9px;border:1px solid #d6d9de;border-radius:10px;font-size:15px;margin-top:6px}.hk-name{text-transform:uppercase}
.hk-onoff{display:flex;align-items:center;gap:8px;font-weight:800;padding:8px 10px;border:1.5px solid #e5e7eb;border-radius:10px;margin:0}.hk-onoff input{width:20px;height:20px;margin:0}.hk-onoff small{color:#6b7280;font-weight:400}
.hk-flip{width:100%;margin:6px 0;border:1.5px solid #e5e7eb;background:#fff;border-radius:10px;padding:8px;font-weight:700;cursor:pointer;color:#182338}.hk-flip.on{border-color:#111;background:#111;color:#C9A13A}
.hk-co{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid rgba(0,0,0,.05)}.hk-co small{display:block;color:#888;font-size:11.5px;font-weight:400}
.hk-chn{display:flex;align-items:center;gap:10px}.hk-chn i{font-style:normal;font-size:28px}.hk-chn b small{color:#b45309;font-weight:700}
.hk-qty{display:flex;align-items:center;gap:8px}.hk-qty button{width:32px;height:32px;border-radius:50%;border:1px solid #d6d9de;background:#fff;font-weight:800;cursor:pointer}.hk-qty button:disabled{opacity:.3}
.hk-pre{font-size:12px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:10px;padding:8px;margin-top:6px}
.hk-same{display:flex;align-items:center;gap:8px;font-size:13px;margin:4px 0 6px}
.hk-arch{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:4px}.hk-arch button{border:1.5px solid #e5e7eb;background:#fff;border-radius:999px;padding:6px 4px;font-size:12px;font-weight:800;cursor:pointer;color:#182338}
.hk-arch button.on{background:#111;color:#C9A13A;border-color:#111}.hk-arch button i{display:inline-block;width:10px;height:10px;border-radius:50%;border:1px solid rgba(0,0,0,.2);margin-left:2px}
.hk-saved{font-size:10.5px;color:#15803d;font-weight:700;margin:0 0 4px}
details.hk-cmp{margin-top:10px;border-top:1px solid #e5e7eb;padding-top:8px}details.hk-cmp summary{font-weight:700;cursor:pointer}
.hk-import{margin:12px 0 0;background:#f3f6fb;border:1px dashed #b9c5d8;border-radius:12px;padding:10px}.hk-import b{font-size:13px}.hk-import .hk-row{display:flex;gap:6px;margin-top:6px}.hk-import input{flex:1;min-width:0;padding:8px;border:1px solid #d6d9de;border-radius:8px;font-size:12px}
.cf-acc.open{overflow:visible}.r-step.hk-step{display:block}.r-step.hk-step>.r-n{display:none}.r-step.hk-step>div{min-width:0}
#hkBox{min-width:0;max-width:100%}.hk-prev .hk-pr b{white-space:nowrap}
.hk-btn{border:1px solid #d6d9de;background:#fff;border-radius:10px;padding:8px 12px;font-weight:700;cursor:pointer}.hk-btn.blk{background:#111;color:#C9A13A;border-color:#111}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
