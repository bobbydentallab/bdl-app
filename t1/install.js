// "Install app" button. Chrome (Android / Windows) gives an install prompt;
// iPhone Safari has none, so we show the Share → Add to Home Screen steps.
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById('installBtn').classList.remove('hidden');
});
window.addEventListener('appinstalled', () => {
  document.getElementById('installBtn').classList.add('hidden');
  document.getElementById('installMsg').textContent = 'Installed. Open BDL from your home screen / desktop.';
});
async function installApp() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
}
function showInstallHelp() {
  const msg = document.getElementById('installMsg');
  if (isStandalone()) { msg.textContent = 'You are inside the installed app. ✓'; return; }
  if (/iPhone|iPad/.test(navigator.userAgent)) {
    msg.innerHTML = 'iPhone: open this page in <b>Safari</b>, tap <b>Share</b> (square with arrow), then <b>Add to Home Screen</b>.';
  } else {
    msg.innerHTML = 'Chrome: tap <b>Install app</b> above, or the menu <b>⋮</b> → <b>Install app</b> / <b>Add to Home screen</b>.';
  }
}
