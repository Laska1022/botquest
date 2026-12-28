// Vite supplies a content version and a list of all local assets.
const root = self.registration.scope
const prefix = 'botquest:' + root + ':'
const name = prefix + version
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(name)
      .then((cache) =>
        cache.addAll(files.map((file) => new Request(new URL(file, root), { cache: 'reload' }))),
      ),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== name) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(root)) return
  const path = new URL(request.url).pathname
  const home = request.mode === 'navigate' && path === new URL(root).pathname
  event.respondWith(
    (async () => {
      const cache = await caches.open(name)
      const cached = await cache.match(home ? new URL('index.html', root).href : request, {
        ignoreSearch: true,
        ignoreVary: true,
      })
      return cached || fetch(request)
    })(),
  )
})
