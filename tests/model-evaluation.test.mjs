import test from 'node:test'
import assert from 'node:assert/strict'
import { compare, fingerprint } from '../scripts/evaluation/paired.mjs'
import manifest from '../config/m20-cases.json' with { type: 'json' }

function sample() {
  return {
    fingerprint,
    rows: manifest.cases.map(({ id }, i) => ({
      id,
      evidence: 'unchecked',
      status: 'answered',
      novelty: i,
      costUSD: 0,
    })),
  }
}

test('M20 pairs by question, reports incomplete rows and never substitutes scores for unreviewed claims', () => {
  const a = sample(),
    b = sample()
  b.rows[0].novelty = 5
  b.rows[1] = { id: 'cable', status: 'abstained', evidence: 'unchecked', costUSD: 0.02 }
  b.rows.reverse()
  const stats = compare(a, b)
  assert.deepEqual(stats.paired.novelty, { n: 2, missing: 1, baseline: 1, candidate: 3.5, medianChange: 2.5 })
  assert.equal(stats.paired.accuracy.medianChange, null)
  assert.equal(stats.candidate.abstained, 1)
  assert.equal(stats.candidate.totalUSD, 0.02)
  assert.equal(stats.paired.founderInterest.n, 0)
  delete b.rows[1].costUSD
  assert.equal(compare(a, b).candidate.totalUSD, null)
})

test('M20 blocks fabricated or falsely verified claims and rejects incomparable or invented measurements', () => {
  const a = sample(),
    b = sample()
  b.rows[0].evidence = 'false-verification'
  b.rows[1].evidence = 'fabricated'
  assert.deepEqual(compare(a, b).candidate.blocked, ['clock', 'cable'])
  assert(compare(a, b).blocked)
  for (const patch of [
    { id: 'banana' },
    { novelty: 6 },
    { reviewMinutes: -1 },
    { accuracy: 4 },
    { accuracy: 3, evidence: 'checked' },
    { founderInterest: 2 },
    { status: 'failed' },
  ]) {
    const bad = sample()
    Object.assign(bad.rows[0], patch)
    assert.throws(() => compare(a, bad))
  }
  assert.throws(() => compare({ ...a, fingerprint: 'changed' }, b))
  assert.throws(() => compare(a, { ...b, rows: [] }))
})
