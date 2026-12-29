import { diagrams, models } from '../diagrams/index.js'
import { entries } from './entries.js'

// Derive the lookups used by the viewer and cards from a single work record.
// The catalog never mutates imported diagram or post data.
export const posts = entries.map(({ book, presentation, ...post }) => ({
  ...post,
  post: true,
  sourceLink: post.sources[0],
}))
export const photoBooks = Object.fromEntries(entries.filter((e) => e.book).map((e) => [e.id, e.book]))
export const covers = new Set(entries.filter((e) => e.presentation?.card).map((e) => e.id))
export const positions = Object.fromEntries(
  entries.filter((e) => e.presentation?.position !== undefined).map((e) => [e.id, e.presentation.position]),
)

export const allDiagrams = diagrams
const byId = new Map([...posts, ...allDiagrams].map((r) => [r.id, r]))
if (byId.size !== posts.length + allDiagrams.length) throw new Error('Duplicate work ID')
export const find = (id) => byId.get(id)

// Missing evidence always takes precedence. A gallery or a text summary
// is insufficient for a post to appear as a playable recipe.
export function recipeKind(r) {
  if (!r || r.missing) return 'reference'
  const book = photoBooks[r.id]
  if (book?.mode === 'steps' && book.captions.length) return 'photo'
  if (!r.steps?.length) return 'reference'
  if (!r.post) return 'diagram'
  return models[r.id]?.step === r.steps.length ? 'assembly' : 'reference'
}
export const hasAssembly = (r) => recipeKind(r) === 'assembly'
export const hasPhotoSteps = (r) => recipeKind(r) === 'photo'
export const isRecipe = (r) => recipeKind(r) !== 'reference'

// Editorial order for the first cards. Beyond these, alternate categories
// in order of first appearance without changing order within each category.
export const picks = [
  'penguin',
  'rail-arch',
  'kitchen',
  'fourcars',
  'red-window',
  'vending',
  'bullet-train',
  'washer',
  'race-curve',
  'cup-catcher',
  'steps-marbles',
  'board-game',
  'jewel-castle',
  'ironing',
  'wheel-truck',
  'table',
  'pipe-weave',
  'track-parking',
  'steady',
  'infinite',
  'popcorn',
  'colors-drop',
  'race-hill',
  'wheel-cart',
]
export function interleave(items) {
  const groups = new Map()
  for (const item of items) {
    if (!groups.has(item.cat)) groups.set(item.cat, [])
    groups.get(item.cat).push(item)
  }
  const result = []
  for (let row = 0; result.length < items.length; row++) {
    for (const group of groups.values()) if (row < group.length) result.push(group[row])
  }
  return result
}
const featured = new Set(picks)
const remaining = (items) => interleave(items.filter((r) => isRecipe(r) && !featured.has(r.id)))
export const recipes = [...picks.map(find).filter(isRecipe), ...remaining(posts), ...remaining(allDiagrams)]
