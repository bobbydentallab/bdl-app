// Service worker: receives push messages while the app is closed and shows them.
importScripts('firebase-config.js');
importScripts(FIREBASE_SDK + 'firebase-app-compat.js');
importScripts(FIREBASE_SDK + 'firebase-messaging-compat.js');
firebase.initializeApp(FIREBASE_CONFIG);
firebase.messaging(); // shows "notification" messages by itself; tapping opens the link sent with it

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
