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
  const sql = new DatabaseSync(':memory:')
  sql.exec(readFileSync('scripts/personal/drizzle/0000_reader.sql', 'utf8'))
  sql.exec(readFileSync('scripts/personal/drizzle/0003_paths.sql', 'utf8'))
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
  return async (path, owner, body, extra = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(owner ? { 'oai-authenticated-user-id': owner, origin } : {}),
      ...extra,
    }
    const request = new Request(origin + '/api/' + path, {
      headers,
      ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}),
    })
    const res = await api(request, db, library, new Date('2026-12-13T17:01:00Z'))
    return { ...(await res.json()), status: res.status }
  }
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
    draft: { ...items[0].draft, title: 'private test title' },
  }
  assert.equal((await call('shelf')).status, 403)
  assert.equal((await call('book', 'alice', payload, { origin: 'https://other.test' })).status, 403)
  assert.equal((await call('book', 'alice', { ...payload, topic: 'border' })).status, 404)
  const first = await call('book', 'alice', payload)
  assert.equal(first.status, 200)
  assert.equal((await call('book', 'alice', payload)).status, 409)
  const second = await call('book', 'alice', {
    ...payload,
    version: first.version,
    brand: items[1].brand,
    draft: items[1].draft,
  })
  assert.equal(second.history.length, 2)
  await call('favorite', 'alice', { topic: topic.id, on: true })
  const shelf = await call('shelf', 'alice')
  assert.equal(shelf.titles[topic.id].title, topic.title)
  assert.equal(shelf.drafts.length, 2)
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
