import { shortcuts, sourceTitles } from './collections.js'
import { inspirations } from '../diagrams/index.js'
import { posts, recipes } from './library.js'

// The stable index in channels is part of saved filter state.
export const channels = ['すべての出典', 'Instagram', 'YouTube', 'TikTok', 'ブログ', 'オリジナル']
export function sourceFor(r) {
  if (r.post) return r.sourceLink
  const blog = inspirations[r.id]
  return blog ? ['ブログ', ...blog] : null
}
export const channel = (r) => sourceFor(r)?.[0] || 'オリジナル'
export const sourceOptions = channels
  .map((name, i) => [i, name])
  .filter(([i, name]) => !i || recipes.some((r) => channel(r) === name))

export const normalize = (text) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
export { shortcuts, sourceTitles }
export const raceOrder = ['infinite', 'race-curve', 'race-hill', 'race-tower']
export const raceLabel = (r) =>
  raceOrder.includes(r.id) ? '第' + (raceOrder.indexOf(r.id) + 1) + 'コース' : ''
export const sourceCode = (url) => new URL(url).pathname.split('/').filter(Boolean).pop()

export function sourceTerms(r) {
  if (!r.post) return ''
  return r.sources
    .map(([, by, url]) => {
      const code = sourceCode(url)
      const extra =
        code === shortcuts.races ? raceLabel(r) + ' 無限カーレース みみさん @mimi_mama_kosodate' : ''
      return [by, code, ...(sourceTitles[code] || []), extra].join(' ')
    })
    .join(' ')
}

export function selectedSource(query) {
  const q = normalize(query).replace(/\s/g, '')
  if (!q) return ''
  if (q.includes('4選') || q === 'かーれーす') return shortcuts.races
  if (q.includes('9選')) return shortcuts.courses
  if (q.length < 4) return ''
  return Object.keys(sourceTitles).find((code) => normalize(sourceTitles[code][0]).includes(q)) || ''
}

// The same course may appear in two different posts. Put the source chosen
// by the search first, keeping the original citations intact.
export function orderedSources(r, query = '') {
  if (r.sources.length < 2) return r.sources
  const selected = selectedSource(query)
  const preferred = (source) => Number(sourceCode(source[2]) === selected)
  return [...r.sources].sort((a, b) => preferred(b) - preferred(a))
}
export function sourcePosition(r, code) {
  if (code === shortcuts.races) return raceOrder.includes(r.id) ? raceOrder.indexOf(r.id) : Infinity
  const url = r.sources?.find((source) => sourceCode(source[2]) === code)?.[2]
  if (!url) return Infinity
  return Number(new URL(url).searchParams.get('img_index')) || posts.indexOf(r)
}
