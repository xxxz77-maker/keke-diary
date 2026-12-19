const CACHE_NAME = 'keke-diary-v6';
const ASSETS = ['./', './index.html', './styles.css', './pink-theme.css', './manifest.webmanifest', './assets/icon.svg', './assets/pet.png', './assets/pet-shell.png', './assets/pet-dog.png', './assets/fonts/SIMYOU.TTF', './assets/fonts/STHUPO.TTF', './js/data.js', './js/domain.js', './js/store.js', './js/ui.js', './js/auth.js', './js/sync-core.js', './js/sync.js', './js/account.js', './js/meal.js', './js/calendar.js', './js/trends.js', './js/recipes.js', './js/plan.js', './js/egg.js', './js/wardrobe.js', './js/app.js'];
self.addEventListener('install', (event) => { event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (event) => { event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // 账号/同步等 API 请求必须直连网络，不能被离线静态缓存接管。
  if (url.pathname.includes('/api/') || event.request.headers.has('authorization')) return;
  event.respondWith(caches.match(event.request).then((cached) => {
    const network = fetch(event.request).then((response) => { if (response && response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone())); return response; }).catch(() => cached || caches.match('./index.html'));
    return cached || network;
  }));
});
