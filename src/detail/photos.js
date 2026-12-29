import { $, dialog, icon } from '../ui.js'
import { photo } from '../catalog/index.js'
import { bindPageInput, bookHeading, createPager } from './controls.js'

export const referenceLabel = '参考作品 ・ 手順なし'
export const pageURL = (recipe, index) => photo(recipe, '-p' + (index + 1))

// Preserve existing bookmarks. Earlier releases changed the order of the
// instructional frames twice, but did not change the finished galleries.
function pageKey(id, gallery) {
  const version = gallery ? '' : id === 'spin-puzzle' ? 'v3-' : 'v2-'
  return 'page-' + version + id
}

function photoNav(resume) {
  return `<div class="bookNav">
    <button id="prevPhoto">${icon('right')}まえへ</button>
    <button id="nextPhoto"><span id="nextText"></span>${icon('right')}</button>
  </div>
  ${resume ? '<button id="restartBook">前回の続きです。最初の写真に戻る</button>' : ''}`
}

function thumbnailStrip(recipe, captions, gallery, start) {
  const thumbnail = (caption, index) => {
    const label = gallery ? '完成見本' : index + 1 + '枚目'
    return `<button data-page="${index}" aria-label="${label}　${caption}" aria-pressed="${index === start}">
      <img src="${pageURL(recipe, index)}" alt="" draggable="false">
      ${gallery ? '' : `<span>${index + 1}</span>`}
    </button>`
  }
  return `<div class="bookStrip" aria-label="写真を選ぶ">${captions.map(thumbnail).join('')}</div>`
}

function selectThumbnail(tabs, index) {
  tabs.forEach((button, i) => button.setAttribute('aria-pressed', i === index))
  const tab = tabs[index]
  if (!tab) return
  const rail = tab.parentNode
  rail.scrollLeft = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2
}

function bindZoom(frame, image, text) {
  let zoomed = false
  function zoom(on) {
    zoomed = on
    dialog.classList.toggle('bigPhoto', zoomed)
    frame.setAttribute('aria-pressed', zoomed)
    frame.setAttribute('aria-label', zoomed ? '写真を元の大きさに戻す' : '写真を大きく見る')
    text.textContent = zoomed ? '縮小' : '拡大'
    dialog.scrollTop = 0
  }
  frame.onclick = () => {
    if (!image.hidden || zoomed) zoom(!zoomed)
  }
  dialog.oncancel = (event) => {
    if (zoomed) {
      event.preventDefault()
      zoom(false)
    }
  }
}

export function photoView(recipe, book, kind, heart, preparation, returnToSteps) {
  const { id, title, missing, startNote } = recipe
  const { captions } = book
  const gallery = book.mode === 'views'
  const pager = createPager(pageKey(id, gallery), captions.length)
  const start = pager.index
  const wide = ['comparison', 'race-tower', 'race-curve'].includes(id) || id.startsWith('course-')
  const method = kind === 'reference' ? referenceLabel : gallery ? '完成見本' : '写真で作る'
  const html = `<section class="book${gallery ? ' gallery' : ''}${wide ? ' wideFrames' : ''}" aria-label="${title}の写真">
    ${bookHeading(title, method, heart, preparation)}
    ${missing ? `<p class="bookNotice">${missing}</p>` : ''}
    ${startNote ? `<p class="bookNotice" id="beforeFirst">${startNote}</p>` : ''}
    ${kind === 'assembly' ? '<button id="backToAssembly">図解の続きに戻る</button>' : ''}
    <button class="bookFrame" id="enlarge" aria-pressed="false" aria-label="写真を大きく見る">
      <img id="bookImage" draggable="false" src="${pageURL(recipe, start)}" alt="${captions[start]}">
      <span id="missingPage" class="noPhoto" hidden></span>
      <span id="zoomText">拡大</span>
    </button>
    <div class="bookCaption" aria-live="polite" aria-atomic="true">${gallery ? '' : '<span id="pageNumber"></span>'}<strong id="pageLabel"></strong></div>
    ${gallery ? '' : photoNav(start > 0)}
    ${thumbnailStrip(recipe, captions, gallery, start)}
  </section>`

  function bind() {
    const tabs = [...dialog.querySelectorAll('[data-page]')]
    const frame = $('enlarge'),
      image = $('bookImage')
    const error = $('missingPage'),
      zoomText = $('zoomText')
    const restart = $('restartBook')
    image.onerror = () => {
      image.hidden = zoomText.hidden = true
      error.textContent =
        navigator.onLine === false
          ? '未保存の写真です。接続後に開いてください。'
          : '写真を読み込めませんでした。'
      error.hidden = false
    }
    function render(changed = true) {
      const index = pager.index
      if (changed) {
        if (restart) restart.hidden = true
        image.hidden = zoomText.hidden = false
        error.hidden = true
        image.src = pageURL(recipe, index)
        image.alt = captions[index]
      }
      $('pageLabel').textContent = captions[index]
      selectThumbnail(tabs, index)
      if (gallery) return
      $('pageNumber').textContent = pager.counter
      if (startNote) $('beforeFirst').hidden = index !== 0
      $('prevPhoto').disabled = index === 0
      $('nextText').textContent = pager.last ? 'はじめから' : 'つぎへ'
      $('nextPhoto').classList.toggle('again', pager.last)
    }

    const select = (index) => pager.go(index, render)
    bindZoom(frame, image, zoomText)
    bindPageInput(frame, (delta) => select(pager.index + delta))
    if (kind === 'assembly') $('backToAssembly').onclick = returnToSteps
    if (!gallery) {
      if (restart) restart.onclick = () => select(0)
      $('prevPhoto').onclick = () => select(pager.index - 1)
      $('nextPhoto').onclick = () => select(pager.last ? 0 : pager.index + 1)
    }
    tabs.forEach((button, i) => (button.onclick = () => select(i)))
    // The initial image already has its src and alt in the markup.
    render(false)
  }
  return { html, bind }
}
