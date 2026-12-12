// Mobile sidebar: icon rail with a small arrow to open/close the full menu.
// Also makes every side button "icon + <span>label</span>" so the rail shows icons only.
(function () {
  // ⏻ shows as an empty box on some phones, so draw the power icon as SVG.
  const POWER = '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v9"/><path d="M6.3 7.3a8 8 0 1 0 11.4 0"/></svg>';
  const ICON = { 'Sign out': '⏻' };
  const ic = i => i === '⏻' ? POWER : esc(i);
  function tidy(side) {
    side.querySelectorAll('button').forEach(b => {
      if (b.classList.contains('bdl-sidetog')) return;
      if (b.querySelector('span')) { // already "icon <span>" (mockup markup): only swap the power glyph
        const n = b.firstChild; if (n && n.nodeType === 3 && n.textContent.trim() === '⏻') { n.remove(); b.insertAdjacentHTML('afterbegin', '<i class="bdl-ic">' + POWER + '</i> '); }
        return;
      }
      const t = b.textContent.trim(); if (!t) return;
      const m = t.match(/^(\S+)\s+(.+)$/);
      let icon, label;
      if (m && !/^[A-Za-z]/.test(m[1])) { icon = m[1]; label = m[2]; } else { icon = ICON[t] || '•'; label = t; }
      b.innerHTML = '<i class="bdl-ic">' + ic(icon) + '</i> <span>' + esc(label) + '</span>';
    });
    if (!side.querySelector('.bdl-sidetog')) {
      side.insertAdjacentHTML('afterbegin', '<button class="bdl-sidetog" onclick="bdlSideToggle(event)" aria-label="Open menu">›</button>');
    }
  }
  window.bdlSideToggle = function (e) {
    if (e) e.stopPropagation();
    const open = !document.body.classList.contains('bdl-side-open');
    document.body.classList.toggle('bdl-side-open', open);
    document.querySelectorAll('.bdl-sidetog').forEach(t => { t.textContent = open ? '‹' : '›'; });
  };
  // Tap a menu item or outside the menu → close it.
  document.addEventListener('click', e => {
    if (!document.body.classList.contains('bdl-side-open')) return;
    const inSide = e.target.closest('.side');
    if (inSide && !e.target.closest('button')) return;
    if (e.target.closest('.service-parent')) return; // opening a sub-menu keeps it open
    if (e.target.closest('.bdl-sidetog')) return;
    bdlSideToggle();
  });
  function run() { document.querySelectorAll('.side').forEach(tidy); }
  window.bdlSideTidy = run;
  new MutationObserver(() => { clearTimeout(run.t); run.t = setTimeout(run, 50); })
    .observe(document.body, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', run); run();
})();
