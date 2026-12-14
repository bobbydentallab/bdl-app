// Price list from the Sheet (server: prices.gs, tab Prices). Each price keeps dated versions.
// Doctors: the case estimate uses the price valid today. Owner portal → 💲 Price list: edit a price from a date,
// see its history, set the turnaround per item. The first time the owner opens it, the starting prices are saved to the Sheet.

// The repair standard fee is the "Acrylic base" line of the repair group in the starting prices.
(function () {
  const p = PL.find(x => x.dept === 'Conventional Acrylic Denture · Repair' && x.item === 'Acrylic base');
  if (p) p.item = 'Standard repair fee';
})();

const bdlYmd = d => { const x = d || new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };

// Put the Sheet prices into the screens. Doctors see only prices valid today (no future price leaks into an estimate).
function bdlApplyPrices(list, futureToo) {
  if (!Array.isArray(list) || !list.length) return false;
  const today = bdlYmd();
  const items = list.map(p => {
    let versions = (p.versions || []).map(v => ({ price: Number(v.price) || 0, from: String(v.from).slice(0, 10), reason: v.reason || '' }));
    if (!futureToo) { const now = versions.filter(v => v.from <= today); versions = now.length ? now : versions.slice(0, 1); }
    return { id: p.id, dept: p.dept, item: p.item, unit: p.unit || '', days: p.days || '', req: p.req || '', tat: p.tat == null ? undefined : p.tat, versions: versions };
  });
  PL.splice(0, PL.length, ...items);
  return true;
}
// The app's starting prices (saved to the Sheet once): one version each, the price valid today.
// The mockup's demo history (a 2025 price, a 2027 price) is left out.
const bdlPlStart = PL.map(p => {
  const today = bdlYmd(), now = p.versions.filter(v => v.from <= today).slice(-1)[0] || p.versions[0];
  return Object.assign({}, p, { versions: [{ price: now.price, from: '2026-01-01', reason: 'Starting price' }] });
});

const _bdlPlsFill = bdlFill;
bdlFill = function (me) { bdlApplyPrices(me && me.prices, false); return _bdlPlsFill.apply(this, arguments); };
const _bdlPlsLabFill = bdlLabFill;
bdlLabFill = function () { if (BDL.me) bdlApplyPrices(BDL.me.prices, true); return _bdlPlsLabFill.apply(this, arguments); };

// ---- Owner portal page ----
async function bdlPricesShow() {
  STAFF_VIEW = 'prices';
  document.querySelectorAll('#staffApp .nav').forEach(n => n.classList.toggle('active', n.id === 'stNav-prices'));
  const t = document.getElementById('stTop'); if (t) t.textContent = 'OWNER PORTAL / PRICE LIST';
  const el = document.getElementById('staffContent');
  if (!(BDL.me.prices || []).length) {                          // first time: save the starting prices to the Sheet
    el.innerHTML = '<div class="card" style="max-width:none"><div class="spin"></div><b>Saving the starting prices to the Sheet…</b></div>';
    try {
      const r = await BDL.api('priceSeed', { items: bdlPlStart.map(p => Object.assign({}, p, { tat: p.tat == null ? '' : p.tat })) });
      BDL.me.prices = r.prices;
    } catch (e) { el.innerHTML = '<div class="card"><b>Could not save the prices.</b><p class="muted">' + esc(e.message) + '</p></div>'; return; }
  }
  bdlApplyPrices(BDL.me.prices, true);
  el.innerHTML = ownerSettings();
  el.querySelectorAll('button').forEach(b => { if (/Send|Share|link/i.test(b.textContent) && /sharePL/.test(b.getAttribute('onclick') || '')) b.remove(); });
  const h = el.querySelector('.dash-head');
  if (h) h.insertAdjacentHTML('afterend', `<div class="notice" style="line-height:1.6;margin:10px 0">
    <span style="display:block"><b>How to change a price:</b> tap <b>Edit price</b>, type the new price and the date it starts.</span>
    <span style="display:block">The old price is kept for cases sent before that date.</span>
    <span style="display:block">Turnaround: type the working days in the box next to the item.</span>
    <span style="display:block">Everything is saved in the Sheet, tab <b>Prices</b>.</span></div>`);
  el.querySelectorAll('.tat-in').forEach(inp => {                 // turnaround box → saved in the Sheet
    const id = ((inp.getAttribute('onchange') || '').match(/x\.id==='([^']+)'/) || [])[1];
    inp.removeAttribute('onchange');
    inp.onchange = () => bdlPriceTat(id, inp.value);
  });
}

async function bdlPriceTat(id, val) {
  try {
    const r = await BDL.api('priceTat', { id: id, tat: val === '' ? '' : Number(val) });
    BDL.me.prices = r.prices; bdlApplyPrices(r.prices, true);
    toast('Turnaround saved');
  } catch (e) { alert('Not saved: ' + e.message); }
}

const _bdlPlsShow = staffShow;
staffShow = function (v) {
  if (v === 'prices' && document.body.classList.contains('bdl-lab')) return bdlPricesShow();
  return _bdlPlsShow.apply(this, arguments);
};
const _bdlPlsOwShow = ownerShow;                                    // the mockup page redraws itself with ownerShow('settings')
ownerShow = function (v) {
  if (v === 'settings' && document.body.classList.contains('bdl-lab')) {
    const q = document.querySelector('.pl-search'), pos = q ? q.selectionStart : 0;
    bdlPricesShow().then(() => { const e = document.querySelector('.pl-search'); if (q && e) { e.focus(); e.setSelectionRange(pos, pos); } });
    return;
  }
  return _bdlPlsOwShow.apply(this, arguments);
};

// Edit price: today as the default start date; no "tell all doctors" (announcements come later).
const _bdlPlsEdit = plEdit;
plEdit = function (id) {
  _bdlPlsEdit(id);
  const d = document.getElementById('peD'); if (d) d.value = bdlYmd();
  const ann = document.getElementById('peAnn'); if (ann) { ann.checked = false; const l = ann.closest('label'); if (l) l.style.display = 'none'; }
};
plSave = async function (id) {
  const price = document.getElementById('peP').value, from = document.getElementById('peD').value;
  const reason = document.getElementById('peR').value, note = document.getElementById('peN').value.trim();
  if (price === '' || !from) { alert('Enter the price and the start date.'); return; }
  try {
    const r = await BDL.api('priceSave', { id: id, price: Number(price), from: from, reason: reason + (note ? ' · ' + note : '') });
    BDL.me.prices = r.prices;
    closeModal();
    toast('Saved. The old price is kept.');
    bdlPricesShow();
  } catch (e) { alert('Not saved: ' + e.message); }
};
