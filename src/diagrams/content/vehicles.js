import { part } from '../parts.js'

export default [
  {
    id: 'bus',
    title: 'にじいろバス',
    cat: 2,
    level: 1,
    time: 10,
    bg: '#ffefd9',
    words: 'のりもの くるま 車 ばす',
    steps: [
      '2枚で直角の角を作り、奥の壁を横4枚分まで延ばします。反対の端も1枚手前に折ってコの字にします。',
      '手前を正方形4枚でつなぎ、上から見た形を細長い長方形にします。',
      '2段目は奥に丸穴パネルを4枚並べて窓にし、左右に正方形を1枚ずつ立てます。',
      '手前にも丸穴パネルを4枚並べます。前後の窓の位置をそろえましょう。',
      '15cmの長方形2枚を屋根にします。車輪は付けず、その場でバスごっこ。窓から見える景色を順番に言ってみよう。',
    ],
    photoVersion: 'bigbus',
    angle: 0.44,
    tilt: 0.29,
    assemble: ({ wall, hole, add, next }) => {
      for (let y = 0; y < 2; y++) {
        for (let z of [1, 0]) {
          for (let x = 0; x < 4; x++) y ? hole(x, 1, 'ytbp'[x], z) : wall(x, 0, z, 'o')
          if (z) for (let x of [0, 4]) wall(x, y, 0, y ? 'b' : 'r', true)
          next()
        }
      }
      for (let x of [0, 2])
        add(
          'r',
          [
            [x, 2, 0],
            [x + 2, 2, 0],
            [x + 2, 2, 1],
            [x, 2, 1],
          ],
          part.rectangle,
        )
    },
  },
  {
    id: 'truck',
    title: 'はたらくトラック',
    cat: 2,
    level: 1,
    time: 8,
    bg: '#e1f7f0',
    words: '車 くるま 貨物 はこぶ',
    steps: [
      '正方形3枚を横一列に並べ、床にします。左端に1枚を立て、奥にも1枚つなぎ、壁を直角にします。',
      '奥の壁を右へ2枚延ばします。右端に1枚立て、手前を3枚の板で閉じます。',
      '左から1枚目と2枚目の境目に壁を立て、運転席と荷台を分けます。',
      '左の1マスの上に、正面は丸穴の窓、残りの3辺には壁を立てます。正方形1枚でふたをします。',
      '正方形4枚を立て、四角い筒を荷物に見立てて横に置きます。荷台には筒より小さい軽いおもちゃを置きます。車輪のない飾りなので、床に置いたまま遊びます。',
    ],
    photoVersion: 'wheel-truck',
    angle: 0.48,
    tilt: 0.4,
    assemble: ({ floor, wall, hole, next, box }) => {
      for (let x = 0; x < 3; x++) floor(x, 0, 0, 'v')
      wall(0, 0, 0, 'y', true)
      wall(0, 0, 1, 'y')
      next()
      for (const x of [1, 2]) wall(x, 0, 1, 'b')
      wall(3, 0, 0, 'y', true)
      for (let x = 0; x < 3; x++) wall(x, 0, 0, x ? 'b' : 'y')
      next()
      wall(1, 0, 0, 't', true)
      next()
      hole(0, 1, 'o')
      wall(0, 1, 1, 'o')
      wall(0, 1, 0, 't', true)
      wall(1, 1, 0, 'y', true)
      floor(0, 2, 0, 'r')
      next()
      box(3.55, 0, 0, 'gtyb')
    },
  },
  {
    id: 'rocket',
    title: '宇宙ロケット',
    cat: 2,
    level: 1,
    time: 10,
    bg: '#e4f3ff',
    words: 'うちゅう ろけっと 飛行機',
    steps: [
      '正方形4枚を縦の辺でつないで輪にし、四角い筒にします。',
      '別の色の正方形4枚でもうひとつ筒を作り、下の筒の真上に重ねます。',
      '正面の下段の左右に、直角三角形を1枚ずつ広げます。直角が筒の足元に来るようにします。',
      '細長い三角形4枚を長い辺どうしでつなぎ、先を集めて屋根を作ります。筒の上にのせたら、手で飛ばさずに飾ります。',
    ],
    angle: 0.48,
    tilt: 0.21,
    assemble: ({ box, next, roof, add }) => {
      box(0, 0, 0, 'bity')
      next()
      box(0, 1, 0, 'yogp')
      next()
      for (let x of [0, 1])
        add(
          'r',
          [
            [x, 0, 0],
            [x, 1, 0],
            [3 * x - 1, 0, 0],
          ],
          part.rightTriangle,
        )
      next()
      roof(0, 2, 0, 'rpop', true)
    },
  },
  {
    id: 'boat',
    title: 'ヨット',
    cat: 2,
    level: 0,
    time: 4,
    bg: '#e8efff',
    words: '船 ふね よっと ボート',
    steps: [
      '正方形を横に2枚並べます。',
      '左右の外側に直角三角形を付けます。上の辺が一直線になるように並べます。',
      '正方形の上に直角三角形を1枚ずつ付け、中央で縦の辺を合わせて帆にします。',
    ],
    angle: 0,
    tilt: 0,
    assemble: ({ wall, add, next }) => {
      wall(0, 0, 0, 'b')
      wall(1, 0, 0, 'i')
      next()
      add(
        't',
        [
          [0, 0, 0],
          [0, 1, 0],
          [-1, 1, 0],
        ],
        part.rightTriangle,
      )
      add(
        'b',
        [
          [2, 0, 0],
          [2, 1, 0],
          [3, 1, 0],
        ],
        part.rightTriangle,
      )
      next()
      add(
        'r',
        [
          [0, 1, 0],
          [1, 1, 0],
          [1, 2, 0],
        ],
        part.rightTriangle,
      )
      add(
        'y',
        [
          [1, 1, 0],
          [1, 2, 0],
          [2, 1, 0],
        ],
        part.rightTriangle,
      )
    },
  },
]
