export const capacity = 4
export const reminderDays = 90 // days, a reminder only
export function shift(month, offset) {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + offset, 1)).toISOString().slice(0, 7)
}
export const names = {
  connections: 'โลกเชื่อมกัน',
  geography: 'ภูมิศาสตร์',
  maps: 'อ่านแผนที่',
  history: 'ประวัติศาสตร์',
  above: 'โลกจากมุมสูง',
  'human-nature': 'คนกับธรรมชาติ',
  'travel-science': 'วิทยาศาสตร์การเดินทาง',
  destinations: 'จุดหมาย',
  experiences: 'ประสบการณ์',
  'nature-culture': 'ธรรมชาติและวัฒนธรรม',
  art: 'ศิลปะการเดินทาง',
  'stays-transport': 'ที่พักและพาหนะ',
  intelligence: 'รู้ก่อนเดินทาง',
  journeys: 'เส้นทางและทริป',
}
export function category(s, brand) {
  if (s.draft) return s.draft
  if (s.writable) {
    if (brand === 'patourlogy') return s.lens === 'history' ? 'nature-culture' : 'experiences'
    return (
      { landscape: 'geography', map: 'maps', exchange: 'connections', history: 'history' }[s.lens] ||
      'connections'
    )
  }
  if (brand === 'patourlogy')
    return {
      sea: 'stays-transport',
      water: 'destinations',
      food: 'experiences',
      borders: 'intelligence',
      heritage: 'nature-culture',
      maps: 'art',
      nature: 'nature-culture',
      journeys: 'destinations',
    }[s.theme]
  if (['special-gulf', 'special-aral', 'special-mekong'].includes(s.id)) return 'above'
  if (['special-samoa', 'special-south', 'special-d33c', 'special-locks'].includes(s.id)) return 'history'
  return {
    sea: 'connections',
    water: 'geography',
    food: 'connections',
    borders: 'maps',
    heritage: 'history',
    maps: 'maps',
    nature: 'human-nature',
    journeys: 'connections',
  }[s.theme]
}
// Calendar hooks refer to the dated accounts linked in Samoa, Midnight, Locks,
// Daily Stories and the Diomede photo. These are editorial invitations only.
const occasions = {
  '12:special-samoa': '30 ธันวาคม 2011 · ลองชวนผู้อ่านนัดวันศุกร์ที่หายไปจากปฏิทินซามัว (Samoa)',
  '12:special-midnight': 'ส่งท้ายปี · ชวนเพื่อนสามเมืองนับถอยหลังพร้อมกัน แล้วดูว่าใครยังอยู่เมื่อวาน',
  '7:special-samoa': '4 กรกฎาคม 1892 · ถ้าวันจันทร์เกิดซ้ำสองครั้ง จดหมายจากซามัว (Samoa) จะลงวันที่อย่างไร?',
  '8:special-locks': '15 สิงหาคม 1914 · ย้อนวันเปิดคลองปานามา (Panama Canal) ลองตามเรือหนึ่งลำว่าต้องใช้น้ำยกระดับอย่างไร',
  '1:special-islands': 'วันขึ้นปีใหม่ · ลองนับวันที่บนเกาะสองฝั่งช่องแคบเบริง (Bering Strait) จากตัวอย่างปี 2026',
  '1:special-a84': '13 มกราคม 2025 · ย้อนวันที่น้ำแข็งแยกตัว แล้วตามไปดูพื้นทะเลที่เพิ่งเปิดออก',
  '3:special-b22f': '26 มีนาคม 2026 · ชวนตามหาภูเขาน้ำแข็งจากภาพคนละวันบนแผนที่แผ่นเดียวกัน',
}
export function timing(s, month) {
  const m = Number(month.slice(-2))
  const event = occasions[m + ':' + s.id]
  if (event) return { kind: 'event', why: event }
  const diff = Math.abs(s.light - s.opposite)
  if (
    [
      'lead-light',
      'lead-seasons',
      'lead-trees',
      'atlas',
      'special-d33c',
      'special-south',
      'special-a85',
    ].includes(s.id) &&
    diff >= 90
  ) {
    return {
      kind: 'solar',
      why:
        'กลางเดือนนี้ จุดบนแผนที่มีเวลากลางวัน' +
        (s.light > s.opposite ? 'ยาว' : 'สั้น') +
        'กว่าอีกหกเดือนราว ' +
        (diff / 60).toFixed(1) +
        ' ชั่วโมง ลองใช้แสงเป็นจุดเริ่มเรื่อง',
    }
  }
  return { kind: 'any', why: 'เล่าได้ตลอดปี' }
}
export function freshness(s, today, month) {
  if (!s.checked) return 'unknown'
  const end = Date.parse(shift(month, 1) + '-01') - 86400000
  return Math.max(Date.parse(today), end) - Date.parse(s.checked) >= reminderDays * 86400000
    ? 'due'
    : 'recent'
}
export function balance(data, picks) {
  return data.pillars.map((p) => {
    const target = p[data.channel]
    const count = picks.filter((s) => s.pillar === p.id).length
    const share = picks.length ? Math.round((100 * count) / picks.length) : 0
    return { id: p.id, count, share, target }
  })
}
export function suggestions(data, picks) {
  const chosen = picks.map((p) => data.items.find((s) => s.id === p.id)).filter(Boolean)
  const mix = balance(data, picks)
  return data.items
    .filter((s) => !picks.some((p) => p.id === s.id))
    .map((s) => {
      const pillar = category(s, data.brand)
      const p = mix.find((p) => p.id === pillar)
      const t = timing(s, data.month)
      const repeat = data.previous.some((x) => x.id === s.id)
      const duplicate = chosen.some((x) => x.theme === s.theme)
      const samePlace = chosen.some((x) => x.pin === s.pin)
      const fresh = freshness(s, data.today, data.month)
      const gap = p.target * (picks.length + 1) - 100 * p.count
      const score =
        gap +
        (t.kind === 'event' ? 65 : t.kind === 'solar' ? 27 : 0) +
        (s.draft ? 18 : s.writable ? 9 : 0) +
        (fresh === 'recent' ? 7 : fresh === 'due' ? -7 : 0) -
        (repeat ? 110 : 0) -
        (duplicate ? 48 : 0) -
        (samePlace ? 55 : 0)
      return {
        id: s.id,
        pillar,
        score,
        repeat,
        duplicate,
        why:
          t.kind !== 'any'
            ? t.why
            : s.draft
              ? 'มีร่างของแบรนด์นี้แล้ว'
              : !p.count
                ? 'เพิ่มมุม' + names[pillar]
                : 'อีกเรื่องในหมวด' + names[pillar],
      }
    })
    .sort((a, b) => b.score - a.score)
}
export function fill(data, picks = []) {
  const result = picks.slice()
  while (result.length < capacity) {
    const best = suggestions(data, result)[0]
    if (!best) break
    result.push({ id: best.id, pillar: best.pillar })
  }
  return result
}
