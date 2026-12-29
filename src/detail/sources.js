import { icon } from '../ui.js'
import { inspirations, photoVersions } from '../diagrams/index.js'
import {
  find,
  isRecipe,
  photo,
  raceLabel,
  relatedRecipes,
  shortcuts,
  sourceCode,
  sourceTitles,
} from '../catalog/index.js'

export function refPanel(recipe) {
  const page = inspirations[recipe.id]
  const example = find(photoVersions[recipe.id])
  if (example && isRecipe(example))
    return `<aside class="reference">この図と手順はマグレシピ独自の作例です。<button data-related="${example.id}">写真の作例を見る ・ ${example.title}${icon('right')}</button></aside>`
  if (!page) return '<p class="note">マグレシピ独自の図解と手順です。</p>'
  const [by, section, link] = page
  return `<aside class="reference"><strong>発想の参考にした作品</strong><p>図と手順はマグレシピ独自のものです。リンク先では「${section}」をご覧ください。</p><a href="${link}" target="_blank" rel="noopener noreferrer">${by} ・ ${section} ↗</a></aside>`
}

function credit(recipe, [site, author, link, at]) {
  const code = sourceCode(link)
  const title = sourceTitles[code]?.[0] || recipe.title
  const race = code === shortcuts.races
  const position = race ? raceLabel(recipe) + ' ・ ' + at : at
  const suffix = race ? '-source' : code === shortcuts.courses && raceLabel(recipe) ? '-slide-source' : ''
  const still = suffix
    ? `<img src="${photo(recipe, suffix)}" alt="${recipe.title}の該当場面" loading="lazy">`
    : ''
  return `<a href="${link}" target="_blank" rel="noopener noreferrer">${still}<span><strong>${title}</strong>${position ? `<small>${position}</small>` : ''}<span class="publisher">${site}で見る ・ ${author}</span></span>${icon('arrow')}</a>`
}

export function credits(recipe, sources) {
  const hasReel = sources.some(([, , url, at]) => url.includes('/reel/') && at)
  return `<section class="credits"><h3>元の投稿</h3>${sources.map((source) => credit(recipe, source)).join('')}${hasReel ? '<p class="note">リールは先頭から再生されることがあります。表示した時間がこの作品の目印です。</p>' : ''}</section>`
}

export function related(recipe, cardImage) {
  const choices = relatedRecipes(recipe)
  if (!choices.length) return ''
  const heading = raceLabel(recipe) ? 'ほかのカーレース' : '似ているレシピ'
  const card = (other) =>
    `<button data-related="${other.id}"><span class="picture" style="background:${other.bg || '#f0f4fc'}">${cardImage(other)}</span>${other.title}</button>`
  return `<section class="related"><h3>${heading}</h3><div>${choices.map(card).join('')}</div></section>`
}
