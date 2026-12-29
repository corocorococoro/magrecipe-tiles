import { part } from '../parts.js'

export default [
  {
    id: 'icebar',
    title: 'アイス屋さん',
    cat: 4,
    level: 1,
    time: 10,
    bg: '#ffe9f1',
    words: 'おみせ ごっこ アイスクリーム お店',
    steps: [
      '正方形2枚を横に立ててカウンターの前面に。左右の端と背面にも壁を付けます。',
      '15cmの長方形を水平にのせます。奥の辺に正三角形を2枚立てて看板にします。倒れるときは奥の壁に沿わせます。',
      'カウンターの手前に、細長い三角形2枚を寝かせます。とがった先を自分の方に向けます。',
      'それぞれに正方形を1枚ずつ付けます。いちごとソーダ、どちらにしますか？',
    ],
    angle: 0.28,
    tilt: 0.68,
    assemble: ({ wall, add, next }) => {
      for (let z = 0; z < 2; z++) for (let x = 0; x < 2; x++) wall(x, 0, z, 'pr'[x])
      for (let x of [0, 2]) wall(x, 0, 0, 'b', true)
      next()
      add(
        'y',
        [
          [0, 1, 0],
          [2, 1, 0],
          [2, 1, 1],
          [0, 1, 1],
        ],
        part.rectangle,
      )
      for (let x = 0; x < 2; x++)
        add('pb'[x], [
          [x, 1, 1],
          [x + 1, 1, 1],
          [x + 0.5, 1.866, 1],
        ])
      next()
      for (let x of [-0.2, 1.2])
        add(
          'o',
          [
            [x, 0, -1.25],
            [x + 1, 0, -1.25],
            [x + 0.5, 0, -2.97],
          ],
          part.tallTriangle,
        )
      next()
      for (let x of [-0.2, 1.2])
        add(x < 0 ? 'p' : 'b', [
          [x, 0, -1.25],
          [x + 1, 0, -1.25],
          [x + 1, 0, -0.25],
          [x, 0, -0.25],
        ])
    },
  },
  {
    id: 'ice',
    title: 'いちごアイス',
    cat: 4,
    level: 0,
    time: 3,
    bg: '#ffebee',
    words: 'アイスクリーム いちご ソフトクリーム',
    steps: [
      '細長い三角形を机に置きます。とがった先を手前に向けて、コーンにします。',
      '短い辺にピンクの正方形をつなぎます。',
      '正方形の左右と上に正三角形を付け、好きな味のアイスにします。',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ tri, next, wall }) => {
      tri(0.5, 0, 'o', 2, 2)
      next()
      wall(0, 0, 0, 'p')
      next()
      tri(0.5, 1, 'r')
      tri(0, 0.5, 'p', 3)
      tri(1, 0.5, 'p', 1)
    },
  },
]
