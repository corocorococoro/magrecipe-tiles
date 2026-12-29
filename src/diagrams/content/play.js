import { part } from '../parts.js'

export default [
  {
    id: 'robot',
    title: 'ピカピカロボ',
    cat: 6,
    level: 1,
    time: 12,
    bg: '#e1f1ff',
    words: 'ロボット 人形 ビーム',
    steps: [
      '正方形4枚で四角い筒を作ります。右に3枚足し、真ん中の壁を共有した両脚にします。',
      '脚の上に同じ形をもう一段。正面の2枚を同じ色にすると、胸の装甲に見えます。',
      '頭は正面に丸穴を2枚並べて目にします。左右に1枚ずつ、奥に2枚の壁を立てます。真ん中に仕切りはつけません。',
      '頭の上を正方形2枚で閉じます。片側の壁と奥の壁に辺を合わせ、真ん中でつなぎます。',
      '胸の前の左右の角に正方形を1枚ずつ付けて腕にします。頭の手前の辺に正三角形を2枚立て、耳にします。腕が動いたら少し手前に折ります。',
    ],
    inspiration: ['トイコレ！', 'ロボット', 'https://ouchi-iku.com/toys/magbuild/#:~:text=ロボット'],
    angle: 0.32,
    tilt: 0.22,
    assemble: ({ wall, box, next, hole, floor, tri }) => {
      for (let y = 0; y < 2; y++) {
        box(0, y, 0, y ? 'ottb' : 'bitt')
        wall(1, y, 0, y ? 'o' : 'i')
        wall(2, y, 0, 't', true)
        wall(1, y, 1, 'b')
        next()
      }
      for (let x of [0, 1]) {
        hole(x, 2, 'y')
        wall(x, 2, 1, 'p')
        wall(x * 2, 2, 0, 'b', true)
      }
      next()
      for (const x of [0, 1]) floor(x, 3, 0, 'y')
      next()
      wall(-1, 1, 0, 'r')
      wall(2, 1, 0, 'r')
      tri(0.5, 3, 't')
      tri(1.5, 3, 't')
    },
  },
  {
    id: 'camera',
    title: 'のぞきカメラ',
    cat: 6,
    level: 0,
    time: 6,
    bg: '#e2f7f9',
    words: '写真 ごっこ レンズ',
    steps: [
      '正方形を横に3枚平らに置き、左右の端に壁を1枚ずつ立てます。',
      '手前の左右と奥の左右に正方形を1枚ずつ立てます。両端をコの字にし、手前と奥の真ん中は空けます。',
      '空いた2か所に丸穴パネルを立てます。前後の穴をまっすぐそろえます。',
      '上を3枚で閉じます。左の手前の辺に小さい長方形を横長に立てるとシャッターです。台に置いたまま、顔を板から離して穴をのぞきます。太陽は見ないでね。',
    ],
    inspiration: [
      'トイコレ！',
      'インスタ風カメラ',
      'https://ouchi-iku.com/toys/magbuild/#:~:text=インスタ風カメラ',
    ],
    angle: 0.35,
    tilt: 0.3,
    assemble: ({ floor, wall, hole, front, next }) => {
      for (let x = 0; x < 3; x++) floor(x, 0, 0, 'b')
      for (let x of [0, 3]) wall(x, 0, 0, 'i', true)
      next()
      for (let x of [0, 2]) for (let z of [0, 1]) wall(x, 0, z, 't')
      next()
      hole(1, 0, 'p')
      hole(1, 0, 'o', 1)
      next()
      for (let x = 0; x < 3; x++) floor(x, 1, 0, 'b')
      front(0, 1, 'r', 0, 1, 0.5, 11)
    },
  },
  {
    id: 'domino',
    title: 'にじのドミノ',
    cat: 6,
    level: 0,
    time: 4,
    bg: '#f3edff',
    words: '倒す どみの 色あそび',
    steps: [
      '平らな床にまず2枚、約4cm離して立てます。倒して次に届くか試し、磁石でくっついたら少し広げます。同じ間隔で4枚立て直します。',
      '次の4枚は、1枚ごとに少しずつ向きを変えます。前の板が次の板の中央に当たるようにします。',
      '残りの4枚も続けます。端を指で軽く倒して、最後まで色の波が届くか試します。',
    ],
    inspiration: [
      'めもりっぷ',
      '並べる・ドミノ倒し',
      'https://kidsss-edu.com/magbuild/#:~:text=並べる・ドミノ倒し',
    ],
    angle: 0.75,
    tilt: 0.54,
    assemble: ({ add, next }) => {
      let x = 0,
        z = 0
      for (let i = 0; i < 12; i++) {
        if (i === 4 || i === 8) next()
        const a = Math.sin(i * 0.56) * 0.6,
          s = Math.sin(a) / 2,
          c = Math.cos(a) / 2
        add('ropvibtgyorp'[i], [
          [x - s, 0, z + c],
          [x + s, 0, z - c],
          [x + s, 1, z - c],
          [x - s, 1, z + c],
        ])
        x += c * 1.18
        z += s * 1.18
      }
    },
  },
  {
    id: 'crane',
    title: '磁石クレーン',
    cat: 6,
    level: 0,
    time: 5,
    bg: '#f7eaff',
    words: 'ゲーム UFOキャッチャー 磁石 あそび',
    steps: [
      '正方形3枚を横につないで奥の壁にします。両端に1枚ずつ足し、手前に折ってコの字にします。',
      '正三角形3枚を少し離して横に並べます。拾いたい辺を手前に向け、囲いから少しはみ出すように置きます。',
      '15cmの長方形を1枚手で持ち、短い辺を景品の辺に近づけます。顔から離し、床のすぐ上で手前に運べたら成功！',
    ],
    angle: 0.35,
    tilt: 0.64,
    assemble: ({ wall, add, next }) => {
      for (let x = 0; x < 3; x++) wall(x, 0, 1, 'tby'[x])
      for (let x of [0, 3]) wall(x, 0, 0, 'o', true)
      next()
      for (let x = 0; x < 3; x++)
        add(
          'prb'[x],
          [
            [x * 1.18 - 0.18, 0, -0.48],
            [x * 1.18 + 0.82, 0, -0.48],
            [x * 1.18 + 0.32, 0, 0.386],
          ],
          part.triangle,
        )
      next()
      add(
        'v',
        [
          [1, 0.1, -0.48],
          [2, 0.1, -0.48],
          [2, 2.1, -0.48],
          [1, 2.1, -0.48],
        ],
        part.rectangle,
      )
    },
  },
  {
    id: 'tunnel',
    title: 'くるまのトンネル',
    cat: 6,
    level: 1,
    time: 8,
    bg: '#e2f6f7',
    words: '車 道 ミニカー ガレージ',
    steps: [
      '正方形を3枚横につなぎ、両端を直角に曲げます。真ん中の板が天井になる向きで置き、車が通るか試します。',
      '左右の壁を奥に1枚ずつ延ばします。天井にも1枚足して、両側の壁とつなぎます。',
      'もう一度、左右の壁と天井を1枚ずつ足します。上から見て天井がまっすぐ3枚並んだら、車を通してみよう。',
    ],
    angle: 0.8,
    tilt: 0.3,
    assemble: ({ wall, next, floor }) => {
      for (let z = 0; z < 3; z++) {
        if (z) next()
        wall(0, 0, z, 'poy'[z], true)
        wall(1, 0, z, 'tbi'[z], true)
        floor(0, 1, z, 'ygr'[z])
      }
    },
  },
  {
    id: 'box',
    title: 'たからばこ',
    cat: 6,
    level: 0,
    time: 3,
    bg: '#fff1da',
    words: '宝箱 はこ 箱 小物入れ',
    steps: [
      '正方形1枚を平らに置いて、底にします。',
      '奥と右の辺に正方形を立て、角をくっつけます。',
      '手前と左にも正方形を立てます。好きなおもちゃを入れてみよう。',
    ],
    angle: 0.64,
    tilt: 0.64,
    assemble: ({ floor, wall, next }) => {
      floor(0, 0, 0, 'y')
      next()
      wall(0, 0, 1, 'p')
      wall(1, 0, 0, 'b', true)
      next()
      wall(0, 0, 0, 't')
      wall(0, 0, 0, 'o', true)
    },
  },
]
