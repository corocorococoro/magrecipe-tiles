import { $, dialog } from './ui.js'
import { find, isRecipe, shortcuts, sourceTitles, activities, defaults, oldQueries } from './catalog/index.js'

const formatLinks = {
  building: 'photo-steps',
  views: 'photo-views',
  photo: 'steps',
  guide: 'guides',
  fit: 'mine',
}
const routeFormats = new Map(Object.entries(formatLinks).map(([k, v]) => [v, k]))
routeFormats.set('written', 'views')
routeFormats.set('posts', 'photo')

export function createNavigation({ state, render, detail }) {
  function setHash(value, extra = {}) {
    if (location.protocol === 'file:') return
    const hash = value ? '#' + value : ''
    const entry = { ...history.state, restore: null, ...extra, hash }
    history.replaceState(entry, '', location.pathname + location.search + hash)
  }
  function categoryURL() {
    const { cat, filters, favPage } = state
    const alias = Object.keys(shortcuts).find(
      (k) => sourceTitles[shortcuts[k]][0] === $('query').value.trim(),
    )
    const key = favPage ? 'saved' : activities[cat][0] || alias || formatLinks[filters.format] || ''
    setHash(key, { list: { cat, filters, query: $('query').value, favPage }, parent: null })
  }
  function update() {
    render()
    categoryURL()
  }
  function reset(fav = false) {
    Object.assign(state, { favPage: fav, cat: 0, filters: { ...defaults } })
    $('query').value = ''
    $('cats').scrollLeft = 0
    update()
  }
  let parentRecipe = null
  function backToRecipe() {
    if (location.protocol === 'file:') restoreRecipe(parentRecipe)
    else history.back()
  }
  function restoreRecipe(origin) {
    parentRecipe = null
    detail(find(origin.id))
    if (origin.gallery) $('seeViews')?.click()
    for (const name of origin.expanded || []) {
      const section = dialog.querySelector('details.' + name)
      if (section) section.open = true
    }
    const trigger = dialog.querySelector('[data-example="' + origin.example + '"]')
    trigger?.focus({ preventScroll: true })
    dialog.scrollTop = origin.top
  }
  dialog.addEventListener('click', (e) => {
    const example = e.target.closest('[data-example]')
    if (example) {
      const id = dialog.dataset.recipe
      const expanded = ['prepare', 'morePhotos'].filter(
        (name) => dialog.querySelector('details.' + name)?.open,
      )
      parentRecipe = {
        id,
        example: example.dataset.example,
        top: dialog.scrollTop,
        expanded,
        gallery: !!$('backToAssembly'),
      }
      if (location.protocol !== 'file:') {
        history.replaceState({ ...history.state, restore: parentRecipe }, '')
        history.pushState({ ...history.state, restore: null, parent: parentRecipe }, '')
      }
      detail(find(parentRecipe.example))
      return
    }
    const button = e.target.closest('[data-related]')
    if (button) detail(find(button.dataset.related))
  })
  dialog.addEventListener('close', () => {
    if (!dialog.open) categoryURL()
  })
  function route() {
    const [key, params] = location.hash.slice(1).split('?'),
      r = find(key)
    const entry = location.protocol === 'file:' ? null : history.state
    const saved = entry?.hash === location.hash ? entry.list : null
    const category = key === 'references' ? new URLSearchParams(params).get('cat') : key
    const legacy = Object.hasOwn(oldQueries, category)
    state.favPage = saved?.favPage ?? key === 'saved'
    state.cat =
      saved && !Object.hasOwn(saved, 'referencePage') && activities[saved.cat] && !legacy
        ? saved.cat
        : Math.max(
            0,
            activities.findIndex(([slug]) => slug === category),
          )
    state.filters = { ...defaults, ...saved?.filters }
    if (state.filters.format === 'written') state.filters.format = 'views'
    $('query').value = saved?.query || (legacy ? oldQueries[category] : '')
    if (!saved) {
      // Legacy links are exact searches over individual recipes.
      if (Object.hasOwn(shortcuts, key)) $('query').value = sourceTitles[shortcuts[key]][0]
      state.filters.format = routeFormats.get(key) || ''
    }
    parentRecipe = entry?.hash === location.hash && r && !isRecipe(r) ? entry.parent : null
    if (r && entry?.restore?.id === r.id && entry.hash === location.hash) {
      restoreRecipe(entry.restore)
      return
    }
    if (dialog.open && !r) dialog.close()
    render()
    if (r) detail(r)
    else if (state.cat)
      $('cats').querySelector('[aria-pressed="true"]').scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  window.addEventListener('hashchange', route)
  return { setHash, update, reset, start: route, backToRecipe, getParent: () => parentRecipe }
}
