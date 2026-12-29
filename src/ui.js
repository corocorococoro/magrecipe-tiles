import { defs } from './diagrams/index.js'
import { pictureFor } from './catalog/index.js'
const icons = {
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  photo:
    '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m3 16 6-6 5 5 3-3 4 4"/><circle cx="15.5" cy="8" r="1"/>',
  heart: '<path d="M20.8 5.8Q17 1.5 12 6.5Q7 1.5 3.2 5.8C-1 11 6 17 12 21C18 17 25 11 20.8 5.8Z"/>',
  box: '<path d="M2.8 7 12 2l9.2 5v10L12 22l-9.2-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v3"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  filter:
    '<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  right: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  spin: '<path d="M3 11a9 9 0 1 1 3 8M3 5v6h6"/>',
  arrow: '<path d="M6 18 18 6M7 6h11v11"/>',
}
function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${icons[name]}</svg>`
}
const $ = (id) => document.getElementById(id)
const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem('mag-' + k) ?? 'null') ?? d
  } catch {
    return d
  }
}
const save = (k, v, { silent = false } = {}) => {
  try {
    localStorage.setItem('mag-' + k, JSON.stringify(v))
  } catch {
    if (!silent) alert('このブラウザでは設定を保存できません。閉じるまでは利用できます。')
  }
}
const dialog = $('dialog')
export function initUI() {
  document.body.insertAdjacentHTML('afterbegin', defs)
  document.querySelectorAll('[data-i]').forEach((el) => (el.outerHTML = icon(el.dataset.i)))
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      let b = dialog.getBoundingClientRect()
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        $('close').click()
    }
  }
}
function bindModels(parent) {
  parent.querySelectorAll('[data-model]').forEach((image) => (image.src = pictureFor(image.dataset.model)))
}
function show(html) {
  dialog.classList.toggle('bigPhoto', false)
  dialog.onkeydown = dialog.oncancel = null
  dialog.innerHTML = `<button id="close" aria-label="閉じる">${icon('close')}</button>` + html
  bindModels(dialog)
  $('close').onclick = () => dialog.close()
  if (!dialog.open) dialog.showModal()
  else $('close').focus()
  dialog.scrollTop = 0
}
export { $, dialog, read, save, show, bindModels, icon }
