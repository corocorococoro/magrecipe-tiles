import { part } from './parts.js'

export const avg = (ps) =>
  ps.reduce(
    (a, p) => a.map((v, i) => v + p[i] / ps.length),
    ps[0].map(() => 0),
  )
export const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f)

// The base goes behind every tile, and the ball belongs in front of the track.
// Within one group, draw more distant faces first.
function depthOrder(a, b) {
  return (
    Number(b.type === part.base) - Number(a.type === part.base) ||
    Number(a.type === part.ball) - Number(b.type === part.ball) ||
    a.depth - b.depth
  )
}

export function projectModel({ faces, angle, tilt }, stage, turn) {
  const azimuth = angle + turn,
    s = Math.sin(azimuth),
    c = Math.cos(azimuth),
    u = Math.sin(tilt),
    v = Math.cos(tilt)
  const project = ([x, y, z]) => [c * x + s * z, -v * y + u * (s * x - c * z), v * (s * x - c * z) + u * y]
  // Always fit the complete model, so playback never makes a piece jump.
  const projected = faces.map((face) => face.ps.map(project))
  const points = projected.flat()
  const bounds = (axis) => {
    const values = points.map((p) => p[axis])
    return [Math.min(...values), Math.max(...values)]
  }
  const [left, right] = bounds(0),
    [top, bottom] = bounds(1)
  const width = right - left,
    height = bottom - top
  const scale = Math.min(203 / (width + 0.1), 142 / (height + 0.1), 85)
  const place = ([x, y]) => [140 + (x - (left + right) / 2) * scale, 91 + (y - (top + bottom) / 2) * scale]
  const visible = []
  faces.forEach((face, index) => {
    if (face.step > stage) return
    const points = projected[index]
    visible.push({ ...face, index, depth: avg(points)[2], screen: points.map(place) })
  })
  visible.sort(depthOrder)
  return { visible, scale, width, base: place([0, bottom])[1], toScreen: (p) => place(project(p)) }
}
