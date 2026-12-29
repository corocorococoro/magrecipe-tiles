import { models, parts, slopeSet } from './diagrams/index.js'

export function normalizeStock(savedStock) {
  return Array.isArray(savedStock) &&
    savedStock.length >= 16 &&
    savedStock.every((n) => Number.isInteger(n) && n >= 0 && n <= 9999)
    ? parts.map((_, i) => savedStock[i] ?? 0)
    : [...slopeSet]
}
// The count of interchangeable panels is bounded by actual wall positions.
// Flat designs are displayed upright, so their drawing coordinates alone
// cannot tell us whether an opening would spoil the design.
const solidWalls = new Set(['gem', 'box', 'domino', 'pinball', 'drop', 'golf'])
function needsSolidSquare(r, face) {
  if (face.type !== 0) return false
  if (r.flat || solidWalls.has(r.id)) return true
  const [a, b, c] = face.ps
  // A vertical plane has zero area when projected onto the ground.
  return Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) > 1e-6
}
function solidCount(r, step = 0) {
  return models[r.id].faces.filter((f) => (!step || step === f.step) && needsSolidSquare(r, f)).length
}
function available(r, i, stock) {
  if (i !== 0) return stock[i]
  const walls = r.counts[0] - solidCount(r)
  const alternate = stock[9] + stock[10] + Math.max(0, stock[4] - r.counts[4])
  return stock[0] + Math.min(walls, alternate)
}
const fit = (r, stock) => !r.post && r.counts.every((n, i) => n <= available(r, i, stock))
export { available, fit, solidCount }
