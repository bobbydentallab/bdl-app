// Phone notifications (Firebase Cloud Messaging, free) for doctors, lab staff and the owner.
// "🔔 Turn on notifications" in the side menu → this device's push address goes to the server (push.gs saveDevice).
// iPhone: works only in the installed app (Add to Home Screen), iOS 16.4 or newer.

const BDL_PUSH = { msg: null };
const bdlPushOk = () => 'Notification' in window && 'serviceWorker' in navigator && typeof FIREBASE_CONFIG !== 'undefined';

async function bdlPushToken(ask) {
  if (!bdlPushOk()) throw new Error(/iPhone|iPad/.test(navigator.userAgent) ? 'On iPhone, add BDL to the Home Screen first, then open it from there.' : 'This browser cannot get notifications.');
  const perm = ask ? await Notification.requestPermission() : Notification.permission;
  if (perm !== 'granted') throw new Error(perm === 'denied' ? 'Notifications are blocked on this phone.\nAndroid: Chrome → ⋮ → Settings → Site settings → Notifications → bobbydentallab.github.io → Allow.\niPhone: Settings → Notifications → BDL → Allow.\nThen tap Turn on notifications again.' : 'Not allowed.');
  const app = await import(FIREBASE_SDK + 'firebase-app.js');
  const fm = await import(FIREBASE_SDK + 'firebase-messaging.js');
  if (!(await fm.isSupported().catch(() => false))) throw new Error('This browser cannot get notifications.');
  const reg = await navigator.serviceWorker.register('sw.js');
  await navigator.serviceWorker.ready;
  if (!BDL_PUSH.msg) {
    BDL_PUSH.msg = fm.getMessaging(app.getApps().length ? app.getApp() : app.initializeApp(FIREBASE_CONFIG));
    fm.onMessage(BDL_PUSH.msg, p => {                         // app open on screen: show it ourselves
      const n = p.notification || {};
      reg.showNotification(n.title || 'BDL', { body: n.body || '', icon: 'icons/icon-192.png' });
      toast((n.title ? n.title + ': ' : '') + (n.body || ''));
    });
  }
  const fcmToken = await fm.getToken(BDL_PUSH.msg, { vapidKey: FIREBASE_VAPID_KEY, serviceWorkerRegistration: reg });
  await BDL.api('saveDevice', { fcmToken });
  localStorage.setItem('bdl.push', String(Date.now()));
  return fcmToken;
}

async function bdlPushOn(btn) {
  const t = btn && btn.innerHTML; if (btn) btn.disabled = true;
  try { await bdlPushToken(true); toast('Notifications on for this phone'); bdlPushButtons(); return true; }
  catch (e) { alert(e.message); return false; }
  finally { if (btn && document.body.contains(btn)) { btn.disabled = false; btn.innerHTML = t; } }
}
async function bdlPushTest(btn) {
  if (btn) btn.disabled = true;
  try { const r = await BDL.api('testPush', {}); toast(r.sent ? 'Sent. Check the notification.' : 'Not sent: ' + (r.errors[0] || 'no device')); }
  catch (e) { alert(e.message); }
  finally { if (btn) btn.disabled = false; }
}
const bdlPushOnNow = () => bdlPushOk() && Notification.permission === 'granted' && !!localStorage.getItem('bdl.push');

// Doctor side menu button, shown until notifications are on (lab side: 📱 This phone).
function bdlPushButtons() {
  document.querySelectorAll('#doctorApp .side').forEach(side => {
    let b = side.querySelector('.bdl-push');
    if (!b) {
      side.insertAdjacentHTML('beforeend', '<button class="bdl-signout bdl-push" onclick="bdlPushOn(this)">🔔 <span>Turn on notifications</span></button>');
      b = side.querySelector('.bdl-push');
      const out = side.querySelector('#bdlSignOut'); if (out) out.before(b);
    }
    b.style.display = bdlPushOnNow() || document.body.classList.contains('bdl-pc') ? 'none' : '';
  });
}

// Already allowed: refresh this phone's address once a week (Firebase can change it).
function bdlPushRefresh() {
  if (!bdlPushOk() || Notification.permission !== 'granted') return;
  if (Date.now() - Number(localStorage.getItem('bdl.push') || 0) < 7 * 864e5) return;
  bdlPushToken(false).catch(() => {});
}

const _bdlPushSide = bdlSideExtras;
bdlSideExtras = function () { _bdlPushSide.apply(this, arguments); setTimeout(() => { bdlPushButtons(); bdlPushRefresh(); }, 50); };
const _bdlPushLab = bdlLabMenus;
bdlLabMenus = function () { const r = _bdlPushLab.apply(this, arguments); setTimeout(() => { bdlPushButtons(); bdlPushRefresh(); }, 50); return r; };
