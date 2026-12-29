import { part } from '../parts.js'
const bridgeSteps = [
  '正方形4枚を四角く囲んで、上下が開いた筒にします。もう1つ作って左右に並べます。',
  '2つの筒の内側の上の辺に、正方形を1枚水平に渡します。板の幅に合わせて筒の間隔を調整し、大人が下から支えます。',
  '橋の上に正方形を4枚立て、四角く囲みます。奥と横の板を先に直角につなぐと立てやすくなります。',
  '左右の筒の上に3枚ずつ壁を重ねます。橋の囲いの左右の板をそのまま塔の内側の壁に使います。',
]
function buildBridge({ box, next, floor, wall }) {
  box(0, 0, 0, 'tbgy')
  box(2, 0, 0, 'yogr')
  next()
  floor(1, 1, 0, 'v')
  next()
  box(1, 1, 0, 'pbot')
  next()
  for (const x of [0, 2]) {
    wall(x, 1, 0, 'y')
    wall(x, 1, 1, 't')
    wall(x ? 3 : 0, 1, 0, 'g', true)
  }
  next()
}

export default [
  {
    id: 'parking',
    title: '空色パーキング',
    cat: 1,
    level: 1,
    time: 10,
    bg: '#e4f2ff',
    words: '車 くるま 駐車場 ガレージ ミニカー',
    steps: [
      '正方形2枚を横につないで奥の壁にします。両端と中央に15cmの長方形を1枚ずつ、長い辺を床に付けて手前に伸ばします。',
      '大きな正方形を水平にのせて屋上にします。手前の入口から奥まで同じ幅に整えます。',
      '屋上の奥に正方形2枚を立てます。左右にも1枚ずつ壁を付け、屋上の駐車場を作ります。',
    ],
    angle: 0.54,
    tilt: 0.46,
    assemble: ({ add, wall, next }) => {
      for (let x = 0; x < 3; x++)
        add(
          'tbi'[x],
          [
            [x, 0, 0],
            [x, 0, 2],
            [x, 1, 2],
            [x, 1, 0],
          ],
          part.rectangle,
        )
      wall(0, 0, 2, 'g')
      wall(1, 0, 2, 'y')
      next()
      add(
        'b',
        [
          [0, 1, 0],
          [2, 1, 0],
          [2, 1, 2],
          [0, 1, 2],
        ],
        part.bigSquare,
      )
      next()
      wall(0, 1, 2, 'y')
      wall(1, 1, 2, 'o')
      wall(0, 1, 1, 'p', true)
      wall(2, 1, 1, 'p', true)
    },
  },
  {
    id: 'pet',
    title: 'ちびっこ動物園',
    cat: 1,
    level: 1,
    time: 10,
    bg: '#ebf7d9',
    words: '動物 どうぶつえん 牧場 ゲート',
    steps: [
      '正方形で横3枚、奥行き2枚の囲いを作ります。正面の真ん中だけ1枚分空けておきます。',
      '中央の通路の両側に、正方形を2枚ずつ立てて左右の部屋を区切ります。',
      '入口の両側の仕切りに正方形を1枚水平に渡し、左右の壁の上に正三角形を1枚ずつ立てます。どんな動物を入れるか考えてみよう。',
    ],
    angle: 0.33,
    tilt: 0.58,
    assemble: ({ wall, next, tri, floor }) => {
      for (let x = 0; x < 3; x++) wall(x, 0, 2, 'tgb'[x])
      for (let x of [0, 2]) wall(x, 0, 0, 'y')
      for (let x of [0, 3]) for (let z = 0; z < 2; z++) wall(x, 0, z, 'g', true)
      next()
      for (let x of [1, 2]) for (let z = 0; z < 2; z++) wall(x, 0, z, 'b', true)
      next()
      tri(0.5, 1, 'r')
      tri(2.5, 1, 'r')
      floor(1, 1, 0, 'o')
    },
  },
  {
    id: 'room',
    title: '屋根裏のおうち',
    cat: 1,
    level: 1,
    time: 10,
    bg: '#fff1d9',
    words: '家 お部屋 ドールハウス 屋根',
    steps: [
      '正方形を横に2枚立て、左右と真ん中に1枚ずつ直角につなぎ、2部屋を作ります。',
      '各部屋の天井に正方形を1枚ずつのせます。',
      '屋根は正方形2枚を山折りにして作ります。奥に正三角形をはめてから左の部屋にのせます。',
      '右側にも同じ屋根を作ります。正面を開けたまま、屋根裏に何を置くか想像してみよう。',
    ],
    angle: 0.49,
    tilt: 0.32,
    assemble: ({ wall, floor, add, next }) => {
      wall(0, 0, 1, 'o')
      wall(1, 0, 1, 'p')
      for (let x = 0; x < 3; x++) wall(x, 0, 0, 'bgt'[x], true)
      next()
      floor(0, 1, 0, 'y')
      floor(1, 1, 0, 'y')
      for (let i = 0; i < 2; i++) {
        next()
        for (let x of [i, i + 1])
          add(i ? 'v' : 'r', [
            [x, 1, 0],
            [x, 1, 1],
            [i + 0.5, 1.866, 1],
            [i + 0.5, 1.866, 0],
          ])
        add('y', [
          [i, 1, 1],
          [i + 1, 1, 1],
          [i + 0.5, 1.866, 1],
        ])
      }
    },
  },
  {
    id: 'arch',
    title: '虹のアーチ',
    cat: 1,
    level: 2,
    time: 13,
    bg: '#e6eeff',
    words: '橋 はし にじ レインボー',
    steps: [
      '正方形を横に2枚立て、両端にも正方形を直角につなぎます。手前が開いたコの字にします。',
      '左の壁と奥の壁に正方形を1枚渡します。下から支えたまま右にも1枚のせ、真ん中でつないで天井にします。',
      '正三角形を上向き、下向き、上向きにつなぎ、台形にします。天井の奥の辺に台形の長い辺を合わせて立てます。大人が支えます。',
      '手前の辺にも同じ台形を立てます。左右の斜めの辺の位置を奥の台形とそろえます。',
      '前後の台形の左の斜めの辺に正方形を渡します。右にも1枚付け、最後に頂上のすき間を正方形1枚で閉じます。',
    ],
    inspiration: ['めもりっぷ', '虹のアーチ', 'https://kidsss-edu.com/magbuild/#:~:text=虹のアーチ'],
    angle: 0.43,
    tilt: 0.26,
    assemble: ({ wall, floor, add, next }) => {
      for (let x of [0.5, 1.5]) wall(x, 0, 1, 'g')
      wall(0.5, 0, 0, 'b', true)
      wall(2.5, 0, 0, 'p', true)
      next()
      for (let x of [0.5, 1.5]) floor(x, 1, 0, 'y')
      next()
      const pts = [
        [0.5, 1],
        [1, 1.866],
        [1.5, 1],
        [2, 1.866],
        [2.5, 1],
      ]
      for (const z of [1, 0]) {
        if (!z) next()
        for (let i = 0; i < 3; i++)
          add(
            'ryv'[i],
            pts.slice(i, i + 3).map(([x, y]) => [x, y, z]),
          )
      }
      next()
      for (const [i, j, c] of [
        [0, 1, 'o'],
        [1, 3, 'r'],
        [3, 4, 'p'],
      ])
        add(c, [
          [...pts[i], 0],
          [...pts[j], 0],
          [...pts[j], 1],
          [...pts[i], 1],
        ])
    },
  },
  {
    id: 'house',
    title: '三角屋根のおうち',
    cat: 1,
    level: 0,
    time: 5,
    bg: '#fff0dd',
    words: '家 いえ サンカク やね お家 ハウス',
    steps: [
      '正方形を2枚立て、角を直角につないで、L字の壁を作ります。',
      '残りの正方形2枚で壁を閉じます。上から見て「口」の形になればOK。底は空けておきます。',
      '手前と奥の壁の上に正三角形を1枚ずつ立てます。先が真上を向くように大人が支えます。',
      '正方形2枚を山折りにつなぎ、三角形の斜めの辺にかぶせます。左右の壁の上の辺に屋根の下の辺を合わせます。',
    ],
    angle: 0.62,
    tilt: 0.33,
    assemble: ({ wall, next, add }) => {
      wall(0, 0, 0, 'y')
      wall(1, 0, 0, 'b', true)
      next()
      wall(0, 0, 1, 'g')
      wall(0, 0, 0, 'o', true)
      next()
      let h = 1 + Math.sqrt(0.75)
      for (let z of [0, 1])
        add('o', [
          [0, 1, z],
          [1, 1, z],
          [0.5, h, z],
        ])
      next()
      for (let x of [0, 1])
        add(x ? 'r' : 'p', [
          [x, 1, 0],
          [x, 1, 1],
          [0.5, h, 1],
          [0.5, h, 0],
        ])
    },
  },
  {
    id: 'gate',
    title: 'ふたごのお城',
    cat: 1,
    level: 1,
    time: 12,
    bg: '#e2f7ed',
    words: 'しろ お城 門 おしろ 塔',
    steps: [
      ...bridgeSteps,
      '細長い三角形4枚を、長い辺どうしでつなぎます。先端を集めて四角い屋根を作り、塔の上にのせます。反対側にも同じ屋根をのせます。',
    ],
    angle: 0.33,
    tilt: 0.25,
    assemble: (kit) => {
      buildBridge(kit)
      const { roof } = kit
      roof(0, 2, 0, 'rppr', true)
      roof(2, 2, 0, 'ivvb', true)
    },
  },
  {
    id: 'castle',
    title: 'にじいろのお城',
    cat: 1,
    level: 2,
    time: 20,
    bg: '#e2f7ed',
    words: 'しろ 虹 おしろ 城 キャッスル',
    steps: [
      ...bridgeSteps,
      '図を回転して奥を見ます。橋の真後ろに正方形3枚をコの字に立て、橋の下に向いた側は開けておきます。',
      '奥の塔も2段目を3枚で囲います。橋の奥の壁を塔の手前の壁として使い、同じ所に2枚重ねないようにします。',
      '奥の塔の上に、正方形4枚を四角く囲んだ筒をのせます。',
      '細長い三角形を長い辺で4枚つなぎ、先端を集めて屋根にします。大人が塔を支え、奥の一番高い所にのせます。',
      '同じ屋根をあと2つ作り、左右の塔に1つずつのせます。持ち運ばず、その場で飾ります。',
    ],
    angle: 0.51,
    tilt: 0.38,
    assemble: (kit) => {
      buildBridge(kit)
      const { box, next, roof, wall } = kit
      wall(1, 0, 2, 'y')
      wall(1, 0, 1, 'b', true)
      wall(2, 0, 1, 'g', true)
      next()
      wall(1, 1, 2, 'g')
      wall(1, 1, 1, 'b', true)
      wall(2, 1, 1, 'v', true)
      next()
      box(1, 2, 1, 'yoog')
      next()
      roof(1, 3, 1, 'rorr', true)
      next()
      roof(0, 2, 0, 'rppr', true)
      roof(2, 2, 0, 'ivvb', true)
    },
  },
  {
    id: 'tent',
    title: '森のテント',
    cat: 1,
    level: 0,
    time: 3,
    bg: '#e5f6e8',
    words: 'キャンプ もり 山',
    steps: [
      '正方形を1枚、床にします。',
      '正方形2枚を山折りにつなぎ、床の左右の辺に合わせます。',
      '奥の三角のすき間を正三角形1枚で閉じます。手前の入口は開けておきます。回転して奥の面を確かめます。',
    ],
    angle: 0.61,
    tilt: 0.3,
    assemble: ({ add, floor, next }) => {
      floor(0, 0, 0, 'y')
      next()
      for (let x of [0, 1])
        add(x ? 't' : 'b', [
          [x, 0, 0],
          [x, 0, 1],
          [0.5, 0.866, 1],
          [0.5, 0.866, 0],
        ])
      next()
      add('o', [
        [0, 0, 1],
        [1, 0, 1],
        [0.5, 0.866, 1],
      ])
    },
  },
  {
    id: 'tower',
    title: 'レインボータワー',
    cat: 1,
    level: 1,
    time: 10,
    bg: '#f5ecff',
    words: '虹 にじ 塔 ビル 高い',
    steps: [
      '正方形4枚を立てて四角い筒を作ります。',
      '色を変えて同じ筒を作り、角をそろえて上に重ねます。大人が下の段を支えます。',
      'さらに正方形4枚で筒を作り、3段目をのせます。',
      '最後の筒を重ね、正方形1枚でてっぺんにふたをします。',
    ],
    angle: 0.46,
    tilt: 0.32,
    assemble: ({ box, next, floor }) => {
      box(0, 0, 0, 'vibi')
      next()
      box(0, 1, 0, 'btbt')
      next()
      box(0, 2, 0, 'gytg')
      next()
      box(0, 3, 0, 'ropy')
      floor(0, 4, 0, 'p')
    },
  },
]
