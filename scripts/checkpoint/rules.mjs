export const outcomes = [
  ['pending', 'ยังไม่บันทึก'],
  ['away', 'ไม่ได้เปิด'],
  ['passed', 'เปิดแล้วข้าม'],
  ['read', 'เลือกอ่านเอง'],
  ['more', 'ตามไปอีกเรื่อง'],
]
export const flags = [
  ['fresh', 'พบมุมใหม่'],
  ['limits', 'รู้ว่าข้อไหนยังไม่ชัด'],
  ['concern', 'คำถามชวนเข้าใจผิด'],
]
export const week = () =>
  Array.from({ length: 7 }, () => ({ outcome: 'pending', fresh: false, limits: false, concern: false }))
export const reading = (day) => ['read', 'more'].includes(day.outcome)
export function change(day, outcome) {
  if (!outcomes.some(([key]) => outcome === key)) throw Error('Invalid outcome')
  const next = { ...day, outcome }
  if (!reading(next)) {
    next.fresh = false
    next.limits = false
  }
  if (!reading(next) && outcome !== 'passed') next.concern = false
  return next
}

// Local, versioned, fixed shape. Never interpret arbitrary notes or HTML.
export function parseWeek(text) {
  const data = JSON.parse(text)
  if (
    !data ||
    data.version !== 'm11-week-1' ||
    Object.keys(data).length !== 2 ||
    !Array.isArray(data.days) ||
    data.days.length !== 7
  )
    throw Error('Invalid file')
  return data.days.map((day) => {
    if (!day || Object.keys(day).length !== 4 || flags.some(([key]) => typeof day[key] !== 'boolean'))
      throw Error('Invalid day')
    const next = change(day, day.outcome)
    if (flags.some(([key]) => day[key] !== next[key])) throw Error('Inconsistent day')
    return next
  })
}
export function summary(days) {
  const count = (f) => days.filter(f).length
  const done = count((d) => d.outcome !== 'pending')
  const read = count(reading),
    more = count((d) => d.outcome === 'more')
  const fresh = count((d) => d.fresh),
    limits = count((d) => d.limits),
    concern = count((d) => d.concern)
  const away = count((d) => d.outcome === 'away'),
    passed = count((d) => d.outcome === 'passed')
  const result = concern
    ? 'check'
    : done < 7
      ? 'pending'
      : read >= 4 && fresh >= 3 && more >= 2 && limits >= 3
        ? 'discuss'
        : 'revise'
  return { done, read, more, fresh, limits, concern, away, passed, result }
}
