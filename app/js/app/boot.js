// Starts the app: sign in → (first time: register) → load my data → show the portal.
async function bdlBoot() {
  if (!BDL.session) return bdlGate.signIn();
  bdlGate.loading('Loading your portal…');
  try {
    BDL.me = await BDL.api('me');
    if (!BDL.me.registered) return bdlRegister(BDL.me);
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

// Sign-out button at the bottom of the menu.
function bdlSideExtras() {
  const side = document.querySelector('#doctorApp .side');
  if (side && !document.getElementById('bdlSignOut')) {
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
