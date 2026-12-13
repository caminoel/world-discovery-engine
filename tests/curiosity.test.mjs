import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  adjust,
  baseline,
  candidates,
  defaults,
  factors,
  rank,
  score,
  validWeights,
} from '../src/ranker.ts'
import { leads, findLead } from '../src/catalog.ts'
import benchmark from '../config/benchmark.json' with { type: 'json' }

test('ten benchmark prompts, one traceable lead each and no invented evidence', () => {
  const { checks, results } = baseline
  assert.equal(checks.length, 10)
  assert.deepEqual(
    checks.map((c) => c.seed),
    benchmark.seeds.map((s) => s.id),
  )
  assert.equal(
    checks.some((c) => c.duplicate),
    false,
  )
  assert.equal(new Set(leads.map((l) => l.id)).size, leads.length)
  for (const l of leads) for (const [id] of l.related) assert.ok(findLead(id))
  assert.deepEqual(
    results.map((r) => [r.id, r.score]),
    [
      ['language', 90],
      ['species', 85],
      ['eruption', 84],
      ['motif', 82],
      ['detour', 80],
      ['seasons', 78],
      ['silver', 77],
      ['shore', 75],
      ['ports', 74],
      ['passes', 70],
    ],
  )
  for (const row of results) {
    assert.ok(row.seed.prompt && row.check && row.observation)
    assert.equal(row.ratings.sourceReliability, 0)
    assert.ok(factors.every((k) => row.reasons[k].length > 0))
    assert.equal(row.gate, 'research_only')
    assert.ok(row.blocks.length)
  }
})
test('weights and score boundaries, missing ratings abstain', () => {
  const ratings = baseline.results[0].ratings
  assert.equal(score(defaults, { ...ratings, connection: undefined }), null)
  for (const n of [NaN, -1, 6, Infinity]) assert.throws(() => score(defaults, { ...ratings, surprise: n }))
  for (const w of [
    null,
    {},
    { ...defaults, connection: 26 },
    { ...defaults, test: 0 },
    { ...defaults, curiosity: -1, connection: 46 },
    { ...defaults, curiosity: 19.5, connection: 25.5 },
  ])
    assert.throws(() => rank(w))
  let weights = defaults
  for (const k of factors)
    for (let n = 0; n <= 100; n++) {
      weights = adjust(weights, k, n)
      assert.ok(validWeights(weights))
      assert.equal(weights[k], n)
    }
})
test('reproducible reweighting keeps unverified leads blocked even at 100 and breaks ties by ID', () => {
  const weights = adjust(defaults, 'connection', 100)
  const next = rank(weights)
  assert.deepEqual(next, rank(JSON.parse(JSON.stringify(weights))))
  assert.equal(next.results[0].score, 100)
  assert.equal(next.results[0].id, 'detour')
  assert.equal(next.results[0].gate, 'research_only')
  assert.deepEqual(rank(defaults), baseline)
  assert.equal(baseline.results[0].score, 90)
  const tied = rank(adjust(defaults, 'sourceReliability', 100))
  assert.ok(tied.results.every((x) => x.score === 0))
  const ids = tied.results.map((x) => x.id)
  assert.deepEqual(ids, [...ids].sort())
})
test('audit normalized duplicates, retaining distinct questions at the same place', () => {
  const inputs = candidates()
  const first = inputs[0]
  const run = rank(defaults, [
    ...inputs,
    first,
    { ...first, id: 'alias', title: '  ' + first.title.replace('?', '！') },
    { ...first, id: 'another', title: 'คำถามอีกมุมหนึ่ง' },
  ])
  assert.deepEqual(
    run.checks.slice(-3).map((c) => c.duplicate),
    [true, true, false],
  )
  assert.equal(run.results.length, 11)
})
