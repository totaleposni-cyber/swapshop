// Pages come from the network first, so updates show straight away; the saved copy is used offline.
const CACHE = 'swapshop-v2'
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.add('./')).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('swapshop-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  const save = (res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))) }
    return res
  }
  if (url.pathname.includes('/assets/')) e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then(save)))
  else e.respondWith(fetch(e.request).then(save).catch(() => caches.match(e.request).then((hit) => hit || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))))
})
