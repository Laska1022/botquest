const files=["192.png","512.png","assets/fredoka-latin-700-normal-B7svSH0_.woff2","assets/index-BxqnqCwU.css","assets/index-Drv51zp3.js","assets/nunito-cyrillic-ext-wght-normal-BEWlk8EW.woff2","assets/nunito-cyrillic-wght-normal-DJDsJNs-.woff2","assets/nunito-extra-wght-normal-DbLYSSmU.woff2","assets/nunito-latin-ext-wght-normal-wlO0L6iO.woff2","assets/nunito-latin-wght-normal-DSmfDcam.woff2","assets/nunito-vietnamese-wght-normal-B-BmfDEL.woff2","caves.webp","city.webp","factory.webp","forest.webp","icon.svg","index.html","island.webp","islandhome.webp","lab.webp","licenses/Fredoka.txt","licenses/Nunito.txt","licenses/react-dom.txt","licenses/react.txt","licenses/scheduler.txt","manifest.webmanifest","observatory.webp","pip/en-again.wav","pip/en-ask.wav","pip/en-bravo.wav","pip/en-bridge.wav","pip/en-catch.wav","pip/en-crown.wav","pip/en-dance.wav","pip/en-done.wav","pip/en-egg.wav","pip/en-engine.wav","pip/en-first.wav","pip/en-five.wav","pip/en-friend.wav","pip/en-garden.wav","pip/en-guess.wav","pip/en-hatch.wav","pip/en-hello.wav","pip/en-home.wav","pip/en-knock.wav","pip/en-laugh.wav","pip/en-look.wav","pip/en-meet.wav","pip/en-move.wav","pip/en-name.wav","pip/en-peek.wav","pip/en-predict.wav","pip/en-ready.wav","pip/en-remember.wav","pip/en-repeat.wav","pip/en-secret.wav","pip/en-sneeze.wav","pip/en-spin.wav","pip/en-starry.wav","pip/en-teach.wav","pip/en-thanks.wav","pip/en-together.wav","pip/en-toss.wav","pip/en-town.wav","pip/en-turn.wav","pip/en-win.wav","pip/ru-again.wav","pip/ru-ask.wav","pip/ru-bravo.wav","pip/ru-bridge.wav","pip/ru-catch.wav","pip/ru-crown.wav","pip/ru-dance.wav","pip/ru-done.wav","pip/ru-egg.wav","pip/ru-engine.wav","pip/ru-first.wav","pip/ru-five.wav","pip/ru-friend.wav","pip/ru-garden.wav","pip/ru-guess.wav","pip/ru-hatch.wav","pip/ru-hello.wav","pip/ru-home.wav","pip/ru-knock.wav","pip/ru-laugh.wav","pip/ru-meet.wav","pip/ru-move.wav","pip/ru-name.wav","pip/ru-peek.wav","pip/ru-predict.wav","pip/ru-ready.wav","pip/ru-remember.wav","pip/ru-secret.wav","pip/ru-sneeze.wav","pip/ru-spin.wav","pip/ru-starry.wav","pip/ru-teach.wav","pip/ru-thanks.wav","pip/ru-together.wav","pip/ru-toss.wav","pip/ru-town.wav","pip/ru-turn.wav","pip/ru-win.wav","rock0.webp","rock1.webp","rock2.webp","rock3.webp","sea.webp","space.webp","station.webp","valley.webp","village.webp","voyages-a.webp","voyages-b.webp"],version="25cad9b94d7de0905c77";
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
