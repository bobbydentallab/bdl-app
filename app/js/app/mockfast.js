// Fixed › Mockup: fast-track buttons per arch (4 / 6 / 8 teeth) and a compact
// Smile Report box (details only via "See an example").
(function () {
  const SETS = {
    upper: { 4: [12, 11, 21, 22], 6: [13, 12, 11, 21, 22, 23], 8: [14, 13, 12, 11, 21, 22, 23, 24] },
    lower: { 4: [42, 41, 31, 32], 6: [43, 42, 41, 31, 32, 33], 8: [44, 43, 42, 41, 31, 32, 33, 34] }
  };
  const archTeeth = a => (a === 'upper' ? upper : lower);
  const picked = a => archTeeth(a).filter(n => teeth.has(n));
  window.bdlMockFast = function (a, k) {
    const want = SETS[a][k], cur = picked(a);
    const same = cur.length === want.length && want.every(n => teeth.has(n));
    cur.forEach(n => toggleTooth(n));          // clear this arch
    if (!same) want.forEach(n => toggleTooth(n)); // tap the same button again = clear
    bdlMockFastDraw();
  };
  window.bdlMockFastDraw = function () {
    const mk = typeof FX_KIND !== 'undefined' && FX_KIND === 'mockup';
    // Mockup: no connectors and no work-type legend
    document.querySelectorAll('#upper .bdl-drow, #lower .bdl-drow').forEach(r => { r.style.display = mk ? 'none' : 'grid'; });
    const lg = document.getElementById('legend'); if (lg) lg.style.display = mk ? 'none' : '';
    ['upper', 'lower'].forEach(a => {
      const arch = document.getElementById(a); if (!arch) return;
      let bar = document.getElementById('bdlFast-' + a);
      if (!bar) { arch.insertAdjacentHTML('beforebegin', '<div class="bdl-fast" id="bdlFast-' + a + '"></div>'); bar = document.getElementById('bdlFast-' + a); }
      bar.style.display = mk ? '' : 'none';
      if (!mk) return;
      const cur = picked(a);
      bar.innerHTML = '<span>Quick pick</span>' + [4, 6, 8].map(k => {
        const on = cur.length === k && SETS[a][k].every(n => teeth.has(n));
        return '<button type="button" class="' + (on ? 'on' : '') + '" onclick="bdlMockFast(\'' + a + '\',' + k + ')">' + k + ' teeth</button>';
      }).join('');
    });
  };
  const wrap = (name, after) => { const f = window[name]; if (typeof f !== 'function') return; window[name] = function () { const r = f.apply(this, arguments); try { after(); } catch (e) {} return r; }; };
  wrap('fxKindApply', bdlMockFastDraw);
  wrap('updateToothUI', () => { if (document.getElementById('bdlFast-upper')) bdlMockFastDraw(); });
  // Smile Report: show only the tick box + "See an example"; the rest is in the example pop-up.
  wrap('fxMockDraw', () => { const s = document.querySelector('#fxMock .smile-sell'); if (!s) return; s.classList.add('bdl-compact'); s.querySelectorAll('.smile-txt > p, .smile-txt > ul, :scope > img').forEach(e => { e.style.display = 'none'; }); s.style.display = 'block'; });
  if (typeof smileExample === 'function') {
    window.smileExample = function () {
      openModal('<div class="eyebrow">SMILE REPORT · EXAMPLE</div><p>Your patient sees the <b>new smile on their own face</b> before treatment starts — the mockup placed on their facial photo.</p><ul class="muted"><li>Easier treatment discussion — patients decide faster when they can see it</li><li>Better case acceptance for veneers, crowns and smile makeovers</li><li>Ready in 1 working day with the mockup</li></ul><img src="assets/smile-report-example.jpg" alt="Smile report example" style="width:100%;border-radius:12px;margin:6px 0"><p class="muted">Needs two photos: a neutral smile and a retracted smile, same head position. +' + rm(SMILE_FEE) + ' per case.</p><div class="actions"><button class="btn" onclick="closeModal()">Close</button>' + (SMILE ? '' : '<button class="btn primary" onclick="SMILE=true;closeModal();fxMockDraw()">Add Smile Report</button>') + '</div>');
    };
  }
})();
