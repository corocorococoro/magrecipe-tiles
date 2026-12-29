// A compilation can be cited by several works. Keep its author, permalink
// and search aliases together. Each individual work supplies its own cue.
const kitwell = 'キットウェル公式'
const mimi = 'キットウェル公式 ・ みみさん'
const collections = {
  rail: {
    code: 'DULJ2QZiabJ',
    author: 'キットウェル公式 ・ @mimi_mama_kosodate',
    titles: ['無限プラレール3選', '電車3選 新幹線3選 プラレールのコース3選'],
  },
  races: {
    code: 'DQJpwwhCVh1',
    author: mimi,
    titles: ['無限カーレース4選', 'トミカ4選 ミニカー4選 カーレース4選 無限レース ４つのコース'],
  },
  courses: { code: 'DQtuuOxgVtS', author: mimi, titles: ['コースの走り比べ9選', 'トミカ9選'] },
  wheels: {
    code: 'Dgld3OVqaBl',
    author: mimi,
    titles: ['タイヤで乗り物5選', '乗り物の遊び方5選 マグビルド活用法5選'],
  },
  games: { code: 'DUYB3M3CStA', author: kitwell, titles: ['ボール遊び3選', 'ボールころがし3選'] },
  square: { code: 'Df9KuX7q_hB', author: kitwell, titles: ['スクエアの面白アイデア8選'] },
  colors: { code: 'Dgi8K0IyHRl', author: kitwell, titles: ['カラーズの面白アイデア6選'] },
  slopePlus: { code: 'DgTYC7CTJpt', author: kitwell, titles: ['カラーズスローププラスの面白アイデア8選'] },
  minicars: { code: 'DWNb_ZAk8Bu', author: '@theoliviatimes', titles: ['ミニカーのコース3選とおまけ'] },
}

export const sourceTitles = Object.fromEntries(
  Object.values(collections).map(({ code, titles }) => [code, titles]),
)
export const shortcuts = {
  races: collections.races.code,
  courses: collections.courses.code,
  wheels: collections.wheels.code,
  games: collections.games.code,
}

export function reel(name, cue) {
  const { author, code } = collections[name]
  return ['Instagram', author, `https://www.instagram.com/reel/${code}/`, cue]
}

export function coursePage(page) {
  const { author, code } = collections.courses
  return ['Instagram', author, `https://www.instagram.com/p/${code}/?img_index=${page}`, `投稿の${page}枚目`]
}
