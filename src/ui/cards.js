import { $, icon, bindModels } from '../ui.js'
import { levels } from '../diagrams/index.js'
import { pageURL } from '../detail/index.js'
import {
  find,
  shortcuts,
  orderedSources,
  sourceCode,
  covers,
  photo,
  positions,
  photoBooks,
  channel,
  examplesFor,
  recipeKind,
  selectRecipes,
  defaults,
  isRecipe,
  formats,
  channels,
} from '../catalog/index.js'

export function createCards({ heart }) {
  function cardImage(r) {
    if (!r.post) return `<img class="model" loading="lazy" alt="" data-model="${r.id}">`
    const alternate =
      r.sources.length > 1 && sourceCode(orderedSources(r, $('query').value)[0][2]) === shortcuts.courses
    const suffix = alternate ? '-slide-source' : covers.has(r.id) ? '-card' : ''
    return `<img class="postPhoto" src="${photo(r, suffix)}" style="object-position:50% ${positions[r.id] || 50}%" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="noPhoto" hidden>${icon('photo')}写真なし</span>`
  }
  window.addEventListener(
    'error',
    (e) => {
      const img = e.target
      if (!img?.classList?.contains('postPhoto')) return
      img.hidden = true
      if (img.nextElementSibling) {
        if (navigator.onLine === false) img.nextElementSibling.textContent = 'オフライン・写真未保存'
        img.nextElementSibling.hidden = false
      }
    },
    true,
  )
  function recipeCard(r) {
    const kind = recipeKind(r)
    const diagram = kind !== 'photo'
    const type = diagram ? 'diagram' : 'steps'
    const label = kind === 'assembly' ? '図解（推定）' : diagram ? '図解で作る' : '写真で作る'
    const count = diagram ? r.steps.length : photoBooks[r.id].captions.length
    const format = `<span class="method ${type}">${icon(diagram ? 'box' : 'photo')}${label}${count ? `<span>${count}手順</span>` : ''}</span>`
    return `<article><button class="card" data-open="${r.id}"><span class="picture" style="background:${r.bg || '#f0f3f8'}">${cardImage(r)}</span>
 <span class="cardTitle">${r.title}</span>${format}
 </button>${heart(r.id)}</article>`
  }
  function exampleLinks(items) {
    return items
      .map((r) => {
        const page = { wheel: 1, gacha: 3 }[r.id]
        const image =
          page === undefined ? cardImage(r) : `<img src="${pageURL(r, page)}" alt="" loading="lazy">`
        return `<button type="button" data-example="${r.id}"><span class="picture">${image}</span><span>${r.title}<small>${channel(r)}</small></span></button>`
      })
      .join('')
  }
  function examplePanel(r) {
    const items = examplesFor(r)
    if (!items.length) return ''
    return `<section class="examples"><h3>参考作品</h3><p>完成した作品の写真や動画です。組み立て手順はありません。</p>${exampleLinks(items)}</section>`
  }
  function render(state) {
    const { cat, favPage, filters, favorites } = state
    const query = $('query').value.trim()
    const shown = selectRecipes({ ...state, query })
    $('grid').innerHTML = shown.map(recipeCard).join('')
    bindModels($('grid'))
    $('count').textContent = shown.length + '件'
    $('heading').textContent = favPage ? 'お気に入り' : query ? '検索結果' : 'レシピ'
    // Keep old saved links accessible without mixing them into recipe results.
    const old =
      favPage && !query && !cat && Object.keys(defaults).every((k) => defaults[k] === filters[k])
        ? [...favorites].map(find).filter((r) => r && !isRecipe(r))
        : []
    if (old.length) $('count').textContent = 'レシピ ' + shown.length + '件'
    $('savedExamples').hidden = !old.length
    $('savedExamples').innerHTML = old.length
      ? `<section class="examples"><h3>以前保存した参考作品（手順なし）</h3>${exampleLinks(old)}</section>`
      : ''
    $('empty').hidden = shown.length + old.length > 0
    $('emptyMessage').textContent =
      favPage && !favorites.size
        ? 'ハートを押すと、ここにレシピを保存できます。'
        : '条件に合うレシピがありません。'
    $('favs').setAttribute('aria-pressed', favPage)
    $('cats')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.cat) === cat))
    const { format, kit, medium, max, level, shape } = filters
    const active = {
      format: format && (formats[format] || { views: '完成見本つきの図解', photo: '写真レシピ' }[format]),
      kit,
      medium: medium && channels[medium],
      max: max && max + 'ピース以内',
      level: levels[level],
      shape: ['立体', '平面'][shape],
    }
    $('tags').innerHTML = Object.entries(active)
      .filter(([, v]) => v)
      .map(([key, value]) => `<button data-tag="${key}">${value}${icon('close')}</button>`)
      .join('')
    $('filter').classList.toggle('on', !!$('tags').innerHTML)
    $('hint').textContent =
      format === 'fit'
        ? '壁に丸穴パネルや窓、枠を使う場合も含めて、手持ちの数で作れる図解を表示しています。'
        : kit
          ? '投稿に登場するセットで絞り込み中です。ほかのセットを併用した作品も含みます。'
          : ''
    $('hint').hidden = !$('hint').textContent
  }
  return { cardImage, examplePanel, render }
}
