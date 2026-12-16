// PhilStudy Offline & PWA Service Worker
const CACHE_NAME = 'philstudy-pwa-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Pass-through network strategy so GitHub updates always load fresh
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
