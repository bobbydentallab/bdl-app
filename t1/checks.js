// Shows what this device supports, so Dr Bobby can read the result back to us.
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}
function setRow(id, ok, text) {
  const el = document.getElementById(id);
  el.textContent = text || (ok ? 'Yes' : 'No');
  el.className = ok ? 'yes' : 'no';
}
async function runChecks() {
  setRow('chkApp', isStandalone(), isStandalone() ? 'Yes (installed app)' : 'No (browser tab)');
  setRow('chkSw', 'serviceWorker' in navigator && !!navigator.serviceWorker.controller,
    navigator.serviceWorker && navigator.serviceWorker.controller ? 'Yes' : 'Not yet (reload once)');
  let bio = false;
  if (window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
    bio = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false);
  }
  setRow('chkBio', bio, bio ? 'Yes' : 'No');
  setRow('chkLock', !!localStorage.getItem('bdlCredId'), localStorage.getItem('bdlCredId') ? 'Set up' : 'Not set up');
  document.getElementById('chkDevice').textContent = deviceName();
}
function deviceName() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad/.test(ua)) { const v = ua.match(/OS (\d+)_(\d+)/); return 'iPhone/iPad · iOS ' + (v ? v[1] + '.' + v[2] : '?'); }
  if (/Android/.test(ua)) { const v = ua.match(/Android ([\d.]+)/); return 'Android ' + (v ? v[1] : '?'); }
  if (/Windows/.test(ua)) return 'Windows';
  if (/Mac/.test(ua)) return 'Mac';
  return 'Other';
}
