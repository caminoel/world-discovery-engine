import { test } from 'node:test'
import assert from 'node:assert/strict'
import { leads } from '../src/catalog.ts'
import { branches, recommend, inspect, linked, pathFor, step } from '../src/connections.ts'
import { evaluate, policyVersion } from '../src/research.ts'
import { validDraft } from '../worker/research.ts'
import { fixture } from './research-fixture.mjs'

const today = '2026-12-13'
function sample() {
  const f = fixture()
  Object.assign(f.draft.claims[0], {
    kind: 'relationship',
    from: 'TEST-A',
    to: 'TEST-B',
    targetId: 'migration',
  })
  return f
}
function snapshot({ draft, review }, flagged = false) {
  return {
    ownerLead: 'language',
    record: { draft, review, flagged, assessment: evaluate(draft, review, flagged, today, policyVersion) },
  }
}

test('All 33 original suggestions and 23 cross-disciplinary questions have explanations and can be followed from their own starting question', () => {
  assert.equal(leads.flatMap((l) => l.related).length, 33)
  for (const source of leads) {
    const choices = branches(source)
    assert.ok(choices.length >= 2 && choices.length <= 3)
    assert.equal(new Set(choices.map((c) => c.target)).size, source.related.length + 1)
    for (const { target, why } of choices) {
      assert.ok(why.trim())
      assert.deepEqual(step([source], target.id), pathFor('connections/' + source.id + '/' + target.id))
    }
  }
})
test('Repeated nodes return to an existing prefix without inventing shortcuts or inverse edges', () => {
  const path = pathFor('connections/language/migration/trees/light/lake')
  assert.equal(path.length, 5)
  assert.deepEqual(step(path, 'light'), path.slice(0, -1))
  assert.deepEqual(step(path.slice(0, 3), 'language'), [leads[0]])
  assert.equal(step(path, 'language'), null)
  assert.equal(linked('trees', 'migration'), false)
  for (const bad of [
    'connections/',
    'connections/unknown',
    'connections/language/migration/language',
    'connections/migration/light',
    'connections/toString',
    'connections/language/' + 'x'.repeat(1200),
  ])
    assert.equal(pathFor(bad), null)
})
test('M6 cases remain readable. A new association must be an explicitly allowed outgoing edge', () => {
  assert.ok(validDraft(fixture().draft, today, 'language'))
  const { draft } = sample()
  assert.ok(validDraft(draft, today, 'language'))
  assert.ok(!validDraft(draft, today, 'migration'))
  for (const targetId of ['language', 'harvest', 'nope', true, {}, null, '']) {
    draft.claims[0].targetId = targetId
    assert.ok(!validDraft(draft, today, 'language'))
  }
  Object.assign(draft.claims[0], { targetId: 'migration', kind: 'fact' })
  assert.ok(!validDraft(draft, today, 'language'))
})
test('Only explicitly linked claim evidence appears, never endpoint, sibling, reversed or missing evidence', () => {
  const f = sample()
  const snap = snapshot(f)
  const trace = inspect('language', 'migration', snap)
  assert.equal(trace.status, 'reviewed')
  assert.equal(trace.claims[0].claim.evidence[0].locator, f.draft.claims[0].evidence[0].locator)
  assert.equal(inspect('language', 'trees', snap).claims.length, 0)
  assert.equal(inspect('migration', 'language', snap), null)
  assert.equal(inspect('language', 'migration', undefined), null)
  assert.equal(inspect('language', 'migration', snapshot(fixture())).status, 'unverified')
  assert.equal(inspect('language', 'migration', snapshot(f, true)).status, 'flagged')
  f.draft.real = false
  assert.equal(inspect('language', 'migration', snapshot(f)).status, 'unverified')
})
test('Causal gaps, contested evidence, expiry and reopening cannot inherit a positive result', () => {
  const f = sample()
  const c = f.draft.claims[0]
  const state = () => inspect('language', 'migration', snapshot(f)).status
  c.kind = 'causal'
  assert.equal(state(), 'unverified')
  Object.assign(c, { chronology: 'TEST-C', mechanism: 'TEST-M', alternatives: 'TEST-A' })
  assert.equal(state(), 'reviewed')
  c.evidence.push({ ...c.evidence[0], id: 'test-counter', stance: 'contradicts' })
  assert.equal(state(), 'disputed')
  c.resolution = 'TEST'
  assert.equal(state(), 'reviewed')
  f.draft.sources[0].recheck = today
  assert.notEqual(state(), 'reviewed')
  f.draft.sources[0].recheck = ''
  f.review = null
  assert.equal(state(), 'disputed')
})

test('every start has a new cross-topic question, a concrete check and a non-repeating route', () => {
  const defaults = []
  for (const source of leads) {
    for (const cross of [true, false]) {
      let path = [source]
      while (path.length <= leads.length) {
        const current = path.at(-1)
        const options = branches(current)
        const choice = recommend(path, options, cross)
        if (path.includes(choice.target)) break
        if (cross) {
          assert.ok(choice.why.endsWith('?') && choice.check.trim())
          assert.notEqual(current.topic, choice.target.topic)
          const { draft } = sample()
          draft.claims[0].targetId = choice.target.id
          assert.ok(validDraft(draft, today, current.id))
          assert.equal(
            inspect(current.id, choice.target.id, { ...snapshot(fixture()), ownerLead: current.id }).status,
            'unverified',
          )
        }
        path = step(path, choice.target.id)
        const route = (cross ? 'connections/cross/' : 'connections/') + path.map((l) => l.id).join('/')
        assert.deepEqual(pathFor(route), path)
      }
      if (cross) assert.equal(path.length, leads.length)
      else defaults.push(path.length - 1)
    }
  }
  defaults.sort((a, b) => a - b)
  assert.ok(defaults[0] >= 3)
  assert.equal(defaults[11], 9)
  assert.equal(pathFor('connections/cross/'), null)
  assert.equal(pathFor('connections/cross/language/harvest'), null)
})
