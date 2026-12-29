import { dialog, icon, save, read } from '../ui.js'
import { find, isRecipe } from '../catalog/index.js'
export function loadFavorites() {
  const saved = read('favorites', [])
  return new Set(Array.isArray(saved) ? saved.filter((id) => find(id)) : [])
}
export function createFavorites(state, render) {
  const { favorites } = state
  function label(id) {
    return find(id).title + 'をお気に入り' + (favorites.has(id) ? 'から外す' : 'に追加')
  }
  function toggle(id) {
    if (favorites.has(id)) favorites.delete(id)
    else favorites.add(id)
    save('favorites', [...favorites])
    for (const button of document.querySelectorAll('[data-heart="' + id + '"]')) {
      button.setAttribute('aria-pressed', favorites.has(id))
      button.setAttribute('aria-label', label(id))
    }
    if (state.favPage) render()
  }
  function heart(id) {
    if (!isRecipe(find(id)) && !favorites.has(id)) return ''
    return `<button class="heart" data-heart="${id}" aria-pressed="${favorites.has(id)}" aria-label="${label(id)}">${icon('heart')}</button>`
  }
  function bindHeart(r) {
    const button = dialog.querySelector('.heart')
    if (button) button.onclick = () => toggle(r.id)
  }
  return { toggle, heart, bindHeart }
}
