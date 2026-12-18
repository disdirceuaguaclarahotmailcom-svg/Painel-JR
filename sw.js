// Guarda o Painel JR no aparelho para abrir sem internet.
const C = 'painel-jr-v1';
const CORE = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'app-192.png', 'app-512.png',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => c.add(new Request(u, { mode: 'no-cors' })).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const meu = u.origin === location.origin && u.pathname.startsWith(new URL('./', self.registration.scope).pathname);
  const fonte = /fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if (e.request.method !== 'GET' || !(meu || fonte)) return;
  e.respondWith(fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch:true}).then(h => h || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
