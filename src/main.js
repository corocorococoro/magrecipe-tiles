import { $, show, read, initUI } from './ui.js'
import { loadFavorites, createFavorites } from './ui/favorites.js'
import { createCards } from './ui/cards.js'
import { bindFilters } from './ui/filters.js'
import { normalizeStock } from './inventory.js'
import { createNavigation } from './navigation.js'
import { createDetail } from './detail/index.js'
import { initPwa } from './pwa.js'
import { defaults, activities, shortcuts, sourceTitles, find } from './catalog/index.js'

initUI()
const state = {
  cat: 0,
  favPage: false,
  filters: { ...defaults },
  stock: normalizeStock(read('parts-v2', null)),
  favorites: loadFavorites(),
}
const render = () => cards.render(state)
const favorites = createFavorites(state, render)
const cards = createCards(favorites)
const navigation = createNavigation({ state, render, detail: (r) => detail(r) })
const { reset, update, setHash, backToRecipe, getParent } = navigation
const { detail } = createDetail({
  show,
  heart: favorites.heart,
  bindHeart: favorites.bindHeart,
  setHash,
  backToRecipe,
  getParent,
  getStock: () => state.stock,
  examplePanel: cards.examplePanel,
  cardImage: cards.cardImage,
})

bindFilters(state, update)
$('reset').onclick = () => reset()
$('cats').innerHTML = activities.map(([, name], i) => `<button data-cat="${i}">${name}</button>`).join('')
$('cats').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (Object.values(shortcuts).some((code) => sourceTitles[code][0] === $('query').value.trim()))
    $('query').value = ''
  state.cat = Number(b.dataset.cat)
  update()
  b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
}
$('query').oninput = update
$('tags').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) {
    const key = b.dataset.tag
    state.filters[key] = defaults[key]
    update()
  }
}
$('favs').onclick = () => reset(!state.favPage)
$('home').onclick = (e) => {
  e.preventDefault()
  reset()
}
$('savedExamples').onclick = (e) => {
  const button = e.target.closest('[data-example]')
  if (button) detail(find(button.dataset.example))
}
$('grid').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.heart) favorites.toggle(b.dataset.heart)
  else if (b.dataset.open) detail(find(b.dataset.open))
}
navigation.start()
initPwa(offlineAssets)
