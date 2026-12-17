// Lab stock (server: stock.gs). Staff: use / receive / count / ask to buy / mark received.
// Owner also: add + edit items (seller, price, link), Bought / Reject on the buying list.
let STK = { d: null, tab: 'inv', q: '' };
bdlPage({ id: 'stock', portal: ['lab', 'owner'], icon: '▣', label: 'Stock', after: 'ship', ownerAfter: 'aligner', show: async () => { STK.d = await BDL.api('stock'); stkDraw(); } });

const stkLow = i => i.active && i.qty <= i.min;
function stkTab(t) { STK.tab = t; stkDraw(); }
function stkDraw() {
  const d = STK.d, el = document.getElementById('staffContent'); if (!d || STAFF_VIEW !== 'stock') return;
  const q = STK.q.toLowerCase(), open = d.buy.filter(b => b.status === 'Open'), bought = d.buy.filter(b => b.status === 'Bought');
  const badge = document.getElementById('stStockBadge'); if (badge) badge.textContent = d.items.filter(stkLow).length || '';
  let body = '';
  if (STK.tab === 'inv') {
    const items = d.items.filter(i => (i.active || d.isOwner) && (!q || (i.name + ' ' + i.cat).toLowerCase().includes(q)))
      .sort((a, b) => stkLow(b) - stkLow(a) || a.name.localeCompare(b.name));
    body = `${d.isOwner ? '<div class="actions" style="margin:0 0 8px"><span></span><button class="btn primary" onclick="stkItem(\'\')">+ Add item</button></div>' : ''}
      <input class="pl-search" placeholder="Search item…" value="${esc(STK.q)}" oninput="STK.q=this.value;stkDraw();const e=document.querySelector('.pl-search');e.focus();e.setSelectionRange(e.value.length,e.value.length)">
      ${items.map(i => `<div class="card" style="max-width:none;${stkLow(i) ? 'border-color:#e3a5a0' : ''}${i.active ? '' : ';opacity:.55'}"><div class="dash-head"><div>
        <b>${esc(i.name)}</b>${stkLow(i) ? ' <em class="pill overdue">Low</em>' : ''}${i.active ? '' : ' <em class="pill">Hidden</em>'}
        <small class="muted" style="display:block">${esc(i.cat)} · min ${i.min} ${esc(i.unit)}${i.seller ? ' · ' + esc(i.seller) : ''}${d.isOwner && i.price ? ' · ' + bdlRM(i.price) : ''}</small></div>
        <div style="text-align:right"><b style="font-size:22px">${i.qty}</b><small class="muted" style="display:block">${esc(i.unit)}</small></div></div>
        <div class="actions" style="justify-content:flex-start;flex-wrap:wrap;margin-top:8px">
          <button class="btn sm" onclick="stkMove('${i.id}',-1)">− Used</button><button class="btn sm" onclick="stkMove('${i.id}',1)">+ Received</button>
          <button class="btn sm" onclick="stkCount('${i.id}')">Count</button><button class="btn sm ${stkLow(i) ? 'primary' : ''}" onclick="stkAsk('${i.id}')">🛒 Ask to buy</button>
          ${d.isOwner ? `<button class="btn sm" onclick="stkItem('${i.id}')">✏️ Edit</button>` : ''}${i.link ? `<a class="btn sm" href="${esc(i.link)}" target="_blank" rel="noopener">Seller ↗</a>` : ''}</div></div>`).join('') || '<p class="muted">No items yet.' + (d.isOwner ? ' Tap + Add item.' : ' Dr Bobby adds them.') + '</p>'}`;
  }
  const brow = b => `<div class="card" style="max-width:none"><div class="dash-head"><div><b>${esc(b.name)}</b> × ${b.qty} ${esc(b.unit)} <em class="pill ${b.status === 'Open' ? 'pending' : b.status === 'Bought' ? 'progress' : b.status === 'Received' ? 'ready' : 'overdue'}">${esc(b.status)}</em>
      <small class="muted" style="display:block">Asked by ${esc(b.by)} · ${esc(bdlD(b.at))}${b.seller ? ' · ' + esc(b.seller) : ''}${b.price ? ' · ' + bdlRM(b.price) : ''}${b.receivedAt ? ' · received ' + esc(bdlD(b.receivedAt)) + ' by ' + esc(b.receivedBy) : ''}</small>
      ${b.note ? `<small style="display:block">${esc(b.note)}</small>` : ''}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${b.status === 'Open' && d.isOwner ? `<button class="btn sm" onclick="stkDecide('${b.id}',false)">Reject</button><button class="btn sm primary" onclick="stkDecide('${b.id}',true)">Bought</button>` : ''}
      ${b.status === 'Bought' ? `<button class="btn sm primary" onclick="stkRecv('${b.id}',this)">📦 Arrived</button>` : ''}</div></div></div>`;
  if (STK.tab === 'buy') body = `<p class="muted" style="margin:0 0 8px">${d.isOwner ? 'Tap Bought after you order it (seller + price), or Reject.' : 'Dr Bobby buys these. When the parcel comes: open 📦 Bought → Arrived.'}</p>${open.map(brow).join('') || '<p class="muted">Nothing to buy.</p>'}`;
  if (STK.tab === 'got') body = `<p class="muted" style="margin:0 0 8px">Ordered, waiting for the parcel. Tap Arrived when it comes — stock goes up.</p>${bought.map(brow).join('') || '<p class="muted">Nothing on the way.</p>'}
    <h3>Done</h3>${d.buy.filter(b => b.status === 'Received' || b.status === 'Rejected').slice(0, 20).map(brow).join('') || '<p class="muted">None yet.</p>'}`;
  if (STK.tab === 'log') body = `<div class="card" style="max-width:none">${d.log.map(l => `<div class="update-row"><span class="status-dot ${l.change < 0 ? '' : 'gold'}"></span><div><b>${esc(l.name)} ${l.change > 0 ? '+' : ''}${l.change}</b><small>${esc(l.by)} · ${esc(l.note || '')}</small></div><time>${esc(bdlFmt(l.at))}</time></div>`).join('') || '<p class="muted">No moves yet.</p>'}</div>`;
  el.innerHTML = `<div class="eyebrow">${document.body.classList.contains('bdl-p-owner') ? 'OWNER PORTAL' : 'STAFF PORTAL'}</div><h1 style="margin:6px 0">Stock</h1>
    <p class="muted" style="margin:0">Record what you use and what arrives. Ask to buy when it runs low.</p>
    ${bdlTabs(STK.tab, [['inv', `Inventory (${d.items.filter(i => i.active).length})`], ['buy', `🛒 To buy (${open.length})`], ['got', `📦 Bought (${bought.length})`], ['log', 'Activity']], 'stkTab')}${body}`;
}
const stkDone = r => { STK.d = r; closeModal(); toast('Saved'); stkDraw(); };
const stkItemOf = id => STK.d.items.find(i => i.id === id) || {};

function stkMove(id, sign) {
  const i = stkItemOf(id);
  openModal(`<div class="eyebrow">STOCK</div><h2 style="margin:4px 0 10px">${sign < 0 ? '− Used' : '+ Received'} · ${esc(i.name)}</h2>
    ${bdlField('skN', `How many (${esc(i.unit)})`, 1, { type: 'number' })}${bdlField('skNote', 'Note (optional)', '', { ph: sign < 0 ? 'e.g. Case BDL-0012' : 'e.g. from Shopee' })}
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'stockMove',{id:'${id}',change:${sign}*Math.abs(Number(bdlVal('skN'))),note:bdlVal('skNote')},stkDone)">Save</button></div>`);
}
function stkCount(id) {
  const i = stkItemOf(id);
  openModal(`<div class="eyebrow">STOCK COUNT</div><h2 style="margin:4px 0 10px">${esc(i.name)}</h2><p class="muted">The app says ${i.qty} ${esc(i.unit)}. Count the shelf and enter the real number.</p>
    ${bdlField('skC', 'Real count', i.qty, { type: 'number' })}
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'stockMove',{id:'${id}',count:bdlVal('skC')},stkDone)">Save count</button></div>`);
}
function stkAsk(id) {
  const i = stkItemOf(id);
  openModal(`<div class="eyebrow">ASK TO BUY</div><h2 style="margin:4px 0 10px">${esc(i.name)}</h2><p class="muted">Left: ${i.qty} ${esc(i.unit)}.</p>
    ${bdlField('skQ', `How many to buy (${esc(i.unit)})`, i.reorder || 1, { type: 'number' })}${bdlField('skAN', 'Note (optional)', '')}
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'stockAsk',{id:'${id}',qty:bdlVal('skQ'),note:bdlVal('skAN')},r=>{stkDone(r);toast('Added to the buying list')})">Ask Dr Bobby</button></div>`);
}
function stkDecide(id, ok) {
  const b = STK.d.buy.find(x => x.id === id), i = stkItemOf(b.item);
  openModal(`<div class="eyebrow">BUYING LIST</div><h2 style="margin:4px 0 10px">${ok ? 'Bought' : 'Reject'} · ${esc(b.name)}</h2>
    ${ok ? `<div class="grid">${bdlField('sdQ', 'Qty', b.qty, { type: 'number' })}${bdlField('sdP', 'Total paid (RM)', i.price ? (i.price * b.qty).toFixed(2) : '', { type: 'number' })}</div>${bdlField('sdS', 'Seller', i.seller || '')}` : ''}
    ${bdlField('sdN', ok ? 'Note (optional)' : 'Why? (staff see this)', '', { ph: ok ? '' : 'e.g. still have stock' })}
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'stockDecide',{id:'${id}',ok:${ok},qty:bdlVal('sdQ'),price:bdlVal('sdP'),seller:bdlVal('sdS'),note:bdlVal('sdN')},stkDone)">${ok ? 'Mark bought' : 'Reject'}</button></div>`);
}
function stkRecv(id, btn) { bdlSave(btn, 'stockReceived', { id }, r => { STK.d = r; toast('Stock added'); stkDraw(); }); }
function stkItem(id) {
  const i = id ? stkItemOf(id) : { name: '', unit: 'pcs', cat: 'Lab', min: 1, reorder: 1, price: '', seller: '', link: '', active: true };
  const cats = [...new Set(['Lab', 'Resin', 'Printing', 'Finishing', 'Packing'].concat(STK.d.items.map(x => x.cat)))];
  openModal(`<div class="eyebrow">STOCK ITEM</div><h2 style="margin:4px 0 10px">${id ? esc(i.name) : 'Add item'}</h2>
    ${bdlField('siN', 'Item name', i.name)}<div class="grid">${bdlField('siU', 'Unit (bottle, box, pcs…)', i.unit)}${bdlField('siC', 'Group', i.cat, { options: cats })}</div>
    <div class="grid">${bdlField('siM', 'Low when at or below', i.min, { type: 'number' })}${bdlField('siR', 'Usual buy qty', i.reorder, { type: 'number' })}</div>
    <div class="grid">${bdlField('siS', 'Seller', i.seller)}${bdlField('siP', 'Price per unit (RM)', i.price, { type: 'number' })}</div>
    ${bdlField('siL', 'Seller link (Shopee / website)', i.link)}${id ? bdlField('siA', 'Show to staff', i.active, { check: 1 }) : bdlField('siSt', 'How many now (starting count)', 0, { type: 'number' })}
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'stockItemSave',{id:'${id}',name:bdlVal('siN'),unit:bdlVal('siU'),cat:bdlVal('siC'),min:bdlVal('siM'),reorder:bdlVal('siR'),seller:bdlVal('siS'),price:bdlVal('siP'),link:bdlVal('siL'),active:${id ? "bdlVal('siA')" : 'true'},start:bdlVal('siSt')},stkDone)">Save</button></div>`);
}
