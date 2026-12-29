const assert = require('node:assert/strict')
const fs = require('node:fs'),
  path = require('node:path')
const { openCatalog, dist } = require('./browser.cjs')
function checkTomica() {
  const { w, one, card, click, filter, list, all } = openCatalog()
  const drive = all('#cats button').find((b) => b.textContent === '走らせる')
  drive.click()
  const { recipes } = list()
  assert(recipes.includes('fourcars'), '「4台いっせい発進」がない')
  assert(recipes.includes('truckcrane'))
  assert(!card('railway'))
  assert(!card('kitchen'))
  assert.equal(one('#count').textContent, recipes.length + '件')
  // A reader returning from the old seven-photo sequence should start at the
  // new base assembly. The previous saved page 6 was already play time.
  w.localStorage.setItem('mag-page-fourcars', '5')
  assert.doesNotMatch(card('fourcars').textContent, /参考作品/)
  click('[data-open=fourcars] .picture img')
  assert(one('dialog[open]'))
  assert.equal(one('dialog h2').textContent, '4台いっせい発進')
  assert.equal(w.location.hash, '#fourcars')
  assert.equal(one('dialog .bookHeading small').textContent, '写真で作る')
  assert(one('dialog [data-example=carstart]'))
  assert.equal(one('dialog .credits a').href, 'https://www.instagram.com/reel/DeJvA4CBXsg/')
  click('dialog .prepare summary')
  const kit = one('.materials').textContent
  assert.match(kit, /正方形 26枚/)
  assert.match(kit, /二等辺三角形 8枚/)
  assert.match(kit, /正三角形 4枚/)
  assert.match(one('.prepare').textContent, /穴なし12枚/)
  click('dialog .prepare summary')
  // Check the actual transitions identified in the source reel. The two
  // different sets of walls, and first/last roof panel, must stay distinct.
  const sequence = [
    /４まい.*たて/,
    /かべ.*５まい/,
    /うえに しかく/,
    /のこり.*のせ/,
    /さんかく.*した/,
    /さき.*うえ/,
    /オレンジ/,
    /みどりと あお/,
    /４まい.*ねかせ/,
    /さんかく.*５まい/,
    /かべ.*５まい/,
    /やね/,
    /やね/,
    /さんかく.*さかさま/,
    /とびら.*ひらく/,
  ]
  assert.equal(card('fourcars').querySelector('.method').textContent, '写真で作る' + sequence.length + '手順')
  const stageUrls = new Set()
  for (const [i, expected] of sequence.entries()) {
    const img = one('#bookImage')
    assert.equal(one('#pageNumber').textContent, i + 1 + ' / ' + sequence.length)
    assert.match(one('#pageLabel').textContent, expected)
    assert.equal(img.alt, one('#pageLabel').textContent)
    assert.equal(img.src, one('.bookStrip [aria-pressed=true] img').src)
    assert(fs.existsSync(path.join(dist, img.getAttribute('src'))))
    stageUrls.add(img.src)
    if (i === 8) {
      click('#close')
      click('[data-open=fourcars]')
      assert.match(one('#pageLabel').textContent, expected)
    }
    if (i < sequence.length - 1) click('#nextPhoto')
  }
  assert.equal(stageUrls.size, sequence.length)
  assert.equal(all('dialog .play img').length, 2)
  for (const img of all('dialog .play img')) {
    assert(!stageUrls.has(img.src))
    assert(fs.existsSync(path.join(dist, img.getAttribute('src'))))
  }
  click('#nextPhoto')
  assert.match(one('#pageLabel').textContent, sequence[0])
  click('#close')
  assert.equal(w.location.hash, '#drive')
  filter('building')
  assert(card('fourcars'))
  w.close()
}
checkTomica()

// Compare what the reader sees in each section with the instructions actually
// accessible from its cards. Do not use isRecipe() to derive the expectation.
const { w, one, all, click, card, filter, list } = openCatalog()
const { recipes } = list()
assert.equal(one('#count').textContent, recipes.length + '件')
// Every former recipe must still be available, with the same ID, either
// on the shelf or as a specific, explained reference reachable from it.
const baseline = require('./published.json')
for (const id of baseline.recipes) assert(card(id), id)
for (const id of baseline.references) assert(!card(id), id)
assert(!one('#collectionLink'))
assert.equal(all('#refGrid article').length, 0)
for (const id of ['truckcrane', 'fourcars', 'popcorn']) assert(recipes.includes(id), id)
function checkShelf(selector) {
  for (const item of all(selector + ' .card')) {
    const id = item.dataset.open
    if (item.querySelector('.model')) {
      assert.match(item.querySelector('.method').textContent, /図解で作る.+手順/, id)
      assert(item.querySelector('img').src.startsWith('data:image/svg+xml'))
      continue
    }
    item.click()
    const photos = one('dialog .bookHeading small')?.textContent === '写真で作る'
    const written = all('dialog ol li').length > 0
    assert(one('dialog .prepare summary'), id)
    assert(all('dialog .materials span').length > 0, id)
    for (const img of all('dialog img[src^="thumbs/"]')) {
      assert(fs.existsSync(path.join(dist, img.getAttribute('src'))), img.src)
    }
    assert(photos || written, id)
    if (one('#assemblyDrawing')) {
      const sequence = all('dialog .morePhotos ol li').map((li) => li.textContent)
      assert.equal(item.querySelector('.method').textContent, '図解（推定）' + sequence.length + '手順', id)
      let paths = 0
      for (const [index, text] of sequence.entries()) {
        assert.equal(one('#assemblyNumber').textContent, '工程 ' + (index + 1) + ' / ' + sequence.length, id)
        assert.equal(one('#assemblyStep').textContent, text, id)
        const next = all('#assemblyDrawing path').length
        assert(next > paths, id + ' missing new panels at ' + (index + 1))
        paths = next
        click('#nextStep')
      }
      assert(one('.gallery #bookImage').src.endsWith('/' + id + '-p1.jpg'), id)
      assert(!one('#pageNumber,#nextPhoto,.bookStrip span'), id)
      click('#backToAssembly')
      assert.equal(one('#assemblyStep').textContent, sequence.at(-1))
      click('#firstStep')
      click('#close')
      continue
    }
    assert.equal(
      item.querySelector('.method').textContent,
      '写真で作る' + all('dialog .bookStrip button').length + '手順',
      id,
    )
    if (written && photos) {
      click('dialog .morePhotos summary')
      assert(one('dialog .morePhotos').open)
      const img = one('dialog ol img')
      assert(fs.existsSync(path.join(dist, img.getAttribute('src'))), id)
    } else if (!photos) {
      assert.fail('Recipe has no visual steps: ' + id)
    }
    click('#close')
  }
}
checkShelf('#grid')
// A returning user had selected view 3. The first instruction must still
// be the base. Comparing the ramp with a photo cannot change the step.
w.localStorage.setItem('mag-page-track-parking', '2')
card('track-parking').click()
assert.match(one('.bookHeading small').textContent, /推定/)
assert.equal(one('.credits a').href, 'https://www.instagram.com/reel/DWNb_ZAk8Bu/')
const steps = [
  /土台/,
  /コの字/,
  /水平/,
  /黄色/,
  /赤い車庫/,
  /もう1段/,
  /細長い三角形/,
  /ピンクの正方形/,
  /屋上/,
  /右上/,
  /正三角形/,
  /左の曲がり角/,
  /左右1枚/,
  /車を右上/,
]
let last = 0
for (const [index, text] of steps.entries()) {
  assert.equal(one('#assemblyNumber').textContent, '工程 ' + (index + 1) + ' / ' + steps.length)
  assert.match(one('#assemblyStep').textContent, text)
  const count = all('#assemblyDrawing svg path').length
  assert(count > last, 'No new parts at step ' + (index + 1))
  last = count
  if (index === 6) {
    const drawing = one('#assemblyDrawing').innerHTML
    click('#rotate')
    assert.notEqual(drawing, one('#assemblyDrawing').innerHTML)
    click('#seeViews')
    assert.equal(all('.gallery [data-page]').length, 3)
    assert.match(one('#bookImage').src, /track-parking-p3.jpg$/)
    assert(!one('#nextPhoto, #pageNumber, .bookStrip span'))
    click('.gallery [data-page="1"]')
    click('#backToAssembly')
    assert.equal(one('#assemblyDrawing').innerHTML, drawing)
    click('#close')
    card('track-parking').click()
    assert.match(one('#assemblyStep').textContent, text)
  }
  click('#nextStep')
}
assert.match(one('#bookImage').src, /track-parking-p2.jpg$/)
click('#backToAssembly')
assert.match(one('#assemblyNumber').textContent, /14 \/ 14/)
click('#firstStep')
assert.match(one('#assemblyStep').textContent, /土台/)
assert(one('#prevStep').disabled)
click('#close')
const ids = () =>
  all('#grid .card')
    .map((x) => x.dataset.open)
    .sort()
const activities = all('#cats button').slice(1)
assert(!one('#cats').textContent.includes('トミカ'))
const covered = new Set()
for (const tab of activities) {
  tab.click()
  const found = ids()
  assert(found.length > 0)
  for (const id of found) covered.add(id)
  if (tab.textContent === 'なりきる') assert(card('kitchen') && card('wheel-ambulance'))
  if (tab.textContent === 'ころがす')
    assert(card('game-return') && card('steps-marbles') && !card('game-golf'))
}
assert.deepEqual([...covered].sort(), recipes.slice().sort())
click('#home')
filter('guide')
for (const id of ['pipe-rise', 'pipe-weave', 'track-parking']) assert(card(id))
assert(!card('track-gate') && !card('stairs'))
assert.equal(list().references.length, 0)
filter('building')
for (const id of ids()) assert(recipes.includes(id), id)
for (const id of ['truckcrane', 'fourcars', 'popcorn']) assert(card(id), id)
click('#home')
function search(q) {
  one('#query').value = q
  one('#query').dispatchEvent(new w.Event('input'))
}
for (const q of ['9選', 'トミカ９選', 'トミカ 9選']) {
  search(q)
  assert.equal(ids().length, 9)
  for (const [id, n] of [
    ['race-curve', 10],
    ['race-tower', 11],
  ]) {
    assert(card(id).querySelector('img').src.endsWith('-slide-source.jpg'))
    card(id).click()
    assert.equal(one('dialog .credits a').href, 'https://www.instagram.com/p/DQtuuOxgVtS/?img_index=' + n)
    click('#close')
  }
}
// Three different courses in one reel. The hill shows the finished model only.
search('プラレール３選')
assert.deepEqual(list().recipes, ['rail-circle', 'rail-arch', 'rail-hill'])
for (const [id, time] of [
  ['rail-circle', '0:03'],
  ['rail-arch', '0:07'],
  ['rail-hill', '0:14'],
]) {
  const item = card(id)
  assert(item.querySelector('img').src.endsWith('/' + id + '.jpg'))
  item.click()
  assert.equal(one('dialog h2').textContent, item.querySelector('.cardTitle').textContent)
  assert.equal(one('dialog .credits a').href, 'https://www.instagram.com/reel/DULJ2QZiabJ/')
  assert(one('dialog .credits a').textContent.includes(time))
  if (id === 'rail-hill') {
    assert.match(one('#assemblyStep').textContent, /三角形2枚/)
    click('#seeViews')
    assert.match(one('dialog').textContent, /手で押して/)
  } else assert.match(item.querySelector('.method').textContent, /写真で作る/)
  assert(one('dialog #bookImage').src.endsWith('/' + id + '-p1.jpg'))
  click('#close')
}
search('4選')
assert.deepEqual(ids(), ['infinite', 'race-curve', 'race-hill', 'race-tower'])
card('infinite').click()
assert.match(one('.morePhotos').textContent, /三角形を逆さ/)
assert.doesNotMatch(one('.morePhotos').textContent, /出口の正方形/)
click('#close')
search('トミカ')
assert(list().recipes.includes('fourcars'))
assert(!card('railway'))
assert(!one('#refGrid'))
search('車と電車の街')
assert.deepEqual(ids(), [])
assert(!one('#empty').hidden)
search('キャスター')
for (const id of ['wheel-ambulance', 'wheel-cart', 'wheel-truck', 'wheel-crane', 'wheel-heli'])
  assert(card(id))
click('#filter')
click('#options details summary')
click('#inventory')
const stock = all('.stocklist input')
assert(stock.every((x) => !x.parentNode.hidden))
click('[data-set="1"]')
assert.match(one('#partsTotal').textContent, /72ピース/)
stock[17].value = '2'
click('#stock .primary')
assert.equal(JSON.parse(w.localStorage.getItem('mag-parts-v2'))[17], 2)
assert(!one('dialog').open)
click('#filter')
click('#options details summary')
click('#inventory')
assert.equal(all('.stocklist input')[17].value, '2')
click('#close')
one('#query').value = '4台いっせい'
one('#query').dispatchEvent(new w.Event('input'))
assert.deepEqual(ids(), ['fourcars'])
click('#grid .heart')
click('#favs')
assert.deepEqual(list(), { recipes: ['fourcars'], references: [] })
assert.doesNotMatch(card('fourcars').textContent, /参考作品/)
console.log('全体', recipes.length, 'レシピ')
w.close()

// Enter every diagram via the same card as a reader. Walk to completion and
// check that every panel in the supply list appears in exactly one step.
{
  const { w, one, all, click, filter } = openCatalog()
  filter('guide')
  const guides = all('#grid .card')
  assert(guides.length > 0)
  let stages = 0
  const pieces = () =>
    all('dialog .needs span').reduce((sum, el) => sum + Number(el.textContent.match(/× (\d+)/)?.[1]), 0)
  for (const card of guides) {
    card.click()
    const id = card.dataset.open
    if (one('#assemblyDrawing')) {
      stages += all('dialog .morePhotos ol li').length
      click('#close')
      continue
    }
    const total = pieces()
    assert(total > 0, id)
    assert.equal(one('dialog .title').firstChild.textContent, card.querySelector('.cardTitle').textContent)
    let seen = 0
    click('#next')
    while (one('dialog[open]')) {
      assert(one('#diagram svg'), id)
      assert(one('.stepHint'), id)
      const added = pieces()
      assert(added > 0 && seen + added <= total, id)
      seen += added
      stages++
      click('#next')
    }
    assert.equal(seen, total, id)
  }
  console.log('図解', guides.length, '作品', stages, '工程')
  w.close()
}

// Traverse every visible example link and check the post, not just the target ID.
async function checkHistory() {
  const { w, one, all, card, click } = openCatalog()
  const changed = () =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('missing hashchange')), 3000)
      w.addEventListener(
        'hashchange',
        () => {
          clearTimeout(timer)
          resolve()
        },
        { once: true },
      )
    })
  const refs = new Set()
  for (const item of all('#grid .card')) {
    item.click()
    const id = item.dataset.open
    for (const link of all('dialog [data-example]')) {
      const ref = link.dataset.example
      const selector = 'dialog [data-example="' + ref + '"]'
      const title = one(selector + ' > span:nth-child(2)').firstChild.textContent
      const thumb = one(selector + ' img')
      if (thumb.getAttribute('src').startsWith('thumbs/'))
        assert(fs.existsSync(path.join(dist, thumb.getAttribute('src'))))
      one(selector).click()
      assert.equal(w.location.hash, '#' + ref)
      assert.equal(one('dialog h2').textContent, title)
      assert.match(one('dialog .refStatus,dialog .bookHeading small').textContent, /手順なし/)
      assert(!one('dialog ol,#nextStep,#pageNumber,#nextPhoto'))
      assert(one('.bookNotice').textContent, ref)
      assert(one('dialog .credits a').href.startsWith('https://'))
      if (id === 'fourcars' && ref === 'carstart')
        assert.equal(one('dialog .credits a').href, 'https://www.instagram.com/reel/DOitEuRCRk3/')
      refs.add(ref)
      const back = changed()
      click('#returnList')
      await back
      assert.equal(w.location.hash, '#' + id)
      assert.equal(w.document.activeElement.dataset.example, ref)
    }
    click('#close')
  }
  for (const id of baseline.references) assert(refs.has(id), id)
  console.log('関連レシピから遷移して戻れる参考作品', refs.size)
  click('[data-cat="1"]')
  click('#filter')
  click('input[name=medium][value="1"]')
  click('#options .primary')
  const before = one('#count').textContent
  w.scrollY = 260
  one('#cats').scrollLeft = 137
  click('[data-open=fourcars]')
  click('#nextPhoto')
  click('dialog .prepare summary')
  one('dialog').scrollTop = 430
  click('dialog [data-example=carstart]')
  const back = changed()
  w.history.back()
  await back
  assert.equal(one('#pageNumber').textContent, '2 / 15')
  assert(one('dialog .prepare').open)
  assert.equal(one('dialog').scrollTop, 430)
  click('#close')
  assert.equal(w.location.hash, '#drive')
  assert.equal(one('#count').textContent, before)
  assert(one('[data-cat="1"][aria-pressed=true]'))
  assert.match(one('#tags').textContent, /Instagram/)
  assert.equal(w.scrollY, 260)
  assert.equal(one('#cats').scrollLeft, 137)
  assert(card('fourcars') && !card('railway'))
  w.close()
  const former = openCatalog('#saved', ['game-golf', 'game-return'])
  assert.deepEqual(former.list().recipes, ['game-return'])
  former.click('#savedExamples [data-example=game-golf]')
  assert.match(former.one('.bookNotice').textContent, /床を浮かせる支え/)
  assert(!former.one('dialog ol'))
  former.w.close()
  const savedPage = openCatalog('#saved', ['railway', 'fourcars'])
  assert.deepEqual(savedPage.list().recipes, ['fourcars'])
  savedPage.click('#savedExamples [data-example=railway]')
  assert.equal(savedPage.one('dialog h2').textContent, '車と電車の街')
  savedPage.click('dialog .heart')
  savedPage.click('#close')
  assert(savedPage.one('#savedExamples').hidden)
  savedPage.w.close()
  for (const hash of ['#references', '#railway', '#references?cat=tomica', '#tomica']) {
    const d = openCatalog(hash)
    assert(d.card('fourcars') && !d.card('railway'))
    if (hash === '#railway') {
      assert.match(d.one('dialog .refStatus').textContent, /手順なし/)
      d.click('#close')
    }
    d.w.close()
  }
  console.log('旧リンク、絞り込みと写真の続き、ブラウザの戻るを確認')
}
checkHistory().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
