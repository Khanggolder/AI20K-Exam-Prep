/* Build replaces the asset manifest and version before this file is emitted. */
const files = __ASSET_MANIFEST__;
const base = new URL(self.registration.scope);
const prefix = 'ai20k-prep:' + base.pathname + ':';
const name = prefix + __CACHE_VERSION__;
const shell = new URL('index.html', base).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(files.map(path => new URL(path, base).href))));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== name).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(name).then(cache => cache.match(shell)).then(response => response ?? fetch(request)));
    return;
  }
  event.respondWith(caches.open(name).then(cache => cache.match(request)).then(response => response ?? fetch(request)));
});
