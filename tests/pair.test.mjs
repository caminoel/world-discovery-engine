import test from 'node:test'
import assert from 'node:assert/strict'
import { pairUrl, selectPair, renderPair } from '../scripts/personal/pair.mjs'
import { pairUI } from '../scripts/personal/journey.mjs'
import { fixedStories } from '../scripts/personal/catalog.mjs'
import { branches, pathFor } from '../src/connections.ts'
import { leads } from '../src/catalog.ts'
import { crossings } from '../src/crossings.ts'
import { daylight } from '../src/comparison.ts'
import catalog from '../dist/deep/angle-data.mjs'

const items = fixedStories(
  Object.fromEntries(
    catalog.entries.map((s) => [s.id, { ...s, sources: s.references.filter((r) => r.url) }]),
  ),
)
const eligible = items.filter((s) => !s.hold)

test('all reader starts and distinct eligible pairs work without inventing a claim', () => {
  for (const a of eligible) {
    assert(selectPair(items, a.id))
    for (const b of eligible) {
      const pair = selectPair(items, a.id, b.id)
      if (a === b) {
        assert.equal(pair, null)
        continue
      }
      assert(pair.question && pair.test)
      if (pair.trace) {
        const path = pathFor(pair.trace.split('#')[1])
        const order = pair.direction === 'forward' ? [a, b] : [b, a]
        assert.deepEqual(
          path.map((l) => 'lead-' + l.id),
          order.map((s) => s.id),
        )
      } else if (pair.direction === 'manual') {
        assert(!a.links.includes(b.id) && !b.links.includes(a.id))
      }
    }
  }
  for (const bad of ['border', 'constructor', 'missing']) {
    assert.equal(selectPair(items, bad), null)
    assert.equal(selectPair(items, 'water', bad), null)
  }
  assert.equal(selectPair(items, 'atlas', 'water').direction, 'manual')
})

test('all directed evidence routes keep the exact source and all interdisciplinary checks survive', () => {
  for (const a of leads) {
    const left = 'lead-' + a.id
    const pair = selectPair(items, left)
    assert.equal(pair.test, crossings[a.id].check)
    assert.equal(pair.question, crossings[a.id].question)
    for (const { target } of branches(a)) {
      const right = 'lead-' + target.id
      assert.equal(
        selectPair(items, left, right).trace,
        '/explore#connections/review/' + a.id + '/' + target.id,
      )
    }
  }
  const reverse = selectPair(items, 'lead-trees', 'lead-migration')
  assert.equal(reverse.direction, 'reverse')
  assert.equal(reverse.trace, '/explore#connections/review/migration/trees')
  for (const route of ['trees/migration', 'migration', 'language/migration/trees', 'trees/trees'])
    assert.equal(pathFor('connections/review/' + route), null)
})

test('monthly comparison changes lighting and keeps both public IDs when swapping or continuing', (t) => {
  class Element {
    constructor(tag) {
      this.tag = tag
      this.children = []
    }
    setAttribute(k, v) {
      this[k] = v
    }
    append(el) {
      this.children.push(el)
    }
    replaceChildren() {
      this.children = []
    }
    get all() {
      return [this, ...this.children.flatMap((c) => c.all)]
    }
  }
  const old = { document: globalThis.document, history: globalThis.history }
  t.after(() => Object.assign(globalThis, old))
  let route
  globalThis.document = { createElement: (tag) => new Element(tag) }
  globalThis.history = {
    replaceState: (_, __, url) => {
      route = url
    },
  }
  const root = new Element('main')
  renderPair(root, { items }, 'pair/water/special-locks/1', pairUI)
  const months = root.all.filter((e) => e.tag === 'select').at(-1)
  assert.equal(months.children.length, 12)
  const values = () => root.all.filter((e) => e.tag === 'meter').map((e) => e.value)
  const { a, b } = selectPair(items)
  assert.deepEqual(
    values(),
    [a, b].map((s) => daylight(s.lat, 1)),
  )
  months.value = '7'
  months.onchange()
  assert.equal(route, pairUrl(a.id, b.id, 7))
  assert.deepEqual(
    values(),
    [a, b].map((s) => daylight(s.lat, 7)),
  )
  assert.equal(root.all.find((e) => e.textContent === 'สลับสองเรื่อง').href, pairUrl(b.id, a.id, 7))
  const next = root.all.find((e) => e.textContent === 'ตามเรื่องที่สองไปอีกคู่')
  assert(next.href.startsWith('/#pair/special-locks/') && next.href.endsWith('/7'))
  root.replaceChildren()
  renderPair(root, { items }, 'pair/lead-language/lead-migration/2', pairUI)
  assert(root.all.some((n) => n.textContent === 'ทั้งสองเรื่องใช้หมุดอ้างอิงเดียวกัน'))
})
