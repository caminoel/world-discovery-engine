import { daylight, months, scope, separation, solarSource } from '../../src/comparison.ts'
import { crossings } from '../../src/crossings.ts'

// These are prompts for comparing sources. Neither a link nor a shared pin
// constitutes a historical connection or verified claim.
const prompts = {
  water: [
    'special-locks',
    'ทำไมที่หนึ่งต้องสูบน้ำออกจากผืนดิน แต่อีกที่ต้องเก็บน้ำไว้ให้เรือข้ามแผ่นดิน?',
    'ลองตามน้ำหนึ่งรอบในแต่ละระบบ ดูว่าน้ำเข้าจากไหน ออกทางไหน แล้วเกิดอะไรขึ้นถ้าฝนขาดช่วง',
  ],
  chilli: [
    'dejima',
    'ถ้าคนเดินทางได้จำกัด เมล็ดพริกกับข่าวจากอีกซีกโลกจะเดินทางได้เหมือนกันไหม?',
    'ลองเทียบหลักฐานการค้าเครื่องเทศกับบันทึกข่าวจากเรือ แยกเวลาออกเดินทางออกจากวันที่มีคนจดไว้',
  ],
  'day-20261214-3': [
    'day-20261214-4',
    'ถ้าฝนตกแค่บางช่วงของปี เมืองจะพาน้ำจากวันที่ฝนตกไปถึงวันที่คนต้องใช้ได้อย่างไร?',
    'มองหาทางรับน้ำ จุดเก็บ และทางระบายในผังเมืองทั้งสอง แล้วตรวจว่าแต่ละส่วนใช้งานในยุคเดียวกันหรือเปล่า',
  ],
  'day-20261214-5': [
    'special-nile',
    'ถ้าย้ายสิ่งก่อสร้างไปทีละชิ้น อะไรทำให้เรายังเรียกมันว่าของเดิม?',
    'เทียบภาพก่อนรื้อกับแบบประกอบใหม่ แยกวัสดุเดิม โครงที่สร้างใหม่ และสิ่งที่เปลี่ยนไปเมื่อย้ายที่ตั้ง',
  ],
}
const lead = (s) => (s.id.startsWith('lead-') ? s.id.slice(5) : '')
const cross = (s) => crossings[lead(s)]
const directs = (a, b) => a.links.includes(b.id) || cross(a)?.to === lead(b)
const pin = (s) => (s.id === 'special-locks' ? 'ทะเลสาบกาตูน (Gatun Lake) · ปานามา (Panama)' : s.pin)
export const pairUrl = (a, b, month) => '/#pair/' + a + (b ? '/' + b + '/' + month : '')

export function selectPair(items, left, right) {
  const byId = new Map(items.filter((s) => !s.hold).map((s) => [s.id, s]))
  const a = byId.get(left || 'water')
  if (!a) return null
  const candidates = [cross(a) && 'lead-' + cross(a).to, prompts[a.id]?.[0], ...a.links]
  const b = right ? byId.get(right) : candidates.map((id) => byId.get(id)).find((s) => s && s !== a)
  if (!b || a === b) return null
  const forward = directs(a, b)
  const reverse = directs(b, a)
  const direction = forward ? 'forward' : reverse ? 'reverse' : 'manual'
  const source = forward ? a : reverse ? b : null
  const target = source === a ? b : a
  const check = source && cross(source)
  const prompt = source && prompts[source.id]
  const samePin = a.lat === b.lat && a.lon === b.lon
  const [question, test] =
    check && check.to === lead(target)
      ? [check.question, check.check]
      : prompt && prompt[0] === target.id
        ? prompt.slice(1)
        : [
            samePin
              ? 'สองเรื่องนี้อยู่บนหมุดเดียวกัน แต่คนในเรื่องจะมองเห็นสถานที่เดียวกันจริงหรือ?'
              : a.lat * b.lat < 0
                ? 'ถ้าไปสองที่นี้ในเดือนเดียวกัน เราจะมีเวลาสำรวจตอนกลางวันต่างกันแค่ไหน?'
                : 'ถ้าย้ายเรื่องแรกไปอีกฝั่งของแผนที่ อะไรจะเปลี่ยนไปก่อน?',
            'ลองหาว่าแต่ละแหล่งพูดถึงพื้นที่กว้างแค่ไหนและช่วงใด แล้วดูว่าความต่างยังอยู่ไหมเมื่อเทียบในช่วงเวลาและขนาดพื้นที่ใกล้กัน',
          ]
  const why = source?.reasons?.[target.id]
  const trace =
    source && lead(source) && lead(target)
      ? '/explore#connections/review/' + lead(source) + '/' + lead(target)
      : null
  return { a, b, direction, trace, question, test, why }
}

export function renderPair(main, data, route, { el, link, group }) {
  const [, left, right, value, extra] = route.split('/')
  const month =
    value === undefined
      ? Number(
          new Intl.DateTimeFormat('en', {
            month: 'numeric',
            timeZone: 'Asia/Bangkok',
          }).format(new Date()),
        )
      : Number(value)
  const pair = selectPair(data.items, left, right)
  const root = el(main, 'div', '', 'journey pair')
  link(root, '/#explore', 'กลับไปสำรวจ', 'path-kicker')
  if (!pair || extra !== undefined || !Number.isInteger(month) || month < 1 || month > 12) {
    el(root, 'h1', 'ยังเทียบสองเรื่องนี้ไม่ได้')
    link(root, '/#pair', 'ลองคู่ตัวอย่าง')
    return
  }
  const { a, b, direction, trace, question, test, why } = pair
  let current = month
  el(root, 'h1', 'มองสองเรื่องพร้อมกัน')
  const picks = el(root, 'div', '', 'pair-picks')
  for (const [i, item] of [a, b].entries()) {
    const label = el(picks, 'label', i ? 'เรื่องที่สอง' : 'เรื่องแรก')
    const select = el(label, 'select')
    for (const s of data.items) {
      if (s.hold || s === (i ? a : b)) continue
      const option = el(select, 'option', s.title)
      option.value = s.id
      option.selected = s === item
    }
    select.onchange = () => {
      location.hash = pairUrl(i ? a.id : select.value, i ? select.value : b.id, current).slice(1)
    }
  }
  const intro = el(root, 'section', '', 'pair-question')
  el(intro, 'small', direction === 'manual' ? 'คู่ที่เลือกเอง · ลองตั้งคำถาม' : 'ชวนคิดข้ามเรื่อง · คำถามเปิด')
  el(intro, 'h2', question)
  const explain = el(intro, 'details')
  el(explain, 'summary', 'ลองหาคำตอบจากอะไรได้บ้าง?')
  if (why) el(explain, 'p', why)
  el(explain, 'p', test)
  el(
    explain,
    'p',
    direction === 'manual'
      ? 'การเทียบครั้งนี้ไม่สร้างความสัมพันธ์ในแฟ้มวิจัย'
      : 'เส้นอ่านต่อจากเรื่อง' +
          (direction === 'forward' ? 'แรกไปเรื่องที่สอง' : 'ที่สองกลับไปเรื่องแรก') +
          ' เป็นเพียงคำชวนสำรวจ ยังไม่ยืนยันว่าเหตุการณ์เกี่ยวข้องกัน',
  )
  if (trace) link(explain, trace, 'ตรวจหลักฐานและข้อโต้แย้งในแฟ้มต้นทาง')
  const cards = el(root, 'div', '', 'pair-picks')
  for (const s of [a, b]) {
    const card = el(cards, 'section', '', 'pair-place')
    el(card, 'small', pin(s))
    link(card, s.href, s.title, 'pair-title')
    el(card, 'p', s.era)
    const details = el(card, 'details')
    el(details, 'summary', 'ขอบเขตและแหล่งที่มา')
    const limits = scope[lead(s)]
    if (limits) el(details, 'p', limits[0] + ' · ' + limits[1])
    if (s.anchor) el(details, 'p', s.anchor)
    link(details, s.geoUrl, 'ที่มาของหมุด')
    for (const r of s.sources) {
      link(details, r.url, r.title)
      if (r.locator) el(details, 'div', r.locator, 'path-minor')
    }
    const row = group(card)
    link(row, '/#map/' + s.id, 'ดูแผนที่')
    link(row, '/#study/' + s.id, 'จดคำถาม')
  }
  const panel = el(root, 'section', '', 'pair-sun')
  const distance = separation(a, b)
  const shared = a.lat === b.lat && a.lon === b.lon
  el(
    panel,
    'h2',
    shared
      ? 'ทั้งสองเรื่องใช้หมุดอ้างอิงเดียวกัน'
      : 'หมุดสองจุดห่างกัน' + (distance ? 'ราว ' + distance.toLocaleString('th-TH') : 'น้อยกว่า 10') + ' กม.',
  )
  el(
    panel,
    'p',
    shared
      ? 'หมุดเดียวกันอาจแทนคนละพื้นที่ศึกษา ดูขอบเขตของแต่ละเรื่องก่อนเทียบ'
      : 'วัดตามผิวโลกระหว่างหมุดอ้างอิง ระยะเดินทางจริงอาจต่างออกไป',
    'path-minor',
  )
  const label = el(panel, 'label', 'ถ้าเปลี่ยนเดือน กลางวันจะยาวต่างกันแค่ไหน?')
  const select = el(label, 'select')
  months.forEach((name, i) => {
    const opt = el(select, 'option', name)
    opt.value = i + 1
    opt.selected = i + 1 === current
  })
  const bars = el(panel, 'div')
  bars.setAttribute('aria-live', 'polite')
  const swap = link(panel, '', 'สลับสองเรื่อง')
  const row = group(root)
  if (lead(a) && lead(b)) link(row, '/explore#earth/compare/' + lead(a) + '/' + lead(b), 'เทียบในแผนที่โลก')
  const next = selectPair(
    data.items.filter((s) => s !== a),
    b.id,
  )
  const onward = next && link(row, '', 'ตามเรื่องที่สองไปอีกคู่', 'path-primary')
  function draw() {
    if (onward) onward.href = pairUrl(b.id, next.b.id, current)
    swap.href = pairUrl(b.id, a.id, current)
    bars.replaceChildren()
    for (const s of [a, b]) {
      const minutes = daylight(s.lat, current)
      const line = el(bars, 'div', '', 'pair-hours')
      el(line, 'span', pin(s))
      el(line, 'strong', Math.floor(minutes / 60) + ' ชม. ' + (minutes % 60) + ' นาที')
      const bar = el(bars, 'meter')
      bar.max = 1440
      bar.value = minutes
      bar.setAttribute('aria-label', 'เวลากลางวันที่ ' + pin(s) + ' (นาที)')
    }
  }
  select.onchange = () => {
    current = Number(select.value)
    history.replaceState(history.state, '', pairUrl(a.id, b.id, current))
    draw()
  }
  draw()
  el(
    panel,
    'p',
    'ประมาณจากละติจูดวันที่ 15 ของเดือนในปี 365 วัน ใช้อธิบายแสงตามฤดูกาลเท่านั้น สภาพอากาศและสภาพในอดีตอาจต่างออกไป',
    'path-minor',
  )
  link(panel, solarSource, 'วิธีคำนวณของ NOAA', 'path-minor')
}
