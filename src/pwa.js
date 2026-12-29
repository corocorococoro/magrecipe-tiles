import { $, show } from './ui.js'
export function initPwa(offlineAssets) {
  if (location.protocol === 'file:' || !window.isSecureContext) return
  const menu = $('appMenu')
  menu.hidden = false
  const cacheName = 'magrecipe-photos'
  const photos = Object.entries(offlineAssets.photos).map(
    ([file, rev]) => new URL(file + '?rev=' + rev, location.href).href,
  )
  const total = photos.length
  let promptEvent,
    busy = false,
    error = '',
    saved = 0,
    ready = false,
    unavailable = false
  const standalone = () => navigator.standalone || window.matchMedia('(display-mode: standalone)').matches
  const appleMobile =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  function refresh() {
    const status = $('offlineStatus')
    if (!status) return
    const button = $('savePhotos')
    const progress = $('photoProgress')
    const complete = saved === total
    status.textContent = unavailable
      ? 'この環境ではオフライン保存が使えません。通常のブラウザで開いてください。'
      : !ready
        ? '保存の準備をしています…'
        : complete
          ? 'すべての写真を保存しました。'
          : (busy ? '保存中　' : '保存済み　') + saved + ' / ' + total + ' 枚'
    progress.value = saved
    progress.hidden = !ready || unavailable || complete
    button.disabled = busy || !ready
    button.hidden = unavailable || complete
    button.textContent = busy ? '保存中…' : saved ? '残りの写真を保存' : '写真をまとめて保存'
    $('offlineNote').textContent =
      error ||
      (busy
        ? '保存が終わるまでアプリを開いたままにしてください。'
        : '元の投稿や外部動画を見るには通信が必要です。')
    $('installApp').hidden = !promptEvent || standalone()
    $('installHelp').hidden = !!promptEvent || standalone()
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    promptEvent = event
    refresh()
  })
  window.addEventListener('appinstalled', () => {
    promptEvent = null
    if ($('installSection')) $('installSection').hidden = true
    refresh()
  })
  async function missing(cache) {
    const stored = new Set((await cache.keys()).map((r) => r.url))
    return photos.filter((url) => !stored.has(url))
  }
  async function recount() {
    if (!ready || busy) return
    try {
      const pending = await missing(await caches.open(cacheName))
      if (!busy) saved = total - pending.length
    } catch {
      unavailable = true
    }
    refresh()
  }
  async function saveAll() {
    if (busy || !ready) return
    busy = true
    error = ''
    refresh()
    try {
      const cache = await caches.open(cacheName)
      const pending = await missing(cache)
      saved = total - pending.length
      // A revision key keeps unchanged pictures available across releases.
      async function download() {
        while (pending.length && !error) {
          const key = pending.shift()
          try {
            const response = await fetch(key, { redirect: 'error' })
            if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw Error()
            await cache.put(key, response)
            saved++
            refresh()
          } catch (e) {
            error =
              e.name === 'QuotaExceededError'
                ? '空き容量を増やしてから、もう一度保存してください。'
                : '保存が中断されました。通信と空き容量を確認して、残りを保存してください。'
          }
        }
      }
      await Promise.all(Array.from({ length: 4 }, download))
    } catch {
      error = '端末の保存領域を確認してください。'
    } finally {
      busy = false
      await recount()
      if (saved === total) error = ''
      refresh()
    }
  }
  menu.onclick = () => {
    const help = appleMobile
      ? 'Safariの共有メニューで「ホーム画面に追加」を選びます。「Webアプリとして開く」があればオンにして「追加」をタップします。'
      : 'ブラウザのメニューから「アプリをインストール」または「ホーム画面に追加」を選びます。表示はブラウザによって異なります。'
    show(`<section class="content appSettings">
      <h2>マグレシピ</h2>
      <div id="installSection" ${standalone() ? 'hidden' : ''}>
      <h3>ホーム画面に追加</h3>
      <p id="installHelp">${help}</p>
      <button class="primary" id="installApp" hidden>アプリをインストール</button>
      <p class="note">追加したら、ホーム画面のアイコンから開いて写真を保存してください。</p></div>
      <h3>オフラインで使う</h3>
      <p>一覧と図解は自動で保存します。写真もまとめて保存すると、電波のない場所で全レシピの手順を見られます。</p>
      <p class="note">写真全体で約${Math.ceil(offlineAssets.bytes / 1000000)} MB。端末の空き容量によっては保存データが消えることがあります。</p>
      <p id="offlineStatus" role="status"></p>
      <progress id="photoProgress" aria-label="写真の保存状況" max="${total}"></progress>
      <p class="note" id="offlineNote"></p>
      <button id="savePhotos" class="primary"></button></section>`)
    $('installApp').onclick = async () => {
      const pending = promptEvent
      if (!pending) return
      promptEvent = null
      try {
        await pending.prompt()
      } finally {
        refresh()
      }
    }
    $('savePhotos').onclick = saveAll
    refresh()
    recount()
  }
  if (!('serviceWorker' in navigator) || !('caches' in window)) {
    unavailable = true
    return
  }
  // The browser may finish rendering the first cards before the worker takes control.
  if (!navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      async () => {
        const seen = new Set(
          Array.from(document.images)
            .filter(
              (img) =>
                img.complete &&
                img.naturalWidth &&
                img.src.startsWith(new URL('thumbs/', location.href).href),
            )
            .map((img) => img.src),
        )
        for (const src of seen) {
          if (busy) break
          await fetch(src).catch(() => {})
        }
        if ($('offlineStatus')) recount()
      },
      { once: true },
    )
  }
  const timeout = setTimeout(() => {
    unavailable = true
    refresh()
  }, 30000)
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      clearTimeout(timeout)
      ready = true
      unavailable = false
      if ($('offlineStatus')) recount()
    })
    .catch(() => {
      clearTimeout(timeout)
      unavailable = true
      refresh()
    })
}
