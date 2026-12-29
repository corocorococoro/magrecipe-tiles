import { part } from '../parts.js'
// Build each track with its two end panels as a unit before seating it
// against the walls. No step requires removing an earlier supporting wall.
function course({ sloped, lanes }) {
  return ({ add, wall, next }) => {
    const length = sloped ? 2 : 1,
      high = sloped ? 1 : 0
    const panel = (x, y, z, c) =>
      add(
        c,
        [
          [x, y, z],
          [x, y, z + 1],
          [x, y + 1, z + 1],
          [x, y + 1, z],
        ],
        part.opening,
      )
    const lane = (i) => i * 1.85
    for (let i = lanes - 1; i >= 0; i--) {
      const z = lane(i)
      if (sloped) {
        wall(0, 0, z, 't', true)
        wall(0, 0, z + 1, 'y')
        wall(1, 0, z + 1, 'g')
        next()
        wall(0, 1, z + 1, 'p')
        next()
      }
      panel(length, 0, z, 'b')
      panel(0, high, z, 'o')
      add(
        'b',
        [
          [0, high + 0.5, z + 0.5],
          [length, 0.5, z + 0.5],
        ],
        sloped ? part.slope : part.straight,
      )
      next()
      if (!sloped) {
        wall(0, 0, z + 1, 'y')
        next()
      }
    }
    for (let i = 0; i < lanes; i++) add('r', [[sloped ? 0.24 : 0.25, high + 0.52, lane(i) + 0.5]], part.ball)
  }
}

export default [
  {
    id: 'zigzag',
    title: '折り返し急行',
    cat: 7,
    level: 2,
    time: 18,
    bg: '#ddf5ff',
    words: 'スロープ Uターン ロング 玉の道 ジグザグ',
    steps: [
      '奥に正方形を横に2枚立て、右端に1枚を直角につないで手前に向けます。左端は出口用に空けます。',
      '奥の2枚の上に正方形を1枚ずつ重ねます。大人が上の段を支えます。',
      '18cmの坂の両端に丸穴パネルを付けます。溝を上にし、左を床に、右を右の壁にのせて、奥の壁につなぎます。',
      '左の丸穴の上に正方形を1枚立てます。右上から球を1個転がし、左下まで通るか確かめます。',
      '奥の壁を3段にします。左端に正方形を1枚足し、手前に向けます。右は折り返し用に空けます。',
      '奥の壁を4段にして大人が支えます。もう1本の坂に丸穴パネルを2枚付け、今度は右を3段目、左を4段目に置きます。',
      '右側で縦に並んだ2枚の穴を、外側からU字パーツでつなぎます。ぐらついたら球を入れず、上の段を外します。',
      '左下の出口に手を添えます。左上の入口から球を1個放し、右側で折り返すか見ます。',
    ],
    angle: 0.37,
    tilt: 0.23,
    assemble: ({ add, wall, next, ball }) => {
      const back = (y) => {
        for (let x = 0; x < 2; x++) wall(x, y, 1, 'tbyg'[y])
      }
      const side = (y) => wall(0, y, 0, 'v', true)
      const hole = (x, y) =>
        add(
          'o',
          [
            [x, y, 0],
            [x, y, 1],
            [x, y + 1, 1],
            [x, y + 1, 0],
          ],
          part.opening,
        )
      back(0)
      wall(2, 0, 0, 'v', true)
      next()
      back(1)
      next()
      hole(0, 0)
      hole(2, 1)
      add(
        'b',
        [
          [2, 1.5, 0.5],
          [0, 0.5, 0.5],
        ],
        part.slope,
      )
      next()
      side(1)
      next()
      back(2)
      side(2)
      next()
      back(3)
      hole(0, 3)
      hole(2, 2)
      add(
        'b',
        [
          [0, 3.5, 0.5],
          [2, 2.5, 0.5],
        ],
        part.slope,
      )
      next()
      add(
        'b',
        [
          [2, 2.5, 0.5],
          [2, 1.5, 0.5],
          [2.72, 2.5, 0.5],
          [2.72, 1.5, 0.5],
        ],
        part.bend,
      )
      next()
      ball(0.24, 3.51, 0.5)
    },
  },
  {
    id: 'golf',
    title: 'ころころゴルフ',
    cat: 7,
    level: 0,
    time: 5,
    bg: '#fff1cd',
    words: 'ゴール 玉転がし ボール ゲーム',
    steps: [
      '奥の正方形の両端に1枚ずつ、手前に向けて直角に壁を立てます。上から見てコの字にします。',
      '手前の開いた所に丸穴パネルを立てます。左右の壁を手前へ2枚ずつ延ばし、まっすぐな道にします。',
      '手前から指でそっとボールを転がします。左右の壁に触れずに黄色い板まで届いたら1点。穴は通さなくて大丈夫です。',
    ],
    photoVersion: 'game-golf',
    angle: 0.53,
    tilt: 0.66,
    assemble: ({ wall, hole, next, ball }) => {
      wall(0, 0, 3, 'o')
      for (const x of [0, 1]) wall(x, 0, 2, 'g', true)
      next()
      hole(0, 0, 'y', 2)
      for (let z = 0; z < 2; z++) for (const x of [0, 1]) wall(x, 0, z, 'tb'[z], true)
      next()
      ball(0.5, 0.2, -0.3)
    },
  },
  {
    id: 'drop',
    title: 'ねらって穴落とし',
    cat: 7,
    level: 1,
    time: 7,
    bg: '#fff0df',
    words: '玉入れ ボール落とし 的あて ゲーム',
    steps: [
      '正方形4枚を立て、四角い筒を1つ作ります。',
      '右側に3枚を足してもう1部屋。真ん中の壁は共用します。',
      '左右の筒の上に丸穴パネルを1枚ずつのせます。色の違う2つの的ができました。',
      'ボールを2個用意し、どちらの色に落とすか決めます。真上から1個ずつ、穴にそっと落とします。取り出すときは天井を外します。',
    ],
    photoVersion: 'game-return',
    angle: 0.42,
    tilt: 0.66,
    assemble: ({ wall, box, next, add, ball }) => {
      box(0, 0, 0, 'btyg')
      next()
      wall(1, 0, 0, 'p')
      wall(2, 0, 0, 'o', true)
      wall(1, 0, 1, 'v')
      next()
      for (let x = 0; x < 2; x++)
        add(
          x ? 'r' : 'y',
          [
            [x, 1, 0],
            [x + 1, 1, 0],
            [x + 1, 1, 1],
            [x, 1, 1],
          ],
          part.opening,
        )
      next()
      ball(0.5, 1.35, 0.5)
      ball(1.5, 1.35, 0.5)
    },
  },
  {
    id: 'pinball',
    title: 'ジグザグ迷路',
    cat: 7,
    level: 1,
    time: 9,
    bg: '#e3f6ef',
    words: 'ピンボール 玉の道 迷路 ゲーム',
    steps: [
      '奥に正方形を横に2枚立てます。両端に正方形を1枚ずつ手前に折って付けます。',
      '左右の壁を手前に3枚ずつ延ばします。大人が両側を支え、壁と壁の間を正方形2枚分に保ちます。',
      '手前から1枚目と2枚目の境目に、左から中央まで仕切りを立てます。もう1列奥では右から、その次はまた左から付けます。',
      '手前にボールを置き、指で少しずつ押して右、左、右の順に通します。何回で奥まで進めるかな？',
    ],
    photoVersion: 'game-pinball',
    angle: 0.42,
    tilt: 1.03,
    assemble: ({ wall, next, ball }) => {
      for (let x = 0; x < 2; x++) wall(x, 0, 4, 'o')
      for (let x of [0, 2]) wall(x, 0, 3, 'y', true)
      next()
      for (let x of [0, 2]) for (let z = 0; z < 3; z++) wall(x, 0, z, 'btg'[z], true)
      next()
      for (let z = 1; z <= 3; z++) wall((z + 1) % 2, 0, z, 'r')
      next()
      ball(1.5, 0.2, 0.25)
    },
  },
  {
    id: 'slide',
    title: 'ボールすべり台',
    cat: 7,
    level: 0,
    time: 5,
    bg: '#def5ee',
    words: 'スロープ 玉転がし 坂 ころころ すべりだい',
    steps: [
      '正方形2枚を横につないで奥の壁を作ります。左端にもう1枚、手前に向けて直角に立てます。',
      '奥の壁の左の板に、正方形を1枚重ねます。大人が上の板を支え、右端は開けておきます。',
      '18cmの坂の両端に丸穴パネルを取り付けます。溝を上に向け、右は床の上、左は左の壁の上に置きます。両端を奥の壁につなぎます。',
      '坂が外れないか大人が確認します。右の出口に手を添え、左上の穴から球を1個放します。止まったら外して、溝の向きを確かめます。',
    ],
    angle: 0.59,
    tilt: 0.42,
    assemble: course({ sloped: true, lanes: 1 }),
  },
  {
    id: 'roll',
    title: 'ミニころころ橋',
    cat: 7,
    level: 0,
    time: 3,
    bg: '#fff3d5',
    words: 'スロープ 玉転がし 橋 ボール',
    steps: [
      '丸穴パネルを2枚向かい合わせます。短い直線レールの溝を上にし、両端を穴に取り付けます。大人が穴の縁を押さえ、はまらないときは向きを確かめます。',
      '両側の板の下の辺を床につけます。奥側に正方形を立てて左右の板をつなぎ、上から見てコの字にします。',
      '出口に手を添えて、左の穴に球を置きます。平らな道なので、指でそっと押して右に送ります。',
    ],
    angle: 0.59,
    tilt: 0.42,
    assemble: course({ sloped: false, lanes: 1 }),
  },
  {
    id: 'race',
    title: 'ふたつの坂で競争',
    cat: 7,
    level: 1,
    time: 10,
    bg: '#e4f2ff',
    words: 'スロープ 玉転がし ボール レース すべりだい',
    steps: [
      '奥のコースから作ります。正方形2枚で横長の壁を作り、左端にもう1枚を直角に付けて手前に向けます。',
      '奥の壁の左半分だけに、正方形を1枚重ねます。大人が上の板を支えます。',
      '坂道の両端に丸穴パネルを付けます。溝を上にし、右の板を床に、左の板を左の壁にのせ、奥の壁につなぎます。',
      '手前に指が入るくらい間を空けます。横2枚の壁を立て、左端に1枚を直角につなぎます。',
      '手前のコースも左側だけ壁をもう1段高くします。',
      'もう1本の坂道を丸穴パネル2枚につなぎます。先ほどと同じく右を低く置き、溝が上を向いていることを確かめます。',
      '両方の出口の先に丸めたタオルを置きます。まず1個ずつ通してみて、通ったら2人で左上から「せーの」で放します。',
    ],
    angle: 0.36,
    tilt: 0.79,
    assemble: course({ sloped: true, lanes: 2 }),
  },
]
