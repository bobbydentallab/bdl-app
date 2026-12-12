// Tooth chart: 7 teeth per row (17–11 / 21–27, 47–41 / 31–37) with the
// connector dots on their own row under the gaps — bigger and easier to tap.
(function () {
  const ROWS = { upper: [[17, 16, 15, 14, 13, 12, 11], [21, 22, 23, 24, 25, 26, 27]],
                 lower: [[47, 46, 45, 44, 43, 42, 41], [31, 32, 33, 34, 35, 36, 37]] };
  const pair = (a, b) => [a, b].sort((x, y) => x - y).join('-');
  function split(id) {
    const arch = document.getElementById(id);
    if (!arch || arch.classList.contains('bdl-split')) return;
    const rows = ROWS[id], html = [];
    rows.forEach((row, r) => {
      const teeth = [], dots = [];
      row.forEach((n, i) => {
        const t = document.getElementById('t' + n);
        if (t) { t.style.gridColumn = (2 * i + 1) + ' / span 2'; teeth.push(t); }
        // next tooth along the arch: same row, or across the midline (11–21, 41–31)
        const next = i < row.length - 1 ? row[i + 1] : (r === 0 ? rows[1][0] : null);
        const d = next && document.getElementById('c' + pair(n, next));
        if (d) {
          d.style.gridColumn = (2 * i + 2) + ' / span 2';
          if (i === row.length - 1) { d.classList.add('bdl-mid'); d.title = 'Connector across the midline ' + n + '–' + next; }
          dots.push(d);
        }
      });
      html.push([teeth, dots]);
    });
    arch.innerHTML = '';
    arch.classList.add('bdl-split');
    html.forEach(([teeth, dots]) => {
      const tr = document.createElement('div'); tr.className = 'bdl-trow'; teeth.forEach(t => tr.appendChild(t));
      const dr = document.createElement('div'); dr.className = 'bdl-drow'; dots.forEach(d => dr.appendChild(d));
      arch.appendChild(tr); arch.appendChild(dr);
    });
  }
  function run() { split('upper'); split('lower'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
