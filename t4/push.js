// Test 4: push notifications through Firebase Cloud Messaging (free).
// 1) Sign in  2) allow notifications → this device's push address goes to the lab server
// 3) the lab server (Apps Script) sends a test notification to it.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getMessaging, getToken, onMessage, isSupported } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js';

let idToken = null, messaging = null, swReg = null;
const $ = id => document.getElementById(id);
function setRow(id, ok, text) { const el = $(id); el.textContent = text; el.className = ok === null ? '' : ok ? 'yes' : 'no'; }

async function api(action, data) {
  const r = await fetch(BDL_CONFIG.API_URL, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({ action, idToken }, data))
  });
  const out = await r.json();
  if (!out.ok) throw new Error(out.error);
  return out;
}

async function turnOn() {
  try {
    const perm = await Notification.requestPermission();
    setRow('rPerm', perm === 'granted', perm === 'granted' ? 'Allowed' : 'Not allowed (' + perm + ')');
    if (perm !== 'granted') return;
    const fcmToken = await getToken(messaging, { vapidKey: FIREBASE_VAPID_KEY, serviceWorkerRegistration: swReg });
    await api('saveDevice', { fcmToken });
    setRow('rSaved', true, 'OK');
    $('sendCard').classList.remove('hidden');
  } catch (e) { setRow('rSaved', false, e.message); }
}

async function send(delaySec) {
  setRow('rSent', null, delaySec ? 'Sending in ' + delaySec + ' s… close the app now' : 'Sending…');
  try {
    const out = await api('testPush', { delaySec });
    setRow('rSent', out.sent > 0, out.sent + ' of ' + out.devices + ' device(s)' + (out.errors.length ? ' · ' + out.errors[0] : ''));
  } catch (e) { setRow('rSent', false, e.message); }
}

window.onGoogleLogin = resp => { idToken = resp.credential; $('stepsCard').classList.remove('hidden'); };

(async () => {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  setRow('rApp', standalone, standalone ? 'Yes (installed app)' : 'No (browser tab)');
  const ok = await isSupported().catch(() => false);
  setRow('rSupport', ok, ok ? 'Yes' : 'No');
  if (!ok) return;
  swReg = await navigator.serviceWorker.register('sw.js');
  messaging = getMessaging(initializeApp(FIREBASE_CONFIG));
  // App open on screen: Firebase does not show it by itself, so we do.
  onMessage(messaging, p => {
    setRow('rGot', true, 'Received (app open)');
    swReg.showNotification(p.notification.title, { body: p.notification.body, icon: '../t1/icons/icon-192.png' });
  });
  $('onBtn').onclick = turnOn;
  $('sendNow').onclick = () => send(0);
  $('sendLater').onclick = () => send(20);
  google.accounts.id.initialize({ client_id: BDL_CONFIG.GOOGLE_CLIENT_ID, callback: window.onGoogleLogin, ux_mode: 'popup' });
  google.accounts.id.renderButton($('gBtn'), { theme: 'filled_black', size: 'large', shape: 'pill', width: 280 });
})();
