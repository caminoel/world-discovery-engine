import { fixedStories, compact } from './catalog.mjs'
import { isDaily, dayOf } from './paths.mjs'
import { daylight, months, solarSource } from '../../src/comparison.ts'
import { brands } from '../../src/catalog.ts'
import config from '../../config/content-pillars.json' with { type: 'json' }
import { entry } from './journal.mjs'
import { shift, capacity } from './calendar-model.mjs'

const { byBrand } = config
const label = Object.fromEntries(brands.map((b) => [b.id, b.name]))
const referenceList = (s) => (s.sources || s.references || []).filter((r) => r.url)
async function fingerprint(s) {
  const bytes = new TextEncoder().encode(JSON.stringify(referenceList(s).map((r) => [r.url, r.locator])))
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (v) =>
    v.toString(16).padStart(2, '0'),
  ).join('')
}
export async function calendar({ q, all, library, url, b, owner, check, reply, today }) {
  if (b?.op === 'review') {
    const s = await entry(q, library, b.topic)
    check(s && !s.hold && referenceList(s).length, 404)
    check(typeof b.on === 'boolean')
    // This date records a reader's action only. No claim status or package is updated.
    if (b.on)
      await q(
        'INSERT OR REPLACE INTO source_visits VALUES(?,?,?,?)',
        owner,
        s.id,
        today,
        await fingerprint(s),
      ).run()
    else await q('DELETE FROM source_visits WHERE owner=? AND topic=?', owner, s.id).run()
    return reply({ checked: b.on ? today : null })
  }
  const { month, brand, channel } = b || Object.fromEntries(url.searchParams)
  check(typeof month === 'string' && /^20\d\d-(0[1-9]|1[0-2])$/.test(month))
  check(
    typeof brand === 'string' && Object.hasOwn(byBrand, brand) && ['facebook', 'instagram'].includes(channel),
  )
  const key = [owner, month, brand, channel]
  const where = 'owner=? AND month=? AND brand=? AND channel=?'
  const pillars = byBrand[brand]
  if (b) {
    check(
      b.op === 'save' &&
        typeof b.version === 'string' &&
        Array.isArray(b.picks) &&
        b.picks.length <= capacity,
    )
    const picks = []
    for (const pick of b.picks) {
      check(
        typeof pick?.id === 'string' &&
          !picks.some((x) => x.id === pick.id) &&
          pillars.some((p) => p.id === pick.pillar),
      )
      const s = await entry(q, library, pick.id)
      check(s && !s.hold)
      picks.push({ id: s.id, pillar: pick.pillar })
    }
    const version = crypto.randomUUID()
    const change = picks.length
      ? b.version
        ? q(
            'UPDATE editorial_outlines SET version=?,picks=? WHERE ' + where + ' AND version=?',
            version,
            JSON.stringify(picks),
            ...key,
            b.version,
          )
        : q(
            'INSERT OR IGNORE INTO editorial_outlines VALUES(?,?,?,?,?,?)',
            ...key,
            version,
            JSON.stringify(picks),
          )
      : q('DELETE FROM editorial_outlines WHERE ' + where + ' AND version=?', ...key, b.version)
    check((await change.run()).meta.changes === 1, 409)
    return reply({ version: picks.length ? version : '' })
  }
  const get = (period) =>
    q('SELECT version,picks FROM editorial_outlines WHERE ' + where, owner, period, brand, channel).first()
  const saved = await get(month),
    last = await get(shift(month, -1))
  const picks = JSON.parse(saved?.picks || '[]'),
    previous = JSON.parse(last?.picks || '[]')
  const drafts = await all(
    `SELECT topic,json_extract(j.value,'$[1][#-1].draft.pillar') pillar FROM books b,json_each(b.history) j
  WHERE owner=? AND json_extract(j.value,'$[0]')=topic||'/'||?`,
    owner,
    brand,
  )
  const extra = [...picks, ...previous]
    .map((p) => p.id)
    .concat(drafts.map((d) => d.topic))
    .filter(isDaily)
    .map(dayOf)
  const rows = await all(
    'SELECT payload FROM issues WHERE day IN (SELECT day FROM issues ORDER BY day DESC LIMIT 30) OR day IN (SELECT value FROM json_each(?)) ORDER BY day DESC',
    JSON.stringify([...new Set(extra)]),
  )
  const entries = [...rows.flatMap((row) => JSON.parse(row.payload).map(compact)), ...fixedStories(library)]
  const visits = new Map(
    (await all('SELECT topic,checked,fingerprint FROM source_visits WHERE owner=?', owner)).map((v) => [
      v.topic,
      v,
    ]),
  )
  const index = Number(month.slice(-2))
  const items = []
  for (const s of entries) {
    if (s.hold) continue
    const visit = visits.get(s.id)
    const draft = drafts.find((d) => d.topic === s.id)
    items.push({
      id: s.id,
      title: s.title,
      href: s.href,
      theme: s.theme,
      pin: s.pin,
      lens: s.lens,
      writable: isDaily(s.id) || Object.hasOwn(library, s.id),
      hook: brand === 'patourlogy' ? s.invitation : s.question,
      draft: draft?.pillar,
      sources: referenceList(s),
      checked: visit && visit.fingerprint === (await fingerprint(s)) ? visit.checked : null,
      light: daylight(s.lat, index),
      opposite: daylight(s.lat, ((index + 5) % 12) + 1),
    })
  }
  return reply({
    today,
    month,
    brand,
    channel,
    brands: label,
    pillars,
    months,
    solarSource,
    version: saved?.version || '',
    picks,
    previous,
    items,
  })
}
