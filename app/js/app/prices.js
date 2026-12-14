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
    <span style="display:block"><b>New item or new group:</b> tap <b>+ Add item</b>.</span>
    <span style="display:block">Everything is saved in the Sheet, tab <b>Prices</b>.</span></div>`);
  bdlPlAddButtons(el);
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

// ---- Add item / new group, rename or remove an added item (no Sheet needed) ----
const BDL_UNITS = ['jaw', 'tooth', 'unit', 'arch', 'case', 'pc', 'tray', 'set'];
function bdlPlAddButtons(el) {
  const head = el.querySelector('.dash-head > div:last-child');
  if (head) head.insertAdjacentHTML('afterbegin', '<button class="btn primary" onclick="bdlPlAdd()">+ Add item</button>');
  el.querySelectorAll('.plx-card').forEach(card => {
    const h = card.querySelector('h3'); if (!h) return;
    const dept = h.textContent;
    const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = '+ Add item'; b.style.marginTop = '8px';
    b.onclick = () => bdlPlAdd(dept);
    card.appendChild(b);
  });
  el.querySelectorAll('button[onclick^="plEdit("]').forEach(btn => {           // items added in the app: rename / remove
    const id = (btn.getAttribute('onclick').match(/plEdit\('([^']+)'\)/) || [])[1];
    const p = (BDL.me.prices || []).find(x => x.id === id);
    if (!p || !p.custom) return;
    btn.insertAdjacentHTML('afterend', ` <button class="btn sm" title="Rename or remove" onclick="bdlPlItem('${id}')">✏️</button>`);
  });
}

function bdlPlAdd(dept) {
  const groups = [...new Set(PL.map(p => p.dept))];
  openModal(`<div class="eyebrow">PRICE LIST</div><h2 style="margin:4px 0 10px">Add item</h2>
    <div class="field"><label for="paG">Group</label><select id="paG" onchange="document.getElementById('paNew').style.display=this.value==='__new'?'':'none'">
      ${groups.map(g => `<option${g === dept ? ' selected' : ''}>${esc(g)}</option>`).join('')}<option value="__new">➕ New group…</option></select></div>
    <div id="paNew" style="display:none">
      <div class="field"><label for="paGN">New group name</label><input id="paGN" placeholder="e.g. Implant · Fabrication"></div>
      <div class="grid"><div class="field"><label for="paDays">Working days</label><input id="paDays" placeholder="e.g. 3–5"></div>
      <div class="field"><label for="paReq">What the doctor sends</label><input id="paReq" placeholder="e.g. Digital scan · bite record"></div></div>
    </div>
    <div class="field"><label for="paI">Item name</label><input id="paI" placeholder="e.g. Custom abutment"></div>
    <div class="grid"><div class="field"><label for="paP">Price (RM)</label><input id="paP" type="number" min="0" inputmode="decimal"></div>
    <div class="field"><label for="paU">Per</label><select id="paU">${BDL_UNITS.map(u => `<option>${u}</option>`).join('')}</select></div></div>
    <div class="field"><label for="paD">Price starts on</label><input id="paD" type="date" value="${bdlYmd()}"></div>
    <p class="muted" style="font-size:12px;margin:6px 0 0">Doctors see it in the price list.</p>
    <p class="muted" style="font-size:12px;margin:2px 0 0">The Submit New Case form only offers the services it already has.</p>
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" id="paSave" onclick="bdlPlAddSave()">Add item</button></div>`);
  if (!groups.length) { const g = document.getElementById('paG'); g.value = '__new'; g.onchange(); }
}

async function bdlPlAddSave() {
  const v = id => (document.getElementById(id).value || '').trim();
  const isNew = v('paG') === '__new';
  const req = { dept: isNew ? v('paGN') : v('paG'), item: v('paI'), unit: v('paU'), price: v('paP'), from: v('paD'),
    days: isNew ? v('paDays') : '', req: isNew ? v('paReq') : '', reason: 'New item' };
  if (!req.dept) { alert('Type the new group name.'); return; }
  if (!req.item) { alert('Type the item name.'); return; }
  if (req.price === '' || !req.from) { alert('Enter the price and the start date.'); return; }
  req.price = Number(req.price);
  const b = document.getElementById('paSave'); b.disabled = true; b.textContent = 'Saving…';
  try {
    const r = await BDL.api('priceAdd', req);
    BDL.me.prices = r.prices; closeModal(); toast('Item added');
    PL_Q = ''; bdlPricesShow();
  } catch (e) { alert('Not saved: ' + e.message); b.disabled = false; b.textContent = 'Add item'; }
}

function bdlPlItem(id) {
  const p = (BDL.me.prices || []).find(x => x.id === id); if (!p) return;
  openModal(`<div class="eyebrow">PRICE LIST · ${esc(p.dept)}</div><h2 style="margin:4px 0 10px">Rename or remove</h2>
    <div class="field"><label for="piI">Item name</label><input id="piI" value="${esc(p.item)}"></div>
    <div class="field"><label for="piU">Per</label><select id="piU">${[...new Set(BDL_UNITS.concat(p.unit || []))].map(u => `<option${u === p.unit ? ' selected' : ''}>${esc(u)}</option>`).join('')}</select></div>
    <div class="actions"><button class="btn" style="margin-right:auto;color:#b3261e" onclick="bdlPlItemSave('${id}',true)">🗑 Remove item</button>
    <button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlPlItemSave('${id}')">Save</button></div>`);
}

async function bdlPlItemSave(id, remove) {
  if (remove && !confirm('Remove this item and its price history from the price list?')) return;
  const req = remove ? { id: id, remove: true } : { id: id, item: document.getElementById('piI').value.trim(), unit: document.getElementById('piU').value };
  if (!remove && !req.item) { alert('Type the item name.'); return; }
  try {
    const r = await BDL.api('priceItem', req);
    BDL.me.prices = r.prices; closeModal(); toast(remove ? 'Item removed' : 'Saved');
    bdlPricesShow();
  } catch (e) { alert('Not saved: ' + e.message); }
}
