import { createModel } from './geometry.js'
import { parts } from './parts.js'
import { renderScene } from './render.js'
import buildings from './content/buildings.js'
import vehicles from './content/vehicles.js'
import animals from './content/animals.js'
import food from './content/food.js'
import shapes from './content/shapes.js'
import play from './content/play.js'
import tracks from './content/tracks.js'
import reconstructions from './content/reconstructions.js'

export { parts, cats, levels, presets, slopeSet } from './parts.js'
export { avg, xy, defs, colors } from './render.js'

// Maintain the established order on the shelf. Additions go at the end
// unless explicitly placed in this list.
const displayOrder = [
  'robot',
  'zigzag',
  'dino',
  'gem',
  'camera',
  'icebar',
  'bus',
  'tulip',
  'golf',
  'rabbit',
  'parking',
  'drop',
  'elephant',
  'domino',
  'flower',
  'truck',
  'pet',
  'heart',
  'crane',
  'room',
  'turtle',
  'arch',
  'pinball',
  'slide',
  'house',
  'rocket',
  'butterfly',
  'gate',
  'roll',
  'race',
  'castle',
  'ice',
  'tunnel',
  'star',
  'boat',
  'box',
  'fish',
  'tent',
  'tower',
]
const order = new Map(displayOrder.map((id, i) => [id, i]))
const rank = (record) => order.get(record.id) ?? displayOrder.length
const originals = [...buildings, ...vehicles, ...animals, ...food, ...shapes, ...play, ...tracks].sort(
  (a, b) => rank(a) - rank(b),
)

const definitions = [...originals, ...reconstructions]
export const models = Object.fromEntries(definitions.map((def) => [def.id, createModel(def)]))
if (Object.keys(models).length !== definitions.length) throw Error('Duplicate model ID')

function recipe({ id, title, cat, level, time, bg, words, steps }) {
  const { faces, tilt, step } = models[id]
  if (step !== steps.length) throw Error('Step count: ' + id)
  const counts = parts.map(() => 0)
  for (const face of faces) {
    if (!Number.isInteger(face.type) || face.type < 0 || face.type >= parts.length)
      throw Error('Unknown part: ' + id)
    counts[face.type]++
  }
  return { id, title, cat, level, time, bg, words, steps, flat: !tilt, total: faces.length, counts }
}
export const diagrams = originals.map(recipe)
export const inspirations = Object.fromEntries(
  originals.filter((r) => r.inspiration).map((r) => [r.id, r.inspiration]),
)
export const photoVersions = Object.fromEntries(
  originals.filter((r) => r.photoVersion).map((r) => [r.id, r.photoVersion]),
)

export function scene(id, stage, turn) {
  return renderScene(id, models[id], stage, turn)
}
export function diagram(id, stage, turn) {
  return `<svg class="model" aria-hidden="true" viewBox="0 0 280 180">${scene(id, stage, turn)}</svg>`
}
