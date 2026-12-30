// RussTrainer · funciona sin conexión: guarda la app y la abre aunque no haya datos.
const V = 'rt-shell-v7';
const SHELL = ['./', './index.html', './apple-touch-icon.png', './peques.js', './mensajes.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});

// Avisos al celular: "Russ dejó algo para ti" (alumnas) y los avisos del panel de Russ
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Russ dejó algo para ti', {
    body: d.body || 'Tómate una pausa', icon: d.icon || 'apple-touch-icon.png', badge: d.badge || 'apple-touch-icon.png',
    tag: d.tag || 'pausa', data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    let m = null, p = null, a = null; try { const q = new URL(url, self.location.href).searchParams; m = q.get('pausa'); p = q.get('panel'); a = q.get('a'); } catch (_) {}
    for (const c of cs) { if ('focus' in c) { c.postMessage({ pausa: m, panel: p, a }); return c.focus(); } }
    return clients.openWindow(url);
  }));
});
