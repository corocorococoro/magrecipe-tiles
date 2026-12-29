export default [
  {
    id: 'dino',
    title: 'とげとげ恐竜',
    cat: 3,
    level: 0,
    time: 6,
    bg: '#e4f8ed',
    words: 'きょうりゅう ステゴサウルス ダイナソー',
    steps: [
      '15cmの正方形の右に小さな正方形を縦に2枚並べ、横長の体を作ります。',
      '下の両端に足を1枚ずつ。右の下半分には丸穴を目にした顔をつなぎます。',
      '大きな正方形の左辺の下半分に細長い三角形を付け、尾にします。背中に正三角形3枚を並べます。',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ wall, tri, hole, panel, next }) => {
      panel(0, 1, 'g')
      wall(2, 1, 0, 't')
      wall(2, 2, 0, 'g')
      next()
      wall(0, 0, 0, 't')
      wall(2, 0, 0, 't')
      hole(3, 1, 'g')
      next()
      tri(0, 1.5, 't', 3, 2)
      for (let i = 0; i < 3; i++) tri(i + 0.5, 3, 'oyo'[i])
    },
  },
  {
    id: 'rabbit',
    title: '月うさぎ',
    cat: 3,
    level: 0,
    time: 4,
    bg: '#ffedf4',
    words: 'うさぎ 兎 どうぶつ',
    steps: [
      '大きい正方形を体にします。左辺の下半分に正三角形を付け、しっぽにします。',
      '体の上に丸穴の正方形を横に2枚並べます。上に細長い三角形の耳を付けます。',
      '両足を正方形で作り、体の左右に正三角形の手を付けます。',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ panel, tri, hole, wall, next }) => {
      panel(0, 1, 'p')
      tri(0, 1.5, 'v', 3)
      next()
      for (let i = 0; i < 2; i++) {
        hole(i, 3, 'p')
        tri(i + 0.5, 4, 'r', 0, 2)
      }
      next()
      wall(0, 0, 0, 'v')
      wall(1, 0, 0, 'v')
      tri(0, 2.5, 'r', 3)
      tri(2, 2.5, 'r', 1)
    },
  },
  {
    id: 'elephant',
    title: 'おさんぽゾウ',
    cat: 3,
    level: 0,
    time: 7,
    bg: '#efedff',
    words: 'ぞう 象 どうぶつ アフリカ',
    steps: [
      '大きな正方形の右に、正方形を縦に2枚並べて体を作ります。左右の足を1枚ずつ付けます。',
      '右上に丸穴を1枚足して目にします。目の左の正方形を耳に見立て、上に三角形を付けます。',
      '目の下から15cmの長方形を縦に下げます。鼻先に直角三角形、体の左に正三角形のしっぽを付けます。',
    ],
    inspiration: ['トイコレ！', 'ゾウ', 'https://ouchi-iku.com/toys/magbuild/#:~:text=ゾウ'],
    angle: 0,
    tilt: 0,
    assemble: ({ panel, wall, hole, tri, corner, next }) => {
      panel(0, 1, 'b')
      wall(2, 1, 0, 'b')
      wall(2, 2, 0, 'v')
      wall(0, 0, 0, 'i')
      wall(2, 0, 0, 'i')
      next()
      hole(3, 2, 'b')
      tri(2.5, 3, 'v')
      next()
      panel(3, 0, 't', 1, 2)
      corner(4, 1, 1, -1, 't')
      tri(0, 2.5, 'i', 3)
    },
  },
  {
    id: 'turtle',
    title: 'うみがめ',
    cat: 3,
    level: 1,
    time: 6,
    bg: '#e1f8ff',
    words: 'かめ 亀 海 どうぶつ',
    steps: [
      '正方形を縦2枚、横2枚に並べて甲羅を作ります。',
      '上の中央に正方形の頭を並べ、反対側の中央には正三角形のしっぽを置きます。磁石が合わないところは置くだけでOK。',
      '左右の上半分に細長い三角形を1枚ずつ、下半分には正三角形を1枚ずつ付けてひれにします。',
    ],
    inspiration: [
      'ボーネルンド（マグ・フォーマー）',
      'カメの作り方',
      'https://www.bornelund.co.jp/roppongi/blog/1669/#kame',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ wall, tri, next }) => {
      for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) wall(x, y, 0, x === y ? 't' : 'g')
      next()
      wall(0.5, 2, 0, 'g')
      tri(1, 0, 't', 2)
      next()
      for (let x of [0, 2]) {
        tri(x, 1.5, 'b', x ? 1 : 3, 2)
        tri(x, 0.5, 't', x ? 1 : 3)
      }
    },
  },
  {
    id: 'butterfly',
    title: 'にじ色ちょうちょ',
    cat: 3,
    level: 0,
    time: 5,
    bg: '#f6ecff',
    words: '蝶 ちょう 蝶々 虫',
    steps: [
      '机に正方形2枚を縦に並べ、ちょうちょの体を作ります。',
      '上の正方形の左右に、正方形を1枚ずつ足し、その上に正三角形を付けます。',
      '下の段も左右に正方形を足して、正三角形の先を下に向けて付けます。',
      '上の羽の外側に正三角形を1枚ずつ付けます。左右を同じ色にするときれいです。',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ wall, next, tri }) => {
      wall(0, 0, 0, 'o')
      wall(0, 1, 0, 'y')
      next()
      for (let x of [-1, 1]) {
        wall(x, 1, 0, 'p')
        tri(x + 0.5, 2, 'v')
      }
      next()
      for (let x of [-1, 1]) {
        wall(x, 0, 0, 'b')
        tri(x + 0.5, 0, 't', 2)
      }
      next()
      tri(-1, 1.5, 'r', 3)
      tri(2, 1.5, 'r', 1)
    },
  },
  {
    id: 'fish',
    title: 'おさかな',
    cat: 3,
    level: 0,
    time: 4,
    bg: '#e3f5ff',
    words: '魚 さかな サカナ',
    steps: [
      '正方形を横に2枚並べます。',
      '左に赤い正三角形で頭を、右に青い正三角形でしっぽを付けます。',
      '右の正方形の上下に正三角形を付けて、ヒレにします。',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ wall, next, tri }) => {
      wall(0, 0, 0, 'y')
      wall(1, 0, 0, 'o')
      next()
      tri(0, 0.5, 'r', 3)
      tri(2, 0.5, 'b', 1)
      next()
      tri(1.5, 1, 't')
      tri(1.5, 0, 't', 2)
    },
  },
]
