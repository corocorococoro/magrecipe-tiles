import { colors, parts } from '../diagrams/index.js'
import { solidCount, fit } from '../inventory.js'
const unit = (i) => ([5, 13].includes(i) ? '個' : [6, 7, 14, 15, 16].includes(i) ? '本' : '枚')
const partName = (r, i) => (i === 0 ? '正方形（7.5cm）' : parts[i])
function allocation(r, step, stock) {
  if (r.counts[0] <= stock[0]) return ''
  const solid = solidCount(r, step)
  if (step) return solid ? `<p class="note">この工程では穴なしの正方形を${solid}枚使います。</p>` : ''
  if (solid > stock[0])
    return `<p class="note">正方形のうち${solid}枚は穴なしが必要です。穴なしがあと${solid - stock[0]}枚足りません。</p>`
  if (!fit(r, stock)) return ''
  const plain = stock[0],
    extra = r.counts[0] - plain
  const holes = Math.min(extra, stock[4] - r.counts[4])
  return `<p class="note">正方形${r.counts[0]}枚の内訳は、穴なし${plain}枚、丸穴${holes}枚、窓・枠${extra - holes}枚です。代用は壁だけにします。${solid ? '穴なしを先に' + solid + '枚取り分けてください。' : ''}${r.counts[4] ? '指定の丸穴は別に取っておきます。' : ''}</p>`
}
function piece(i) {
  if (i >= 4) {
    const paths = [
      'M2 2H20V20H2Z M5 11a6 6 0 1 0 12 0a6 6 0 1 0 -12 0',
      'M2 11a9 9 0 1 0 18 0a9 9 0 1 0 -18 0',
      'M4 7h14v8H4Z',
      'M1 4q10 0 10 6T21 16v5q-10 0-11-6T1 9Z',
      'M1 1h20v20H1Z',
      'M2 2h18v18H2Z M4 4h6v6H4Z M12 4h6v6h-6Z M4 12h6v6H4Z M12 12h6v6h-6Z',
      'M2 2h18v18H2Z M5 5h12v12H5Z',
      'M4 7h14v8H4Z',
      'M1 6h20v10H1Z',
      'M1 3h20L14 14v6H8v-6Z',
      'M1 15a10 10 0 0 1 20 0h-5a5 5 0 0 0-10 0Z',
      'M2 6q10 0 14 14h-6Q8 12 2 12Z',
      'M1 7h20v8H1Z',
      'M1 11 6 2H16L21 11 16 20H6Z',
    ]
    const k = 'yrbbvgvorbbbbr'[i - 4]
    return `<svg width="22" height="23" viewBox="0 0 22 23" aria-hidden="true"><path fill-rule="evenodd" d="${paths[i - 4]}" fill="url(#${k})" stroke="#${colors[k][2]}"/></svg>`
  }
  return `<svg width="22" height="23" viewBox="0 0 22 23" aria-hidden="true"><path d="${['M2 3h18v18H2Z', 'M1 20 11 3 21 20Z', 'M5 22 11 1 17 22Z', 'M2 2V21H21Z'][i]}" fill="url(#${'bryg'[i]})" stroke="#${colors['bryg'[i]][2]}" stroke-width="1.6" stroke-linejoin="round"/></svg>`
}
export { unit, partName, allocation, piece }
