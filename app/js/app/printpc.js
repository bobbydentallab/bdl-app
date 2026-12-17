// Print PC without Google sign-in (server: printpc.gs). The owner taps "Make this the Print PC (no sign-in)"
// on the lab PC once: it gets a print-only key, the owner's sign-in is removed from that PC.
// Loaded before boot.js: bdlBoot() asks bdlPcBoot() first.
const bdlPcKey = () => localStorage.getItem('bdl.printkey') || '';
const _bdlPcApi = BDL.api;
BDL.api = function (action, data) {
  if (!BDL.session && bdlPcKey()) data = Object.assign({ printKey: bdlPcKey() }, data || {});
  return _bdlPcApi.call(this, action, data).catch(e => {
    if (/PRINT_KEY_OFF/.test(e.message)) { localStorage.removeItem('bdl.printkey'); bdlGate.show('<h2>This Print PC was switched off</h2><p class="muted">Dr Bobby switched it off. Sign in again to set it up.</p><div class="gate-actions"><button class="btn primary" onclick="location.reload()">OK</button></div>'); }
    throw e;
  });
};

// Starts the Print PC screen with no sign-in. Returns true when this device is a key-only Print PC.
function bdlPcBoot() {
  if (BDL.session || !bdlPcKey()) return false;
  BDL.me = { roles: ['staff'], user: { name: 'Print PC', email: 'print-pc' }, settings: {} };
  BDL.lab = { me: { isOwner: false, name: 'Print PC' } };
  localStorage.setItem('bdl.printpc', '1');
  document.body.classList.add('bdl-lab', 'bdl-pc');
  ['doctor', 'staff', 'owner'].forEach(x => { const e = document.getElementById(x + 'App'); if (e) e.classList.toggle('hidden', x !== 'staff'); });
  try { ROLE = 'staff'; } catch (e) {}
  staffShow('print');
  bdlGate.hide();
  return true;
}

// Owner: make this PC the Print PC (key), or switch off other Print PCs.
async function bdlPcMake() {
  if (!confirm('Make this computer the Print PC?\n\nIt will print by itself with no sign-in.\nYour sign-in is removed from this computer.')) return;
  const label = prompt('Name for this PC (e.g. Lab PC):', 'Lab PC'); if (label === null) return;
  try {
    const r = await BDL.api('printKeyMake', { label: label });
    localStorage.setItem('bdl.printkey', r.key);
    localStorage.setItem('bdl.printpc', '1');
    try { await BDL.api('logout'); } catch (e) {}
    BDL.setSession(''); localStorage.removeItem('bdl.open');
    location.reload();
  } catch (e) { alert(e.message); }
}
async function bdlPcList() {
  try {
    const r = await BDL.api('printKeys');
    openModal(`<div class="eyebrow">PRINT PC</div><h2 style="margin:4px 0 10px">Print PCs with no sign-in</h2>
      ${r.keys.length ? r.keys.map(k => `<div class="dash-head" style="border-bottom:1px solid var(--line);padding:8px 0"><div><b>${esc(k.label)}</b><small class="muted" style="display:block">Made ${esc(bdlFmt(k.at, false))} · ${esc(k.id)}</small></div>
        <button class="btn sm" onclick="bdlPcOff('${esc(k.id)}')">Switch off</button></div>`).join('') : '<p class="muted">None yet.</p>'}
      <p class="muted" style="font-size:12px">A Print PC can only print. Switch it off if the PC is replaced or lost.</p>
      <div class="actions"><span></span><button class="btn" onclick="closeModal()">Close</button></div>`);
  } catch (e) { alert(e.message); }
}
async function bdlPcOff(id) {
  if (!confirm('Switch off this Print PC? It stops printing until you set it up again.')) return;
  try { await BDL.api('printKeyOff', { id: id }); toast('Switched off'); bdlPcList(); } catch (e) { alert(e.message); }
}

const _bdlPcStation = printStationHTML;
printStationHTML = function () {
  let h = _bdlPcStation();
  if (!BDL_PR.data) return h;
  if (document.body.classList.contains('bdl-pc'))
    return h.replace(/<label class="setting-row"[\s\S]*?<\/label>/, '<p class="pill ready" style="display:inline-block;margin:10px 0">🖨 Print PC · no sign-in · prints by itself</p>')
      .replace(/<details class="card"[\s\S]*?<\/details>/, '');
  if (BDL.lab && BDL.lab.me && BDL.lab.me.isOwner)
    h = h.replace(/(<details class="card")/, `<div class="card" style="max-width:none"><h3 style="margin-top:0">🔒 Print PC with no sign-in</h3>
      <p class="muted" style="margin:0 0 8px;line-height:1.6"><span style="display:block">On the lab PC: tap the first button once.</span><span style="display:block">It then prints by itself and never asks to sign in.</span><span style="display:block">It can only print — nothing else.</span></p>
      <div class="actions" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn primary" onclick="bdlPcMake()">Make this the Print PC</button><button class="btn" onclick="bdlPcList()">Print PCs…</button></div></div>$1`);
  return h;
};
