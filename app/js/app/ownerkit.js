// The mockup replaced confirm() / prompt() with demo stubs (always yes / the default text). Real questions need the real ones.
if (window.__bdlNative) { window.confirm = window.__bdlNative.confirm; window.prompt = window.__bdlNative.prompt; }

// Small kit for real-data pages in the lab frame (Owner / Lab portals): a menu button + a page.
// bdlPage({ id, portal: 'owner' | 'lab', icon, label, after, show(el) }) — show draws into #staffContent.
const BDL_PAGES = {};
function bdlPage(p) {
  BDL_PAGES[p.id] = p;
  p.portals = [].concat(p.portal);                                       // 'owner' | 'lab' | ['lab','owner']
  p.portals.forEach(x => (BDL_PORTAL_NAV[x] = BDL_PORTAL_NAV[x] || []).push(p.id));
  bdlPortalCss();
}
const _bdlKitMenus = bdlLabMenus;
bdlLabMenus = function () {
  const r = _bdlKitMenus.apply(this, arguments);
  const here = bdlOwnerMe() ? bdlPortal() : 'lab';
  [1, 2].forEach(() => Object.values(BDL_PAGES).forEach(p => {   // twice: a page placed after another page that moves too
    let b = document.getElementById('stNav-' + p.id);
    if (!b) {
      const side = document.querySelector('#staffApp .side'); if (!side) return;
      const at = (p.after && document.getElementById('stNav-' + p.after)) || [...side.querySelectorAll('.nav')].pop();
      const html = `<button class="nav bdl-owner-nav" id="stNav-${p.id}" onclick="staffShow('${p.id}')">${p.icon} <span>${esc(p.label)}</span></button>`;
      if (at) at.insertAdjacentHTML('afterend', html); else side.insertAdjacentHTML('afterbegin', html);
      b = document.getElementById('stNav-' + p.id);
    }
    const want = here === 'owner' && p.ownerAfter ? p.ownerAfter : p.after;        // the menu position can differ per portal
    const at = want && document.getElementById('stNav-' + want);
    if (at && at !== b && at.nextElementSibling !== b) at.after(b);
    const on = p.portals.includes(here) && (!p.ownerOnly || bdlOwnerMe());
    b.classList.toggle('bdl-owner-nav', on);
    b.style.display = on ? '' : 'none';
  }));
  return r;
};
const _bdlKitShow = staffShow;
staffShow = function (v) {
  const p = BDL_PAGES[v];
  if (!p || !document.body.classList.contains('bdl-lab')) return _bdlKitShow.apply(this, arguments);
  STAFF_VIEW = v;
  document.querySelectorAll('#staffApp .nav').forEach(n => n.classList.toggle('active', n.id === 'stNav-' + v));
  const t = document.getElementById('stTop'); if (t) t.textContent = (document.body.classList.contains('bdl-p-owner') ? 'OWNER PORTAL / ' : 'STAFF PORTAL / ') + p.label.toUpperCase();
  const el = document.getElementById('staffContent');
  el.innerHTML = '<div class="card" style="max-width:none"><div class="spin"></div><b>Loading…</b></div>';
  window.scrollTo(0, 0);
  Promise.resolve().then(() => p.show(el)).catch(e => { el.innerHTML = '<div class="card"><b>Could not open this page.</b><p class="muted">' + esc(e.message) + '</p><button class="btn" onclick="staffShow(\'' + v + '\')">Try again</button></div>'; });
};

// Helpers used by the pages
const bdlRM = n => 'RM ' + (Number(n) || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const bdlD = d => d ? bdlFmt(d, false) : '—';
function bdlTabs(cur, list, fn) { return `<div class="st-tabs">${list.map(([k, n]) => `<button class="${cur === k ? 'on' : ''}" onclick="${fn}('${k}')">${n}</button>`).join('')}</div>`; }
function bdlField(id, label, val, o) {
  o = o || {};
  if (o.options) return `<div class="field"><label for="${id}">${label}</label><select id="${id}">${o.options.map(x => { const [v, l] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(String(v))}"${String(v) === String(val) ? ' selected' : ''}>${esc(String(l))}</option>`; }).join('')}</select></div>`;
  if (o.check) return `<label class="setting-row"><input type="checkbox" id="${id}" ${val ? 'checked' : ''}> ${label}</label>`;
  if (o.area) return `<div class="field"><label for="${id}">${label}</label><textarea id="${id}" rows="${o.rows || 3}">${esc(val == null ? '' : String(val))}</textarea></div>`;
  return `<div class="field"><label for="${id}">${label}</label><input id="${id}" ${o.type ? `type="${o.type}"` : ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} value="${esc(val == null ? '' : String(val))}"></div>`;
}
const bdlVal = id => { const e = document.getElementById(id); return !e ? '' : e.type === 'checkbox' ? e.checked : e.value.trim(); };
async function bdlSave(btn, action, body, done) {
  const t = btn && btn.textContent; if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
  try { const r = await BDL.api(action, body); if (done) done(r); return r; }
  catch (e) { alert('Not saved: ' + e.message); }
  finally { if (btn && document.body.contains(btn)) { btn.disabled = false; btn.textContent = t; } }
}
