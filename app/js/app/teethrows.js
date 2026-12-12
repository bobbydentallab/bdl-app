// Tooth chart: 7 teeth per row (17–11 / 21–27, 47–41 / 31–37) with the
// connector dots on their own row under the gaps — bigger and easier to tap.
// The midline connector (11–21, 41–31) shows twice: mesial of 11 and mesial of 21;
// both light up together. Layout styles are set here inline so a cached old
// app.css cannot break the grid.
(function () {
  const ROWS = { upper: [[17, 16, 15, 14, 13, 12, 11], [21, 22, 23, 24, 25, 26, 27]],
                 lower: [[47, 46, 45, 44, 43, 42, 41], [31, 32, 33, 34, 35, 36, 37]] };
  const pair = (a, b) => [a, b].sort((x, y) => x - y).join('-');
  const GRID = 'display:grid;grid-template-columns:repeat(16,minmax(0,1fr));align-items:center;justify-items:center;';
  const DOT = 'width:20px;height:20px;min-width:20px;padding:0;border-radius:50%;pointer-events:auto;position:relative;';
  function styleDot(d, col) { d.style.cssText += DOT; d.style.gridColumn = col + ' / span 2'; }
  function split(id) {
    const arch = document.getElementById(id);
    if (!arch || arch.classList.contains('bdl-split')) return;
    const [r1, r2] = ROWS[id], out = [];
    let mid = null;
    [r1, r2].forEach((row, r) => {
      const teeth = [], dots = [];
      row.forEach((n, i) => {
        const t = document.getElementById('t' + n);
        if (t) { t.style.gridColumn = (2 * i + 2) + ' / span 2'; t.style.width = '100%'; t.style.maxWidth = '44px'; t.style.height = '48px'; t.style.flex = 'none'; teeth.push(t); }
        if (i < row.length - 1) { const d = document.getElementById('c' + pair(n, row[i + 1])); if (d) { styleDot(d, 2 * i + 3); dots.push(d); } }
      });
      if (r === 0) { // mesial of 11 / 41 (right end of the first row)
        mid = document.getElementById('c' + pair(r1[6], r2[0]));
        if (mid) { styleDot(mid, 15); dots.push(mid); }
      } else if (mid) { // mesial of 21 / 31 (left end of the second row): a twin of the same connector
        const twin = mid.cloneNode(true); twin.removeAttribute('id'); twin.classList.add('bdl-twin');
        styleDot(twin, 1); dots.unshift(twin);
        const sync = () => { twin.className = mid.className + ' bdl-twin'; };
        new MutationObserver(sync).observe(mid, { attributes: true, attributeFilter: ['class'] }); sync();
      }
      out.push([teeth, dots]);
    });
    arch.innerHTML = '';
    arch.classList.add('bdl-split');
    arch.style.cssText += 'display:block;max-width:460px;overflow:visible;padding:4px 0 8px;margin:10px 0 16px;';
    out.forEach(([teeth, dots]) => {
      const tr = document.createElement('div'); tr.className = 'bdl-trow'; tr.style.cssText = GRID; teeth.forEach(t => tr.appendChild(t));
      const dr = document.createElement('div'); dr.className = 'bdl-drow'; dr.style.cssText = GRID + 'margin:2px 0 12px;min-height:30px;'; dots.forEach(d => dr.appendChild(d));
      arch.appendChild(tr); arch.appendChild(dr);
    });
  }
  function run() { split('upper'); split('lower'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
