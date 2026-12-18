const prefix = 'lsong-2048-';
const cacheName = prefix + '4';
const assets = ['./index.html', './index.css?v=3', './index.js?v=3', './game.mjs?v=3', './board-tools.mjs', './sound.mjs', './manifest.webmanifest?v=3',
  './icons/icon.svg?v=3', './icons/icon-180.png?v=3', './icons/icon-192.png?v=3', './icons/icon-512.png?v=3', './icons/icon-maskable-512.png?v=3'];
const scope = new URL(self.registration.scope);
const app = new URL('./index.html', scope);
const allowed = new Set(assets.map(path => new URL(path, scope).href));

self.addEventListener('install', event => event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets))));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const entry = event.request.mode === 'navigate' && url.origin === scope.origin &&
    (url.pathname === scope.pathname || url.pathname === app.pathname);
  if (!entry && !allowed.has(url.href)) return;
  event.respondWith(fetch(event.request).catch(async () =>
    (await (await caches.open(cacheName)).match(entry ? app.href : event.request)) ?? Response.error()));
});
