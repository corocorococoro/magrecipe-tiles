import { $, dialog, icon } from '../ui.js'
import { diagram, levels, models, parts } from '../diagrams/index.js'
import { available } from '../inventory.js'
import { allocation, partName, piece, unit } from '../ui/parts.js'
import { stepHint, turnButton } from './controls.js'

export function panelCounts(recipe, step = 0) {
  const counts = parts.map(() => 0)
  for (const face of models[recipe.id].faces) {
    if (face.type >= 0 && (!step || face.step === step)) counts[face.type]++
  }
  return counts
}

function needs(recipe, step, stock) {
  const counts = step ? panelCounts(recipe, step) : recipe.counts
  const items = counts.map((count, i) => {
    if (!count) return ''
    const short = step ? 0 : count - available(recipe, i, stock)
    const shortage = short > 0 ? `<b>あと${short}${unit(i)}</b>` : ''
    return `<span>${piece(i)}${partName(recipe, i)} × ${count}${shortage}</span>`
  })
  return `<div class="needs">${items.join('')}</div>${allocation(recipe, step, stock)}`
}

function instructions(recipe, step, stock) {
  if (step)
    return `<h3>ステップ ${step} / ${recipe.steps.length}</h3>
    <span class="stepHint">${stepHint}</span><p>${recipe.steps[step - 1]}</p>
    ${needs(recipe, step, stock)}`
  return `<div class="meta"><span>${icon('time')}約${recipe.time}分</span><span>${icon('box')}${recipe.total}ピース</span></div>
    <h3>使うパーツ</h3>${needs(recipe, step, stock)}
    <p class="note">${recipe.flat ? '平面 · 机に並べて作ります。' : '立体 · 平らな床や机で組み立てます。'}</p>`
}

function actions(step, last) {
  const label = last ? '完成！' : step ? '次へ' : '作り方を見る'
  return `<div class="actions">${step ? '<button id="prev">戻る</button>' : ''}<button id="next" class="primary">${label}${last ? '' : icon('right')}</button></div>`
}

export function showDiagram(recipe, { show, heart, bindHeart, getStock, links }) {
  const { id, level, title, bg, flat, steps, cat } = recipe
  const badge = `<span class="level l${level}">${levels[level]}</span>`
  const safety =
    cat === 7
      ? '<p class="safety">3歳以上。ボールの誤飲に注意し、大人と一緒に遊んでください。接続方法は付属の説明書で確認してください。</p>'
      : ''
  let turn = 0
  // Step zero shows the complete build and the inventory checklist.
  function render(step) {
    const last = step === steps.length
    const drawing = () => diagram(id, step || undefined, turn)
    show(`<div class="display" style="background:${bg}"><div id="diagram">${drawing()}</div>${heart(id)}${flat ? '' : turnButton()}</div>
      <div class="content"><div class="title">${title}${badge}</div>
      ${instructions(recipe, step, getStock())}
      ${safety}${actions(step, last)}
      ${step ? '' : links()}</div>`)
    bindHeart(recipe)
    if (!flat)
      $('rotate').onclick = () => {
        turn += Math.PI / 2
        $('diagram').innerHTML = drawing()
      }
    if (step) $('prev').onclick = () => render(step - 1)
    $('next').onclick = () => (last ? dialog.close() : render(step + 1))
  }
  render(0)
}
