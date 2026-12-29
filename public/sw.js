const CACHE_PREFIX = 'laundryloop-static-'
const CACHE_NAME = CACHE_PREFIX + 'v1'
const MAX_ASSETS = 32
const scope = new URL(self.registration.scope)
const assetsPath = new URL('assets/', scope).pathname

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  // Documents, API calls and credential-bearing requests always use the network.
  if (request.method !== 'GET' || url.origin !== scope.origin || url.search ||
      request.headers.has('Authorization') || request.cache === 'no-store' ||
      !url.pathname.startsWith(assetsPath)) return

  const filename = url.pathname.slice(assetsPath.length)
  const isScript = request.destination === 'script' && /^[\w-]+-[\w-]{8,}\.js$/.test(filename)
  const isStyle = request.destination === 'style' && /^[\w-]+-[\w-]{8,}\.css$/.test(filename)
  if (!isScript && !isStyle) return

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME).catch(() => null)
    const saved = await cache?.match(url.href).catch(() => undefined)
    const revalidate = /\bno-cache\b/i.test(saved?.headers.get('Cache-Control') ?? '')
    if (saved && !revalidate && request.cache !== 'reload' && request.cache !== 'no-cache') return saved

    const response = await fetch(new Request(request, { credentials: 'omit' }))
    const cacheControl = response.headers.get('Cache-Control') ?? ''
    const type = response.headers.get('Content-Type') ?? ''
    const staticType = isScript ? /^(text|application)\/(java|ecma)script\b/i : /^text\/css\b/i
    const vary = (response.headers.get('Vary') ?? '').toLowerCase().split(',').map(header => header.trim())
    const staticVary = vary.every(header => ['', 'origin', 'accept-encoding'].includes(header))
    if (cache && response.ok && !response.redirected && staticType.test(type) &&
        staticVary && !/\b(private|no-store)\b/i.test(cacheControl)) {
      try {
        await cache.put(url.href, response.clone())
        const keys = await cache.keys()
        await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_ASSETS)).map(key => cache.delete(key)))
      } catch {
        // A full or unavailable cache must never prevent loading an asset.
      }
    }
    return response
  })())
})
