// Exercise the real worker, UI and local files with a disconnectable network.
const assert = require('node:assert/strict')
const fs = require('node:fs'),
  vm = require('node:vm'),
  path = require('node:path')
const { JSDOM } = require('jsdom')
const root = 'https://test.invalid/'
const read = (name) => fs.readFileSync(path.join(__dirname, '../dist', name))
const stores = new Map(),
  handlers = {}
let offline = false,
  networkCalls = 0,
  skips = 0,
  failAt = null
const urlOf = (r) => (typeof r === 'string' ? r : r.url)
async function network(request) {
  networkCalls++
  if (offline) throw TypeError('No network')
  const path = new URL(urlOf(request)).pathname
  if (path === failAt) throw TypeError('Release not available')
  // Production sends a 307 from /index.html to /. Cache.addAll follows
  // by default, leaving a 200 with a redirect chain on the stored response.
  const redirected = path === '/index.html'
  if (redirected && request.redirect === 'error') throw TypeError('Redirect')
  const name = path.slice(1) || 'index.html'
  const type = name.endsWith('.jpg')
    ? 'image/jpeg'
    : name.endsWith('.html')
      ? 'text/html'
      : 'application/octet-stream'
  const response = new Response(read(name), { headers: { 'Content-Type': type } })
  if (redirected) Object.defineProperty(response, 'redirected', { value: true })
  return response
}
class Store extends Map {
  async keys() {
    return [...super.keys()].map((url) => ({ url }))
  }
  async put(req, response) {
    this.set(urlOf(req), response)
  }
  async match(req) {
    const raw = this.get(urlOf(req))
    const copy = raw?.clone()
    if (raw?.redirected) Object.defineProperty(copy, 'redirected', { value: true })
    return copy
  }
  async addAll(files) {
    const replies = await Promise.all(files.map(network))
    files.forEach((req, i) => this.put(req, replies[i]))
  }
}
const caches = {
  async match(req) {
    for (const store of stores.values()) {
      const hit = await store.match(req)
      if (hit) return hit
    }
  },
  async open(name) {
    if (!stores.has(name)) stores.set(name, new Store())
    return stores.get(name)
  },
  async keys() {
    return [...stores.keys()]
  },
  async delete(name) {
    return stores.delete(name)
  },
}
const env = vm.createContext({
  caches,
  fetch: network,
  Request,
  URL,
  self: {
    registration: { scope: root, active: {} },
    skipWaiting() {
      skips++
    },
    clients: { claim() {} },
    addEventListener(name, fn) {
      handlers[name] = fn
    },
  },
  importScripts: (name) => vm.runInContext(read(name).toString(), env),
})
vm.runInContext(read('sw.js').toString(), env)
const lifecycle = (name) => new Promise((resolve) => handlers[name]({ waitUntil: resolve }))
function intercept(file, mode = 'cors', method = 'GET') {
  let result
  handlers.fetch({
    request: { method, mode, url: new URL(file, root).href },
    respondWith(r) {
      result = r
    },
  })
  return result
}
async function run() {
  // Simulate a stranded page. Only the fixed controller can acknowledge
  // that navigation is safe. A waiting worker must receive the repair signal.
  const recovery = new JSDOM(read('repair.html'), { url: root + 'repair#saved' })
  let replaced = null,
    changed,
    activation
  const serviceWorker = {
    controller: { postMessage() {} },
    addEventListener(name, fn) {
      if (name === 'controllerchange') changed = fn
    },
    async register(url) {
      assert.equal(url, './sw.js')
      return {
        addEventListener() {},
        waiting: {
          postMessage(data) {
            handlers.message({
              data,
              waitUntil(p) {
                activation = Promise.resolve(p)
              },
            })
          },
        },
      }
    },
  }
  const location = {
    href: root + 'repair#saved',
    hash: '#saved',
    replace(href) {
      replaced = href
    },
  }
  const Channel = class {
    constructor() {
      this.port1 = {}
      this.port2 = { postMessage: (data) => this.port1.onmessage({ data }) }
    }
  }
  vm.runInNewContext(read('repair.js').toString(), {
    navigator: { serviceWorker },
    document: recovery.window.document,
    location,
    URL,
    MessageChannel: Channel,
    setTimeout,
    clearTimeout,
  })
  await new Promise(setImmediate)
  assert(activation && skips === 1)
  assert.equal(replaced, null)
  serviceWorker.controller = {
    postMessage(data, ports) {
      handlers.message({ data, ports })
    },
  }
  changed()
  assert.equal(replaced, root + '#saved')
  skips = 0
  recovery.window.close()
  const manifest = JSON.parse(read('manifest.webmanifest'))
  assert.equal(manifest.display, 'standalone')
  assert.equal(new URL(manifest.start_url, root).href, root)
  for (const { src, sizes } of manifest.icons) {
    const png = read(src)
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), sizes)
  }
  const old = await caches.open('magrecipe-shell-old')
  await old.addAll([new Request(root + 'index.html')])
  const bad = await old.match(root + 'index.html')
  assert(bad.ok && bad.redirected)
  await caches.open('other-app')
  failAt = '/app.js'
  await assert.rejects(lifecycle('install'), /Release not available/)
  assert.equal(skips, 0)
  assert(stores.has('magrecipe-shell-old'))
  failAt = null
  await lifecycle('install')
  assert.equal(skips, 1, 'broken release must not block activation')
  await lifecycle('activate')
  assert.equal(intercept('./repair', 'navigate'), undefined)
  assert.equal(intercept('./repair.html', 'navigate'), undefined)
  assert.equal(intercept('./repair.js'), undefined)
  const installed = stores.get([...stores.keys()].find((k) => k.startsWith('magrecipe-shell-')))
  assert(installed.has(root) && !installed.has(root + 'index.html'))
  assert([...installed.values()].every((response) => !response.redirected))
  const entry = installed.get(root)
  await installed.put(root, bad)
  const repaired = await intercept('./index.html', 'navigate')
  assert.equal(repaired.redirected, false)
  assert.equal(await repaired.text(), read('index.html').toString())
  await installed.put(root, entry)
  await lifecycle('install')
  assert.equal(skips, 1, 'do not force an ordinary update')
  assert(!stores.has('magrecipe-shell-old') && stores.has('other-app'))
  assert.equal(intercept('https://www.instagram.com/'), undefined)
  assert.equal(intercept('index.html', 'cors', 'POST'), undefined)
  assert.equal(intercept('unknown.js'), undefined)
  const image = 'thumbs/penguin-p1.jpg'
  await intercept(image)
  offline = true
  const before = networkCalls
  for (const url of ['./', './index.html', './index.html?from=app', './#saved']) {
    const page = await intercept(url, 'navigate')
    assert(!page.redirected, url + ' cannot be served to a manual-redirect navigation')
    assert.equal(page.headers.get('content-type'), 'text/html')
    assert.equal(await page.text(), read('index.html').toString())
  }
  const page = await intercept('./?from=home#penguin', 'navigate')
  assert.equal(await page.text(), read('index.html').toString())
  assert.deepEqual(Buffer.from(await (await intercept(image)).arrayBuffer()), read(image))
  const dom = new JSDOM(read('index.html'), { url: root + '#penguin', runScripts: 'outside-only' })
  const w = dom.window,
    d = w.document
  const one = (sel) => d.querySelector(sel)
  w.HTMLElement.prototype.scrollIntoView = () => {}
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  w.matchMedia = () => ({ matches: false })
  w.isSecureContext = true
  w.caches = caches
  let remaining = 6,
    requests = []
  w.fetch = async (key) => {
    requests.push(key)
    if (--remaining < 0) throw TypeError('Connection lost')
    return network(key)
  }
  w.navigator.serviceWorker = {
    controller: {},
    register: async (url) => assert.equal(url, './sw.js'),
    ready: Promise.resolve({}),
  }
  const scripts = []
  for (const tag of d.scripts) {
    const file = await intercept(tag.src)
    scripts.push(await file.text())
  }
  w.eval(scripts.join('\n;\n'))
  assert.equal(networkCalls, before)
  assert.equal(one('dialog h2').textContent, 'ぱくぱくペンギン')
  assert.equal(one('#bookImage').src, root + image)
  one('#close').click()
  const open = () => one('#appMenu').click()
  open()
  assert(!one('#appMenu').hidden)
  let prompted = false
  w.dispatchEvent(
    Object.assign(new w.Event('beforeinstallprompt'), {
      prompt() {
        prompted = true
      },
    }),
  )
  assert(!one('#installApp').hidden)
  one('#installApp').click()
  assert(prompted)
  await new Promise(setImmediate)
  offline = false
  await one('#savePhotos').onclick()
  assert.match(one('#offlineNote').textContent, /中断/)
  assert.equal(one('#photoProgress').value, 7)
  const firstBatch = requests.slice(0, 6)
  requests = []
  remaining = Infinity
  await one('#savePhotos').onclick()
  assert(!requests.some((key) => firstBatch.includes(key)))
  assert.match(one('#offlineStatus').textContent, /すべての写真を保存/)
  offline = true
  const done = networkCalls
  const list = fs.readdirSync(path.join(__dirname, '../dist/thumbs')).filter((x) => x.endsWith('.jpg'))
  for (const name of list) {
    const file = 'thumbs/' + name
    assert.deepEqual(Buffer.from(await (await intercept(file)).arrayBuffer()), read(file), file)
  }
  assert.equal(networkCalls, done)
  w.close()
  console.log('Offline launch, install prompt, interrupted download, resume and offline images:', list.length)
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
