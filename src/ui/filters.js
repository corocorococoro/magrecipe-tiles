import { $, dialog, icon, show, save } from '../ui.js'
import { parts, presets, levels } from '../diagrams/index.js'
import { piece } from './parts.js'
import { defaults, formats, kits, sourceOptions } from '../catalog/index.js'

export function bindFilters(state, update) {
  function inventory() {
    const vals = state.stock
    show(`<form id="stock"><h2>手持ちパーツ</h2><p>セットを選ぶと、各パーツの数が切り替わります。買い足した場合は、手元にある合計数を入力してください。</p>
 <div class="options">${['ベーシック', 'スロープ 72', 'スクエア', 'スローププラス 100'].map((name, i) => `<button type="button" data-set="${i}">${name}</button>`).join('')}</div>
 <p class="note">丸穴パネルは、レールに必要な分を先に確保します。残りは窓や枠と同じように、壁に使えます。</p>
 <div id="partsTotal"></div>
 <div class="stocklist">${parts.map((p, i) => `<label class="part">${piece(i)}${i === 0 ? '正方形（穴なし）' : p}<input type="number" required min="0" max="9999" value="${vals[i]}"></label>`).join('')}</div>
 <button class="primary wide">手持ちパーツを保存</button></form>`)
    const inputs = Array.from(dialog.querySelectorAll('input'))
    const values = () => inputs.map((input) => +input.value)
    const refresh = () => {
      const nums = values()
      $('partsTotal').textContent =
        nums.filter(Boolean).length + '種類 ・ 合計 ' + nums.reduce((a, b) => a + b, 0) + 'ピース'
      dialog.querySelectorAll('[data-set]').forEach((b) =>
        b.setAttribute(
          'aria-pressed',
          nums.every((n, i) => n === presets[b.dataset.set][i]),
        ),
      )
    }
    $('stock').oninput = refresh
    dialog.querySelectorAll('[data-set]').forEach(
      (b) =>
        (b.onclick = () => {
          inputs.forEach((input, i) => (input.value = presets[b.dataset.set][i]))
          refresh()
        }),
    )
    refresh()
    $('stock').onsubmit = (e) => {
      e.preventDefault()
      state.stock = values()
      save('parts-v2', state.stock)
      dialog.close()
      update()
    }
  }

  function options() {
    const group = (name, title, items) =>
      `<fieldset><legend>${title}</legend><div class="options">${items.map(([k, v]) => `<label><input type="radio" name="${name}" value="${k}" ${String(state.filters[name]) === String(k) ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset>`
    show(`<form id="options"><h2>絞り込み</h2>
 ${group('format', '作り方', Object.entries(formats))}
 ${group('kit', '使用セット（写真）', [['', '指定なし'], ...kits.map((k) => [k, k])])}
 <details ${state.filters.level >= 0 || state.filters.shape >= 0 || state.filters.max ? 'open' : ''}><summary>独自図解の難易度・ピース数・手持ち</summary>
 <button type="button" id="inventory">${icon('box')}手持ちパーツを編集</button>
 ${group(
   'level',
   '難易度',
   ['すべて', ...levels].map((v, i) => [i - 1, v]),
 )}
 ${group('shape', '組み方', [
   [-1, 'すべて'],
   [0, '立体'],
   [1, '平面'],
 ])}
 ${group('max', 'ピース数', [
   [0, '指定なし'],
   [5, '5以内'],
   [10, '10以内'],
   [20, '20以内'],
 ])}
 </details>
 <details ${state.filters.medium ? 'open' : ''}><summary>出典</summary>${group('medium', '掲載元', sourceOptions)}</details>
 <div class="actions"><button type="button" id="clear">リセット</button><button class="primary">適用する</button></div></form>`)
    $('inventory').onclick = inventory
    $('clear').onclick = () => {
      state.filters = { ...defaults }
      dialog.close()
      update()
    }
    $('options').onchange = (e) => {
      const f = e.currentTarget.elements,
        n = e.target.name
      if (n === 'kit' && f.kit.value) {
        if (f.format.value === 'fit') f.format.value = ''
        f.level.value = f.shape.value = '-1'
        f.max.value = '0'
      }
      if (n === 'format' && ['photo', 'building', 'views'].includes(f.format.value)) {
        f.level.value = f.shape.value = '-1'
        f.max.value = '0'
      }
      if (n === 'format' && f.format.value === 'fit') f.kit.value = ''
      if (
        ['level', 'shape', 'max'].includes(n) &&
        (f.level.value !== '-1' || f.shape.value !== '-1' || f.max.value !== '0')
      ) {
        if (f.format.value !== 'fit') f.format.value = 'guide'
        f.kit.value = ''
      }
    }
    $('options').onsubmit = (e) => {
      e.preventDefault()
      const data = new FormData(e.target)
      state.filters = { ...defaults }
      for (const key in defaults)
        if (data.has(key))
          state.filters[key] = typeof defaults[key] === 'number' ? Number(data.get(key)) : data.get(key)
      dialog.close()
      update()
    }
  }
  $('filter').onclick = options
}
