// Only identifiers from these enumerations and validated measurements enter prompts.
export const countries = Object.freeze({
  VNM: 'เวียดนาม',
  CHL: 'ชิลี',
  CRI: 'คอสตาริกา',
  BTN: 'ภูฏาน',
  ISL: 'ไอซ์แลนด์',
  NPL: 'เนปาล',
  LKA: 'ศรีลังกา',
  JPN: 'ญี่ปุ่น',
  MAR: 'โมร็อกโก',
  PRT: 'โปรตุเกส',
  GEO: 'จอร์เจีย',
  IDN: 'อินโดนีเซีย',
  ETH: 'เอธิโอเปีย',
  THA: 'ไทย',
  MNG: 'มองโกเลีย',
  MDG: 'มาดากัสการ์',
  KAZ: 'คาซัคสถาน',
  FIN: 'ฟินแลนด์',
  IRL: 'ไอร์แลนด์',
  NZL: 'นิวซีแลนด์',
})
export const feeds = Object.freeze({
  ice: 'https://eonet.gsfc.nasa.gov/api/v3/events?category=seaLakeIce&status=all&limit=30',
  forest:
    'https://api.worldbank.org/v2/country/' +
    Object.keys(countries).join(';') +
    '/indicator/AG.LND.FRST.ZS?date=2000:2024&format=json&per_page=600',
})
export const byteLimit = 512 * 1024
export function requireData(ok) {
  if (!ok) throw Error('Source or record failed validation')
}
function isoDay(day) {
  return (
    typeof day === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().startsWith(day)
  )
}

// Bound decoded bytes even with chunking, compression or an absent Content-Length.
export async function download(source, request = fetch) {
  requireData(Object.hasOwn(feeds, source))
  const response = await request(feeds[source], {
    method: 'GET',
    redirect: 'error',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(12000),
    headers: { Accept: 'application/json' },
  })
  try {
    const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
    // EONET also labels the same JSON response as RSS. Never interpret XML or HTML.
    requireData(
      response.status === 200 &&
        !response.redirected &&
        (!response.url || response.url === feeds[source]) &&
        (mime === 'application/json' || (source === 'ice' && mime === 'application/rss+xml')) &&
        Number(response.headers.get('content-length')) <= byteLimit,
    )
    const bytes = []
    let size = 0
    for await (const chunk of response.body) {
      size += chunk.length
      requireData(size <= byteLimit)
      bytes.push(chunk)
    }
    const text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(bytes))
    return JSON.parse(text)
  } finally {
    if (!response.bodyUsed) await response.body?.cancel()
  }
}

export function iceRecords(data, today) {
  requireData(
    data?.link === 'https://eonet.gsfc.nasa.gov/api/v3/events' &&
      Array.isArray(data.events) &&
      data.events.length > 0 &&
      data.events.length <= 30,
  )
  const ids = new Set()
  const tracks = []
  for (const e of data.events) {
    requireData(typeof e?.id === 'string' && /^EONET_[0-9]{1,10}$/.test(e.id) && !ids.has(e.id))
    ids.add(e.id)
    const name = typeof e.title === 'string' && /^Iceberg ([A-D][0-9]{1,3}[A-Z]?)$/.exec(e.title)?.[1]
    if (
      !name ||
      !e.categories?.some((c) => c.id === 'seaLakeIce') ||
      !e.sources?.some((s) => s.id === 'NATICE')
    )
      continue
    requireData(Array.isArray(e.geometry) && e.geometry.length <= 512)
    if (e.geometry.length < 2) continue
    const points = e.geometry
      .map((g) => {
        requireData(g.type === 'Point' && Array.isArray(g.coordinates) && g.coordinates.length === 2)
        const [lon, lat] = g.coordinates
        requireData(
          Number.isFinite(lon) && Math.abs(lon) <= 180 && Number.isFinite(lat) && Math.abs(lat) <= 90,
        )
        requireData(
          typeof g.date === 'string' &&
            /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(g.date) &&
            Number.isFinite(Date.parse(g.date)) &&
            new Date(g.date).toISOString() === g.date.replace('Z', '.000Z') &&
            g.date.slice(0, 10) <= today,
        )
        return { at: g.date, lat, lon }
      })
      .sort((a, b) => a.at.localeCompare(b.at))
    requireData(new Set(points.map((p) => p.at)).size === points.length)
    tracks.push({ id: e.id, name, points })
  }
  return tracks
}

export function forestRecords(data, today) {
  requireData(Array.isArray(data) && data.length === 2)
  const [meta, rows] = data
  requireData(
    meta?.page === 1 &&
      meta.pages === 1 &&
      meta.sourceid === '2' &&
      Array.isArray(rows) &&
      rows.length > 0 &&
      rows.length <= 600 &&
      rows.length === meta.total &&
      isoDay(meta.lastupdated) &&
      meta.lastupdated <= today,
  )
  const values = new Map()
  for (const row of rows) {
    const code = row.countryiso3code
    requireData(
      typeof code === 'string' &&
        Object.hasOwn(countries, code) &&
        row.indicator?.id === 'AG.LND.FRST.ZS' &&
        typeof row.date === 'string' &&
        /^20(?:[01][0-9]|2[0-4])$/.test(row.date),
    )
    const id = code + row.date
    requireData(
      !values.has(id) &&
        (row.value === null || (Number.isFinite(row.value) && row.value >= 0 && row.value <= 100)),
    )
    values.set(id, row.value)
  }
  return Object.keys(countries).flatMap((code) => {
    const [a, b, c] = ['2000', '2012', '2024'].map((y) => values.get(code + y))
    return [a, b, c].every(Number.isFinite) ? [{ code, a, b, c, updated: meta.lastupdated }] : []
  })
}
