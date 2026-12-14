import assert from 'node:assert/strict'
import { test } from 'node:test'
import { leads } from '../src/catalog.ts'
import { profile, initialTrial, minimum, tags, themes } from '../src/taste.ts'

const book = { ...initialTrial, owner: true }
const reader = (entries) => (id) => ({ actions: entries[id] ?? [], revision: 42, saved: true })
const optIn = (entries, changes = {}) => profile({ ...book, ...changes }, reader(entries))
const example = ['language', 'silver', 'detour']
const choose = (...selected) => profile({ ...initialTrial, selected })
const ids = (p) => p.suggestions.map((s) => s.lead.id)

test('default and manual mode never read owner feedback, even when a reader is available', () => {
  const fail = () => {
    throw new Error('owner access without opt-in')
  }
  assert.deepEqual(profile(initialTrial, fail), choose())
  assert.deepEqual(profile({ ...initialTrial, selected: example }, fail), choose(...example))
  assert.equal(profile({ ...book, selected: example }), null)
  assert.deepEqual(choose('language', 'language', 'silver').counts, [])
  assert.equal(choose(...example).suggestions.length, 3)
  assert.deepEqual(choose(...example), choose(...example.toReversed()))
})
test('each current question has equal weight, independent of work, brand, bookmark and repeated actions', () => {
  const data = {
    language: ['Fascinating', 'Explore Further', 'Fascinating'],
    silver: ['Explore Further'],
    trees: ['brand:patourlogy', 'Save for Research'],
    window: ['Product Opportunity', 'brand:connected-world'],
  }
  const cold = optIn(data)
  assert.equal(cold.seeds.length, 2)
  assert.equal(cold.seeds[0].reasons.length, 2)
  assert.equal(cold.suggestions.length, 0)
  const mixed = optIn(data, { selected: ['silver', 'detour'] })
  assert.equal(mixed.seeds.length, minimum)
  assert.deepEqual(mixed.counts, choose(...example).counts)
  assert.deepEqual(ids(mixed), ids(choose(...example)))
  assert.equal(optIn(data, { muted: ['silver'], selected: ['detour'] }).suggestions.length, 0)
  delete data.language
  assert.equal(optIn(data, { selected: ['detour'] }).suggestions.length, 0)
})
test('an objection excludes the individual item from seeds, recommendations and the comparison order', () => {
  const original = choose(...example)
  for (const action of ['Not Credible', 'Too Obvious', 'Too Superficial', 'Weak Connection']) {
    const entries = Object.fromEntries(
      [...ids(original), 'language'].map((id) => [id, ['Fascinating', action]]),
    )
    const p = optIn(entries, { selected: [...example, 'window'] })
    assert.equal(p.omitted.length, 4)
    for (const { lead } of p.omitted) {
      assert.ok(!p.seeds.some((s) => s.lead === lead))
      assert.ok(!p.baseline.includes(lead))
      assert.ok(!ids(p).includes(lead.id))
    }
    assert.deepEqual(p.counts, choose('silver', 'detour', 'window').counts)
  }
})
test('all 1771 distinct triples have transparent matches, an unseen category if available and no duplicates', () => {
  const before = JSON.stringify(leads)
  assert.deepEqual(Object.keys(tags).sort(), leads.map((l) => l.id).sort())
  for (const t of Object.values(tags)) {
    assert.equal(new Set(t).size, 2)
    assert.ok(t.every((id) => Object.hasOwn(themes, id)))
  }
  const detours = new Set()
  let checked = 0
  for (const [i, a] of leads.entries())
    for (const [j, b] of leads.entries())
      if (j > i)
        for (const c of leads.slice(j + 1)) {
          const inputs = [a.id, b.id, c.id]
          const p = choose(...inputs)
          assert.equal(
            p.counts.reduce((n, t) => n + t.count, 0),
            6,
          )
          assert.equal(new Set([...inputs, ...ids(p)]).size, 6)
          assert.ok(p.detour.fresh.length)
          detours.add(p.detour.lead.id)
          assert.deepEqual(ids(p), ids(choose(...inputs.toReversed())))
          const used = new Set(inputs.flatMap((id) => tags[id]))
          assert.ok(p.detour.fresh.every((t) => !used.has(t)))
          assert.deepEqual(p.baseline, leads.filter((l) => !inputs.includes(l.id)).slice(0, 3))
          for (const pick of p.suggestions) {
            if (pick !== p.detour) assert.ok(pick.matches.length)
            assert.deepEqual(
              pick.matches,
              p.seeds.filter((s) => tags[s.lead.id].some((t) => tags[pick.lead.id].includes(t))),
            )
          }
          checked++
        }
  assert.equal(checked, 1771)
  assert.equal(detours.size, leads.length)
  assert.equal(JSON.stringify(leads), before)
})
test('exhausted themes and catalog do not produce fictional novelty', () => {
  const p = choose('trees', 'harvest', 'passes', 'mint')
  assert.equal(p.counts.length, Object.keys(themes).length)
  assert.equal(p.detour, undefined)
  assert.equal(p.suggestions.length, 2)
  const full = choose(...leads.map((l) => l.id))
  assert.deepEqual(full.suggestions, [])
  assert.deepEqual(full.baseline, [])
})
