import { cats, levels, parts, slopeSet } from '../diagrams/index.js'
import { fit } from '../inventory.js'
import { recipes, isRecipe, hasAssembly, hasPhotoSteps, photoBooks } from './library.js'
import {
  channels,
  normalize,
  channel,
  sourceFor,
  sourceTerms,
  selectedSource,
  sourcePosition,
  shortcuts,
} from './sources.js'

export const defaults = { format: '', medium: 0, max: 0, level: -1, shape: -1, kit: '' }
export const formats = {
  '': 'すべて',
  building: '写真で作る',
  guide: '図解で作る',
  fit: '手持ち枚数で絞る独自図解',
}
export const kits = ['ベーシック', 'スロープ', 'スクエア', 'カラーズ', 'カラーズスローププラス', '他社製品']

// Old subject names still resolve in searches and saved links.
export const oldQueries = {
  tomica: 'トミカ',
  buildings: 'たてもの',
  rides: 'のりもの',
  animals: 'いきもの',
  food: 'たべもの',
  shapes: 'かたち',
  play: 'あそび',
  balls: 'ボールころがし',
}
export const carWords = 'トミカ とみか ミニカー くるま 車'
export const isCar = (r) => r.cat === 8 || ['parking', 'tunnel'].includes(r.id)

// A build can support several kinds of play. Neither a brand nor a kit is a play style.
const pretendIds = new Set(
  'washer mail-van penguin bullet-train vending kitchen table camera box tent house room pet bus truck parking wheel-ambulance wheel-truck wheel-crane wheel-cart truckcrane'.split(
    ' ',
  ),
)
const challengeIds = new Set(
  'red-window board-game spin-puzzle cup-catcher steady crane domino golf drop pinball game-golf game-pinball game-return ironing race fourcars'.split(
    ' ',
  ),
)
export const activities = [
  ['', 'すべて', () => true],
  [
    'drive',
    '走らせる',
    (r) =>
      isCar(r) ||
      r.id.startsWith('wheel-') ||
      [
        'bus',
        'truck',
        'track-car',
        'bullet-train',
        'rail-circle',
        'rail-arch',
        'rail-hill',
        'mail-van',
      ].includes(r.id),
    'はしらせる レース',
  ],
  ['roll-ball', 'ころがす', (r) => r.cat === 7 || r.id === 'penguin', '転がす 玉ころがし'],
  [
    'build',
    '建てる',
    (r) =>
      r.cat === 1 ||
      [
        'rail-arch',
        'light-tree',
        'vending',
        'track-parking',
        'tunnel',
        'pipe-sky',
        'castle-run',
        'steps-tower',
        'zig-tower',
        'race-tower',
        'clear-target',
        'pipe-rise',
        'pipe-swirl',
      ].includes(r.id),
    'たてる',
  ],
  ['pretend', 'なりきる', (r) => r.cat === 4 || pretendIds.has(r.id), 'ごっこ おままごと'],
  [
    'make-shapes',
    'かたどる',
    (r) => [2, 3, 4, 5].includes(r.cat) || ['robot', 'camera', 'truckcrane'].includes(r.id),
    '形を作る かたち',
  ],
  ['challenge', 'うでだめし', (r) => challengeIds.has(r.id), 'ゲーム 腕試し きそう'],
]
export const hasCategory = (r, i) => activities[i][2](r)
export const activityTerms = (r) =>
  activities
    .slice(1)
    .filter(([, , test]) => test(r))
    .map(([, name, , terms]) => name + ' ' + terms)
    .join(' ')
export const aliases = [
  '',
  '家 おうち 建物',
  '乗り物',
  '生き物 動物 どうぶつ',
  '食べ物 料理',
  '形 飾り',
  'ごっこ おままごと 遊び',
  'ボール 玉転がし コロコロ ビー玉',
  '道路 車 くるま',
]

function searchableText(r) {
  const details = r.post
    ? [r.set, r.summary, r.info, r.caption, r.prepare?.join(' '), '写真 動画']
    : ['図解', levels[r.level], r.flat ? '平面' : '立体', ...parts.filter((_, i) => r.counts[i])]
  return normalize(
    [
      r.title,
      r.words,
      hasAssembly(r) ? '図解' : '',
      sourceTerms(r),
      channel(r),
      sourceFor(r)?.[1],
      cats[r.cat],
      activityTerms(r),
      aliases[r.cat],
      isCar(r) ? carWords : '',
      r.steps?.join(' '),
      ...details,
    ].join(' '),
  )
}
export const searchIndex = new Map(recipes.map((r) => [r.id, searchableText(r)]))

function matchesFormat(r, format, stock) {
  switch (format) {
    case 'fit':
      return fit(r, stock)
    case 'guide':
      return !r.post || hasAssembly(r)
    case 'photo':
      return r.post && isRecipe(r)
    case 'building':
      return hasPhotoSteps(r)
    case 'views':
      return photoBooks[r.id]?.mode === 'views'
    default:
      return true
  }
}

function matchesKit(r, kit) {
  if (!kit) return true
  if (!r.post) return false
  if (kit === '他社製品') return r.set.includes('媽媽友')
  // This product's name contains two other kit names.
  if (r.set === 'カラーズスローププラス') return kit === r.set
  return r.set.includes(kit)
}

function matches(r, terms, { filters, cat, favPage, favorites, stock }) {
  const { format, medium, level, shape, max, kit } = filters
  if (favPage && !favorites.has(r.id)) return false
  if (!hasCategory(r, cat)) return false
  if (medium && channel(r) !== channels[medium]) return false
  if (!matchesFormat(r, format, stock) || !matchesKit(r, kit)) return false
  if (r.post && (max || level >= 0 || shape >= 0)) return false
  if (level >= 0 && r.level !== level) return false
  if (shape >= 0 && Number(r.flat) !== shape) return false
  if (max && r.total > max) return false
  return terms.every((q) => searchIndex.get(r.id).includes(q))
}

export function selectRecipes({
  filters,
  cat = 0,
  favPage = false,
  favorites = new Set(),
  query = '',
  stock = slopeSet,
} = {}) {
  const selection = { filters: { ...defaults, ...filters }, cat, favPage, favorites, stock }
  const normalized = normalize(query.trim())
  const terms = normalized.split(/\s+/)
  const result = recipes.filter((r) => matches(r, terms, selection))
  const code = selectedSource(query.trim()) || (normalized === 'とみか' ? shortcuts.races : '')
  if (code) result.sort((a, b) => sourcePosition(a, code) - sourcePosition(b, code))
  return result
}
