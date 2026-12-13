import assert from 'node:assert/strict'
import { test } from 'node:test'
import { evaluate, policyVersion } from '../src/research.ts'
import { validDraft } from '../worker/research.ts'
import { fixture } from './research-fixture.mjs'
const today = '2026-12-13'
const check = (f, flag = false, v = policyVersion) => evaluate(f.draft, f.review, flag, today, v)

test('traceability requires two originals, exact locators and an independent human decision', () => {
  const f = fixture()
  assert.ok(validDraft(f.draft, today))
  assert.ok(check(f).checksComplete)
  assert.equal(check(f).claims[0].state, 'verified')
  assert.ok(!check(f, true).ready)
  assert.ok(!check(f, false, 99).ready)
  for (const mutate of [
    (d) => (d.real = false),
    (d) => (d.claims = []),
    (d) => (d.sources[1].origin = ' TEST-ORIGIN-A '),
    (d) => (d.sources[1].reference = d.sources[0].reference + '?ref=copy'),
    (d) => d.sources.push({ ...d.sources[1], id: 'bridge', origin: d.sources[0].origin }),
    (d) => (d.sources[1].reference = 'https://th.wikipedia.org/wiki/Test'),
    (d) => Object.assign(d.sources[1], { kind: 'copy', derivedFrom: 'a' }),
    (d) => (d.sources[1].recheck = today),
    (d) => (d.timeSensitive = true),
    (d) => (d.claims[0].label = 'interpretation'),
    (d) => (d.claims[0].label = 'hypothesis'),
    (d) => (d.claims[0].evidence[0].rating = 'limited'),
    (d) => (d.claims[0].evidence[1].locator = ' '),
    (d) => (d.claims[0].evidence[1].stance = 'context'),
    (d) => (d.claims[0].evidence[1].source = 'a'),
    (d) => (d.claims[0].evidence[0].rationale = ''),
  ]) {
    const g = fixture()
    mutate(g.draft)
    assert.equal(check(g).ready, false, String(mutate))
  }
  f.review.independent = false
  assert.equal(check(f).ready, false)
})
test('circular, dangling, duplicate and forged references fail validation', () => {
  for (const mutate of [
    (d) => {
      for (const s of d.sources) {
        s.kind = 'copy'
        s.derivedFrom = s.id === 'a' ? 'b' : 'a'
      }
    },
    (d) => (d.sources[0].accessed = '2024-02-31'),
    (d) => (d.sources[0].accessed = '2030-05-10'),
    (d) => (d.sources[0].id = 'b'),
    (d) => (d.claims[0].evidence[0].source = 'missing'),
    (d) => (d.claims[0].label = 'verified'),
    (d) => (d.claims[0].kind = 'toString'),
    (d) => (d.verified = true),
    (d) => (d.sources[0].title = 'x'.repeat(3001)),
  ]) {
    const { draft } = fixture()
    mutate(draft)
    assert.ok(!validDraft(draft, today), String(mutate))
  }
})
test('causal relationships require distinct endpoints, chronology, mechanism and alternatives', () => {
  const f = fixture()
  const c = f.draft.claims[0]
  Object.assign(c, { kind: 'causal', importance: 'TEST', material: false })
  assert.ok(check(f).claims[0].material)
  for (const k of ['from', 'to', 'chronology', 'mechanism', 'alternatives']) {
    assert.ok(!check(f).ready)
    c[k] = 'TEST-' + k
  }
  assert.ok(check(f).ready)
  c.to = c.from
  assert.ok(!check(f).ready)
})
test('unresolved contradictions block review and are retained when adjudicated', () => {
  const f = fixture()
  const c = f.draft.claims[0]
  c.evidence.push({ ...c.evidence[0], id: 'counter', stance: 'contradicts' })
  assert.equal(check(f).claims[0].state, 'disputed')
  assert.equal(check(f).ready, false)
  c.resolution = 'TEST-REASON'
  assert.equal(check(f).ready, true)
  assert.equal(check(f).claims[0].links.length, 3)
  c.evidence[2].locator = ''
  assert.ok(!check(f).ready)
  c.evidence[2].locator = 'TEST'
  f.review.confirmed = []
  assert.equal(check(f).ready, false)
})
test('separate expert, rights and attribution checks survive an evidence pass', () => {
  for (const domain of ['scientific', 'medical']) {
    const f = fixture()
    f.draft.domain = domain
    assert.ok(check(f).ready)
    assert.ok(!check(f).checksComplete)
    Object.assign(f.review, {
      expert: 'TEST',
      qualification: 'TEST',
      expertDate: today,
      expertScope: 'TEST',
      expertDecision: 'approved',
    })
    assert.ok(check(f).checksComplete)
    f.draft.sources[0].rights = ''
    assert.ok(!check(f).checksComplete)
    f.draft.sources[0].rights = 'TEST'
    f.review.attribution = false
    assert.ok(!check(f).checksComplete)
  }
})
