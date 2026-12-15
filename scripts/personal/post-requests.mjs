// Private Site only. The unattended service never receives a book, a reader ID or a list of selections.
const brands = ['connected-world', 'patourlogy']
const exact = (v, keys) =>
  v &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  Object.keys(v).length === keys.length &&
  keys.every((k) => Object.hasOwn(v, k))
const normalized = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\p{C}\s]/gu, '')
const first = 'SELECT ticket FROM post_requests WHERE result IS NULL ORDER BY rowid LIMIT 1'
const active =
  "NOT EXISTS (SELECT 1 FROM delivery WHERE (setting='daily' AND mode='off') OR (setting='posts-day' AND mode=?))"

function validate(b, check) {
  if (exact(b, ['ticket', 'skip']) && b.skip === true) return null
  check(exact(b, ['ticket', 'posts']) && exact(b.posts, brands))
  const seen = new Set()
  const openings = new Set()
  for (const brand of brands) {
    const pair = b.posts[brand]
    check(exact(pair, ['facebook', 'instagram']))
    for (const [channel, value] of Object.entries(pair)) {
      const fb = channel === 'facebook'
      check(
        typeof value === 'string' &&
          value.length <= (fb ? 3000 : 2200) &&
          value.trim().length >= (fb ? 120 : 40) &&
          /[ก-ฮ]/.test(value) &&
          !/[<>\x00-\x09\x0b-\x1f\u202a-\u202e]|https?:|www\./iu.test(value),
      )
      const paragraphs = value
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
      check(paragraphs.length <= 30 && paragraphs.every((p) => normalized(p)))
      const body = normalized(value)
      const hook = normalized(paragraphs[0])
      check(!seen.has(body) && !openings.has(hook))
      seen.add(body)
      openings.add(hook)
      const formatted = paragraphs.join('\n\n')
      check(formatted.length >= (fb ? 120 : 40) && formatted.length <= (fb ? 3000 : 2200))
      pair[channel] = formatted
    }
  }
  return b.posts
}

export async function rewrites({
  service,
  url,
  b,
  db,
  q,
  all,
  owner,
  library,
  articles,
  today,
  mode,
  check,
  reply,
}) {
  const ticket = b ? b.ticket : url.searchParams.get('ticket')
  async function source(id) {
    check(typeof id === 'string', 404)
    let entry, paragraphs
    if (Object.hasOwn(library, id)) {
      entry = library[id]
      paragraphs = articles[id]
      check(!entry.hold && paragraphs?.length, 404)
    } else {
      const day = /^day-(\d{4})(\d{2})(\d{2})-[1-5]$/.exec(id)
      check(day, 404)
      const row = await q('SELECT payload FROM issues WHERE day=?', day.slice(1, 4).join('-')).first()
      entry = row && JSON.parse(row.payload).find((s) => s.id === id)
      paragraphs = entry?.paragraphs
      check(paragraphs?.length, 404)
    }
    const { title, encounter, limit, references, sources } = entry
    return { title, paragraphs, encounter, limit, references: sources ?? references }
  }
  if (service) {
    if (b || ticket !== null) {
      check(typeof ticket === 'string' && /^[a-f0-9-]{36}$/.test(ticket))
      if (!b) {
        const saved = await q('SELECT result FROM post_requests WHERE ticket=?', ticket).first()
        return reply({
          state: !saved
            ? 'missing'
            : !saved.result
              ? 'pending'
              : JSON.parse(saved.result).posts
                ? 'ready'
                : 'skipped',
        })
      }
      const payload = JSON.stringify({ day: today, posts: validate(b, check) })
      // Both the FIFO check and pause check run in the same transaction as the daily limit.
      const [write] = await db.batch([
        q(
          `UPDATE post_requests SET result=? WHERE ticket=? AND ticket=(${first}) AND ${active}`,
          payload,
          ticket,
          today,
        ),
        q(
          `INSERT OR REPLACE INTO delivery(setting,mode) SELECT 'posts-day',?
          WHERE EXISTS (SELECT 1 FROM post_requests WHERE ticket=? AND result=?)`,
          today,
          ticket,
          payload,
        ),
      ])
      check(write.meta.changes === 1, 409)
      return reply({ saved: true }, 201)
    }
    const row = await q(
      `SELECT topic,ticket FROM post_requests WHERE ticket=(${first}) AND ${active}`,
      today,
    ).first()
    return reply({ job: row ? { ticket: row.ticket, article: await source(row.topic) } : null })
  }
  const planDays = () =>
    Array.from({ length: 7 }, (_, i) =>
      new Date(Date.parse(today) + (i + 1) * 86400000).toISOString().slice(0, 10),
    )
  if (!b) {
    if (ticket !== null) {
      const row = await q(
        'SELECT result FROM post_requests WHERE owner=? AND ticket=?',
        owner,
        ticket,
      ).first()
      check(row?.result, 404)
      return reply(JSON.parse(row.result))
    }
    const weekly = url.searchParams.get('view') === 'week'
    const items = await all(
      `SELECT topic,ticket,
      json_extract(result,'$.connectedDay') connectedDay, json_extract(result,'$.reviewed') reviewed, json_extract(result,'$.day') done,
      CASE WHEN result IS NULL THEN 'pending' WHEN json_type(result,'$.posts')='object' THEN 'ready' ELSE 'skipped' END state,
      json_extract(i.payload, '$[' || (substr(topic,-1)-1) || '].title') title
      FROM post_requests p LEFT JOIN issues i ON topic GLOB 'day-*'
      AND i.day=substr(topic,5,4)||'-'||substr(topic,9,2)||'-'||substr(topic,11,2)
      WHERE owner=? ORDER BY p.rowid`,
      owner,
    )
    for (const item of items) item.title ||= library[item.topic]?.title
    if (weekly) {
      const rows = await all(
        `SELECT day, json_extract(j.value,'$.id') id, json_extract(j.value,'$.title') title,
        json_extract(j.value,'$.encounter') encounter, json_extract(j.value,'$.lens') lens
        FROM issues i, json_each(i.payload) j WHERE day BETWEEN date(?, '-6 days') AND ?
        ORDER BY day DESC, j.key`,
        today,
        today,
      )
      const recent = rows.map(({ id, title, encounter, lens, day }) => ({ id, title, encounter, lens, day }))
      const fixed = Object.entries(library)
        .filter(([id, s]) => !s.hold && articles[id]?.length)
        .map(([id, { title, lens, encounter }]) => ({ id, title, lens, encounter }))
      const drafts = await all('SELECT topic FROM books WHERE owner=?', owner)
      const used = new Set([...items, ...drafts].map((row) => row.topic))
      const candidates = [...recent, ...fixed].filter((row) => !used.has(row.id))
      return reply({ items, today, days: planDays(), mode: await mode(), candidates })
    }
    return reply({
      items: items.map(({ topic, ticket, state, title, reviewed, connectedDay }) => ({
        topic,
        ticket,
        state,
        title,
        ...(reviewed && { reviewed: true }),
        ...(connectedDay && { connectedDay }),
      })),
      mode: await mode(),
    })
  }
  if (b.op === 'planDays') {
    const { slots } = b
    check(exact(b, ['op', 'slots']) && Array.isArray(slots) && slots.length >= 1 && slots.length <= 7)
    for (const s of slots)
      check(exact(s, ['day', 'ticket']) && planDays().includes(s.day) && typeof s.ticket === 'string')
    check(
      new Set(slots.map((s) => s.day)).size === slots.length &&
        new Set(slots.map((s) => s.ticket)).size === slots.length,
    )
    // Freeze eligibility before changing any row. Concurrent fills either fit in full or do nothing.
    const result = await q(
      `WITH choices AS MATERIALIZED (
         SELECT json_extract(value,'$.day') day, json_extract(value,'$.ticket') ticket FROM json_each(?)
       ), available AS MATERIALIZED (
         SELECT p.ticket,c.day FROM choices c JOIN post_requests p ON p.ticket=c.ticket
         WHERE p.owner=? AND json_type(p.result,'$.posts')='object' AND json_extract(p.result,'$.connectedDay') IS NULL
         AND NOT EXISTS (SELECT 1 FROM post_requests x WHERE x.owner=? AND json_extract(x.result,'$.connectedDay')=c.day)
       )
       UPDATE post_requests SET result=json_set(result,'$.connectedDay',
         (SELECT day FROM available WHERE ticket=post_requests.ticket))
       WHERE owner=? AND ticket IN (SELECT ticket FROM available) AND (SELECT count(*) FROM available)=?`,
      JSON.stringify(slots),
      owner,
      owner,
      owner,
      slots.length,
    ).run()
    check(result.meta.changes === slots.length, 409)
    return reply({ ok: true })
  }
  if (b.op === 'freeDay') {
    check(exact(b, ['op', 'day', 'ticket']) && planDays().includes(b.day) && typeof ticket === 'string')
    const result = await q(
      `UPDATE post_requests SET result=json_remove(result,'$.connectedDay')
       WHERE owner=? AND ticket=? AND json_extract(result,'$.connectedDay')=?`,
      owner,
      ticket,
      b.day,
    ).run()
    check(result.meta.changes === 1, 409)
    return reply({ ok: true })
  }
  if (b.op === 'review') {
    check(
      exact(b, ['op', 'ticket', 'reviewed']) && typeof ticket === 'string' && typeof b.reviewed === 'boolean',
    )
    const result = await q(
      `UPDATE post_requests SET result=json_set(result,'$.reviewed',?)
      WHERE owner=? AND ticket=? AND json_type(result,'$.posts')='object'`,
      b.reviewed ? today : null,
      owner,
      ticket,
    ).run()
    check(result.meta.changes === 1, 409)
    return reply({ ok: true })
  }
  if (b.op === 'week') {
    check(
      exact(b, ['op', 'topics']) &&
        Array.isArray(b.topics) &&
        b.topics.length >= 1 &&
        b.topics.length <= 7 &&
        new Set(b.topics).size === b.topics.length,
    )
    for (const id of b.topics) await source(id)
    // One ordered statement. If another tab took a slot or a topic, enqueue nothing.
    const selection = JSON.stringify(b.topics.map((topic) => ({ topic, ticket: crypto.randomUUID() })))
    const inserted = await q(
      `WITH chosen AS (SELECT j.key idx, json_extract(j.value,'$.topic') topic,
       json_extract(j.value,'$.ticket') ticket FROM json_each(?) j)
       INSERT INTO post_requests(owner,topic,ticket)
       SELECT ?,topic,ticket FROM chosen
       WHERE (SELECT count(*) FROM post_requests WHERE owner=? AND result IS NULL) <= ?
       AND NOT EXISTS (SELECT 1 FROM post_requests p JOIN chosen c ON p.topic=c.topic WHERE p.owner=?)
       AND NOT EXISTS (SELECT 1 FROM books b JOIN chosen c ON b.topic=c.topic WHERE b.owner=?)
       ORDER BY idx`,
      selection,
      owner,
      owner,
      7 - b.topics.length,
      owner,
      owner,
    ).run()
    check(inserted.meta.changes === b.topics.length, 409)
    return reply({ ok: true, count: b.topics.length }, 201)
  }
  if (b.op === 'queue') {
    check(exact(b, ['op', 'topic']))
    await source(b.topic)
    await q(
      'INSERT OR IGNORE INTO post_requests(owner,topic,ticket) VALUES(?,?,?)',
      owner,
      b.topic,
      crypto.randomUUID(),
    ).run()
    return reply({ ok: true, mode: await mode() })
  }
  check(['cancel', 'dismiss'].includes(b.op) && typeof ticket === 'string')
  const action = b.op === 'cancel' ? 'IS NULL' : 'IS NOT NULL'
  const deleted = await q(
    'DELETE FROM post_requests WHERE owner=? AND ticket=? AND result ' + action,
    owner,
    ticket,
  ).run()
  check(deleted.meta.changes === 1, 409)
  return reply({ ok: true })
}
