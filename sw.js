/* DocuCreator service worker.
   - Same-origin files: served from cache instantly, refreshed in the background.
   - CDN libraries and fonts: fetched once, then served from cache (works offline).
   Bump VERSION whenever you change any file so visitors pick up the new copy. */
const VERSION = 'documotion-v9';
const CORE = [
  "./",
  "eduscroll.html",
  "developer.html",
  "devpost-theme.css",
  "dashboard-theme.css",
  "workspace-tools.css",
  "assets/abi-portrait.png",
  "home-refresh.css",
  "home-enhancements.js",
  "dashboard-ui.js",
  "assistant.js",
  "global-drop.js",
  "handoff.js",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/documotion-mark.svg",
  "image-tools.html",
  "image-tools.js",
  "index.html",
  "manifest.json",
  "pdf-compress.html",
  "pdf-maker.html",
  "pdf-merge.html",
  "pdf-operations.js",
  "pdf-rotate.html",
  "pdf-split.html",
  "pdf-to-powerpoint.html",
  "pdf-to-word.html",
  "pdf-tools.css",
  "pdfmaker.html",
  "poster-maker.html",
  "quote-card.html",
  "site-chrome.js",
  "slideshow-maker.html",
  "studio-shell.js",
  "studio.css",
  "text-to-pdf.html",
  "text-to-voiceover.html",
  "tool-page.js"
];
const CDN = [
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
  "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js",
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap",
  "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;700&display=swap"
];
const CDN_HOSTS = new Set(['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com']);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.allSettled(CORE.map(url => cache.add(new Request(url, {cache: 'reload'}))));
    await Promise.allSettled(CDN.map(async url => cache.put(url, await fetch(new Request(url, {mode: 'no-cors'})))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('documotion-') && name !== VERSION).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

const keyFor = url => new Request(url.origin + url.pathname);

async function sameOrigin(event) {
  const req = event.request, url = new URL(req.url), key = keyFor(url);
  const cache = await caches.open(VERSION);
  const cached = await cache.match(key);
  const refresh = fetch(req).then(res => { if (res && res.ok) cache.put(key, res.clone()); return res; }).catch(() => null);
  if (cached) { event.waitUntil(refresh); return cached; }
  const res = await refresh;
  if (res) return res;
  return req.mode === 'navigate' ? (await cache.match(keyFor(new URL('index.html', self.location)))) || Response.error() : Response.error();
}

async function cdnFirst(event) {
  const req = event.request;
  const cache = await caches.open(VERSION);
  const cached = await cache.match(req);
  if (cached) return cached;
  const res = await fetch(req);
  if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin === self.location.origin) event.respondWith(sameOrigin(event));
  else if (CDN_HOSTS.has(url.hostname)) event.respondWith(cdnFirst(event));
});
