import land from './coasts.mjs'
const rad = Math.PI / 180
// R = 1 for both regions. The centers are drawing parameters, not survey points.
const centers = { Greenland: [-42, 72], Africa: [17, 0] }
function project([lon, lat], [lon0, lat0], equal) {
  const x = (lon - lon0) * rad,
    phi = lat * rad,
    origin = lat0 * rad
  if (!equal) return [x, -Math.asinh(Math.tan(phi))]
  const c = Math.cos(phi),
    s = Math.sin(phi),
    c0 = Math.cos(origin),
    s0 = Math.sin(origin)
  const k = Math.sqrt(2 / (1 + s0 * s + c0 * c * Math.cos(x)))
  return [k * c * Math.sin(x), -k * (c0 * s - s0 * c * Math.cos(x))]
}
export function outlines(equal) {
  return Object.entries(land).map(([id, rings]) => {
    const paths = rings.map((r) => r.map((p) => project(p, centers[id], equal)))
    const middle = [0, 1].map((axis) => {
      const values = paths.flat().map((p) => p[axis])
      return (Math.min(...values) + Math.max(...values)) / 2
    })
    return paths.map((r) => r.map(([x, y]) => [x - middle[0], y - middle[1]]))
  })
}

export function drawAtlas(svg, mode) {
  svg.replaceChildren()
  function add(tag, attrs, text) {
    const el = document.createElementNS(svg.namespaceURI, tag)
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
    if (text) el.textContent = text
    svg.append(el)
  }
  const colors = ['#9ee1ee', '#ffbf76']
  const path = (shape, x, y, scale) =>
    shape
      .map(
        (ring) =>
          'M' +
          ring.map(([a, b]) => (x + scale * a).toFixed(2) + ',' + (y + scale * b).toFixed(2)).join('L') +
          'Z',
      )
      .join('')
  if (mode === 2) {
    for (let i = 0; i < 15; i++) {
      const x = i === 0 ? 60 : 175 + 54 * ((i - 1) % 7)
      const y = i === 0 ? 135 : 78 + 108 * Math.floor((i - 1) / 7)
      add('rect', {
        x: x - 21,
        y: y - 38,
        width: 42,
        height: 76,
        rx: 6,
        fill: i === 0 ? colors[0] : colors[1],
      })
    }
  } else {
    for (let i = 1; i <= 9; i++) add('path', { d: 'M' + i * 58 + ' 0v270', stroke: '#ffffff13' })
    for (let i = 1; i <= 4; i++) add('path', { d: 'M0 ' + i * 54 + 'h580', stroke: '#ffffff13' })
    outlines(mode === 1).forEach((shape, i) => {
      add('path', {
        d: path(shape, 145 + i * 290, 135, 155),
        fill: colors[i],
        stroke: '#092f33',
        'stroke-width': 0.6,
        'fill-rule': 'evenodd',
      })
    })
  }
  const x = mode === 2 ? [60, 337] : [145, 435]
  const labels = mode === 2 ? ['1 ส่วน', 'ประมาณ 14 ส่วน'] : ['กรีนแลนด์', 'แอฟริกา']
  labels.forEach((text, i) => add('text', { x: x[i], y: 302, fill: colors[i] }, text))
  svg.setAttribute(
    'aria-label',
    [
      'แผนที่เมอร์เคเตอร์แสดงเกาะกรีนแลนด์กับแอฟริกาขนาดใกล้เคียงกัน',
      'เมื่อรักษาสัดส่วนพื้นที่ กรีนแลนด์เล็กกว่าแอฟริกามาก',
      'พื้นที่กรีนแลนด์หนึ่งส่วนเทียบกับแอฟริกาประมาณสิบสี่ส่วน',
    ][mode],
  )
}
