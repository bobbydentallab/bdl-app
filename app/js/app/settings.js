// Owner portal → ⚙ Settings (server: settings.gs). Every lab setting, edited in the app.
let SETG = null;
bdlPage({ id: 'osettings', portal: 'owner', icon: '⚙', label: 'Settings', after: 'prices', show: async () => { SETG = await BDL.api('settings'); setgDraw(); } });

function setgInput(r) {
  const id = 'sg_' + r.key;
  if (r.type === 'printauto') {
    const on = String(r.value || '').split(',').map(s => s.trim());
    return `<div class="field"><label>${esc(r.label)}</label>${SETG.printKinds.map(k => `<label class="setting-row"><input type="checkbox" class="sg-pa" value="${esc(k)}" ${on.includes(k) ? 'checked' : ''}> ${esc(k)}</label>`).join('')}</div>`;
  }
  if (r.type === 'area') return bdlField(id, esc(r.label), r.value, { area: 1, rows: 3 });
  return bdlField(id, esc(r.label), r.value, { type: r.type === 'rm' || r.type === 'num' ? 'number' : '', ph: r.type === 'time' ? '1:00 pm' : '' });
}
function setgDraw() {
  const el = document.getElementById('staffContent'); if (!SETG || STAFF_VIEW !== 'osettings') return;
  el.innerHTML = `<div class="eyebrow">OWNER PORTAL</div><h1 style="margin:6px 0">Settings</h1>
    <p class="muted" style="margin:0 0 10px">Change a value, then tap Save at the bottom.</p>
    ${SETG.groups.map(g => `<div class="card" style="max-width:none"><h3 style="margin-top:0">${esc(g.title)}</h3>${g.rows.map(setgInput).join('')}</div>`).join('')}
    <div class="actions" style="position:sticky;bottom:0;background:#fff;padding:10px 0"><span></span><button class="btn primary" id="sgSave" onclick="setgSave(this)">Save settings</button></div>`;
}
function setgSave(btn) {
  const values = {};
  SETG.groups.forEach(g => g.rows.forEach(r => {
    if (r.type === 'printauto') values[r.key] = [...document.querySelectorAll('.sg-pa:checked')].map(x => x.value).join(', ');
    else values[r.key] = bdlVal('sg_' + r.key);
  }));
  bdlSave(btn, 'settingsSave', { values }, r => { SETG = r; toast('Settings saved'); setgDraw(); });
}
