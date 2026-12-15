import { excerpts, previewLayout } from '../scripts/matching/formats.ts'
import { readingCopy } from '../scripts/personal/reading-copy.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { api } from '../scripts/personal/service.mjs'
import { propose } from '../scripts/matching/transfer.ts'
import { match, decide, fresh } from '../scripts/matching/model.mjs'
import catalog from '../dist/deep/angle-data.mjs'

const origin = 'https://site.test'
function setup() {
  let now = new Date('2026-12-13T17:01:00Z')
  const sql = new DatabaseSync(':memory:')
  sql.exec(readFileSync('scripts/personal/drizzle/0000_reader.sql', 'utf8'))
  sql.exec(readFileSync('scripts/personal/drizzle/0003_paths.sql', 'utf8'))
  sql.exec(readFileSync('scripts/personal/drizzle/0004_calendar.sql', 'utf8'))
  sql.exec(readFileSync('scripts/personal/drizzle/0005_post_requests.sql', 'utf8'))
  const db = {
    batch: (statements) => statements.map((s) => s.run()),
    prepare(query) {
      const stmt = sql.prepare(query)
      let params = []
      return {
        bind(...p) {
          params = p
          return this
        },
        run: () => ({ meta: stmt.run(...params) }),
        all: () => ({ results: stmt.all(...params) }),
        first: () => stmt.get(...params),
      }
    },
  }
  const library = Object.fromEntries(catalog.entries.map((s) => [s.id, s]))
  const articles = readingCopy(library)
  const call = async (path, owner, body, extra = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(owner ? { 'oai-authenticated-user-id': owner, origin } : {}),
      ...extra,
    }
    const request = new Request(origin + '/api/' + path, {
      headers,
      ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}),
    })
    const res = await api(request, db, library, now, articles)
    return { ...(await res.json()), status: res.status }
  }
  call.tomorrow = () => {
    now = new Date(now.getTime() + 86400000)
  }
  return call
}
const day = '2026-12-14'
const stories = Array.from({ length: 5 }, (_, i) => ({
  theme: 'sea',
  pin: 'สถานที่',
  lat: 0,
  lon: 1,
  era: 'เหตุการณ์ในอดีตที่เกี่ยวข้องกับหัวข้อ',
  geoUrl: 'https://a.org/map',
  links: ['water', 'atlas'],
  label: 'หัวข้อ',
  title: 'เรื่องทดสอบตัวอย่างที่ ' + i,
  place: 'สถานที่',
  lens: ['map', 'exchange', 'history'][i % 3],
  question: 'อะไร',
  invitation: 'ที่ไหน',
  connection: 'เรื่องเล่า',
  encounter: 'ชวนสังเกต',
  limit: 'ข้อจำกัด',
  paragraphs: [1, 2, 3, 4].map((n) => n + ' ตัวอย่าง (Example) ' + 'ข้อความภาษาไทย'.repeat(5)),
  references: ['a', 'b'].map((k) => ({
    title: 'แหล่งข้อมูล',
    url: 'https://' + k + '.org/path',
    locator: 'บทหนึ่ง',
  })),
}))
test('only unattended complete Thai issues, Bangkok cutoff, pause and no replay', async () => {
  const call = setup()
  assert.equal((await call('brief')).today, day)
  assert.equal((await call('issue', 'a', { day, stories })).status, 403)
  assert.equal((await call('issue', null, { day, stories: stories.slice(1) })).status, 400)
  const invalid = structuredClone(stories)
  invalid[0].references[0].url = 'javascript:alert(1)'
  assert.equal((await call('issue', null, { day, stories: invalid })).status, 400)
  await call('settings', 'a', { mode: 'off' })
  assert.equal((await call('issue', null, { day, stories })).status, 409)
  await call('settings', 'a', { mode: 'on' })
  assert.equal((await call('issue', null, { day, stories })).status, 201)
  assert.equal((await call('issue', null, { day, stories })).status, 409)
  assert.equal((await call('brief')).ready, true)
  assert.equal((await call('daily')).stories.length, 5)
})
test('daily writing, owner isolation, conflict, brand-specific deletion and privacy', async () => {
  const call = setup()
  await call('issue', null, { day, stories })
  const topic = match((await call('daily')).stories[0], catalog.brands, catalog.pillars)
  const items = propose(topic, decide(topic, fresh(topic), 'suggestion'))
  const payload = {
    topic: topic.id,
    version: '',
    brand: items[0].brand,
    draft: { ...items[0].draft, title: 'private test title', instagram: 'private IG caption' },
  }
  assert.equal((await call('shelf')).status, 403)
  assert.equal((await call('book', 'alice', payload, { origin: 'https://other.test' })).status, 403)
  assert.equal((await call('book', 'alice', { ...payload, topic: 'border' })).status, 404)
  const first = await call('book', 'alice', payload)
  assert.equal(first.status, 200)
  const weekly = await call('rewrites?view=week', 'alice')
  assert(!weekly.candidates.some((row) => row.id === topic.id))
  assert(!JSON.stringify(weekly).includes(payload.draft.instagram))
  assert((await call('rewrites?view=week', 'bob')).candidates.some((row) => row.id === topic.id))
  const overlap = await call('rewrites', 'alice', { op: 'week', topics: ['water', topic.id] })
  assert.equal(overlap.status, 409)
  assert.equal((await call('rewrites', 'alice')).items.length, 0)
  assert.equal((await call('book', 'alice', payload)).status, 409)
  const second = await call('book', 'alice', {
    ...payload,
    version: first.version,
    brand: items[1].brand,
    draft: items[1].draft,
  })
  assert.equal(second.history.length, 2)
  const saved = (await call('book?topic=' + topic.id, 'alice')).history
  assert.equal(saved[0][1][0].draft.instagram, payload.draft.instagram)
  assert.equal(saved[1][1][0].draft.instagram, undefined)
  assert.deepEqual((await call('book?topic=' + topic.id, 'bob')).history, [])
  assert.ok(!JSON.stringify(await call('brief')).includes(payload.draft.instagram))
  await call('favorite', 'alice', { topic: topic.id, on: true })
  const shelf = await call('shelf', 'alice')
  assert.equal(shelf.titles[topic.id].title, topic.title)
  assert.equal(shelf.drafts.length, 2)
  assert.ok(!JSON.stringify(shelf).includes(payload.draft.instagram))
  for (const item of items) {
    const board = await call(calendarPath({ brand: item.brand }), 'alice')
    assert.equal(board.items.find((s) => s.id === topic.id).draft, item.draft.pillar)
    assert(!JSON.stringify(board).includes('private test title'))
    assert.equal(
      (await call(calendarPath({ brand: item.brand }), 'bob')).items.find((s) => s.id === topic.id).draft,
      undefined,
    )
  }
  assert.equal((await call('shelf', 'bob')).drafts.length, 0)
  assert.equal((await call('shelf', 'bob')).stars.length, 0)
  assert.equal(
    (await call('book?topic=' + topic.id, 'alice')).history[0][1][0].draft.title,
    payload.draft.title,
  )
  assert.ok(!JSON.stringify(await call('brief')).includes(payload.draft.title))
  const left = await call('book', 'alice', { ...payload, version: second.version, erase: true })
  assert.equal(left.history.length, 1)
  assert.equal(left.history[0][0], topic.id + '/patourlogy')
})

test('private research and explicit follow-up are independent, write-once and reversible before delivery', async () => {
  const call = setup()
  const topic = 'water',
    write = (b) => call('paths', 'reader', { topic, ...b })
  const note = { op: 'study', version: '', question: 'private question', notes: 'private notebook' }
  assert.equal((await call('paths')).status, 403)
  assert.equal((await call('paths', 'reader', note, { origin: 'https://other.test' })).status, 403)
  const first = await write(note)
  assert.equal(first.status, 200)
  assert.equal((await write(note)).status, 409)
  assert.equal((await call('paths?topic=water&view=study', 'other')).study ?? null, null)
  assert.equal((await call('paths?topic=water&view=study', 'reader')).study.notes, note.notes)
  assert.equal((await call('brief')).follow, null)
  assert.equal((await write({ op: 'follow', topic: 'border', on: true })).status, 400)
  await write({ op: 'follow', on: true })
  await write({ op: 'follow', on: false })
  assert.equal((await call('brief')).follow, null)
  await write({ op: 'follow', on: true })
  const brief = await call('brief')
  assert.deepEqual(brief.follow, { id: topic, title: catalog.entries.find((s) => s.id === topic).title })
  assert(!JSON.stringify(brief).includes('private'))
  assert.equal((await call('issue', null, { day, stories })).status, 409)
  const linked = structuredClone(stories)
  linked[0].parent = topic
  assert.equal((await call('issue', null, { day, stories: linked })).status, 201)
  assert.equal((await write({ op: 'follow', on: false })).status, 409)
  assert.equal((await write({ op: 'study', version: first.version, erase: true })).status, 200)
  const journal = await call('paths?view=research', 'reader')
  assert.equal(journal.studies.length, 0)
  assert.equal(journal.requests[0].result, 'day-20261214-1')
  assert.equal(journal.items.length, 52)
  assert.equal(journal.items[0].theme, 'sea')
  assert.equal(journal.items[0].parent, topic)
})
test('learning requires explicit consent, sharing has a second switch, reset keeps notes', async () => {
  const call = setup()
  const post = (b) => call('paths', 'reader', b)
  const signal = { op: 'signal', topic: 'atlas', kind: 'visit' }
  assert.equal((await call('paths', 'reader')).mode, 'off')
  assert.equal((await post(signal)).status, 403)
  await post({ op: 'mode', mode: 'personal' })
  assert.equal((await post(signal)).status, 200)
  assert.equal((await call('brief')).theme, null)
  await post({ op: 'mode', mode: 'morning' })
  assert.equal((await call('brief')).theme, 'maps')
  await post({ op: 'mode', mode: 'off' })
  assert.equal((await call('brief')).theme, null)
  await post({ op: 'mode', mode: 'morning' })
  await post({ ...signal, kind: 'less' })
  assert.equal((await call('brief')).theme, null)
  await post({ op: 'study', topic: 'atlas', version: '', question: 'example', notes: '' })
  await post({ op: 'reset' })
  const state = await call('paths?view=research', 'reader')
  assert.equal(state.signals.length, 0)
  assert.equal(state.studies.length, 1)
})
test('geographic and story links in new editions must be complete and valid', async () => {
  const call = setup()
  for (const patch of [
    { lat: 91 },
    { lon: null },
    { geoUrl: 'javascript:alert(1)' },
    { links: ['water', 'fake'] },
    { links: ['water', 'water'] },
    { era: '' },
    { theme: 'unknown' },
  ]) {
    const broken = structuredClone(stories)
    Object.assign(broken[0], patch)
    assert.equal((await call('issue', null, { day, stories: broken })).status, 400)
  }
})
test('all fixed entries have documented pins and reading paths, comparisons respond to explicit choices only', async () => {
  const { related, ranked } = await import('../scripts/personal/paths.mjs')
  const call = setup()
  const p = await call('paths', 'reader')
  const set = new Set(p.items.map((i) => i.id))
  assert.equal(set.size, 47)
  for (const story of p.items) {
    assert(
      story.era &&
        story.pin &&
        story.geoUrl.startsWith('https://') &&
        Number.isFinite(story.lat) &&
        Number.isFinite(story.lon),
    )
    assert(related(story, p.items, p).length, story.id)
    for (const link of story.links) assert(link.startsWith('day-') || set.has(link), link)
  }
  const first = ranked(p.items, p, 'visit', 0)[0].s.id
  p.signals = [{ topic: 'special-locks', theme: 'sea', kind: 'visit' }]
  assert.equal(ranked(p.items, p, 'visit', 0)[0].s.id, first)
  p.mode = 'personal'
  assert.equal(ranked(p.items, p, 'visit', 0)[0].s.id, 'special-locks')
})

import {
  fill,
  suggestions,
  balance,
  freshness,
  shift,
  category,
  timing,
} from '../scripts/personal/calendar-model.mjs'
const scope = { month: '2026-12', brand: 'connected-world', channel: 'facebook' }
const calendarPath = (fields) => 'calendar?' + new URLSearchParams({ ...scope, ...fields })

test('monthly ideas use only eligible stories, dated hooks and separate brand/channel mixes', async () => {
  const call = setup()
  await call('issue', null, { day, stories })
  assert.equal(shift('2026-12', 1), '2027-01')
  assert.equal(shift('2027-01', -1), '2026-12')
  for (const brand of ['connected-world', 'patourlogy'])
    for (const channel of ['facebook', 'instagram']) {
      const data = await call(calendarPath({ brand, channel }), 'a')
      assert.equal(data.status, 200)
      assert.equal(data.items.length, 51)
      assert(!data.items.some((s) => s.id === 'border'))
      assert.equal(
        data.pillars.reduce((sum, p) => sum + p[channel], 0),
        100,
      )
      assert(data.items.every((s) => data.pillars.some((p) => p.id === category(s, brand))))
      const picks = fill(data)
      assert.equal(new Set(picks.map((p) => p.id)).size, 4)
      assert.equal(
        balance(data, picks).reduce((sum, p) => sum + p.share, 0),
        100,
      )
      assert(picks.some((p) => p.id === 'special-samoa' || p.id === 'special-midnight'))
      const light = data.items.find((s) => s.id === 'lead-light')
      assert.equal(timing(light, data.month).kind, 'solar')
      assert(light.light > light.opposite)
      assert.equal(
        timing(
          data.items.find((s) => s.id === 'special-samoa'),
          '2026-06',
        ).kind,
        'any',
      )
      const other = { ...data, previous: picks }
      assert(!fill(other).some((p) => picks.some((x) => x.id === p.id)))
      assert.equal(suggestions(data, picks).length, 47)
    }
})
test('calendar saves are explicit, versioned, separated by owner, brand, month and channel', async () => {
  const call = setup()
  const path = calendarPath()
  assert.equal((await call(path)).status, 403)
  const data = await call(path, 'a')
  const body = { ...scope, op: 'save', version: '', picks: fill(data) }
  assert.equal((await call('calendar', 'a', body, { origin: 'https://other.test' })).status, 403)
  assert.equal((await call('calendar', null, body)).status, 403)
  for (const patch of [
    { month: '2026-13' },
    { brand: '__proto__' },
    { channel: 'other' },
    { picks: [...body.picks, body.picks[0]] },
    { picks: [body.picks[0], body.picks[0]] },
    { picks: [{ id: 'border', pillar: 'history' }] },
    { picks: [{ id: 'day-20270101-2', pillar: 'maps' }] },
    { picks: [{ id: 'atlas', pillar: 'art' }] },
  ]) {
    assert.equal((await call('calendar', 'a', { ...body, ...patch })).status, 400)
  }
  const saved = await call('calendar', 'a', body)
  assert.equal(saved.status, 200)
  assert.equal((await call('calendar', 'a', body)).status, 409)
  assert.deepEqual((await call(path, 'a')).picks, body.picks)
  assert.deepEqual((await call(path, 'b')).picks, [])
  for (const change of [{ brand: 'patourlogy' }, { month: '2027-01' }, { channel: 'instagram' }])
    assert.deepEqual((await call(calendarPath(change), 'a')).picks, [])
  assert.deepEqual((await call(calendarPath({ month: '2027-01' }), 'a')).previous, body.picks)
  const edited = await call('calendar', 'a', { ...body, picks: body.picks.slice(1), version: saved.version })
  assert.equal(edited.status, 200)
  assert.equal((await call('calendar', 'a', { ...body, picks: [], version: saved.version })).status, 409)
  assert.equal((await call('calendar', 'a', { ...body, picks: [], version: edited.version })).status, 200)
  assert.deepEqual((await call(path, 'a')).picks, [])
})
test('source reminders use Bangkok review dates, separate from the morning brief and private records', async () => {
  const call = setup(),
    path = calendarPath()
  const review = { op: 'review', topic: 'water', on: true, checked: '2099-01-01' }
  const get = async (owner) => (await call(path, owner)).items.find((s) => s.id === 'water')
  assert.equal(freshness(await get('a'), day, scope.month), 'unknown')
  const before = await call('brief')
  assert.equal((await call('calendar', 'a', review)).checked, day)
  assert.equal(freshness(await get('a'), day, scope.month), 'recent')
  assert.equal(freshness(await get('a'), day, '2027-03'), 'due')
  assert.equal((await get('b')).checked, null)
  assert.deepEqual(await call('brief'), before)
  assert.equal((await call('calendar', 'a', { ...review, on: false })).checked, null)
  assert.equal((await get('a')).checked, null)
})

test('a paired save checks both drafts before committing one version of the owner book', async () => {
  const call = setup()
  const topic = match(
    catalog.entries.find((t) => t.id === 'water'),
    catalog.brands,
    catalog.pillars,
  )
  const changes = propose(topic, decide(topic, fresh(topic), 'suggestion')).map(({ brand, draft }) => ({
    brand,
    draft: { ...draft, instagram: 'คำบรรยาย ' + brand },
  }))
  const payload = { topic: topic.id, version: '', changes }
  const read = () => call('book?topic=water', 'owner')
  const save = async (p) => call('book', 'owner', p)
  assert.equal((await call('book', null, payload)).status, 403)
  assert.equal((await call('book', 'owner', payload, { origin: 'https://other.test' })).status, 403)
  assert.equal((await save({ ...payload, topic: 'border' })).status, 404)
  const invalid = structuredClone(changes)
  invalid[1].draft.title = ''
  for (const rejected of [[], [changes[0], changes[0]], invalid, [...changes, changes[0]]]) {
    assert.equal((await save({ ...payload, changes: rejected })).status, 400)
    assert.deepEqual((await read()).history, [])
  }
  const first = await save(payload)
  assert.equal(first.status, 200)
  assert.equal(first.history.length, 2)
  assert.equal((await save(payload)).status, 409)
  assert.deepEqual((await call('book?topic=water', 'other')).history, [])
  const version = first.version
  const duplicate = structuredClone(changes)
  duplicate[1].draft.instagram = duplicate[0].draft.instagram
  assert.equal((await save({ ...payload, version, changes: duplicate })).status, 400)
  assert.equal((await save({ ...payload, version, erase: true, brand: changes[0].brand })).status, 400)
  assert.deepEqual(await read(), first)
  const swapped = structuredClone(changes)
  swapped[0].draft.instagram = changes[1].draft.instagram
  swapped[1].draft.instagram = changes[0].draft.instagram
  const second = await save({ ...payload, version, changes: swapped })
  assert.equal(second.status, 200)
  assert.notEqual(second.version, version)
  for (const [i, [key, rows]] of second.history.entries()) {
    assert.equal(key, 'water/' + changes[i].brand)
    assert.equal(rows.length, 2)
    assert.deepEqual(rows[0], first.history[i][1][0])
    assert.equal(rows[1].draft.instagram, swapped[i].draft.instagram)
  }
  assert.equal((await save({ ...payload, version })).status, 409)
  assert.deepEqual(await read(), second)
})

function four() {
  const sample = 'ตัวอย่างข้อความภาษาไทยสำหรับทดสอบในระบบเท่านั้น'.repeat(3)
  return Object.fromEntries(
    ['connected-world', 'patourlogy'].map((brand, i) => [
      brand,
      {
        facebook: 'เปิดเรื่องที่ ' + i + '\n\n' + sample,
        instagram: 'ภาพที่ ' + i + '\n\n' + sample,
      },
    ]),
  )
}
test('morning rewrites only a selected public article, never a favorite, draft or reader note', async () => {
  const call = setup()
  const topic = 'day-20261214-3'
  await call('issue', null, { day, stories })
  await call('favorite', 'owner', { topic, on: true })
  await call('paths', 'owner', { op: 'study', topic, version: '', notes: 'secret', question: 'private' })
  assert.equal((await call('rewrite-task')).job, null)
  assert.equal((await call('rewrite-task', 'owner')).status, 403)
  assert.equal((await call('rewrite-task', null, null, { 'sec-fetch-site': 'same-origin' })).status, 403)
  assert.equal((await call('rewrites')).status, 403)
  assert.equal(
    (await call('rewrites', 'owner', { op: 'queue', topic }, { origin: 'https://other.test' })).status,
    403,
  )
  for (const id of ['day-20261213-1', 'day-20261214-6', 'border', 'toString', 'lead-ports'])
    assert.equal((await call('rewrites', 'owner', { op: 'queue', topic: id })).status, 404)
  assert.equal((await call('rewrites', 'owner', { op: 'queue', topic, notes: 'private' })).status, 400)
  for (let i = 0; i < 2; i++)
    assert.equal((await call('rewrites', 'owner', { op: 'queue', topic })).status, 200)
  const { items } = await call('rewrites', 'owner')
  assert.equal(items.length, 1)
  assert.equal(items[0].title, stories[2].title)
  assert.equal(items[0].state, 'pending')
  const { job } = await call('rewrite-task')
  assert.deepEqual(Object.keys(job), ['ticket', 'article'])
  const { title, paragraphs, encounter, limit, references } = stories[2]
  assert.deepEqual(job.article, { title, paragraphs, encounter, limit, references })
  const { ticket } = job
  assert.equal((await call('rewrites', 'other')).items.length, 0)
  assert.equal((await call('rewrites', 'other', { op: 'cancel', ticket })).status, 409)
  assert.equal((await call('rewrite-task', 'owner', { ticket, posts: four() })).status, 403)
  assert.equal((await call('rewrites', 'owner', { op: 'cancel', ticket })).status, 200)
  await call('rewrites', 'owner', { op: 'queue', topic })
  assert.equal((await call('rewrite-task', null, { ticket, posts: four() })).status, 409)
  assert.notEqual((await call('rewrite-task')).job.ticket, ticket)
})
test('complete paired posts only, atomic pause, no implicit draft save or duplicate morning delivery', async () => {
  const call = setup()
  for (const topic of ['water', 'dejima', 'chilli', 'atlas', 'dust'])
    await call('rewrites', 'a', { op: 'queue', topic })
  const { items } = await call('rewrites', 'a')
  assert.equal(items.length, 5)
  const { ticket, article } = (await call('rewrite-task')).job
  assert.equal(article.title, items[0].title)
  assert(article.paragraphs.length > 10 && article.references.length)
  const read = 'rewrite-task?ticket=' + ticket
  assert.equal((await call('rewrite-task', null, { ticket: items[1].ticket, posts: four() })).status, 409)
  for (const mutate of [
    (p) => delete p.patourlogy.instagram,
    (p) => delete p.patourlogy,
    (p) => (p.patourlogy.extra = 'yes'),
    (p) => (p.patourlogy.instagram = 'สั้น'),
    (p) => (p.patourlogy.instagram = 'ก'.repeat(2201)),
    (p) => (p.patourlogy.instagram = 'ก'.repeat(2198) + '\nข'),
    (p) => (p.patourlogy.facebook += '<script>'),
    (p) => (p.patourlogy.facebook += 'https://example.org/'),
    (p) => (p.patourlogy.instagram = p['connected-world'].instagram),
    (p) => (p.patourlogy.facebook = p['connected-world'].facebook + ' อีกนิด'),
  ]) {
    const posts = four()
    mutate(posts)
    assert.equal((await call('rewrite-task', null, { ticket, posts })).status, 400)
  }
  const post = () => call('rewrite-task', null, { ticket, posts: four() })
  await call('settings', 'a', { mode: 'off' })
  assert.equal((await call('rewrite-task')).job, null)
  assert.equal((await post()).status, 409)
  await call('settings', 'a', { mode: 'on' })
  assert.equal((await call(read)).state, 'pending')
  assert.equal((await post()).status, 201)
  assert.equal((await post()).status, 409)
  assert.deepEqual(await call(read), { state: 'ready', status: 200 })
  assert.deepEqual((await call('rewrites?ticket=' + ticket, 'a')).posts, four())
  assert.equal((await call('rewrites?ticket=' + ticket, 'b')).status, 404)
  assert.deepEqual((await call('shelf', 'a')).drafts, [])
  assert.equal((await call('rewrites', 'a', { op: 'cancel', ticket })).status, 409)
  assert.equal((await call('rewrites', 'a', { op: 'dismiss', ticket })).status, 200)
  assert.equal((await call(read)).state, 'missing')
  assert.equal((await call('rewrite-task')).job, null)
  call.tomorrow()
  const next = (await call('rewrite-task')).job
  assert.equal(next.ticket, items[1].ticket)
  assert.equal((await call('rewrite-task', null, { ticket: next.ticket, skip: true })).status, 201)
  assert.equal((await call('rewrites', 'a')).items[0].state, 'skipped')
})

test('social layout choices stay inside each brand, channel and revision', async () => {
  const call = setup()
  const topic = match(
    catalog.entries.find((t) => t.id === 'water'),
    catalog.brands,
    catalog.pillars,
  )
  const pair = propose(topic, decide(topic, fresh(topic), 'suggestion')).map(({ brand, draft }) => ({
    brand,
    draft,
  }))
  const save = (version, changes) => call('book', 'owner', { topic: topic.id, version, changes })
  const first = await save('', pair)
  assert.equal(first.status, 200)
  for (const layouts of [
    null,
    [],
    42,
    { Facebook: 'Video' },
    { instagram: 'Album' },
    { other: 'Single Post' },
    { Facebook: ['Album'] },
  ]) {
    const bad = structuredClone(pair)
    bad[1].draft.layouts = layouts
    assert.equal((await save(first.version, bad)).status, 400)
  }
  const changes = structuredClone(pair)
  changes[0].draft.layouts = { Facebook: 'Single Post', Instagram: 'Carousel' }
  changes[1].draft.layouts = { Facebook: 'Album' }
  const second = await save(first.version, changes)
  assert.equal(second.status, 200)
  for (const [key, rows] of second.history) {
    assert.equal(rows[0].draft.layouts, undefined)
    assert.deepEqual(rows[1].draft.layouts, changes.find((c) => key.endsWith('/' + c.brand)).draft.layouts)
  }
  assert.equal((await save(first.version, changes)).status, 409)
  assert.equal((await call('book?topic=water', 'another')).history.length, 0)
  const posters = structuredClone(changes)
  posters[0].draft.layouts = { Facebook: 'Poster 4:5', Instagram: 'Square 1:1' }
  posters[1].draft.layouts = { Facebook: 'Square 1:1', Instagram: 'Poster 4:5' }
  const third = await save(second.version, posters)
  assert.equal(third.status, 200)
  for (const [key, rows] of third.history) {
    const i = posters.findIndex((c) => key.endsWith('/' + c.brand))
    assert.deepEqual(rows.at(-1).draft.layouts, posters[i].draft.layouts)
    assert.deepEqual(rows.at(-2).draft.layouts, changes[i].draft.layouts)
  }
  const restored = await save(third.version, pair)
  assert(restored.history.every(([, rows]) => !rows.at(-1).draft.layouts))
})

test('gallery excerpt selection keeps paragraph order and leaves missing copy empty', () => {
  assert.deepEqual(excerpts('  '), [])
  assert.deepEqual(excerpts('เปิดเรื่อง\n\nคำถาม'), ['เปิดเรื่อง', 'คำถาม'])
  assert.deepEqual(excerpts('หนึ่ง\nสอง\nสาม\nสี่\nห้า'), ['หนึ่ง', 'สาม', 'ห้า'])
  const [clip] = excerpts('ประวัติศาสตร์ภูมิศาสตร์'.repeat(20))
  assert(clip.length <= 118 && clip.endsWith('…'))
})

test('Patourlogy stores each cover with the chosen layout, scoped to the brand and channel', async () => {
  const call = setup()
  const topic = match(
    catalog.entries.find((t) => t.id === 'water'),
    catalog.brands,
    catalog.pillars,
  )
  const pair = propose(topic, decide(topic, fresh(topic), 'suggestion')).map(({ brand, draft }) => ({
    brand,
    draft,
  }))
  const save = (changes) => call('book', 'owner', { topic: 'water', version: '', changes })
  const layouts = { Facebook: 'Album', Instagram: 'Single Post' }
  const covers = { Facebook: 'place', Instagram: 'question' }
  const [other, pat] = pair
  for (const wrong of [
    null,
    [],
    { Facebook: 'unknown' },
    { TikTok: 'classic' },
    { Facebook: ['question'] },
  ]) {
    assert.equal((await save([{ ...pat, draft: { ...pat.draft, layouts, covers: wrong } }])).status, 400)
  }
  assert.equal((await save([{ ...pat, draft: { ...pat.draft, covers } }])).status, 400)
  assert.equal((await save([{ ...other, draft: { ...other.draft, layouts, covers } }])).status, 400)
  const result = await save([other, { ...pat, draft: { ...pat.draft, layouts, covers } }])
  assert.equal(result.status, 200)
  assert.deepEqual(result.history[1][1][0].draft.covers, covers)
  assert.equal(result.history[0][1][0].draft.covers, undefined)
})

test('panorama uses one photo across two panels and counts only actual additional frames', async () => {
  const { travelSequence } = await import('../scripts/matching/travel.ts')
  assert.deepEqual(travelSequence(4, true), { frames: [0, 0, 1, 2, 3], tiles: [0, 0, 1, 2, 3], extra: 0 })
  assert.deepEqual(travelSequence(5, true), { frames: [0, 0, 1, 2, 3, 4], tiles: [0, 0, 1, 2, 3], extra: 1 })
  assert.deepEqual(travelSequence(4, false), { frames: [0, 1, 2, 3], tiles: [0, 1, 2, 3], extra: 0 })
})

test('Travel Stories labels each real frame and gives both Patagonia covers the same photo set', async () => {
  const { islands, mountains, scenes, reel, sceneAt, duration } =
    await import('../scripts/matching/storyScenes.ts')
  const { travelSequence } = await import('../scripts/matching/travel.ts')
  assert.equal(mountains.length, 2)
  assert.notEqual(mountains[0].shots[0], mountains[1].shots[0])
  assert.deepEqual(new Set(mountains[0].shots), new Set(mountains[1].shots))
  for (const album of [islands, ...mountains]) {
    assert.equal(new Set(album.shots).size, album.shots.length)
    const { frames, extra } = travelSequence(album.shots.length, true)
    assert.equal(frames.length, album === islands ? 7 : 8)
    assert.equal(extra, frames.length - 5)
    for (const id of album.shots) {
      assert.match(scenes[id].license, /^by(-sa)?\/[234]\.0$/)
      assert(scenes[id].author && scenes[id].file)
      assert.equal(
        readFileSync('scripts/personal/photographs/stories/' + id + '.webp').toString('ascii', 8, 12),
        'WEBP',
      )
    }
  }
  assert.equal(duration, 15)
  assert.deepEqual([0, 2.99, 3, 6, 9, 12, 15].map(sceneAt), [0, 0, 1, 2, 3, 4, 4])
  assert(reel.every((id) => islands.shots.includes(id)))
})

test('social cards prefer a channel preview, then its saved layout and finally a portrait poster', () => {
  const saved = { Facebook: 'Square 1:1', Instagram: 'Album' }
  const temporary = { Facebook: 'Carousel' }
  assert.equal(previewLayout('Facebook'), 'Poster 4:5')
  assert.equal(previewLayout('Instagram', { Facebook: 'Album' }), 'Poster 4:5')
  assert.equal(previewLayout('Facebook', saved, temporary), 'Carousel')
  assert.equal(previewLayout('Instagram', saved, temporary), 'Album')
  assert.equal(previewLayout('Facebook', saved), 'Square 1:1')
})

test('weekly selection is all-or-nothing, ordered, private and respects the existing daily pause', async () => {
  const call = setup()
  await call('issue', null, { day, stories })
  const view = () => call('rewrites?view=week', 'owner')
  const queue = (topics) => call('rewrites', 'owner', { op: 'week', topics })
  const first = await view()
  assert.equal(first.candidates.filter((c) => c.day === day).length, 5)
  assert.equal((await call('rewrites?view=week')).status, 403)
  assert.equal((await queue(['water', 'border'])).status, 404)
  for (const bad of [[], ['water', 'water'], first.candidates.slice(0, 8).map((c) => c.id)])
    assert.equal((await queue(bad)).status, 400)
  assert.equal((await view()).items.length, 0)
  await call('settings', 'owner', { mode: 'off' })
  const ids = ['dust', 'day-20261214-2', 'water']
  assert.equal((await queue(ids)).status, 201)
  assert.equal((await queue(['chilli', 'dust'])).status, 409)
  assert.equal((await queue(['atlas', 'chilli', 'dejima', 'day-20261214-1', 'day-20261214-3'])).status, 409)
  const { items, candidates } = await view()
  assert.deepEqual(
    items.map((i) => i.topic),
    ids,
  )
  assert(!candidates.some((i) => ids.includes(i.id)))
  assert.equal((await call('rewrite-task')).job, null)
  await call('settings', 'owner', { mode: 'on' })
  const { job } = await call('rewrite-task')
  assert.equal(job.ticket, items[0].ticket)
  const review = (owner, reviewed) => call('rewrites', owner, { op: 'review', ticket: job.ticket, reviewed })
  assert.equal((await review('owner', true)).status, 409)
  assert.equal((await call('rewrite-task', null, { ticket: job.ticket, posts: four() })).status, 201)
  assert.equal((await review('other', true)).status, 409)
  assert.equal((await review('owner', true)).status, 200)
  assert.equal((await view()).items[0].reviewed, day)
  assert.equal((await call('rewrites', 'owner')).items[0].reviewed, true)
  assert.equal((await call('rewrite-task')).job, null)
  assert.equal((await review('owner', false)).status, 200)
  assert.equal((await view()).items[0].reviewed, null)
  assert.deepEqual((await call('rewrites?ticket=' + job.ticket, 'owner')).posts, four())
  assert.equal((await call('shelf', 'owner')).drafts.length, 0)
  call.tomorrow()
  assert.equal((await call('rewrite-task')).job.ticket, items[1].ticket)
  for (let i = 1; i < 7; i++) call.tomorrow()
  assert(!(await view()).candidates.some((c) => c.day === day))
  assert.equal((await view()).items.length, 3)
})

test('Connected World daily lineup uses one finished story per Bangkok date, independently of reviews and Patourlogy', async () => {
  const call = setup()
  await call('issue', null, { day, stories })
  const view = () => call('rewrites?view=week', 'owner')
  const plan = (slots, owner = 'owner') => call('rewrites', owner, { op: 'planDays', slots })
  const topics = (await view()).candidates.slice(0, 7).map((i) => i.id)
  assert.equal((await call('rewrites', 'owner', { op: 'week', topics })).status, 201)
  const pending = await view()
  assert.equal(pending.days[0], '2026-12-15')
  assert.equal((await plan([{ day: pending.days[0], ticket: pending.items[0].ticket }])).status, 409)
  for (let i = 0; i < 7; i++) {
    const { job } = await call('rewrite-task')
    assert.equal((await call('rewrite-task', null, { ticket: job.ticket, posts: four() })).status, 201)
    call.tomorrow()
  }
  const { items, days, today } = await view()
  const slots = items.map(({ ticket }, i) => ({ ticket, day: days[i] }))
  const first = slots[0],
    second = slots[1]
  assert.equal((await plan([{ ...first, day: today }])).status, 400)
  assert.equal((await plan([first, { ...second, day: first.day }])).status, 400)
  assert.equal((await plan([first, { ...second, ticket: first.ticket }])).status, 400)
  assert.equal((await plan([first], 'other')).status, 409)
  assert.equal((await plan([first])).status, 200)
  assert.equal((await plan([second, { ...slots[2], day: first.day }])).status, 409)
  assert.equal((await view()).items.filter((i) => i.connectedDay).length, 1)
  assert.equal((await plan(slots.slice(1))).status, 200)
  assert.deepEqual(
    (await view()).items.map((i) => i.connectedDay),
    days,
  )
  const clear = (slot, owner = 'owner') => call('rewrites', owner, { op: 'freeDay', ...slot })
  assert.equal((await clear(first, 'other')).status, 409)
  assert.equal((await clear(first)).status, 200)
  assert.equal((await plan([{ ...first, ticket: second.ticket }])).status, 409)
  assert.equal((await plan([first])).status, 200)
  assert.equal(
    (await call('rewrites', 'owner', { op: 'review', ticket: first.ticket, reviewed: true })).status,
    200,
  )
  assert.equal((await view()).items[0].connectedDay, first.day)
  assert.deepEqual((await call('rewrites?ticket=' + first.ticket, 'owner')).posts, four())
  assert.equal((await call('rewrite-task')).job, null)
  call.tomorrow()
  assert.equal((await clear(first)).status, 400)
  assert.equal((await view()).days[0], second.day)
  assert.equal((await view()).items[0].connectedDay, (await view()).today)
})

test('reserve builds alongside the regular queue, stops at seven, and only reviewed stories fill an empty day', async () => {
  const call = setup()
  for (let i = 0; i < 3; i++) {
    const d = '2026-12-' + (14 + i)
    assert.equal(
      (
        await call('issue', null, {
          day: d,
          stories: stories.map((s) => ({ ...s, title: s.title + ' รอบ ' + i })),
        })
      ).status,
      201,
    )
    if (i < 2) call.tomorrow()
  }
  const view = () => call('rewrites?view=week', 'owner')
  const post = (op, changes = {}, owner = 'owner') => call('rewrites', owner, { op, ...changes })
  const selected = (await view()).candidates.map((i) => i.id)
  const reserve = 'rewrite-task?reserve=1'
  const read = async () => (await call(reserve)).job
  const pair = { 'connected-world': four()['connected-world'] }
  const queue = (topics) => post('reserveWeek', { topics })
  assert.equal((await queue(selected.slice(0, 7))).status, 201)
  assert.equal((await queue(selected.slice(7, 8))).status, 409)
  assert.equal((await post('week', { topics: selected.slice(7, 14) })).status, 201)
  const pending = (await view()).items
  assert.equal(pending.filter((i) => i.reserve).length, 7)
  assert.equal((await call(reserve, 'owner')).status, 403)
  await call('settings', 'owner', { mode: 'off' })
  assert.equal(await read(), null)
  await call('settings', 'owner', { mode: 'on' })
  const first = await read()
  assert.deepEqual(Object.keys(first), ['ticket', 'article'])
  assert.equal(first.ticket, pending[0].ticket)
  assert.equal((await call('rewrites?ticket=' + first.ticket, 'owner')).status, 404)
  assert.equal((await call(reserve + '&ticket=' + first.ticket)).state, 'pending')
  assert.equal((await call(reserve, null, { ticket: first.ticket, posts: four() })).status, 400)
  assert.equal((await call('rewrite-task', null, { ticket: first.ticket, posts: four() })).status, 409)
  assert.equal((await call(reserve, null, { ticket: pending[1].ticket, posts: pair })).status, 409)
  for (let i = 0; i < 7; i++) {
    const job = await read()
    assert.equal(job.ticket, pending[i].ticket)
    const main = (await call('rewrite-task')).job
    assert.equal(main.ticket, pending[7 + i].ticket)
    assert.equal((await call('rewrite-task', null, { ticket: main.ticket, posts: four() })).status, 201)
    assert.equal((await call(reserve, null, { ticket: job.ticket, posts: pair })).status, 201)
    assert.equal(await read(), null)
    assert.equal((await call('rewrite-task')).job, null)
    if (i < 6) call.tomorrow()
  }
  const { items, days } = await view()
  const saved = items.filter((i) => i.reserve)
  assert.equal(saved.length, 7)
  assert(saved.every((i) => i.state === 'ready' && i.connectedOnly && !i.reviewed))
  const slots = saved.map((i, n) => ({ ticket: i.ticket, day: days[n] }))
  assert.equal((await post('planDays', { slots })).status, 409)
  assert.equal((await post('useReserve', { slots })).status, 409)
  assert.equal((await post('store', { ticket: items[7].ticket })).status, 409)
  for (const i of saved)
    assert.equal((await post('review', { ticket: i.ticket, reviewed: true })).status, 200)
  assert.equal((await post('useReserve', { slots }, 'other')).status, 409)
  assert.equal((await post('planDays', { slots: [{ ticket: items[7].ticket, day: days[1] }] })).status, 200)
  assert.equal((await post('useReserve', { slots })).status, 409)
  assert.equal((await view()).items.filter((i) => i.reserve).length, 7)
  assert.equal((await post('useReserve', { slots: [slots[0]] })).status, 200)
  assert.equal((await post('store', { ticket: first.ticket })).status, 409)
  assert.deepEqual((await call('rewrites?ticket=' + first.ticket, 'owner')).posts, pair)
  assert.equal((await view()).items.filter((i) => i.reserve).length, 6)
  const spare = { ticket: items[8].ticket }
  assert.equal((await post('store', spare)).status, 200)
  assert.equal((await post('release', spare, 'other')).status, 409)
  assert.equal((await post('release', spare)).status, 200)
  assert.deepEqual((await call('rewrites?ticket=' + spare.ticket, 'owner')).posts, four())
  assert.equal((await queue([selected[14]])).status, 201)
  assert.equal(await read(), null)
  call.tomorrow()
  const last = await read()
  assert.equal((await call(reserve, null, { ticket: last.ticket, skip: true })).status, 201)
  assert.equal((await view()).items.filter((i) => i.reserve).length, 6)
  assert.equal((await queue([selected[15]])).status, 201)
  const cancel = (await view()).items.at(-1)
  assert.equal((await post('dismiss', { ticket: cancel.ticket })).status, 409)
  assert.equal((await post('cancel', { ticket: cancel.ticket })).status, 200)
  assert.equal((await call(reserve + '&ticket=' + cancel.ticket)).state, 'missing')
})
