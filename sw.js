const CACHE_NAME = 'philstudy-pwa-v4';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg'
];

function buildLuxuryCrestSvg(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0B1924"/>
        <stop offset="55%" stop-color="#143247"/>
        <stop offset="100%" stop-color="#22526B"/>
      </linearGradient>
      <radialGradient id="glow" cx="256" cy="210" r="210" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FBE2C8" stop-opacity="0.45"/>
        <stop offset="55%" stop-color="#D48A6A" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#0B1924" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="sun" x1="200" y1="120" x2="312" y2="232" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFF0DE"/>
        <stop offset="50%" stop-color="#F2C39C"/>
        <stop offset="100%" stop-color="#D48A6A"/>
      </linearGradient>
      <linearGradient id="pageL" x1="90" y1="230" x2="256" y2="370" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="#E9DFD3"/>
      </linearGradient>
      <linearGradient id="pageR" x1="256" y1="230" x2="422" y2="370" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="#D5E3EA"/>
      </linearGradient>
    </defs>
    <rect width="512" height="512" fill="url(#bg)"/>
    <rect width="512" height="512" fill="url(#glow)"/>
    <path d="M256 76 L263 96 L283 103 L263 110 L256 130 L249 110 L229 103 L249 96 Z" fill="#FBE2C8"/>
    <circle cx="256" cy="214" r="56" fill="url(#sun)"/>
    <path d="M110 292 Q180 212 256 270 Q332 216 402 292 Z" fill="#4A7A91" fill-opacity="0.88"/>
    <path d="M256 296 C210 264 142 264 92 288 L92 362 C142 338 210 340 256 376 Z" fill="url(#pageL)"/>
    <path d="M256 296 C302 264 370 264 420 288 L420 362 C370 338 302 340 256 376 Z" fill="url(#pageR)"/>
    <path d="M126 404 Q192 380 256 404 Q320 428 386 404" fill="none" stroke="#F7D4B5" stroke-opacity="0.75" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
}

async function generatePngIconResponse(size) {
  try {
    if (typeof OffscreenCanvas !== 'undefined') {
      const canvas = new OffscreenCanvas(size, size);
      const ctx = canvas.getContext('2d');
      const svgBlob = new Blob([buildLuxuryCrestSvg(size)], { type: 'image/svg+xml' });
      const bmp = await createImageBitmap(svgBlob);
      ctx.drawImage(bmp, 0, 0, size, size);
      const pngBlob = await canvas.convertToBlob({ type: 'image/png' });
      return new Response(pngBlob, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000' } });
    }
  } catch (e) {}
  return new Response(buildLuxuryCrestSvg(size), { headers: { 'Content-Type': 'image/svg+xml' } });
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.pathname.endsWith('/icon-192.png')) {
    event.respondWith(generatePngIconResponse(192));
    return;
  }
  if (url.pathname.endsWith('/icon-512.png')) {
    event.respondWith(generatePngIconResponse(512));
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});