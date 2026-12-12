// Case form extras: details shown one item per row, "By hand" delivery for PROSmile,
// and the ready date counted from design approval when the doctor wants to see the design first.

// ---- case details: one item per row (never one long sentence) ----
function bdlDetailRows(c) {
  const lines = (c.detailLines && c.detailLines.length) ? c.detailLines : String(c.detail || '').split(' · ');
  return lines.filter(l => String(l).trim()).map(l => /^\s\s/.test(l)
    ? '<span style="display:block;padding-left:12px;font-weight:400">' + esc(l.trim()) + '</span>'
    : '<span style="display:block">' + esc(String(l).trim()) + '</span>').join('');
}

// ---- delivery: "By hand" only for a PROSmile (internal) clinic, and chosen by default there ----
function bdlClinicNow() {
  return (((BDL.me || {}).clinics) || []).find(x => x.name === DR_ACTIVE_CLINIC) || {};
}
function bdlHandSync(setDefault) {
  const cr = document.querySelector('input[name="wzDelivery"][value="Courier"]'); if (!cr) return;
  const box = cr.closest('.submission-choices');
  let h = document.getElementById('wzDelHand');
  const on = !!bdlClinicNow().internal;
  if (on && !h) {
    box.insertAdjacentHTML('afterbegin', '<label class="submission-choice"><input type="radio" name="wzDelivery" value="By hand" id="wzDelHand"> <span><b>By hand</b><small>PROSmile only.<br>Lab staff bring it up to the clinic.</small></span></label>');
    h = document.getElementById('wzDelHand');
    h.addEventListener('change', () => { if (typeof cfNext === 'function') setTimeout(() => cfNext('del'), 80); });
    setDefault = true;
  }
  if (!on && h) { if (h.checked) cr.checked = true; h.closest('label').remove(); return; }
  if (on && setDefault) h.checked = true;
}
const _bdlXStart = wzStart;
wzStart = function () {
  WZ_DESIGN = 'std';
  const r = _bdlXStart.apply(this, arguments);
  bdlHandSync(true);
  return r;
};
if (typeof acctChip === 'function') {
  const _bdlXChip = acctChip;
  acctChip = function () { const r = _bdlXChip.apply(this, arguments); bdlHandSync(false); return r; };
}
const _bdlXShip = shipLine;
shipLine = function () {
  const del = (document.querySelector('input[name="wzDelivery"]:checked') || {}).value || '';
  return del === 'By hand' && WZ.svc !== 'Clear Aligner' ? 'By hand (PROSmile). No shipping charge.' : _bdlXShip();
};

// ---- ready date: counted from design approval when "Show me the design first" ----
let WZ_DESIGN = 'std';
function bdlTatRow() {
  const box = document.querySelector('#wzP3 .ref-review-table'); if (!box) return;
  const tr = [...box.querySelectorAll('tr')].find(r => /Expected ready/.test(r.textContent)); if (!tr) return;
  const n = wzTatDays(), s = n > 1 ? 's' : '';
  const show = (document.querySelector('input[name="wzDesign"]:checked') || {}).value === 'show';
  tr.querySelector('td').innerHTML = show
    ? `<b>${n} working day${s} after you approve the design</b><br><small class="muted">We start making it once you approve.<br>Lab closed on Fridays</small>`
    : `<b>${fmtLong(addWork(TODAY, n))}</b><br><small class="muted">${n} working day${s}<br>Lab closed on Fridays</small>`;
}
const _bdlXRev = wzRenderReview;
wzRenderReview = function () {
  _bdlXRev.apply(this, arguments);
  const r = document.querySelector(`input[name="wzDesign"][value="${WZ_DESIGN}"]`);
  if (r) r.checked = true;
  bdlTatRow();
};
document.addEventListener('change', e => {
  if (e.target && e.target.name === 'wzDesign') { WZ_DESIGN = e.target.value; bdlTatRow(); }
});
// The case keeps the right expected date (the mockup chain reads it before the case is sent).
const _bdlXSub = wzSubmit;
wzSubmit = function () {
  const n = CASES.length, show = WZ_DESIGN === 'show' && !!document.querySelector('input[name="wzDesign"]:checked');
  const r = _bdlXSub.apply(this, arguments);
  if (CASES.length > n && show) CASES[0].due = wzTatDays() + ' working days after design approval';
  return r;
};
