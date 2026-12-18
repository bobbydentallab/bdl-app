// Service worker: makes the app installable. Network first (updates show at once), cache when offline.
// Calls to the BDL API (POST) are never cached.
const CACHE = 'bdl-app-v2';

// Push notifications (Firebase Cloud Messaging, free). If Firebase cannot load (offline), the app still works.
try {
  importScripts('js/firebase-config.js');
  importScripts(FIREBASE_SDK + 'firebase-app-compat.js', FIREBASE_SDK + 'firebase-messaging-compat.js');
  firebase.initializeApp(FIREBASE_CONFIG);
  firebase.messaging();            // shows the notification; tapping opens the app
} catch (e) {}

self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request)
    .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request)));
});
