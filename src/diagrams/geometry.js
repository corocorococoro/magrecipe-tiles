import { part } from './parts.js'

// Geometry uses one 7.5 cm square as a unit. X points right, Y up, Z back.
// One model has its own step cursor. Calling next() affects only later faces.
export function createModel({ id, assemble, angle, tilt }) {
  const faces = []
  let step = 1
  const add = (color, ps, type = ps.length === 4 ? part.square : part.triangle) =>
    faces.push({ ps, color, type, step })
  const wall = (x, y, z, c, side = false) => {
    let a = x + Number(!side),
      b = z + Number(side)
    add(c, [
      [x, y, z],
      [a, y, b],
      [a, y + 1, b],
      [x, y + 1, z],
    ])
  }
  const floor = (x, y, z, c) =>
    add(c, [
      [x, y, z],
      [x + 1, y, z],
      [x + 1, y, z + 1],
      [x, y, z + 1],
    ])
  function box(x, y, z, cs) {
    wall(x, y, z, cs[0])
    wall(x + 1, y, z, cs[1], true)
    wall(x, y, z + 1, cs[2])
    wall(x, y, z, cs[3], true)
  }
  function roof(x, y, z, cs, tall = false) {
    let corners = [
      [x, y, z],
      [x + 1, y, z],
      [x + 1, y, z + 1],
      [x, y, z + 1],
    ]
    corners.forEach((p, i) =>
      add(
        cs[i],
        [p, corners[(i + 1) % 4], [x + 0.5, y + (tall ? 1.65 : Math.SQRT1_2), z + 0.5]],
        tall ? part.tallTriangle : part.triangle,
      ),
    )
  }
  function tri(x, y, c, dir = 0, type = part.triangle) {
    let h = type === part.triangle ? Math.sqrt(0.75) : type === part.tallTriangle ? 1.72 : 1
    let u = [0, 1, 0, -1][dir],
      v = [1, 0, -1, 0][dir],
      d = type === part.rightTriangle ? -0.5 : 0
    add(
      c,
      [
        [x - 0.5 * v, y + 0.5 * u, 0],
        [x + 0.5 * v, y - 0.5 * u, 0],
        [x + h * u + d * v, y + h * v - d * u, 0],
      ],
      type,
    )
  }

  function front(x, y, c, z = 0, w = 1, h = 1, type = part.square) {
    add(
      c,
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + h, z],
        [x, y + h, z],
      ],
      type,
    )
  }
  const hole = (x, y, c, z = 0) => front(x, y, c, z, 1, 1, part.opening)
  const panel = (x, y, c, w = 2, h = 2, z = 0) =>
    front(x, y, c, z, w, h, h * w === 4 ? part.bigSquare : part.rectangle)
  const corner = (x, y, dx, dy, c) =>
    add(
      c,
      [
        [x, y, 0],
        [x + dx, y, 0],
        [x, y + dy, 0],
      ],
      part.rightTriangle,
    )
  const ball = (x, y, z) => add('r', [[x, y, z]], part.ball)

  const next = () => {
    step++
  }
  assemble({ add, wall, floor, box, roof, tri, front, hole, panel, corner, ball, next })
  if (new Set(faces.map((f) => f.step)).size !== step) {
    throw new Error('Empty assembly step: ' + id)
  }
  return { faces, angle, tilt, step }
}
