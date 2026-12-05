const scope = self.registration.scope
const prefix = "rebear-shell:" + scope + ":"
const cacheName = prefix + VERSION
// Pages redirects index.html to the directory. Fetch the canonical URL so
// the cached HTML can be returned to a navigation request.
const urls = new Set(FILES.map(file => new URL(file === "index.html" ? "./" : file, scope).href))
const indexPath = new URL("index.html", scope).pathname

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...urls].map(url => new Request(url, { cache: "reload" })))))
})

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener("fetch", event => {
  const { request } = event
  if (request.method !== "GET" || !request.url.startsWith(scope)) return

  const url = new URL(request.url)
  const isEntry = request.mode === "navigate" &&
    (url.pathname === new URL(scope).pathname || url.pathname === indexPath)
  if (!isEntry && !urls.has(request.url)) return

  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    // These fixed, same-origin files do not depend on request headers.
    const cached = await cache.match(isEntry ? scope : request.url, { ignoreVary: true })
    return cached || fetch(request)
  })())
})
