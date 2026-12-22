/* Défi Pompes : fonctionne hors connexion (fichiers du site seulement) et rappel en arrière-plan quand le téléphone l'autorise. */
const V = 'pompes-v4';
const FICHIERS = ['./', 'index.html', 'persos.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-180.png', 'mentions-legales.html', 'polices/bricolage.woff2', 'polices/inter.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V && n !== 'pompes-etat').map(n => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // rien d'extérieur n'est mis en cache
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
const iso = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
async function rappel() {
  const r = await (await caches.open('pompes-etat')).match('etat.json'); if (!r) return;
  const e = await r.json(), auj = iso(new Date()), n = Math.round((new Date(auj + 'T12:00') - new Date(e.debut + 'T12:00')) / 864e5) + 1;
  const [h, m] = (e.heure || '18:30').split(':').map(Number), now = new Date();
  if (n < 1 || (e.jours[auj] || 0) >= n || now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  return self.registration.showNotification('Défi pompes 🔥', { body: `Jour ${n} : ${n - (e.jours[auj] || 0)} pompes à faire !`, icon: 'icone-192.png', tag: 'rappel-' + auj });
}
self.addEventListener('periodicsync', e => { if (e.tag === 'rappel') e.waitUntil(rappel()); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./'))); });
