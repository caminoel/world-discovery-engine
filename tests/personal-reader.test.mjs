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
  const db = {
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
