import { scene, defs } from '../diagrams/index.js'

export function thumbnailURL(post) {
  if (post.sourceLink[0] === 'YouTube') {
    const videoId = new URL(post.sourceLink[2]).searchParams.get('v')
    return 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg'
  }
  return 'thumbs/' + post.id + '.jpg'
}
export const photo = (r, suffix = '') => thumbnailURL({ id: r.id + suffix, sourceLink: r.sourceLink })

// A filtered list or a saved link may need only a few diagrams. Generate
// their SVG once, on demand, without holding DOM nodes in the catalog.
const drawings = new Map()
const gradients = defs.slice(defs.indexOf('<defs>'), defs.indexOf('</svg>'))
export function pictureFor(id) {
  if (!drawings.has(id)) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180">' + gradients + scene(id) + '</svg>'
    drawings.set(id, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))
  }
  return drawings.get(id)
}
