import { $, dialog } from '../ui.js'
import { recipeKind, photoBooks, orderedSources } from '../catalog/index.js'
import { refPanel, related } from './sources.js'
import { showDiagram } from './diagram.js'
import { postContent } from './post.js'
import { assemblyView } from './assembly.js'
import { photoView } from './photos.js'

export { pageURL } from './photos.js'

function bindReturn(parent, backToRecipe) {
  $('returnList').onclick = () => $('close').click()
  if (!parent) return
  $('close').setAttribute('aria-label', 'レシピに戻る')
  $('close').onclick = backToRecipe
  // The photo viewer consumes Escape while enlarged. Otherwise it should
  // return to the recipe that opened this example, just like the close button.
  const cancel = dialog.oncancel
  dialog.oncancel = (event) => {
    if (dialog.classList.contains('bigPhoto')) {
      cancel?.(event)
      return
    }
    event.preventDefault()
    backToRecipe()
  }
}

export function createDetail({
  show,
  heart,
  bindHeart,
  setHash,
  backToRecipe,
  getParent,
  getStock,
  examplePanel,
  cardImage,
}) {
  const recommendations = (recipe) => examplePanel(recipe) + related(recipe, cardImage)

  function detail(recipe) {
    const kind = recipeKind(recipe)
    if (kind !== 'reference') dialog.dataset.recipe = recipe.id
    setHash(recipe.id)
    if (kind === 'diagram') {
      const links = () => refPanel(recipe) + recommendations(recipe)
      showDiagram(recipe, { show, heart, bindHeart, getStock, links })
    } else showPost(recipe)
  }

  function showPost(recipe, viewsOnly = false) {
    const kind = recipeKind(recipe)
    const book = photoBooks[recipe.id]
    const sources = orderedSources(recipe, $('query').value)
    const favorite = heart(recipe.id)
    const { preparation, description, preview } = postContent(recipe, kind, book, sources, favorite)
    let view
    if (kind === 'assembly' && !viewsOnly) {
      view = assemblyView(recipe, favorite, preparation, () => showPost(recipe, true))
    } else if (book) {
      view = photoView(recipe, book, kind, favorite, preparation, () => showPost(recipe))
    } else {
      view = { html: preview }
    }

    const parent = getParent()
    show(`${view.html}
      <div class="content">${description}
      ${recommendations(recipe)}
      <button id="returnList">${parent ? 'レシピに戻る' : '一覧に戻る'}</button></div>`)
    bindHeart(recipe)
    view.bind?.()
    bindReturn(parent, backToRecipe)
  }

  return { detail, showPost, refPanel }
}
