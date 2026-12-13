import assert from 'node:assert/strict'
import { test } from 'node:test'
import { experience as engine } from '../src/experience.ts'
import { curiosity } from '../src/ranker.ts'
import { leads, findLead } from '../src/catalog.ts'

test('all ten seeds have distinct Experience questions, field checks and research ideas', () => {
  const run = engine.baseline
  assert.deepEqual(
    run.checks.map((c) => c.seed),
    curiosity.baseline.checks.map((c) => c.seed),
  )
  assert.equal(run.results.length, 10)
  assert.deepEqual(
    run.results.map((r) => [r.id, r.score]),
    [
      ['light', 98],
      ['tile', 94],
      ['trees', 91],
      ['birdsong', 90],
      ['ridge', 90],
      ['waterline', 88],
      ['window', 88],
      ['mint', 74],
      ['harbour', 73],
      ['crossing', 72],
    ],
  )
  assert.deepEqual(Object.values(engine.defaults), [25, 20, 10, 20, 15, 10])
  assert.equal(leads.filter((l) => l.lens === 'Experience').length, 10)
  for (const row of run.results) {
    const lead = findLead(row.id)
    assert.equal(lead.lens, 'Experience')
    assert.equal(lead.place, row.seed.topic)
    for (const k of ['season', 'access', 'idea']) assert.ok(row.field[k].trim().length)
    assert.ok(engine.factors.every((k) => row.reasons[k].length && row.ratings[k] <= 5))
    assert.equal(row.gate, 'research_only')
  }
})
test('even a perfect Experience score cannot verify a lead or mutate Curiosity', () => {
  const before = structuredClone(curiosity.baseline)
  const weights = engine.adjust(engine.defaults, 'seasonality', 100)
  const run = engine.rank(weights)
  assert.equal(run.results[0].score, 100)
  assert.equal(run.results[0].id, 'birdsong')
  assert.deepEqual(engine.rank(weights), run)
  const [sample] = engine.candidates()
  for (const k of engine.factors) sample.ratings[k] = 5
  const perfect = engine.rank(engine.defaults, [sample, sample])
  assert.equal(perfect.results.length, 1)
  assert.equal(perfect.results[0].score, 100)
  assert.equal(perfect.results[0].gate, 'research_only')
  assert.ok(perfect.results[0].blocks.length)
  assert.deepEqual(curiosity.rank(curiosity.defaults), before)
  assert.deepEqual(curiosity.baseline, before)
  assert.equal(engine.baseline.results[0].score, 98)
})
test('Experience rejects cross-lens weights and invalid marks, and abstains on missing input', () => {
  assert.throws(() => engine.rank(curiosity.defaults))
  assert.throws(() => curiosity.rank(engine.defaults))
  const { ratings } = engine.baseline.results[0]
  assert.equal(engine.score(engine.defaults, { ...ratings, seasonality: undefined }), null)
  assert.throws(() => engine.score(engine.defaults, { ...ratings, commercialRelevance: 6 }))
  for (const key of engine.factors)
    for (const percent of [0, 1, 49, 99, 100]) {
      const next = engine.adjust(engine.defaults, key, percent)
      assert.equal(next[key], percent)
      assert.ok(engine.validWeights(next))
    }
})
