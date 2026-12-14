import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog } from '../scripts/matching/catalog.mjs'
import { match, fresh, decide, issue, understand, experience } from '../scripts/matching/model.mjs'
import pillars from '../config/content-pillars.json' with { type: 'json' }
const recommend = (topic) => match(topic, catalog.brands, catalog.pillars)
const stories = catalog.entries.map(recommend)
const find = (id) => stories.find((s) => s.id === id)
const suggested = (s) => s.angles.filter((a) => a.suggested).map((a) => a.id)
test('M13 uses shared public sources, independent configured pillars and different opening lines', () => {
  assert.equal(new Set(stories.map((s) => s.id)).size, 6)
  for (const s of stories) {
    assert.ok(
      s.references.every((r) => r.locator && r.title && (r.url === null || r.url.startsWith('https://'))),
    )
    assert.equal(s.angles.length, 2)
    for (const angle of s.angles) {
      assert.ok(pillars.byBrand[angle.id].some((p) => p.id === angle.pillar))
      assert.ok(angle.reason && angle.hook)
      assert.equal('approved' in angle, false)
    }
    assert.equal(issue({ ...fresh(s), choices: [understand, experience] }), '')
  }
  for (const channels of Object.values(pillars.byBrand)) {
    for (const key of ['facebook', 'instagram'])
      assert.equal(
        channels.reduce((total, p) => total + p[key], 0),
        100,
      )
  }
})
test('signals are independent, non-travel cases remain useful and shared holds suppress suggestions', () => {
  const water = find('water')
  assert.deepEqual(suggested(water), [understand, experience])
  assert.deepEqual(suggested(recommend({ ...water, connection: '' })), [experience])
  for (const key of ['place', 'encounter', 'limit'])
    assert.deepEqual(suggested(recommend({ ...water, [key]: '' })), [understand])
  assert.deepEqual(
    suggested(recommend({ ...water, references: [water.references[0], water.references[0]] })),
    [],
  )
  assert.deepEqual(suggested(find('border')), [])
  assert.deepEqual(suggested(find('dust')), [understand])
  assert.ok(find('dust').care)
  assert.throws(() => match(water, catalog.brands, { ...catalog.pillars, patourlogy: [] }), /pillar/)
})
test('the reader can reject, override, clear or keep both proposals without mutating the story', () => {
  const s = find('atlas'),
    snapshot = structuredClone(s)
  let state = fresh(s)
  assert.deepEqual(state.choices, [])
  state = decide(s, state, 'suggestion')
  assert.deepEqual(state.choices, [understand])
  state = decide(s, state, experience)
  assert.deepEqual(state.choices, [understand, experience])
  state.hooks[experience] = state.hooks[understand] + '  !'
  assert.match(issue(state), /ซ้ำ/)
  state.hooks[experience] = ' '
  assert.match(issue(state), /เติม/)
  state = decide(s, state, understand)
  assert.deepEqual(state.choices, [experience])
  state = decide(s, state, 'personal')
  assert.ok(state.personal)
  assert.deepEqual(state.choices, [])
  assert.equal(issue(state), '')
  assert.deepEqual(decide(s, state, 'reset'), fresh(s))
  assert.throws(() => decide(s, state, 'other'), /Unknown/)
  assert.deepEqual(s, snapshot)
})
