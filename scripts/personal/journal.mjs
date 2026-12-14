import { isDaily, dayOf, themes } from './paths.mjs'
import { fixedStories, compact } from './catalog.mjs'
const queue = 'SELECT topic FROM reading_queue WHERE result IS NULL ORDER BY rowid LIMIT 1'
export async function entry(q, library, id) {
  if (typeof id !== 'string') return
  if (!isDaily(id)) return fixedStories(library).find((s) => s.id === id)
  const row = await q('SELECT payload FROM issues WHERE day=?', dayOf(id)).first()
  const story = row && JSON.parse(row.payload).find((s) => s.id === id)
  return story && compact(story)
}
// Only opted-in coarse themes and the public title of an expressly requested
// follow-up reach the daily writer. No notes, visitor IDs or browsing history.
export async function assignment(q, library) {
  const next = await q(queue).first()
  const story = next && (await entry(q, library, next.topic))
  const focus = await q(`SELECT theme FROM reading_signals JOIN reading_mode USING(owner) WHERE mode='morning'
 GROUP BY theme HAVING SUM(CASE WHEN kind='less' THEN -2 ELSE 1 END)>0
 ORDER BY SUM(CASE WHEN kind='less' THEN -2 ELSE 1 END) DESC,theme LIMIT 1`).first()
  return { follow: story ? { id: story.id, title: story.title } : null, theme: focus?.theme || null }
}
export async function journal({ q, all, library, url, b, owner, check, reply }) {
  const id = b?.topic || url.searchParams.get('topic')
  if (!b) {
    const view = url.searchParams.get('view')
    const studies =
      view === 'research'
        ? await all('SELECT topic,question FROM reading_study WHERE owner=? ORDER BY rowid DESC', owner)
        : []
    const signals = await all(
      'SELECT topic,kind,theme FROM reading_signals WHERE owner=? ORDER BY rowid DESC',
      owner,
    )
    const requests = await all(
      'SELECT topic,result FROM reading_queue WHERE owner=? ORDER BY rowid DESC',
      owner,
    )
    const mode = (await q('SELECT mode FROM reading_mode WHERE owner=?', owner).first())?.mode || 'off'
    const rows = await all('SELECT day,payload FROM issues ORDER BY day DESC LIMIT 30')
    const days = new Set(rows.map((r) => r.day))
    const wanted = new Set(
      [
        id,
        view === 'pair' ? url.searchParams.get('peer') : null,
        ...studies.map((s) => s.topic),
        ...signals.map((s) => s.topic),
        ...requests.flatMap((s) => [s.topic, s.result]),
      ]
        .filter(isDaily)
        .map(dayOf),
    )
    if (id && isDaily(id)) {
      const row = rows.find((r) => r.day === dayOf(id))
      const original = row ? JSON.parse(row.payload).find((s) => s.id === id) : await entry(q, library, id)
      for (const link of [...(original?.links || []), original?.parent])
        if (isDaily(link)) wanted.add(dayOf(link))
    }
    const missing = [...wanted].filter((d) => !days.has(d))
    if (missing.length)
      rows.push(
        ...(await all(
          'SELECT day,payload FROM issues WHERE day IN (SELECT value FROM json_each(?))',
          JSON.stringify(missing),
        )),
      )
    const items = [...rows.flatMap((r) => JSON.parse(r.payload).map(compact)), ...fixedStories(library)]
    const study =
      id && view === 'study'
        ? await q(
            'SELECT version,question,notes FROM reading_study WHERE owner=? AND topic=?',
            owner,
            id,
          ).first()
        : null
    return reply({ mode, signals, studies, requests, items, study })
  }
  const { op } = b
  if (op === 'mode') {
    check(['off', 'personal', 'morning'].includes(b.mode))
    await q('INSERT OR REPLACE INTO reading_mode VALUES(?,?)', owner, b.mode).run()
    return reply({ ok: true })
  }
  if (op === 'reset') {
    await q('DELETE FROM reading_signals WHERE owner=?', owner).run()
    return reply({ ok: true })
  }
  const story = await entry(q, library, id)
  check(story, 404)
  if (op === 'signal') {
    check(['later', 'visit', 'less', 'clear'].includes(b.kind))
    if (b.kind === 'clear') await q('DELETE FROM reading_signals WHERE owner=? AND topic=?', owner, id).run()
    else {
      const changed = await q(
        "INSERT OR REPLACE INTO reading_signals SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM reading_mode WHERE owner=? AND mode!='off')",
        owner,
        id,
        b.kind,
        story.theme,
        owner,
      ).run()
      check(changed.meta.changes === 1, 403)
    }
  } else if (op === 'follow') {
    check(typeof b.on === 'boolean' && !story.hold)
    if (b.on) await q('INSERT OR IGNORE INTO reading_queue(owner,topic) VALUES(?,?)', owner, id).run()
    else
      check(
        (await q('DELETE FROM reading_queue WHERE owner=? AND topic=? AND result IS NULL', owner, id).run())
          .meta.changes === 1,
        409,
      )
  } else if (op === 'study') {
    check(typeof b.version === 'string')
    const version = crypto.randomUUID()
    const changed =
      b.erase === true
        ? q('DELETE FROM reading_study WHERE owner=? AND topic=? AND version=?', owner, id, b.version)
        : (() => {
            check(
              typeof b.question === 'string' &&
                b.question.trim() &&
                b.question.length <= 400 &&
                typeof b.notes === 'string' &&
                b.notes.length <= 12000,
            )
            return b.version
              ? q(
                  'UPDATE reading_study SET version=?,question=?,notes=? WHERE owner=? AND topic=? AND version=?',
                  version,
                  b.question,
                  b.notes,
                  owner,
                  id,
                  b.version,
                )
              : q(
                  'INSERT OR IGNORE INTO reading_study VALUES(?,?,?,?,?)',
                  owner,
                  id,
                  version,
                  b.question,
                  b.notes,
                )
          })()
    check((await changed.run()).meta.changes === 1, 409)
    return reply({ version: b.erase ? '' : version })
  } else check(false)
  return reply({ ok: true })
}
export function context(s, text, check, known) {
  check(
    Object.hasOwn(themes, s.theme) &&
      Number.isFinite(s.lat) &&
      Math.abs(s.lat) <= 90 &&
      Number.isFinite(s.lon) &&
      Math.abs(s.lon) <= 180,
  )
  const geoUrl = text(s.geoUrl, 450)
  check(URL.canParse(geoUrl))
  const u = new URL(geoUrl)
  check(
    u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      !u.port &&
      /\.[a-z]{2,}$/i.test(u.hostname) &&
      !/\.(local|internal|test|invalid|example)$/i.test(u.hostname) &&
      u.pathname !== '/',
  )
  check(
    Array.isArray(s.links) &&
      s.links.length >= 2 &&
      s.links.length <= 4 &&
      new Set(s.links).size === s.links.length &&
      s.links.every((id) => known.has(id)),
  )
  return {
    theme: s.theme,
    pin: text(s.pin, 120),
    lat: s.lat,
    lon: s.lon,
    geoUrl,
    era: text(s.era, 320, 20),
    links: s.links,
  }
}
