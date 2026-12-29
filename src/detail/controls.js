import { dialog, icon, read, save } from '../ui.js'

export const turnButton = () => `<button id="rotate" aria-label="90度回転">${icon('spin')}回転</button>`
export const stepHint = '濃い色が今回のパーツ'

export function bookHeading(title, method, heart, preparation) {
  return `<div class="bookHeading"><small>${method}</small><h2>${title}</h2></div>
    ${heart}${preparation}`
}

// Pictures and assembly diagrams have separate resume positions even when
// they're shown for the same recipe. Only the next button can wrap or exit.
export function createPager(key, count) {
  const saved = read(key, 0)
  let index = Number.isInteger(saved) && saved >= 0 && saved < count ? saved : 0
  return {
    get index() {
      return index
    },
    get last() {
      return index === count - 1
    },
    get counter() {
      return `${index + 1} / ${count}`
    },
    go(next, render) {
      if (next < 0 || next >= count) return
      index = next
      save(key, index, { silent: true })
      render()
    },
  }
}

export function bindPageInput(frame, move) {
  dialog.onkeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
  }
  let touch = null
  frame.addEventListener(
    'touchstart',
    (event) => {
      touch = event.touches.length === 1 ? event.touches[0] : null
    },
    { passive: true },
  )
  frame.addEventListener('touchcancel', () => {
    touch = null
  })
  frame.addEventListener(
    'touchend',
    (event) => {
      if (!touch) return
      const end = event.changedTouches[0]
      const dx = end.clientX - touch.clientX
      const dy = end.clientY - touch.clientY
      touch = null
      if (Math.abs(dx) > 42 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        if (event.cancelable) event.preventDefault()
        move(dx < 0 ? 1 : -1)
      }
    },
    { passive: false },
  )
}
