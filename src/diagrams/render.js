import { part } from './parts.js'
import { avg, mix, projectModel } from './projection.js'

export { avg }
export const colors = {
  r: ['ff9979', 'ff3c44', 'c91339'],
  p: ['ffb7da', 'fc539d', 'cb1864'],
  o: ['ffcc4b', 'ff8820', 'e75309'],
  y: ['fff772', 'ffce14', 'ed8c00'],
  g: ['c9f887', '69da51', '1aa344'],
  t: ['87fbdc', '15d3bd', '009185'],
  b: ['87eaff', '16b8fa', '006cce'],
  i: ['9bbfff', '497dfa', '2449c6'],
  v: ['dcb5ff', 'a66af2', '6a31bb'],
}
export const defs =
  '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  Object.entries(colors)
    .map(
      ([k, [a, b, c]]) =>
        `<linearGradient id="${k}" x2=".75" y2="1"><stop stop-color="#${a}"/><stop offset=".52" stop-color="#${b}"/><stop offset="1" stop-color="#${a}"/></linearGradient><linearGradient id="rim${k}" x2=".2" y2="1"><stop stop-color="#${b}"/><stop offset=".5" stop-color="#${c}"/><stop offset="1" stop-color="#${b}"/></linearGradient>`,
    )
    .join('') +
  '<filter id="fog" x="-40%" y="-200%" width="180%" height="500%"><feGaussianBlur stdDeviation="4"/></filter></defs></svg>'
export const xy = (p) => p.map((n) => +n.toFixed(2)).join(',')
function tile(ps, k, w) {
  const center = avg(ps),
    path = (q) => 'M' + q.map(xy).join('L') + 'Z',
    d = path(ps),
    dark = '#' + colors[k][2],
    light = '#' + colors[k][0]
  const edge = (width, color, alpha = 1, extra = '') =>
    `<path d="${d}" stroke="${color}" stroke-width="${width * w}" opacity="${alpha}" ${extra}/>`
  let out =
    `<g fill="none" stroke-linejoin="round" stroke-linecap="round">` +
    edge(0.087, dark, 0.94, `transform="translate(0 ${w * 0.04})" fill="${dark}" fill-opacity=".17"`) +
    `<path d="${d}" fill="url(#${k})" opacity=".78"/>`
  ps.forEach((p, j) => {
    const q = ps[(j + 1) % ps.length]
    out += `<path d="M${xy(p)}L${xy(center)}L${xy(q)}" fill="${j % 2 ? '#fff' : dark}" opacity=".14"/><path d="M${xy(p)}L${xy(center)}" stroke="${dark}" opacity=".32" stroke-width="${w * 0.014}"/><path d="M${xy(p)}L${xy(center)}" transform="translate(0 ${w * 0.01})" stroke="white" opacity=".62" stroke-width="${w * 0.009}"/>`
  })
  out +=
    edge(0.096, dark, 0.88) +
    edge(0.076, 'url(#rim' + k + ')') +
    edge(0.045, light, 0.55) +
    edge(0.014, 'white', 0.87, `transform="translate(0 ${-w * 0.025})"`)
  ps.forEach((p, j) => {
    let q = ps[(j + 1) % ps.length]
    for (let a of [0.14, 0.59]) {
      let l = 'M' + xy(mix(p, q, a)) + 'L' + xy(mix(p, q, a + 0.26))
      out += `<path d="${l}" stroke="${dark}" stroke-width="${w * 0.045}" opacity=".9"/><path d="${l}" stroke="white" opacity=".53" stroke-width="${w * 0.011}" transform="translate(0 ${-w * 0.009})"/>`
    }
    out += `<circle cx="${p[0]}" cy="${p[1]}" r="${w * 0.029}" fill="${dark}"/><circle cx="${p[0]}" cy="${p[1] - w * 0.009}" r="${w * 0.014}" fill="white" opacity=".85"/>`
  })
  return out + '</g>'
}
const trackParts = new Set([
  part.opening,
  part.ball,
  part.straight,
  part.slope,
  part.bowl,
  part.bend,
  part.longStraight,
])
function trackPart(f, ps, m, scale, key) {
  if (f.type === part.bowl) {
    const rim = ps.map(xy).join(' '),
      drain = ps.map((p) => xy(mix(m, p, 0.25))).join(' ')
    return `<polygon points="${rim}" fill="#abecff" fill-opacity=".7" stroke="#3890b2" stroke-width="${scale * 0.05}"/><polygon points="${drain}" fill="#ffffff" stroke="#3890b2" stroke-width="${scale * 0.035}"/>`
  }
  const [start, end] = ps
  if (f.type === part.opening) {
    const u = mix(ps[0], ps[1], 0.5),
      v = mix(ps[1], ps[2], 0.5)
    const ring = Array.from({ length: 40 }, (_, j) =>
      m.map(
        (n, i) =>
          n + 0.52 * ((u[i] - n) * Math.cos((j * Math.PI) / 20) + (v[i] - n) * Math.sin((j * Math.PI) / 20)),
      ),
    )
    const path = 'M' + ring.map(xy).join('L') + 'Z'
    return `<g><clipPath id="${key}"><path clip-rule="evenodd" d="M-1 -1H281V181H-1Z ${path}"/></clipPath><g clip-path="url(#${key})">${tile(
      ps.map((p) => mix(p, m, 0.087)),
      f.color,
      scale,
    )}</g><path d="${path}" stroke="#${colors[f.color][2]}" stroke-width="${0.038 * scale}" fill="none"/></g>`
  }
  if (f.type === part.ball)
    return `<g><circle cx="${m[0]}" cy="${m[1]}" r="${scale * 0.2}" fill="url(#rimr)"/><circle cx="${m[0] - 0.06 * scale}" cy="${m[1] - 0.09 * scale}" r="${scale * 0.052}" fill="#fff"/></g>`
  const [a, b] = start,
    [x, y] = end
  const d =
    f.type === part.bend
      ? `M${a} ${b} C${xy(ps[2])} ${xy(ps[3])} ${x} ${y}`
      : `M${a} ${b} C${a + (x - a) * 0.42} ${b + (x - a) * 0.04} ${x - (x - a) * 0.42} ${y - (x - a) * 0.04} ${x} ${y}`
  return `<g fill="none"><path d="${d}" stroke="#3a98c1" stroke-width="${0.32 * scale}" opacity=".9"/><path d="${d}" stroke="#d1f5ff" stroke-width="${0.26 * scale}"/><path d="${d}" stroke="#fff" stroke-width="${0.055 * scale}" transform="translate(0 ${-0.08 * scale})"/><path d="${d}" stroke="#6bc9e2" stroke-width="${0.055 * scale}" transform="translate(0 ${0.07 * scale})"/></g>`
}
export function renderScene(id, model, stage = 99, turn = 0) {
  const { visible, scale, width, base, toScreen } = projectModel(model, stage, turn)
  const shadow =
    stage === 99
      ? `<ellipse cx="142" cy="${base + 2}" rx="${width * scale * 0.54}" ry="6" filter="url(#fog)" fill="#613b28" opacity=".18"/>`
      : ''
  const draw = (f) => {
    const ps = f.screen,
      m = avg(ps)
    if (f.type === part.base) {
      const grid = (a, b) => 'M' + xy(toScreen(a)) + 'L' + xy(toScreen(b))
      let d = ''
      for (let x = 1; x < 5; x++) d += grid([x, 0, -4], [x, 0, 0])
      for (let z = -3; z < 0; z++) d += grid([0, 0, z], [5, 0, z])
      return `<polygon points="${ps.map(xy).join(' ')}" fill="#e5eef8" stroke="#829bb5" stroke-width="1.4"/><path d="${d}" fill="none" stroke="#aabed4" stroke-width=".6"/>`
    }
    if (trackParts.has(f.type)) return trackPart(f, ps, m, scale, 'opening-' + id + '-' + f.index)
    return tile(
      ps.map((p) => mix(p, m, 0.087)),
      f.color,
      scale,
    )
  }
  // Group the earlier pieces so even a stack of walls stays translucent.
  if (stage > 1 && stage <= model.step) {
    const earlier = visible
      .filter((f) => f.step < stage)
      .map(draw)
      .join('')
    const added = visible
      .filter((f) => f.step === stage)
      .map(draw)
      .join('')
    return '<g opacity=".45">' + earlier + '</g>' + added
  }
  return shadow + visible.map(draw).join('')
}
