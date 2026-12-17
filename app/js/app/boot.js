// Starts the app: sign in → (first time: register) → load my data → show the portal.
async function bdlBoot() {
  if (typeof bdlPcBoot === 'function' && bdlPcBoot()) return;   // printpc.js: Print PC with no sign-in
  if (!BDL.session) return bdlGate.signIn();
  bdlGate.loading('Loading your portal…');
  try {
    BDL.me = await BDL.api('me');
    const role = localStorage.getItem('bdl.role') || 'doctor', roles = BDL.me.roles || [];
    const labOk = roles.indexOf('staff') >= 0 || roles.indexOf('owner') >= 0;
    if (['staff', 'owner', 'planner'].includes(role) && labOk) return await bdlLabStart();   // portal.js picks the menus   // lab side: staff + owner
    if (!BDL.me.registered) {                                  // not a doctor (yet)
      if (role === 'staff' || (roles.indexOf('staff') >= 0 && role !== 'admin')) return bdlStaffHome();
      if (role === 'admin' || roles.indexOf('clinicAdmin') >= 0) return roles.indexOf('clinicAdmin') >= 0 ? bdlAdminHome() : bdlAdminRegister();
      return bdlRegister(BDL.me, role);
    }
    await bdlLoad();
    bdlGate.hide();
    if (tncPending(CURRENT_DOCTOR).length) tncGate(!Object.keys(TNC_ACC[CURRENT_DOCTOR] || {}).length);
  } catch (e) {
    if (BDL.session) bdlGate.error(e.message);
  }
}

// (Re)loads my cases into the screens and shows the dashboard.
async function bdlLoad() {
  const r = await BDL.api('myCases');
  bdlFill(BDL.me, r.cases);
  if (typeof setRole === 'function') setRole('doctor');
  showDashboard();
  bdlSideExtras();
}

const _bdlShowDash = showDashboard;
showDashboard = function () {
  _bdlShowDash(); bdlJoinBanner();
  if (!tncPending(CURRENT_DOCTOR).length) document.querySelectorAll('.tnc-banner').forEach(b => b.remove());   // accepted: banner goes
};

// Sign-out button at the bottom of the menu.
function bdlSideExtras() {
  const side = document.querySelector('#doctorApp .side');
  if (side && !document.getElementById('bdlSignOut')) {
    const r = BDL.me.roles || [];
    if (r.indexOf('staff') >= 0 || r.indexOf('owner') >= 0)
      side.insertAdjacentHTML('beforeend', '<button class="bdl-signout" onclick="bdlSwitchSide(\'lab\')">🔬 Lab portal</button>');
    if (r.indexOf('owner') >= 0)
      side.insertAdjacentHTML('beforeend', '<button class="bdl-signout" onclick="bdlSwitchSide(\'planner\')">📐 Planner portal</button>');
    side.insertAdjacentHTML('beforeend', '<button id="bdlSignOut" class="bdl-signout" onclick="if(confirm(\'Sign out of BDL on this device?\'))BDL.signOut()">Sign out</button>');
  }
}

// The screens come from the mockup, which has "Demo: …" helper links. Hide them in the real app.
new MutationObserver(() => {
  document.querySelectorAll('button.linkbtn, a.linkbtn, .demo-link').forEach(el => {
    if (/^\s*Demo\b/i.test(el.textContent) && el.style.display !== 'none') el.style.display = 'none';
  });
}).observe(document.body, { childList: true, subtree: true });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
bdlBoot();
