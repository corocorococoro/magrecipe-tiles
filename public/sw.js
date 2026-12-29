importScripts('./offline-assets.js')

const base = self.registration.scope
const prefix = 'magrecipe-shell-'
const shell = prefix + offlineAssets.version
const images = 'magrecipe-photos'
const local = (name) => new URL(name, base).href
const photoKeys = new Map(
  Object.entries(offlineAssets.photos).map(([name, rev]) => [local(name), local(name + '?rev=' + rev)]),
)

// Hosting redirects /index.html to /. A cached redirect chain is invalid for
// navigate requests (redirect: manual), even if its final status was 200.
// Use the canonical directory URL for both installation and every page hit.
const shellURL = (name) => (name === 'index.html' ? base : local(name))
const shellRequest = (name) => new Request(shellURL(name), { cache: 'reload', redirect: 'error' })

async function fromShell(name) {
  const hit = await caches
    .open(shell)
    .then((cache) => cache.match(shellURL(name)))
    .catch(() => null)
  if (hit && !hit.redirected) return hit
  return fetch(shellRequest(name))
}

// Wait normally on future releases. Only take over immediately when the
// previous cached entry point is already unusable, after a complete install.
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(shell)
      await cache.addAll(offlineAssets.shell.map(shellRequest))
      if (self.registration.active) {
        const old = await caches.match(local('index.html')).catch(() => null)
        if (old?.redirected) await self.skipWaiting()
      }
    })(),
  ),
)

self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      const names = await caches.keys()
      await Promise.all(names.filter((n) => n.startsWith(prefix) && n !== shell).map((n) => caches.delete(n)))
      const photos = await caches.open(images)
      const keep = new Set(photoKeys.values())
      for (const request of await photos.keys()) {
        if (!keep.has(request.url)) await photos.delete(request)
      }
    })(),
  ),
)

async function picture(request, key) {
  const cache = await caches.open(images).catch(() => null)
  const hit = await cache?.match(key).catch(() => null)
  if (hit) return hit
  const response = await fetch(request)
  if (
    cache &&
    response.ok &&
    !response.redirected &&
    response.headers.get('content-type')?.startsWith('image/')
  ) {
    await cache.put(key, response.clone()).catch(() => {})
  }
  return response
}
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(base)) return
  const url = new URL(request.url)
  if (request.mode === 'navigate') url.search = ''
  url.hash = ''
  const href = url.href
  const name = href === base ? 'index.html' : href.slice(base.length)
  if (offlineAssets.shell.includes(name)) {
    event.respondWith(fromShell(name))
  } else if (photoKeys.has(href)) {
    event.respondWith(picture(request, photoKeys.get(href)))
  }
})

// The recovery page is network-only so it can run even if the old worker
// rejects every normal start. Reply only from a worker with the fixed URL.
self.addEventListener('message', (event) => {
  if (event.data === 'magrecipe-repair') {
    event.waitUntil(self.skipWaiting())
  } else if (event.data === 'magrecipe-check') {
    event.ports[0]?.postMessage('magrecipe-ready')
  }
})
