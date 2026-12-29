import { photoVersions } from '../diagrams/index.js'
import { find, isRecipe } from './library.js'
import { raceLabel, raceOrder } from './sources.js'

// Only link examples where the activity or the structure is shared.
export const examples = {
  'rail-arch': ['railway'],
  'rail-circle': ['railway'],
  'rail-hill': ['railway'],
  'bullet-train': ['railway'],
  vending: ['gacha'],
  'cup-catcher': ['gacha'],
  fourcars: ['carstart', 'slidecar', 'track-gate'],
  'course-board': ['track-gate', 'carstart'],
  infinite: ['roadplay', 'parkway'],
  'course-jump': ['slidecar', 'roadplay'],
  'race-hill': ['slidecar', 'coaster', 'track-bumpy'],
  'race-curve': ['railway', 'roadplay'],
  'race-tower': ['railway', 'carpark'],
  'course-bend': ['railway'],
  'track-parking': ['carpark', 'seepark', 'archpark'],
  parking: ['archpark', 'seepark', 'parkway'],
  tunnel: ['roadplay', 'parkway', 'railway'],
  'wheel-truck': ['track-car'],
  'steps-marbles': ['stairs', 'steps-tower'],
  slide: ['stairs', 'cross-run', 'coaster'],
  'colors-drop': ['zig-tower', 'clear-target'],
  bus: ['bigbus'],
  'wheel-ambulance': ['bigbus'],
  crane: ['gacha'],
  'game-return': ['game-golf', 'game-pinball', 'gacha'],
  golf: ['game-golf'],
  pinball: ['game-pinball'],
  ironing: ['game-pinball'],
  'pipe-rise': ['pipe-swirl', 'pipe-wall', 'pipe-sky'],
  'pipe-weave': ['pipe-maze', 'pipe-long', 'pipe-lottery'],
  zigzag: ['pipe-wall', 'pipe-long'],
  'light-tree': ['xmas'],
  arch: ['wheel', 'archpark'],
  tower: ['wheel'],
  'jewel-castle': ['wheel', 'castle-run', 'xmas'],
}

export const topics = [
  'rail-circle rail-arch rail-hill bullet-train',
  'washer kitchen ironing table',
  'vending cup-catcher crane pipe-lottery',
  'mail-van bus truck wheel-ambulance',
  'penguin game-return fish turtle',
  'red-window spin-puzzle board-game steady',
  'light-tree xmas star jewel-castle',
  'parking carpark parkway archpark seepark track-parking tunnel roadplay railway',
  'track-gate fourcars carstart course-board comparison course-flat',
  'track-bumpy course-flag course-jump course-flat stairs',
  'course-bend course-uturn race-curve track-parking',
  'wheel-truck wheel-ambulance truck track-car wheel-crane',
  'truckcrane wheel-crane crane truck',
  'wheel-heli rocket boat',
  'wheel-cart wheel-truck truck',
  'game-return game-golf game-pinball drop golf pinball steady',
  'game-pinball ironing steps-marbles pinball',
  'pipe-rise pipe-wall pipe-swirl zig-tower castle-run clear-target',
  'pipe-weave pipe-maze pipe-long pipe-lottery pipe-sky zigzag',
  'stairs steps-marbles steps-tower slide race roll cross-run',
  'clear-target colors-drop zig-tower steps-tower',
  'jewel-castle castle-run castle gate tower',
  'house room tent gate',
  'bus bigbus truck',
  'turtle fish elephant rabbit dino pet',
  'xmas star tulip heart flower gem',
  'ice icebar table kitchen popcorn',
  'gacha crane camera robot box domino',
  'coaster slidecar race-hill stairs zigzag',
  'wheel arch tower castle',
  'track-car bigbus bus wheel-ambulance',
].map((line) => line.split(' '))

// Examples are deliberate one-way links to works without instructions.
// Topics are symmetrical: any recipe in the same group can be suggested.
export function examplesFor(recipe) {
  return (examples[recipe.id] ?? []).map(find).filter((item) => item && !isRecipe(item))
}

export function relatedRecipes(recipe) {
  if (!isRecipe(recipe)) return []
  const ids = raceLabel(recipe) ? raceOrder : topics.filter((group) => group.includes(recipe.id)).flat()
  return [...new Set(ids)]
    .map(find)
    .filter((item) => item && isRecipe(item) && item.id !== recipe.id && item.id !== photoVersions[recipe.id])
    .slice(0, 3)
}
