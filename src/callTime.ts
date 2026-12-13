// Only valid on the two New Year's Eves in this issue, from 16:00 to
// 19:00 in Bangkok. Keep UTC arithmetic independent of the visitor's clock.
export type Eve = 2011 | 2025

export function callAt(year: Eve, minute: number) {
  if (!Number.isInteger(minute) || minute < 0 || minute > 180)
    throw new RangeError('Outside the call window')
  const instant = Date.UTC(year, 11, 31, 9, minute)
  function local(offset: number) {
    const iso = new Date(instant + offset * 3600000).toISOString()
    const date = iso.slice(0, 10)
    const label = date.endsWith('01-01') ? '1 ม.ค.' : date.endsWith('12-30') ? '30 ธ.ค.' : '31 ธ.ค.'
    return { date, label, year: iso.slice(0, 4), time: iso.slice(11, 16) }
  }
  const apia = local(year === 2011 ? 14 : 13)
  const bangkok = local(7)
  const pago = local(-11)
  const threeDays = apia.date !== bangkok.date && pago.date !== bangkok.date
  return { apia, bangkok, pago, threeDays }
}
