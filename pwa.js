importScripts('https://www.gstatic.com/firebasejs/11.6.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.6.1/firebase-messaging-compat.js');

const CACHE_NAME = 'qalat-ashur-v13';
const ASSETS = [
  '/qalat-ashur/',
  '/qalat-ashur/index.html',
  '/qalat-ashur/manifest.json',
  '/qalat-ashur/icon-192.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

firebase.initializeApp({
  apiKey: "AIzaSyBWsG1Sff77sPU2idUjotR_r6bOn6_TLI4",
  authDomain: "qalat-ashur.firebaseapp.com",
  projectId: "qalat-ashur",
  storageBucket: "qalat-ashur.firebasestorage.app",
  messagingSenderId: "349947615007",
  appId: "1:349947615007:web:e4ba3545b75575f533422a"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'ثانوية قلعة آشور للبنين';
  const options = {
    body: payload.notification?.body || 'لديك تبليغ مدرسي جديد',
    icon: '/qalat-ashur/icon-192.png',
    badge: '/qalat-ashur/icon-192.png',
    vibrate: [200, 100, 200],
    data: { url: '/qalat-ashur/' }
  };
  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url || '/qalat-ashur/'));
});
