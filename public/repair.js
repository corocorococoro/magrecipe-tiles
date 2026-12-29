// This URL is intentionally outside the shell cache in every release.
;(() => {
  const sw = navigator.serviceWorker
  const status = document.getElementById('status'),
    retry = document.getElementById('retry')
  const home = new URL('./', location.href)
  home.hash = location.hash
  retry.onclick = () => location.reload()
  if (!sw) {
    location.replace(home.href)
    return
  }
  let finished = false
  function fail() {
    if (finished) return
    finished = true
    status.textContent =
      '更新できませんでした。通信を確認し、ほかのマグレシピの画面を閉じてからもう一度お試しください。'
    retry.hidden = false
  }
  const timer = setTimeout(fail, 30000)
  // A pre-fix controller may already be active. Wait for a positive reply
  // from the page's actual controller before returning to the cached start.
  function check() {
    const worker = sw.controller
    if (!worker || finished) return
    const channel = new MessageChannel()
    channel.port1.onmessage = (event) => {
      if (finished || worker !== sw.controller || event.data !== 'magrecipe-ready') return
      finished = true
      clearTimeout(timer)
      location.replace(home.href)
    }
    worker.postMessage('magrecipe-check', [channel.port2])
  }
  sw.addEventListener('controllerchange', check)
  function activate(reg) {
    if (reg.waiting) reg.waiting.postMessage('magrecipe-repair')
    const next = reg.installing
    if (next)
      next.addEventListener('statechange', () => {
        if (next.state === 'installed') next.postMessage('magrecipe-repair')
      })
    check()
  }
  sw.register('./sw.js', { updateViaCache: 'none' })
    .then(async (reg) => {
      reg.addEventListener('updatefound', () => activate(reg))
      activate(reg)
      if (!finished && !reg.installing && !reg.waiting && reg.active) {
        await reg.update()
        activate(reg)
      }
    })
    .catch(fail)
})()
