import test from 'node:test'
import assert from 'node:assert/strict'
import { readingSet } from '../scripts/personal/feedback.mjs'
import { fixedStories } from '../scripts/personal/catalog.mjs'
import catalog from '../dist/deep/angle-data.mjs'

const story = (id, theme, links = [], extra = {}) => ({ id, theme, links, ...extra })
const items = [
  story('ports', 'sea'),
  story('borders', 'borders'),
  story('river', 'water'),
  story('ocean', 'sea'),
  story('canal', 'water', ['ports']),
  story('coast', 'sea', [], { encounter: 'ลองมองจากชายฝั่ง' }),
  story('atlas', 'maps'),
  story('road', 'journeys', ['ports'], { hold: 'pending' }),
]
const vote = (topic, kind = 'later') => ({ topic, kind })
const profile = { items, mode: 'personal', signals: [vote('ports')] }
const ids = (set) => set.picks.map(({ s }) => s.id)

test('M15 off, unknown mode and neutral comparison read no reactions', () => {
  const p = { items, get signals() { throw Error('read signals') } }
  for (const set of [
    readingSet({ ...profile, mode: 'off' }),
    readingSet(Object.create(p, { mode: { value: 'off' } })),
    readingSet(p),
    readingSet(Object.create(p, { mode: { value: 'personal' } }), { personal: false }),
  ]) {
    assert.deepEqual(ids(set), ['ports', 'borders', 'river'])
    assert.deepEqual(set.signals, [])
    assert(set.picks.every((r) => !r.source && !r.fresh))
  }
})

test('M15 explains links and theme matches, favors observations for a visit and preserves the catalog', () => {
  const before = structuredClone(profile)
  const result = readingSet(profile)
  assert.deepEqual(ids(result), ['canal', 'ocean', 'borders'])
  assert.deepEqual(result.picks.map((p) => p.reason), ['linked', 'theme', 'open'])
  assert.equal(result.picks[0].source.id, 'ports')
  assert.equal(result.picks[0].kind, 'later')
  const visit = { ...profile, signals: [vote('ports', 'visit')] }
  assert.deepEqual(ids(readingSet(visit)), ['canal', 'coast', 'borders'])
  assert.deepEqual(readingSet({ ...profile, mode: 'morning' }), result)
  assert.deepEqual(profile, before)
})

test('M15 preserves a different theme, excludes held and rated stories, and respects reduced themes', () => {
  const p = { ...profile, signals: [vote('ports'), vote('river'), vote('borders')],
    items: [...items, story('line', 'borders')] }
  const set = readingSet(p)
  assert.deepEqual(ids(set), ['canal', 'ocean', 'atlas'])
  assert(set.picks[2].fresh)
  assert.deepEqual(ids(readingSet(p, { exclude: ['atlas'] })), ['canal', 'ocean', 'line'])
  const less = readingSet({ ...p, signals: [vote('canal', 'less'), ...p.signals] })
  assert.equal(less.scores.water, -1)
  assert(!less.picks.some(({ s }) => s.theme === 'water'))
  assert.deepEqual(ids(readingSet({ ...profile, items: [items[0]] })), [])
})

test('M15 ignores unknown, duplicate, missing or held votes and considers the current choice once', () => {
  const signals = [vote('ports', 'less'), vote('ports'), vote('ghost'), vote('road'), vote('river','bad')]
  const result = readingSet({ ...profile, signals })
  assert.deepEqual(result.scores, { sea: -2 })
  assert.equal(result.signals.length, 1)
  assert(!ids(result).includes('coast'))
  assert.deepEqual(ids(readingSet({ ...profile, signals: [] })), ['ports','borders','river'])
})

test('M15 all fixed topics can be seeds without disclosing held material', () => {
  const items = fixedStories(Object.fromEntries(catalog.entries.map((s) => [s.id, s])))
  for (const seed of items) {
    for (const kind of ['later', 'visit', 'less']) {
      const set = readingSet({ items, mode: 'personal', signals: [vote(seed.id, kind)] })
      assert.equal(new Set(set.picks.map((r) => r.s.theme)).size, 3)
      for (const { s, source } of set.picks) {
        assert(!s.hold && !source?.hold && s.href && s.title)
        assert.notEqual(s.id, seed.id)
        if (kind === 'less' && !seed.hold) assert.notEqual(s.theme, seed.theme)
      }
    }
  }
})

test('the reading view compares without writes, updates immediately, and supports undo and removal', async (t) => {
  const { hub } = await import('../scripts/personal/journey.mjs')
  class Node {
    constructor(tag) {
      this.tag = tag
      this.children = []
    }
    append(child) { this.children.push(child) }
    replaceChildren() { this.children = [] }
    setAttribute(key, value) { this[key] = value }
    focus() {}
    get all() { return [this, ...this.children.flatMap((child) => child.all)] }
  }
  const writes = []
  const errors = []
  const original = { document: globalThis.document, fetch: globalThis.fetch, alert: globalThis.alert }
  t.after(() => Object.assign(globalThis, original))
  globalThis.document = { createElement: (tag) => new Node(tag) }
  globalThis.alert = (message) => errors.push(message)
  let fail = false
  globalThis.fetch = async (url, opts) => {
    assert.equal(url, '/api/paths')
    assert.equal(opts.method, 'POST')
    writes.push(JSON.parse(opts.body))
    return Response.json({}, { status: fail ? 403 : 200 })
  }
  const p = { mode: 'personal', signals: [], items: items.map((s) => ({ ...s, title: s.id, href: '#' + s.id })) }
  const root = new Node()
  const click = async (name) => {
    const btn = root.all.find((n) => n.tag === 'button' && n.textContent === name)
    assert(btn, name)
    await btn.onclick()
  }
  const titles = () => root.all.filter((n) => n.tag === 'h2').map((n) => n.textContent)
  hub(root, 'feedback', null, p)
  const baseline = titles()
  await click('อยากรู้ต่อ')
  assert.deepEqual(writes[0], { op: 'signal', topic: 'ports', kind: 'later' })
  assert.equal(titles()[0], 'canal')
  assert(root.all.some((n) => n.className === 'thread-why' && n.children[1].href === '#ports'))
  await click('ไม่ใช้ความเห็น')
  assert.deepEqual(titles(), baseline)
  assert(!root.all.some((n) => n.className === 'thread-record'))
  await click('จากความเห็นของฉัน')
  assert.equal(writes.length, 1)
  await click('ยกเลิก')
  assert.deepEqual(titles(), baseline)
  await click('เลิกทำ')
  assert.equal(titles()[0], 'canal')
  assert.deepEqual(writes.map((w) => w.kind), ['later', 'clear', 'later'])
  fail = true
  await click('ลดเรื่องแนวนี้')
  assert.equal(errors.length, 1)
  assert.equal(titles()[0], 'canal')
  assert.equal(p.signals.length, 1)
  root.replaceChildren()
  hub(root, 'feedback', null, { ...p, mode: 'off' })
  assert.deepEqual(titles(), baseline)
  assert(!root.all.some((n) => n.tag === 'button'))
})
