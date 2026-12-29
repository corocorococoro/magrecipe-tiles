import assert from 'node:assert/strict'
import {
  recipes,
  examples,
  examplesFor,
  find,
  posts,
  channel,
  hasAssembly,
  isRecipe,
  allDiagrams,
  photoBooks,
  selectRecipes,
} from '../src/catalog/index.js'
import { models, parts, avg, xy, slopeSet } from '../src/diagrams/index.js'
import { fit, normalizeStock } from '../src/inventory.js'
const raceIds = ['infinite', 'race-curve', 'race-hill', 'race-tower']
for (const query of ['4選', '４選', 'トミカ4選', '無限カーレース'])
  assert.deepEqual(
    selectRecipes({ query }).map((r) => r.id),
    raceIds,
  )
assert(isRecipe({ ...find('fourcars'), steps: undefined }))
assert.equal(new Set([...posts, ...allDiagrams].map((r) => r.id)).size, posts.length + allDiagrams.length)
assert.deepEqual(normalizeStock(null), slopeSet)
assert.deepEqual(normalizeStock([...slopeSet, -1]), slopeSet)
assert.deepEqual(
  selectRecipes({ filters: { format: 'fit' } }),
  recipes.filter((r) => fit(r, slopeSet)),
)
for (const r of posts.filter((r) => r.steps && channel(r) === 'Instagram')) assert(photoBooks[r.id], r.id)
// Check the playable gaps themselves. A beautiful sequence with all the
// partitions closed, or a level marble run, would still be unusable.
const verticalAt = (f, x) => f.ps.every((p) => p[0] === x)
for (let x = 1; x <= 5; x++) {
  const wall = models.steady.faces.filter((f) => verticalAt(f, x))
  const occupied = wall.map((f) => Math.min(...f.ps.map((p) => p[1]))).sort()
  assert.deepEqual(occupied, x % 2 ? [0, 1] : [1, 2], 'spoon passage ' + x)
}
const horizontal = (f) => f.ps.every((p) => p[1] === f.ps[0][1])
const floors = (id) => models[id].faces.filter(horizontal).sort((a, b) => avg(a.ps)[0] - avg(b.ps)[0])
for (let i = 0; i < 8; i++) {
  const stack = floors('steps-marbles').filter((f) => avg(f.ps)[0] === i + 0.5)
  assert.equal(new Set(stack.map((f) => avg(f.ps)[1])).size, i + 1, 'pile ' + i)
}
// Follow the entire route from the top intake. Every joint must have a
// matching opening, one exit and no uphill jump. Ignore vertical support tubes.
for (const [id, inlet, outlet] of [
  ['pipe-rise', [-0.5, 11, 0.5], [2.64, 0.27, 0.5]],
  ['pipe-weave', [0.5, 5, 0.5], [8.5, 0.27, -0.66]],
]) {
  const faces = models[id].faces
  const holes = faces.filter((f) => f.type === 4).map((f) => avg(f.ps))
  const routes = faces.filter(
    (f) => f.type === 14 || ([6, 16].includes(f.type) && f.ps[0].some((n, i) => i !== 1 && n !== f.ps[1][i])),
  )
  let pt = inlet
  while (routes.length) {
    assert(
      holes.some((p) => xy(p) === xy(pt)),
      id + ' missing opening at ' + xy(pt),
    )
    const matches = routes.filter((f) => f.ps.slice(0, 2).some((p) => xy(p) === xy(pt)))
    assert.equal(matches.length, 1, id + ' disconnected or branched at ' + xy(pt))
    const link = matches[0]
    routes.splice(routes.indexOf(link), 1)
    const next = link.ps.slice(0, 2).find((p) => xy(p) !== xy(pt))
    assert(next[1] <= pt[1], id + ' ball cannot roll uphill')
    pt = next
  }
  assert.deepEqual(pt, outlet)
}
for (const r of allDiagrams) {
  const model = models[r.id]
  assert.equal(model.step, r.steps.length, r.id)
  for (const f of model.faces.filter((f) => [6, 7, 14, 16].includes(f.type))) {
    for (const end of f.ps.slice(0, 2)) {
      assert(
        model.faces.some((p) => p.step <= f.step && p.type === 4 && xy(avg(p.ps)) === xy(end)),
        r.id + ' no socket for track',
      )
    }
  }
}
const stock = parts.map(() => 0)
stock[4] = 9
assert(!fit(find('tunnel'), stock), 'a roof cannot be made only from holes')
stock[0] = 2
assert(!fit(find('tunnel'), stock))
stock[0] = 3
assert(fit(find('tunnel'), stock))
stock[0] = 0
stock[4] = 2
stock[5] = stock[6] = 1
assert(!fit(find('roll'), stock), 'connector panels counted twice')
stock[9] = 1
assert(fit(find('roll'), stock))

assert(!models.stairs && !models['track-gate'])
for (const post of posts.filter(hasAssembly)) {
  const model = models[post.id]
  assert.equal(model.step, post.steps.length, post.id)
  const unique = new Set()
  for (const f of model.faces) {
    const key = f.ps.map(xy).sort().join('/')
    assert(!unique.has(key), post.id + ' stacked two panels in the same place')
    unique.add(key)
  }
}
// A generic description attached to a gallery must never promote it to a recipe.
assert(!isRecipe({ post: true, id: 'unreviewed', steps: ['壁', '坂', '転がす'] }))
for (const [id, book] of Object.entries(photoBooks)) {
  const r = find(id)
  assert.equal(channel(r), 'Instagram')
  const n = book.captions.length
  assert(n >= 3)
  assert.equal(new Set(book.captions).size, n)
}
console.log('検索、手持ち判定、図解のパーツ配置とコースの接続を確認')

// A reference must be reachable from a real recipe even if it was added
// after the published URL baseline. Reject stale links at the source.
for (const [id, links] of Object.entries(examples)) {
  assert(isRecipe(find(id)), id)
  assert.deepEqual(
    examplesFor(find(id)).map((r) => r.id),
    links,
    id,
  )
}
const reachable = new Set(recipes.flatMap(examplesFor))
for (const post of posts) {
  assert(isRecipe(post) ? recipes.includes(post) : reachable.has(post), post.id)
  for (const [, author, url] of post.sources) {
    assert(author && new URL(url).protocol === 'https:', post.id)
  }
}
