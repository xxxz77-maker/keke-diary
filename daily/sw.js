const CACHE_NAME = 'keke-diary-v7';
const ASSETS = ['./', './index.html', './styles.css', './pink-theme.css', './manifest.webmanifest', './assets/icon.svg', './assets/pet.png', './assets/pet-shell.png', './assets/pet-dog.png', './assets/fonts/shell-round.woff', './js/bundle.js'];
self.addEventListener('install', (event) => { event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (event) => { event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // 账号/同步等 API 请求必须直连网络，不能被离线静态缓存接管。
  if (url.pathname.includes('/api/') || event.request.headers.has('authorization')) return;
  const isDocument = event.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  if (isDocument) {
    // 页面本身走网络优先，更新后第一次打开就能拿到新版本；断网时再退回缓存。
    event.respondWith(fetch(event.request).then((response) => {
      if (response && response.ok && !response.redirected) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
      return response;
    }).catch(() => caches.match(event.request).then((cached) => cached || caches.match('./'))));
    return;
  }
  event.respondWith(caches.match(event.request).then((cached) => {
    const network = fetch(event.request).then((response) => { if (response && response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone())); return response; }).catch(() => cached);
    return cached || network;
  }));
});
