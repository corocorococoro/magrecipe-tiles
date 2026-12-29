import { $, icon } from '../ui.js'
import { scene } from '../diagrams/index.js'
import { bindPageInput, bookHeading, createPager, stepHint, turnButton } from './controls.js'

export function assemblyView(recipe, heart, preparation, seeViews) {
  const heading = bookHeading(recipe.title, '図解で作る（完成見本から推定）', heart, preparation)
  const html = `<section class="book assembly">
    ${heading}
    <div class="assemblyFigure">
      <div id="assemblyDrawing"></div>
      ${turnButton()}
    </div>
    <div class="assemblyBar"><span>${stepHint}</span><button id="seeViews">${icon('photo')}完成見本を見る</button></div>
    <div class="assemblyText" aria-live="polite">
      <div><strong id="assemblyNumber"></strong><button id="firstStep">最初に戻る</button></div>
      <p id="assemblyStep"></p>
    </div>
    <div class="bookNav"><button id="prevStep">まえへ</button><button id="nextStep">つぎへ</button></div>
  </section>`

  function bind() {
    const pager = createPager('assembly-' + recipe.id, recipe.steps.length)
    const drawing = $('assemblyDrawing')
    let turn = 0
    function paint() {
      drawing.innerHTML = `<svg aria-hidden="true" viewBox="30 12 220 156">${scene(recipe.id, pager.index + 1, turn)}</svg>`
    }
    function render() {
      paint()
      $('assemblyNumber').textContent = '工程 ' + pager.counter
      $('assemblyStep').textContent = recipe.steps[pager.index]
      $('firstStep').hidden = pager.index === 0
      $('prevStep').disabled = pager.index === 0
      $('nextStep').textContent = pager.last ? '完成見本を見る' : 'つぎへ'
    }
    const move = (delta) => pager.go(pager.index + delta, render)
    $('seeViews').onclick = seeViews
    $('rotate').onclick = () => {
      turn += Math.PI / 2
      paint()
    }
    $('firstStep').onclick = () => pager.go(0, render)
    $('prevStep').onclick = () => move(-1)
    $('nextStep').onclick = () => (pager.last ? seeViews() : move(1))
    bindPageInput(drawing, move)
    render()
  }

  return { html, bind }
}
