import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { openCatalog, dist } from './browser.cjs'
import { photoBooks, find, hasAssembly, shortcuts, allDiagrams } from '../src/catalog/index.js'

const { w, one, click, list, all } = openCatalog()
const dialog = one('dialog')
function visit(id) {
  w.history.replaceState(null, '', '#' + id)
  w.dispatchEvent(new w.HashChangeEvent('hashchange'))
}
const raceIds = ['infinite', 'race-curve', 'race-hill', 'race-tower']
for (const [key, count] of Object.entries({ races: 4, courses: 9, games: 1, wheels: 5 })) {
  visit(key)
  const ids = list().recipes
  assert.equal(ids.length, count)
  if (key === 'races') assert.deepEqual(ids, raceIds)
  for (const [i, id] of ids.entries()) {
    const url = find(id).sources.find((source) => source[2].includes(shortcuts[key]))[2]
    click('[data-open="' + id + '"]')
    assert.equal(one('dialog a').href, url)
    if (key === 'games') {
      assert.equal(id, 'game-return')
      for (const [ref, time] of [
        ['game-golf', '0:37'],
        ['game-pinball', '0:00'],
      ]) {
        click('dialog [data-example="' + ref + '"]')
        assert(dialog.textContent.includes('手順なし'))
        assert(dialog.textContent.includes(time))
        assert.equal(one('dialog a').href, url)
        visit(id)
      }
    }
    if (key === 'courses') assert.equal(new URL(url).searchParams.get('img_index'), String(i + 3))
    if (key === 'races') {
      assert(url.includes('DQJpwwhCVh1'))
      assert(dialog.textContent.includes(['0:06', '0:12', '0:21', '0:29'][i]))
      for (const other of raceIds) if (id !== other) assert(one('dialog [data-related="' + other + '"]'))
    }
    for (const el of all('dialog img[src^=thumbs]'))
      assert(fs.existsSync(path.join(dist, el.getAttribute('src'))))
    click('#close')
  }
}
visit('tomica')
assert.deepEqual(list().recipes.slice(0, 4), raceIds)
for (const [filter, mode] of [
  ['photo-steps', 'steps'],
  ['photo-views', 'views'],
]) {
  visit(filter)
  const ids = Object.keys(photoBooks).filter(
    (id) => photoBooks[id].mode === mode && (mode === 'steps' || find(id).steps?.length),
  )
  assert.deepEqual(list().recipes.sort(), ids.sort())
  assert.equal(one('#count').textContent, ids.length + '件')
}
visit('')
for (const r of allDiagrams) {
  click('[data-open="' + r.id + '"]')
  assert(!/youtube.com|instagram.com/.test(one('dialog .reference')?.innerHTML || ''))
  click('#close')
}
w.close()
checkPhotoBooks()

function checkPhotoBooks() {
  // Exercise old saved references as well as current recipe cards without
  // rebuilding the entire catalog every time we open a photo.
  const model = allDiagrams[0].id
  const { w, one, all, click } = openCatalog('#saved', [model, ...Object.keys(photoBooks)])
  const dialog = one('dialog')
  function openBook(id) {
    click('#grid [data-open="' + id + '"],#savedExamples [data-example="' + id + '"]')
    if (hasAssembly(find(id))) click('#seeViews')
  }
  const label = () => one('#pageLabel').textContent
  for (const [id, { mode, captions }] of Object.entries(photoBooks)) {
    openBook(id)
    const gallery = mode === 'views'
    const tabs = all('dialog [data-page]')
    const n = captions.length
    assert.equal(tabs.length, n, id)
    assert(
      dialog.textContent.includes(
        !gallery ? '写真で作る' : find(id).steps ? '完成見本' : '参考作品 ・ 手順なし',
      ),
    )
    if (gallery) assert(!one('#pageNumber,#prevPhoto,#nextPhoto,#restartBook'))
    else {
      assert.equal(one('#pageNumber').textContent, '1 / ' + n)
      assert(one('#prevPhoto').disabled)
    }
    const distinct = new Set()
    for (const [i, caption] of captions.entries()) {
      const file = 'thumbs/' + id + '-p' + (i + 1) + '.jpg'
      assert.equal(one('#bookImage').getAttribute('src'), file)
      distinct.add(
        createHash('sha256')
          .update(fs.readFileSync(path.join(dist, file)))
          .digest('hex'),
      )
      assert.equal(label(), caption)
      assert.equal(tabs[i].getAttribute('aria-pressed'), 'true')
      if (gallery) tabs[(i + 1) % n].click()
      else click('#nextPhoto')
    }
    assert.equal(distinct.size, n, id)
    assert.equal(label(), captions[0])
    tabs[1].click()
    click('#close')
    openBook(id)
    assert.equal(label(), captions[1])
    assert.equal(one('#bookImage').getAttribute('src'), 'thumbs/' + id + '-p2.jpg')
    const frame = one('#enlarge')
    frame.click()
    assert(dialog.classList.contains('bigPhoto'))
    dialog.dispatchEvent(new w.Event('cancel', { cancelable: true }))
    assert(!dialog.classList.contains('bigPhoto'))
    frame.dispatchEvent(
      Object.assign(new w.Event('touchstart'), { touches: [{ clientX: 120, clientY: 10 }] }),
    )
    frame.dispatchEvent(
      Object.assign(new w.Event('touchend'), { changedTouches: [{ clientX: 15, clientY: 12 }] }),
    )
    assert.equal(label(), captions[2])
    dialog.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft' }))
    assert.equal(label(), captions[1])
    if (gallery) click('dialog [data-page="0"]')
    else {
      click('#prevPhoto')
      assert(one('#prevPhoto').disabled)
    }
    frame.click()
    click('#close')
    click('#grid [data-open="' + model + '"]')
    assert(!dialog.classList.contains('bigPhoto'))
    assert.equal(dialog.onkeydown, null)
    click('#close')
  }
  w.close()
  console.log('出典と旧リンク、写真の切り替え・拡大・再開を確認', Object.keys(photoBooks).length)
}
