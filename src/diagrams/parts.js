export const cats = [
  'すべて',
  'たてもの',
  'のりもの',
  'いきもの',
  'たべもの',
  'かたち',
  'あそび',
  'ボールころがし',
]
export const levels = ['かんたん', 'ふつう', 'むずかしい']
// Indexes are persisted in local storage and shared with the face type IDs.
// Add new parts at the end so existing inventories keep their meaning.
const labels = {
  square: '正方形',
  triangle: '正三角形',
  tallTriangle: '二等辺三角形（細長い）',
  rightTriangle: '直角二等辺三角形',
  opening: '丸穴の正方形',
  ball: 'ボール（3cm）',
  straight: '直線（6.8cm）',
  slope: '坂道（18cm）',
  bigSquare: '大きな正方形（15cm）',
  window: '四つ窓の正方形',
  frame: '四角い枠',
  shortRectangle: '長方形（7.5cm）',
  rectangle: '長方形（15cm）',
  bowl: 'すりばち（19.5cm）',
  bend: 'U字（12.5cm）',
  curve: 'カーブ（9cm）',
  longStraight: '直線（15cm）',
  hexagon: '六角形',
}
export const parts = Object.values(labels)
export const part = Object.freeze({
  base: -1,
  ...Object.fromEntries(Object.keys(labels).map((k, i) => [k, i])),
})

export const presets = [
  [24, 12, 12, 6, 0, 0, 0, 0, 2, 2, 3, 4, 4, 0, 0, 0, 0, 1], // ベーシック
  [12, 8, 8, 6, 13, 2, 4, 2, 2, 1, 1, 2, 4, 1, 2, 4, 0, 0], // スロープ 72
  [84, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // スクエア
  [0, 0, 0, 0, 30, 6, 13, 10, 0, 0, 0, 0, 0, 2, 13, 12, 14, 0], // スローププラス 100
]
export const slopeSet = presets[1]
