import { icon } from '../ui.js'
import { parts } from '../diagrams/index.js'
import { photo, sourceCode, sourceTitles, shortcuts } from '../catalog/index.js'
import { panelCounts } from './diagram.js'
import { referenceLabel } from './photos.js'
import { credits } from './sources.js'

function safetyNotice(recipe) {
  const ballWarning = recipe.cat === 7 && !recipe.safety?.includes('誤飲')
  return [recipe.safety, ballWarning ? '小さな球の誤飲に注意し、大人と一緒に遊んでください。' : '']
    .filter(Boolean)
    .join(' ')
}

function estimate(recipe) {
  // Only count the five panel shapes visible in reconstructed diagrams.
  const quantities = panelCounts(recipe)
    .slice(0, 5)
    .flatMap((count, i) => (count ? [parts[i] + count + '枚'] : []))
  return `図で使うパネルの目安は${quantities.join('、')}です。色は変えても構いません。元の作品の使用枚数は未確認です。`
}

function preparationPanel(recipe, kind, safety) {
  if (!recipe.prepare?.length) return ''
  const heading = kind === 'reference' ? '登場するもの' : '用意するもの'
  const materials = recipe.prepare.map((part) => `<span>${part}</span>`).join('')
  const note =
    kind === 'assembly'
      ? estimate(recipe)
      : '投稿から分かる主な材料です。数量は目安で、隠れた部分は含みません。'
  return `<details class="prepare">
    <summary>${heading}${safety ? '・安全の注意' : ''}</summary>
    <div class="materials">${materials}</div>
    <p class="note">${note}</p>
    ${recipe.basis ? `<p class="note">${recipe.basis}</p>` : ''}
    ${recipe.id === 'fourcars' ? `<p class="tip">${recipe.info}</p>` : ''}
    ${safety}
  </details>`
}

function preview(site, url, cover, heart) {
  return `<div class="display preview"><a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${site}で元の投稿を見る">${cover}<span class="external">${site}で見る ${icon('arrow')}</span></a>${heart}</div>`
}

function writtenSteps(recipe, kind, figure) {
  if (kind === 'reference' || !recipe.steps?.length) return ''
  const inferred = kind === 'assembly'
  const build = figure(recipe.buildFrame ? '-p' + recipe.buildFrame : '-build', recipe.caption)
  const steps = recipe.steps.map((step, index) => `<li>${step}${!index && !inferred ? build : ''}</li>`)
  return `<section><h3>${inferred ? '作り方（推定）' : '作り方'}</h3>
   <ol>${steps.join('')}</ol>
   ${inferred ? '' : '<p class="note">動画に映る範囲から手順をまとめました。</p>'}</section>
   ${inferred && !recipe.buildFrame ? build : ''}`
}

function playSection(play, figure) {
  if (!play?.length) return ''
  const images = play.map((caption, index) => figure('-play' + (index + 1), caption))
  return `<section class="play"><h3>あそび方</h3><div>${images.join('')}</div></section>`
}

function postHeading(recipe, kind) {
  return `${kind === 'reference' ? `<span class="refStatus">${referenceLabel}</span>` : ''}
 <h2 class="title">${recipe.title}</h2>
 ${recipe.missing ? `<p class="bookNotice">${recipe.missing}</p>` : ''}`
}

export function postContent(recipe, kind, book, sources, heart) {
  const [site, , url] = sources[0]
  const image = (suffix, alt) =>
    `<img class="postPhoto" src="${photo(recipe, suffix)}" alt="${alt}" referrerpolicy="no-referrer"><span class="noPhoto" hidden>${site}で見る</span>`
  const figure = (suffix, caption) =>
    `<figure>${image(suffix, caption)}<figcaption>${caption}</figcaption></figure>`
  // These courses appear in two compilations. The cover follows the selected
  // source, while the instructional frames always come from the same video.
  const multipleCourses =
    sources.length > 1 && sources.some(([, , link]) => sourceCode(link) === shortcuts.courses)
  const slideView = multipleCourses && sourceCode(url) === shortcuts.courses
  const cover = image(slideView ? '-slide-source' : '', recipe.title)
  const sourceNote = multipleCourses
    ? `<p class="note">写真手順は「${sourceTitles[shortcuts.courses][0]}」の動画から抜き出しています。</p>`
    : ''
  const warning = safetyNotice(recipe)
  const safety = warning ? `<p class="safety">${warning}</p>` : ''
  const preparation = preparationPanel(recipe, kind, safety)
  const using = recipe.set === 'セット未確認' ? '使用セットは未確認です' : recipe.set
  const steps = writtenSteps(recipe, kind, figure)
  const details = book
    ? `<details class="morePhotos"><summary>${steps ? '文章で読む作り方・元の写真' : '元の投稿の表紙を見る'}</summary>
   ${steps}<figure>${cover}<figcaption>${recipe.title} ・ 元の投稿</figcaption></figure></details>`
    : steps
  const description = `${book ? '' : postHeading(recipe, kind)}
   <div class="meta"><span>${icon('box')}${using}</span></div>
   ${book ? '' : preparation}
   <p>${recipe.summary}</p>
   ${sourceNote}
   ${details}
   ${playSection(book?.play, figure)}
   ${recipe.info && recipe.id !== 'fourcars' ? `<p class="tip">${recipe.info}</p>` : ''}
   ${safety}
   ${credits(recipe, sources)}`
  return { preparation, description, preview: book ? '' : preview(site, url, cover, heart) }
}
