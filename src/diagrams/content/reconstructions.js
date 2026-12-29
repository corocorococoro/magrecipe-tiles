import { part } from '../parts.js'
// Geometry inferred from finished photos. These are deliberately excluded
// from the parts-inventory calculator used for original designs.

// Endpoints coincide with the centres of the two openings. Curves have two
// additional Bezier controls. Supports and the outlet bowl are not track links.
function pipeParts(add) {
  const hole = (x, y, z, c, plane = 'front') => {
    const u = plane === 'side' ? [0, 0, 1] : [1, 0, 0],
      v = plane === 'floor' ? [0, 0, 1] : [0, 1, 0]
    const p = (a, b) => [x, y, z].map((n, i) => n + a * u[i] + b * v[i])
    add(c, [p(0, 0), p(1, 0), p(1, 1), p(0, 1)], part.opening)
  }
  const bowl = (x, z) =>
    add(
      't',
      Array.from({ length: 32 }, (_, i) => [
        x + 0.8 * Math.cos((i * Math.PI) / 16),
        0.27,
        z + 0.8 * Math.sin((i * Math.PI) / 16),
      ]),
      part.bowl,
    )
  const bend = (a, b, da, db = da) =>
    add('b', [a, b, a.map((n, i) => n + da[i]), b.map((n, i) => n + db[i])], part.bend)
  return { hole, bowl, bend }
}

export default [
  {
    id: 'track-parking',
    angle: -0.28,
    tilt: 0.45,
    assemble: ({ add, wall, floor, next }) => {
      const span = Math.sqrt(3)
      const bay = (x, y, color) => {
        wall(x, y, 0, color)
        wall(x, y, -1, color, true)
        wall(x + 1, y, -1, color, true)
      }
      const support = (x, y, color) =>
        add(
          color,
          [
            [x, y, -1],
            [x + 2, y, -1],
            [x + span, y + 1, -1],
          ],
          part.tallTriangle,
        )
      const incline = (x, y, color) => {
        for (const i of [0, 1]) {
          const low = x + (span * i) / 2,
            high = low + span / 2,
            h = y + i / 2
          add(color, [
            [low, h, 0],
            [high, h + 0.5, 0],
            [high, h + 0.5, -1],
            [low, h, -1],
          ])
        }
      }
      // The base is one continuous surface; its tile seams are only for orientation.
      add(
        'b',
        [
          [0, 0, -4],
          [5, 0, -4],
          [5, 0, 0],
          [0, 0, 0],
        ],
        part.base,
      )
      next()
      bay(0, 0, 'o')
      for (const x of [0, 1]) wall(x, 0, -2, 'o', true)
      next()
      floor(0, 1, -1, 'o')
      floor(0, 1, -2, 'o')
      next()
      bay(2, 0, 'y')
      floor(2, 1, -1, 'y')
      next()
      bay(2 + span, 0, 'r')
      floor(2 + span, 1, -1, 'r')
      next()
      bay(2 + span, 1, 'r')
      floor(2 + span, 2, -1, 'r')
      next()
      support(1, 1, 'p')
      next()
      incline(1, 1, 'p')
      next()
      support(1 + span, 2, 'o')
      next()
      incline(1 + span, 2, 'o')
      next()
      // On the far edge only, alternating upright and inverted triangles.
      for (let i = 0; i < 3; i++) {
        const x = 1 + (i * span) / 2,
          y = 1 + i * 0.5
        const a = [x, y, 0],
          b = [x + span / 2, y + 0.5, 0],
          c = [x, y + 1, 0],
          d = [x + span / 2, y + 1.5, 0]
        add(i === 2 ? 'b' : 'r', [a, b, c])
        add(i === 2 ? 'b' : 'g', [b, c, d])
      }
      next()
      wall(0, 1, 0, 'p')
      for (const z of [-1, -2]) wall(0, 1, z, 'p', true)
      next()
      for (const x of [0, 1])
        add(
          'o',
          [
            [x, 0, -2 - span],
            [x, 0, -span],
            [x, 1, -2],
          ],
          part.tallTriangle,
        )
      next()
      for (const i of [0, 1]) {
        const z = -2 - (i * span) / 2,
          h = 1 - i * 0.5
        add('o', [
          [0, h, z],
          [1, h, z],
          [1, h - 0.5, z - span / 2],
          [0, h - 0.5, z - span / 2],
        ])
      }
    },
  },
  {
    id: 'steady',
    angle: 0.39,
    tilt: 0.25,
    assemble: ({ wall, floor, next }) => {
      const colors = 'vbgyor'
      const row = (y) => {
        for (let x = 0; x < 6; x++) floor(x, y, 0, colors[x])
      }
      const outside = (y) => {
        for (let x = 0; x < 6; x++) wall(x, y, 1, colors[x])
        wall(0, y, 0, 'v', true)
        wall(6, y, 0, 'r', true)
      }
      const inside = (y, xs) => {
        for (const x of xs) wall(x, y, 0, colors[x], true)
      }
      row(0)
      next()
      outside(0)
      next()
      inside(0, [1, 3, 5])
      next()
      outside(1)
      next()
      inside(1, [1, 2, 3, 4, 5])
      next()
      outside(2)
      inside(2, [2, 4])
      next()
      row(3)
    },
  },
  {
    id: 'steps-marbles',
    angle: -0.33,
    tilt: 0.46,
    assemble: ({ wall, floor, next }) => {
      const colors = 'broygtiv'
      // The top sheet of each pile is one panel higher than the previous one.
      const layer = (y) => {
        for (let x = y; x < 8; x++) floor(x, y * 0.09, 0, colors[x])
      }
      layer(0)
      next()
      layer(1)
      next()
      layer(2)
      next()
      layer(3)
      layer(4)
      next()
      layer(5)
      layer(6)
      layer(7)
      next()
      for (let x = 0; x < 8; x++) for (const z of [0, 1]) wall(x, 0, z, colors[x])
      wall(0, 0, 0, 'b', true)
    },
  },
  {
    id: 'rail-hill',
    angle: -0.44,
    tilt: 0.44,
    assemble: ({ add, floor, wall, next }) => {
      const span = Math.sqrt(3),
        end = 2 * span + 1
      function base(x, d, c) {
        for (const z of [0, 1])
          add(
            c,
            [
              [x, 0, z],
              [x + 2 * d, 0, z],
              [x + d * span, 1, z],
            ],
            part.tallTriangle,
          )
      }
      function ramp(x, d, c) {
        for (const i of [0, 1]) {
          const a = x + (d * span * i) / 2,
            b = a + (d * span) / 2,
            y = i / 2
          add(c, [
            [a, y, 0],
            [b, y + 0.5, 0],
            [b, y + 0.5, 1],
            [a, y, 1],
          ])
        }
      }
      base(0, 1, 'g')
      next()
      ramp(0, 1, 'g')
      next()
      floor(span, 1, 0, 'v')
      next()
      base(end, -1, 'b')
      next()
      ramp(end, -1, 'b')
      next()
      for (const x of [-1, end]) {
        floor(x, 0, 0, 't')
        wall(x, 0, 1, x < 0 ? 'g' : 'b')
      }
      wall(span, 1, 1, 't')
      next()
      for (const d of [1, -1]) {
        const origin = d > 0 ? 0 : end,
          c = d > 0 ? 'g' : 'b'
        for (let i = 0; i < 2; i++) {
          const a = origin + (d * i * span) / 2,
            b = a + (d * span) / 2,
            h = i / 2
          const p = [a, h, 1],
            q = [b, h + 0.5, 1],
            r = [a, h + 1, 1],
            s = [b, h + 1.5, 1]
          add(c, [p, q, r])
          add(c, [q, r, s])
        }
      }
    },
  },
  {
    id: 'table',
    angle: 0.55,
    tilt: 0.56,
    assemble: ({ wall, box, floor, next }) => {
      box(1, 0, 1, 'vvvv')
      box(1, 1, 1, 'vvvv')
      next()
      for (const y of [0, 1]) for (const x of [1, 2]) for (const z of [0, 2]) wall(x, y, z, 'v', true)
      next()
      for (const y of [0, 1]) for (const z of [1, 2]) for (const x of [0, 2]) wall(x, y, z, 'v')
      for (let n = 0; n < 3; n++)
        for (const end of [0, 3]) {
          wall(n, 1, end, 'y')
          wall(end, 1, n, 'y', true)
        }
      next()
      for (const [x, z] of [
        [1, 1],
        [0, 1],
        [2, 1],
        [1, 0],
        [1, 2],
      ])
        floor(x, 2, z, 'y')
      next()
      for (const x of [0, 2]) for (const z of [0, 2]) floor(x, 2, z, 'y')
      next()
      const chair = (x, z, c) => {
        box(x, 0, z, c.repeat(4))
        floor(x, 1, z, c)
        wall(x + Number(x > 1), 1, z + Number(z > 1), c, x !== 1)
      }
      chair(1, -1.35, 'g')
      next()
      chair(1, 3.35, 'r')
      chair(-1.35, 1, 'o')
      chair(3.35, 1, 'b')
    },
  },
  {
    id: 'kitchen',
    angle: 0.33,
    tilt: 0.39,
    assemble: ({ floor, wall, next }) => {
      const shelf = (x, y, c) => {
        for (const i of [x, x + 1]) for (const z of [0, 1]) floor(i, y, z, c)
      }
      const cabinet = (x, y, c) => {
        for (const i of [0, 1]) {
          wall(x + i, y, 2, c)
          wall(x, y, i, c, true)
          if (x === 2) wall(4, y, i, c, true)
          else wall(i, y, 0, c)
        }
      }
      shelf(2, 0, 't')
      cabinet(2, 0, 'r')
      next()
      cabinet(0, 0, 'r')
      next()
      shelf(2, 1, 'g')
      next()
      for (const x of [0, 2]) cabinet(x, 1, 'o')
      next()
      for (const x of [0, 2]) shelf(x, 2, 'y')
      next()
      for (let x = 0; x < 4; x++) {
        wall(x, 2, 2, 'g')
        wall(x, 3, 2, 'y')
      }
      for (const x of [0, 4]) wall(x, 2, 1, 'g', true)
      next()
      const left = 4.42
      function fridge(y) {
        const c = y ? 'v' : 'b'
        for (const x of [left, left + 2]) wall(x, y, 1, c, true)
        for (const x of [left, left + 1]) {
          wall(x, y, 2, c)
          floor(x, y + 1, 1, 't')
          if (!y) wall(x, y, 1, c)
        }
      }
      fridge(0)
      next()
      fridge(1)
      next()
      fridge(2)
      fridge(3)
      next()
      for (let y = 1; y < 4; y++) for (const x of [left, left + 2]) wall(x, y, 0, 'b', true)
    },
  },
  {
    id: 'jewel-castle',
    angle: 0.08,
    tilt: 0.54,
    assemble: ({ add, next }) => {
      const delta = Math.PI / 12,
        radius = 0.5 / Math.sin(delta / 2),
        colors = 'tgttbiivvpprooyyoorrvibt'
      const point = (n, y, depth = 0) => {
        const a = (n - 6) * delta
        return [(radius - depth) * Math.sin(a), y, (radius - depth) * Math.cos(a)]
      }
      function rim(i) {
        const a = point(i, 0),
          b = point(i + 1, 0),
          c = colors[i]
        const shift = (p) => p.map((v, k) => v - point(i + 0.5, 0)[k] / radius)
        if (i % 2) add(c, [a, b, point(i + 0.5, 0, 1.9)], part.tallTriangle)
        else add(c, [a, b, shift(b), shift(a)])
      }
      for (let i = 0; i < 24; i++) {
        if (i === 6 || i === 12) next()
        rim(i)
      }
      const height = (i) => (i < 2 || i > 9 ? 4 : 5)
      for (let y = 0; y < 5; y++) {
        if (y < 3 || y === 4) next()
        for (let i = 0; i < 12; i++)
          if (y < height(i))
            add(colors[i], [point(i, y), point(i + 1, y), point(i + 1, y + 1), point(i, y + 1)])
      }
      next()
      for (let i = 0; i < 12; i++) {
        const h = height(i),
          long = [1, 3, 5, 6, 8, 10].includes(i)
        add(
          colors[i],
          [point(i, h), point(i + 1, h), point(i + 0.5, h + (long ? 1.72 : 0.866))],
          long ? 2 : 1,
        )
      }
      next()
      for (const [i, y] of [1, 2, 1, 2, 3, 4, 4, 3, 2, 1, 2, 1].entries()) {
        add(colors[i], [point(i, y), point(i + 1, y), point(i + 0.5, y, 0.9)])
      }
    },
  },
  {
    id: 'pipe-rise',
    angle: 0.32,
    tilt: 0.29,
    assemble: ({ add, next }) => {
      const { hole, bowl, bend } = pipeParts(add)
      function tower(y) {
        const c = 'orprvibtggb'[y]
        for (const x of [0, 1]) hole(x, y, 1, c)
        for (const x of [0, 2]) hole(x, y, 0, c, 'side')
      }
      const bridge = (y) =>
        add(
          'b',
          [
            [0, y + 0.5, 0.5],
            [2, y + 0.5, 0.5],
          ],
          part.longStraight,
        )
      function link(y) {
        const x = y % 2 ? 0 : 2
        bend([x, y + 0.5, 0.5], [x, y - 0.5, 0.5], [x ? 0.9 : -0.9, 0, 0])
      }
      tower(0)
      next()
      bridge(0)
      bowl(3.2, 0.5)
      add(
        'b',
        [
          [2, 0.5, 0.5],
          [2.64, 0.27, 0.5],
        ],
        part.straight,
      )
      next()
      tower(1)
      bridge(1)
      next()
      link(1)
      next()
      for (let y = 2; y <= 10; y++) {
        if (y % 2) next()
        tower(y)
        bridge(y)
        link(y)
      }
      next()
      hole(-1, 11, 0, 't', 'floor')
      bend([-0.5, 11, 0.5], [0, 10.5, 0.5], [0, -0.33, 0], [-0.33, 0, 0])
    },
  },
  {
    id: 'pipe-weave',
    angle: 0.53,
    tilt: 0.39,
    assemble: ({ add, next }) => {
      const { hole, bowl, bend } = pipeParts(add),
        cs = 'vbrgtyipo'
      const row = (y, a, b) => {
        for (let i = a; i < b; i++) hole(i, y, 0, cs[i])
      }
      const foot = (x, y, back = false) => hole(x, y, back ? 0 : -1, cs[x], 'floor')
      function support(x, height, back = false) {
        const z = back ? 0.5 : -0.5
        if (back) foot(x, 0, true)
        foot(x, height, back)
        add(
          'b',
          [
            [x + 0.5, 0, z],
            [x + 0.5, height, z],
          ],
          height === 2 ? 16 : 6,
        )
      }
      // Front curves descend one level. Rear U-turns run at constant height.
      const port = (x) => [x + 0.5, 4.5 - Math.ceil(x / 2), 0]
      const link = (x) => bend(port(x), port(x + 1), [0, 0, x % 2 ? 0.94 : -1.13])
      row(0, 0, 3)
      foot(0, 0)
      foot(2, 0)
      next()
      row(0, 3, 9)
      foot(4, 0)
      next()
      row(1, 0, 8)
      support(0, 2)
      support(1, 2, true)
      support(2, 2)
      support(3, 1, true)
      support(4, 1)
      next()
      row(2, 0, 6)
      next()
      row(3, 0, 4)
      next()
      row(4, 0, 2)
      next()
      link(7)
      bowl(8.5, -1.22)
      add('b', [port(8), [8.5, 0.27, -0.66]], part.straight)
      for (const i of [6, 4, 2, 0]) {
        next()
        link(i)
        if (i) link(i - 1)
      }
      next()
      foot(0, 5, true)
      next()
      bend([0.5, 5, 0.5], port(0), [0, -0.33, 0], [0, 0, 0.33])
    },
  },
]
