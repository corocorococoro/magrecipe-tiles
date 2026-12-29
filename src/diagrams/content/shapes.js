export default [
  {
    id: 'gem',
    title: '虹色の宝石',
    cat: 5,
    level: 2,
    time: 18,
    bg: '#eee9ff',
    words: 'ボール 多面体 斜方立方八面体 くす玉',
    steps: [
      '底の正方形のまわりに4枚の正方形を十字につなぎます。図は外側の4枚を起こしたところです。',
      '隣り合う2枚を少し持ち上げ、角のすき間に正三角形を1枚付けます。辺の真ん中を合わせ、残りの3か所もつないでお皿にします。',
      'お皿のふちに正方形を1枚ずつ立てます。隣の縦の辺も順につなぎ、8枚で一周します。',
      '下のお皿の正方形と同じ位置に、上にも正方形を付けます。1つおきに計4枚付け、内側に傾けます。大人が両側を支えます。',
      '空いている4つの辺に正三角形を1枚ずつ付けます。先を内側に向けて両隣の正方形とつなぎ、上に四角い穴を残します。',
      '正方形1枚を上の穴に合わせて閉じます。辺が合わないときは無理に押し込まないでください。下から支えて飾り、投げたり転がしたりしないでね。',
    ],
    inspiration: [
      'ボーネルンド（マグ・フォーマー）',
      'ボールの作り方',
      'https://www.bornelund.co.jp/roppongi/blog/1669/#ball',
    ],
    angle: 0.33,
    tilt: 0.43,
    assemble: ({ add, next }) => {
      const h = Math.SQRT1_2,
        d = 0.5 + h,
        ring = [
          [-0.5, -d],
          [0.5, -d],
          [d, -0.5],
          [d, 0.5],
          [0.5, d],
          [-0.5, d],
          [-d, 0.5],
          [-d, -0.5],
        ]
      const edge = (i, y) => [ring[i % 8][0], y, ring[i % 8][1]]
      const inner = (i, y) =>
        ring[i % 8]
          .map(Math.sign)
          .map((v) => v * 0.5)
          .flatMap((v, k) => (k ? [v] : [v, y]))
      const lid = (y) =>
        add(
          'y',
          [0, 1, 3, 5].map((i) => inner(i, y)),
        )
      function rim(y, z) {
        for (let i = 0; i < 8; i += 2) add('b', [edge(i, y), edge(i + 1, y), inner(i + 1, z), inner(i, z)])
        next()
        for (let i = 1; i < 8; i += 2) add('p', [edge(i, y), edge(i + 1, y), inner(i + 1, z)])
      }
      lid(-h)
      rim(0, -h)
      next()
      for (let i = 0; i < 8; i++) add('roygtbiv'[i], [edge(i, 0), edge(i + 1, 0), edge(i + 1, 1), edge(i, 1)])
      next()
      rim(1, 1 + h)
      next()
      lid(1 + h)
    },
  },
  {
    id: 'tulip',
    title: 'チューリップ',
    cat: 5,
    level: 0,
    time: 4,
    bg: '#fee8ef',
    words: '花 はな 春 ちゅーりっぷ',
    steps: [
      '15cmの長方形を縦に置きます。下半分の左右に直角三角形を付けます。直角の角は長方形の長い辺の真ん中に合わせます。',
      '茎の先に正方形を1枚。左右に直角三角形を並べ、上の辺を一直線にします。',
      '花の上に正三角形を3枚、山のように並べます。真ん中だけ違う色にしてみよう。',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ panel, corner, wall, next, tri }) => {
      panel(0, 0, 'g', 1, 2)
      corner(0, 1, -1, -1, 't')
      corner(1, 1, 1, -1, 't')
      next()
      wall(0, 2, 0, 'p')
      corner(0, 3, -1, -1, 'r')
      corner(1, 3, 1, -1, 'r')
      next()
      for (let i = -1; i < 2; i++) tri(i + 0.5, 3, i ? 'p' : 'r')
    },
  },
  {
    id: 'flower',
    title: 'お花のブーケ',
    cat: 5,
    level: 1,
    time: 7,
    bg: '#fff0da',
    words: '花屋さん おはな 春 フラワー',
    steps: [
      '正方形を1枚置き、上下左右の辺にそれぞれ正方形をつなぎます。',
      '上と左右の花びらの先に正三角形を付け、外側に開きます。',
      '下の花びらに15cmの長方形を縦につなぎ、茎の左右に直角三角形の葉を付けます。',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ wall, next, tri, corner, panel }) => {
      wall(0, 0, 0, 'y')
      wall(-1, 0, 0, 'p')
      wall(1, 0, 0, 'r')
      wall(0, 1, 0, 'r')
      wall(0, -1, 0, 'p')
      next()
      tri(0.5, 2, 'p')
      tri(-1, 0.5, 'r', 3)
      tri(2, 0.5, 'p', 1)
      next()
      panel(0, -3, 'g', 1, 2)
      corner(0, -2, -1, -1, 't')
      corner(1, -2, 1, -1, 't')
    },
  },
  {
    id: 'heart',
    title: 'ハートのお手紙',
    cat: 5,
    level: 0,
    time: 5,
    bg: '#ffe9ee',
    words: 'ハート こころ 風船',
    steps: [
      '正方形4枚を横一列に並べます。両端を同じ色に、真ん中の2枚も同じ色にすると左右対称になります。',
      '上に正三角形を4枚並べ、左の2枚の間と右の2枚の間に逆さの正三角形を足します。',
      '中央2枚の下に正方形を1枚ずつ。左右のすき間を直角三角形で埋めます。',
      'さらに下に直角三角形を2枚置き、直角の角を中央上で合わせてハートの先を作ります。',
    ],
    inspiration: [
      'ボーネルンド（マグ・フォーマー）',
      'ハートの作り方',
      'https://www.bornelund.co.jp/roppongi/blog/1669/#heart',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ wall, corner, next, add }) => {
      for (let x = 0; x < 4; x++) wall(x, 1, 0, 'prrp'[x])
      next()
      for (let x = 0; x < 4; x++)
        add('r', [
          [x, 2, 0],
          [x + 1, 2, 0],
          [x + 0.5, 2.866, 0],
        ])
      for (let x of [1, 3])
        add('p', [
          [x, 2, 0],
          [x - 0.5, 2.866, 0],
          [x + 0.5, 2.866, 0],
        ])
      next()
      wall(1, 0, 0, 'r')
      wall(2, 0, 0, 'r')
      corner(1, 1, -1, -1, 'p')
      corner(3, 1, 1, -1, 'p')
      next()
      corner(2, 0, -1, -1, 'r')
      corner(2, 0, 1, -1, 'p')
    },
  },
  {
    id: 'star',
    title: 'きらきら星',
    cat: 5,
    level: 1,
    time: 8,
    bg: '#fff5d7',
    words: 'ほし スター 花 はな',
    steps: [
      '正三角形3枚の頂点を中央に集め、半分の六角形を作ります。',
      'もう3枚を同じように並べ、すき間を埋めて六角形にします。',
      '外側の6辺に、正三角形を1枚ずつ外向きに付けます。',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ add, next }) => {
      let pt = (i, r = 1) => [r * Math.sin((i * Math.PI) / 3), r * Math.cos((i * Math.PI) / 3), 0]
      for (let i = 0; i < 6; i++) {
        if (i === 3) next()
        add('yoyoyo'[i], [[0, 0, 0], pt(i), pt(i + 1)])
      }
      next()
      for (let i = 0; i < 6; i++) add('rpbvgt'[i], [pt(i), pt(i + 1), pt(i + 0.5, Math.sqrt(3))])
    },
  },
]
