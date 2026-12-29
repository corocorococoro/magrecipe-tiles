// Exercise the rendered catalog and delegated clicks, without loading external URLs.
const { JSDOM } = require('jsdom')
const assert = require('node:assert/strict')
const fs = require('node:fs'),
  path = require('node:path')
const dist = path.join(__dirname, '../dist')
const read = (file) => fs.readFileSync(path.join(dist, file), 'utf8')
function openCatalog(hash = '', saved = []) {
  const dom = new JSDOM(read('index.html'), {
    url: 'https://catalog.test/' + hash,
    runScripts: 'outside-only',
  })
  const { window: w } = dom
  w.localStorage.setItem('mag-favorites', JSON.stringify(saved))
  const d = w.document
  w.HTMLElement.prototype.scrollIntoView = function () {
    w.lastJump = this.id
  }
  w.scrollTo = (x, y) => {
    w.scrollY = y
  }
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new w.Event('close'))
  }
  w.addEventListener('error', (e) => {
    if (e.error) {
      console.error(e.error)
      process.exitCode = 1
    }
  })
  w.eval([...d.scripts].map((script) => read(script.getAttribute('src'))).join('\n;\n'))
  const one = (sel) => d.querySelector(sel)
  const all = (sel) => [...d.querySelectorAll(sel)]
  const card = (id) => one('main [data-open="' + id + '"]')
  const click = (sel) => {
    assert(one(sel), sel)
    one(sel).click()
  }
  const filter = (value) => {
    click('#filter')
    click('#options [name=format][value="' + value + '"]')
    click('#options .primary')
  }
  const list = () => ({
    recipes: all('#grid .card').map((el) => el.dataset.open),
    references: all('#refGrid .card').map((el) => el.dataset.open),
  })
  return { w, one, all, card, click, filter, list }
}
module.exports = { openCatalog, dist }
