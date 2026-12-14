import { rewrites } from './post-requests.mjs'
import { calendar } from './calendar.mjs'
import { journal, assignment, context } from './journal.mjs'
import { fixedStories } from './catalog.mjs'
import { stageDrafts } from '../matching/transfer.ts'

const lenses = ['history', 'exchange', 'landscape', 'map']
const brands = ['connected-world', 'patourlogy']
const reply = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  })
function check(test, status = 400) {
  if (!test) throw reply({ error: status }, status)
}
function text(value, max, min = 1) {
  check(
    typeof value === 'string' &&
      value.trim().length >= min &&
      value.length <= max &&
      !/[<>\x00-\x1f\u202a-\u202e]/u.test(value),
  )
  return value.trim()
}
function reference(r) {
  const raw = text(r?.url, 450)
  check(URL.canParse(raw))
  const u = new URL(raw)
  check(
    u.protocol === 'https:' &&
      !u.port &&
      !u.username &&
      !u.password &&
      /\.[a-z]{2,}$/i.test(u.hostname) &&
      !/\.(local|internal|test|invalid|example)$/i.test(u.hostname) &&
      u.pathname !== '/',
  )
  return { url: u.href, title: text(r.title, 150), locator: text(r.locator, 230) }
}
export function validate(stories, day, previous, known = new Set(), follow = null) {
  check(Array.isArray(stories) && stories.length === 5)
  const norm = (v) =>
    v
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\p{P}\p{Z}\p{C}\s]/gu, '')
  const titles = new Set(previous.map(norm))
  const result = stories.map((s, i) => {
    check(
      lenses.includes(s?.lens) &&
        Array.isArray(s.paragraphs) &&
        s.paragraphs.length >= 4 &&
        s.paragraphs.length <= 6,
    )
    check(Array.isArray(s.references) && s.references.length >= 2 && s.references.length <= 4)
    const references = s.references.map(reference)
    check(new Set(references.map((r) => new URL(r.url).hostname.replace(/^www\./, ''))).size >= 2)
    const title = text(s.title, 130, 12)
    check(/[ก-๙]/.test(title) && !titles.has(norm(title)), 409)
    titles.add(norm(title))
    const paragraphs = s.paragraphs.map((p) => text(p, 800, 60))
    check(
      new Set(paragraphs).size === paragraphs.length &&
        paragraphs.every((p) => /[ก-๙]/.test(p)) &&
        /\([A-Za-z]/.test(paragraphs.join(' ')),
    )
    const question = text(s.question, 180),
      invitation = text(s.invitation, 180)
    check(norm(question) !== norm(invitation))
    return {
      ...context(s, text, check, known),
      ...(s.parent ? { parent: s.parent } : {}),
      id: 'day-' + day.replaceAll('-', '') + '-' + (i + 1),
      title,
      label: text(s.label, 45),
      lens: s.lens,
      place: text(s.place, 75),
      question,
      invitation,
      connection: text(s.connection, 280),
      encounter: text(s.encounter, 280),
      limit: text(s.limit, 260),
      paragraphs,
      references,
    }
  })
  check(new Set(result.map((s) => s.lens)).size >= 3)
  const parents = result.filter((s) => s.parent)
  check(parents.length === (follow ? 1 : 0) && (!follow || parents[0].parent === follow.id), 409)
  return result
}
export async function api(req, db, library, now = new Date(), articles = {}) {
  try {
    const url = new URL(req.url),
      path = url.pathname.slice(5),
      post = req.method === 'POST'
    const owner = req.headers.get('oai-authenticated-user-id')
    const origin = req.headers.get('origin')
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Bangkok' }).format(now)
    const service = path === 'brief' || path === 'issue' || path === 'rewrite-task'
    if (service) check(!owner && !origin && !req.headers.has('sec-fetch-site'), 403)
    else if (path !== 'daily') check(owner, 403)
    check(post || req.method === 'GET', 405)
    let b
    if (post) {
      check(service || origin === url.origin, 403)
      check(req.headers.get('content-type')?.split(';')[0] === 'application/json', 415)
      check(Number(req.headers.get('content-length') || 0) <= 110000, 413)
      const raw = await req.text()
      check(new TextEncoder().encode(raw).length <= 110000, 413)
      try {
        b = JSON.parse(raw)
      } catch {
        check(false)
      }
      check(b && typeof b === 'object' && !Array.isArray(b))
    }
    const q = (sql, ...args) => (args.length ? db.prepare(sql).bind(...args) : db.prepare(sql))
    const all = async (...p) => (await q(...p).all()).results
    const mode = async () =>
      (await q("SELECT mode FROM delivery WHERE setting='daily'").first())?.mode || 'on'
    if (path === 'rewrites' || path === 'rewrite-task')
      return await rewrites({ service, url, b, db, q, all, owner, library, articles, today, mode, check, reply })
    if (path === 'calendar') return await calendar({ q, all, library, url, b, owner, check, reply, today })
    if (path === 'paths') return await journal({ q, all, library, url, b, owner, check, reply })
    if (service) {
      check(post === (path === 'issue'), 405)
      const recent = await all(
        "SELECT day,json_extract(payload,'$[0].title','$[1].title','$[2].title','$[3].title','$[4].title') titles FROM issues ORDER BY day DESC LIMIT 60",
      )
      const titles = [
        ...Object.values(library).map((s) => s.title),
        ...recent.flatMap((r) => JSON.parse(r.titles)),
      ]
      const active = await mode()
      const ready = recent[0]?.day === today
      if (!post && (active === 'off' || ready)) return reply({ today, mode: active, ready, titles })
      const plan = await assignment(q, library)
      const targets = fixedStories(library).map((s) => [s.id, s.title])
      for (const r of recent.slice(0, 10))
        JSON.parse(r.titles).forEach((title, i) =>
          targets.push(['day-' + r.day.replaceAll('-', '') + '-' + (i + 1), title]),
        )
      if (!post) return reply({ today, mode: active, ready, titles, targets, ...plan })
      check(b.day === today, 400)
      const stories = validate(b.stories, today, titles, new Set(targets.map((t) => t[0])), plan.follow)
      const insert = q(
        "INSERT OR IGNORE INTO issues(day,payload) SELECT ?,? WHERE NOT EXISTS (SELECT 1 FROM delivery WHERE setting='daily' AND mode='off')",
        today,
        JSON.stringify(stories),
      )
      const child = stories.find((s) => s.parent)
      const inserted = child
        ? (
            await db.batch([
              q(
                "INSERT OR IGNORE INTO issues(day,payload) SELECT ?,? WHERE NOT EXISTS (SELECT 1 FROM delivery WHERE setting='daily' AND mode='off') AND (SELECT topic FROM reading_queue WHERE result IS NULL ORDER BY rowid LIMIT 1)=?",
                today,
                JSON.stringify(stories),
                child.parent,
              ),
              q(
                'UPDATE reading_queue SET result=? WHERE topic=? AND result IS NULL AND EXISTS (SELECT 1 FROM issues WHERE day=? AND payload=?)',
                child.id,
                child.parent,
                today,
                JSON.stringify(stories),
              ),
            ])
          )[0]
        : await insert.run()
      check(inserted.meta.changes === 1, 409)
      return reply({ day: today, count: stories.length }, 201)
    }
    if (path === 'daily' && !post) {
      const before = url.searchParams.get('before') || '9999-12-31'
      const day = url.searchParams.get('day')
      const row = day
        ? await q('SELECT * FROM issues WHERE day=?', day).first()
        : await q('SELECT * FROM issues WHERE day<? ORDER BY day DESC LIMIT 1', before).first()
      const older = row
        ? await q('SELECT day FROM issues WHERE day<? ORDER BY day DESC LIMIT 1', row.day).first()
        : null
      return reply({ today, day: row?.day, older: older?.day, stories: row ? JSON.parse(row.payload) : [] })
    }
    if (path === 'shelf' && !post) {
      const stars = await all('SELECT topic FROM favorites WHERE owner=? ORDER BY rowid DESC', owner)
      const drafts = await all(
        `SELECT topic,version,substr(json_extract(j.value,'$[0]'),length(topic)+2) brand,
     json_extract(j.value,'$[1][#-1].draft.title') title,json_array_length(j.value,'$[1]') count
     FROM books b,json_each(b.history) j WHERE owner=? ORDER BY b.rowid DESC`,
        owner,
      )
      const related = new Set([...stars, ...drafts].map((r) => r.topic))
      const titles = { ...library }
      // Select just the requested daily titles, without returning entire past issues.
      for (const row of await all(
        `SELECT j.value AS id, json_extract(i.payload, '$[' || (substr(j.value,-1)-1) || '].title') title
     FROM json_each(?) j JOIN issues i ON i.day=substr(j.value,5,4)||'-'||substr(j.value,9,2)||'-'||substr(j.value,11,2)`,
        JSON.stringify([...related].filter((t) => t.startsWith('day-'))),
      ))
        titles[row.id] = { title: row.title }
      const prefs = await q('SELECT lenses FROM preferences WHERE owner=?', owner).first()
      return reply({
        stars: stars.map((r) => r.topic),
        drafts,
        titles,
        mode: await mode(),
        lenses: JSON.parse(prefs?.lenses || '[]'),
      })
    }
    if (path === 'settings' && post) {
      if (['on', 'off'].includes(b.mode))
        await q("INSERT OR REPLACE INTO delivery VALUES('daily',?)", b.mode).run()
      else {
        check(Array.isArray(b.lenses) && b.lenses.length <= 4 && b.lenses.every((l) => lenses.includes(l)))
        await q(
          'INSERT OR REPLACE INTO preferences VALUES(?,?)',
          owner,
          JSON.stringify([...new Set(b.lenses)]),
        ).run()
      }
      return reply({ ok: true })
    }
    const id = text(post ? b.topic : url.searchParams.get('topic'), 40)
    if (!Object.hasOwn(library, id)) {
      check(/^day-\d{8}-[1-5]$/.test(id), 404)
      check(
        await q(
          'SELECT day FROM issues WHERE day=?',
          [id.slice(4, 8), id.slice(8, 10), id.slice(10, 12)].join('-'),
        ).first(),
        404,
      )
    }
    if (path === 'favorite' && post) {
      check(typeof b.on === 'boolean')
      await q(
        b.on
          ? 'INSERT OR IGNORE INTO favorites VALUES(?,?)'
          : 'DELETE FROM favorites WHERE owner=? AND topic=?',
        owner,
        id,
      ).run()
      return reply({ ok: true })
    }
    check(path === 'book' && !library[id]?.hold, 404)
    const old = await q('SELECT * FROM books WHERE owner=? AND topic=?', owner, id).first()
    const history = JSON.parse(old?.history || '[]'),
      version = old?.version || ''
    if (!post) return reply({ history, version })
    check(b.version === version, 409)
    let next
    if (b.erase === true) {
      check(brands.includes(b.brand) && b.changes === undefined)
      next = history.filter(([key]) => key !== id + '/' + b.brand)
      check(history.length > next.length, 409)
    } else {
      const batch = b.changes !== undefined
      if(batch) check(b.brand === undefined && b.draft === undefined && Array.isArray(b.changes))
      try {
        next = stageDrafts(id, history, batch ? b.changes : [{brand:b.brand, draft:b.draft}])
      } catch {
        check(false)
      }
    }
    const token = crypto.randomUUID(),
      payload = JSON.stringify(next)
    check(new TextEncoder().encode(payload).length < 1500000, 413)
    const write = !old
      ? q('INSERT OR IGNORE INTO books VALUES(?,?,?,?)', owner, id, token, payload)
      : !next.length
        ? q('DELETE FROM books WHERE owner=? AND topic=? AND version=?', owner, id, version)
        : q(
            'UPDATE books SET history=?,version=? WHERE owner=? AND topic=? AND version=?',
            payload,
            token,
            owner,
            id,
            version,
          )
    check((await write.run()).meta.changes === 1, 409)
    return reply({ version: next.length ? token : '', history: next })
  } catch (err) {
    return err instanceof Response ? err : reply({ error: 503 }, 503)
  }
}
