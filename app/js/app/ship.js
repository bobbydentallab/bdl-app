// Shipments (lab side, mockup V68) with real data: To pack · Self collection · Courier · History.
// Server: ship.gs. One shipment = one doctor. Dispatch = courier handover / into the BDL box / by hand.

BDL_LAB_NAV.push('ship');

const BDL_SH_METHOD = { 'Courier': 'courier', 'Self collection': 'self', 'Internal (PROSmile)': 'hand' };
function bdlUiShip(s) {
  const m = BDL_SH_METHOD[s.method] || 'courier';
  const st = s.status === 'Packed' ? 'Ready for collection' : s.status === 'Shipped' && m === 'courier' ? 'Collected'
    : s.status === 'Shipped' ? 'Ready for collection' : s.status;
  const f = d => d ? bdlFmt(d) : '';
  return {
    id: s.id, method: m === 'hand' ? 'hand' : m, colId: s.colId, doctor: s.doctor, cases: s.cases, wait: [], status: st,
    ready: f(m === 'self' ? s.shipped : s.created), collected: f(m === 'courier' ? s.shipped : s.received), received: f(s.received),
    courier: m === 'hand' ? 'By hand' : s.courier, tracking: s.courier ? s.courier + ' · ' + s.tracking : '', cost: s.cost,
    by: s.by, inBox: s.inBox, days: s.shipped && m === 'courier' && st === 'Collected' ? Math.floor((Date.now() - new Date(s.shipped)) / 864e5) : 0
  };
}

const _bdlShFill = bdlLabFill;
bdlLabFill = function (r) {
  _bdlShFill(r);
  SHIPMENTS.splice(0, SHIPMENTS.length, ...(r.shipments || []).map(bdlUiShip));
};

// Groups of cases waiting to be packed, per doctor.
function bdlShGroups(kind) {
  const ready = CASES.filter(c => c.status === 'Ready to Dispatch' && c.delivery === kind && !inShip(c.code));
  return [...new Set(ready.map(c => c.doctor))].map(d => ({ doctor: d, cases: ready.filter(c => c.doctor === d).map(c => c.code), wait: [], status: '' }));
}
selfToPack = () => bdlShGroups('Self pickup');
courierToPack = () => bdlShGroups('Courier');
const bdlHandToPack = () => bdlShGroups('By hand');

async function bdlShipApi(name, body, done) {
  bdlBusy('Saving…');
  try {
    const r = await BDL.api(name, body);
    bdlLabFill(r);
    bdlBusy(null);
    staffShow('ship');
    toast(done || 'Saved');
  } catch (e) { bdlBusy(null); alert(e.message); }
}

shPackCourier = function (i) {
  const g = courierToPack()[i]; if (!g) return;
  SH_TAB = 'courier';
  bdlShipApi('shipPack', { cases: g.cases }, 'Packed · waiting for the courier');
};
shPackSelf = function (i) {
  const g = selfToPack()[i]; if (!g) return;
  SH_TAB = 'self';
  bdlShipApi('shipPack', { cases: g.cases }, 'Packed · put it in the BDL box. The doctor gets the Collection ID by email.');
};
function bdlShPackHand(i) {
  const g = bdlHandToPack()[i]; if (!g) return;
  if (!confirm('Delivered by hand to the PROSmile surgery?')) return;
  bdlShipApi('shipPack', { cases: g.cases }, 'Delivered by hand');
}
shHandover = function (id) {
  const v = k => ((document.getElementById(k + '-' + id) || {}).value || '').trim();
  if (!v('tk')) { warnBox(['Enter the tracking number from the courier.']); return; }
  if (v('ck') === '' || Number(v('ck')) < 0) { warnBox(['Enter the actual courier cost (RM). Type 0 if free.']); return; }
  bdlShipApi('shipHandover', { id: id, courier: v('cr'), tracking: v('tk'), cost: Number(v('ck')) }, 'Handed to courier · dispatched');
};
shCollected = function (id) {
  const by = ((document.getElementById('by-' + id) || {}).value || '').trim();
  if (!by) { warnBox(['Who collected it? (runner name / Grab / staff)']); return; }
  bdlShipApi('shipCollected', { id: id, by: by }, 'Collected · marked received');
};
shDelivered = function (id) {
  if (!confirm('The courier tracking says delivered?')) return;
  bdlShipApi('shipReceived', { id: id }, 'Marked received');
};
// "In the box" tick (morning check) is saved too.
document.addEventListener('change', e => {
  const t = e.target, m = t.type === 'checkbox' && /SHIPMENTS\.find\(x=>x\.id==='([^']+)'\)\.inBox/.exec(t.getAttribute('onchange') || '');
  if (m && document.body.classList.contains('bdl-lab')) BDL.api('shipInBox', { id: m[1], inBox: t.checked }).catch(err => alert(err.message));
});

// To pack: add the PROSmile "by hand" groups.
const _bdlShHTML = shipmentsHTML;
shipmentsHTML = function () {
  let h = _bdlShHTML();
  if (SH_TAB !== 'pack') return h;
  const hp = bdlHandToPack();
  if (!hp.length) return h;
  h = h.replace('<p class="muted">Nothing to pack. Cases appear here when QC is passed.</p>', '');
  return h + hp.map((g, i) => `<div class="card sh-card"><div class="sh-h"><div><em class="pill pending">By hand</em> <b>${esc(g.doctor)}</b> <small class="muted">· ${esc((DOCTORS[g.doctor] || {}).clinic || '')}</small></div></div>
    <div class="sh-c">${shCases(g)}</div><small class="muted">Lab staff bring it up to the PROSmile surgery.<br>No shipping charge.</small>
    <div class="actions"><span></span><button class="btn primary" onclick="bdlShPackHand(${i})">Delivered by hand</button></div></div>`).join('');
};

// Doctor side: the mockup's "combine shipments" card is not wired yet (the lab packs what is ready).
shipCard = function () { return ''; };

// Doctor case page: a case waiting in the BDL box shows its Collection ID big.
const _bdlShRcd = renderCaseDetail;
renderCaseDetail = function (hostId, code, role) {
  _bdlShRcd.apply(this, arguments);
  if (document.body.classList.contains('bdl-lab')) return;
  const c = findCase(code), host = document.getElementById(hostId);
  const m = c && c.status === 'Shipped' && /^Collection ID (\S+)/.exec(c.shipText || '');
  if (!m || !host || host.querySelector('.bdl-colid')) return;
  const first = host.querySelector('.card');
  const html = `<div class="card bdl-colid" style="max-width:none;text-align:center;line-height:1.6"><div class="eyebrow">READY FOR COLLECTION</div>
    <div class="sh-id" style="display:inline-block;margin:8px 0;font-size:30px;font-weight:900;background:#111;color:#fff;border-radius:10px;padding:6px 16px">${esc(m[1])}</div>
    <span style="display:block">Your case is in the BDL collection box at the PROSmile Kuantan entrance.</span>
    <span style="display:block">Your runner only needs this Collection ID.</span></div>`;
  if (first) first.insertAdjacentHTML('beforebegin', html); else host.insertAdjacentHTML('afterbegin', html);
};

(function () {                                             // History table scrolls sideways on a phone
  const st = document.createElement('style');
  st.textContent = '@media(max-width:700px){body.bdl-lab #staffContent .otable{display:block;overflow-x:auto;white-space:nowrap}}';
  document.head.appendChild(st);
})();
