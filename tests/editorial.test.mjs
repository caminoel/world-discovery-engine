import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './research-fixture.mjs'
import { asset, mapBrief, checks, decision, signed, story, content } from '../src/editorial.ts'
import { evaluate, policyVersion } from '../src/research.ts'

const day = '2026-01-01'
function sample() {
  const { draft, review } = fixture()
  const d = {
    ...story,
    real: true,
    title: 'TEST',
    angle: 'TEST',
    question: 'TEST',
    pillar: 'maps',
    purpose: 'TEST',
    proof: 'TEST',
    expires: '2026-01-02',
    sections: [{ text: 'TEST', claimIds: ['test'] }],
  }
  const r = { draft, review, seq: 1, assessment: evaluate(draft, review, false, day, policyVersion) }
  return { d, r }
}
const brand = 'connected-world'
test('closed story gate for demo, unsupported paragraphs, expired rights and a repeated angle', () => {
  const { d, r } = sample()
  assert.deepEqual(checks(d, brand, r, day).issues, [])
  for (const patch of [
    { real: false },
    { sections: [] },
    { pillar: 'nature-culture' },
    { pillar: 'travel-science' },
    { sections: [...d.sections, { text: 'TEST', claimIds: [] }] },
    { sections: [{ text: 'TEST', claimIds: ['other'] }] },
    { expires: day },
    { expires: '2026-02-30' },
    { proof: ' ' },
  ]) {
    const changed = { ...d, ...patch }
    assert.throws(() => content(changed, brand, 1, r, checks(changed, brand, r, day)))
  }
  assert.ok(checks(d, brand, r, day, '  Te st! ').issues.length)
  assert.ok(checks(d, brand, r, d.expires).issues.length)
})
test('research and evidence are rechecked, including scope, source metadata and credit', () => {
  for (const mutate of [
    (r) => r.draft.sources.pop(),
    (r) => (r.draft.sources[0].credit = ''),
    (r) => (r.draft.sources[0].rights = ''),
    (r) => (r.draft.real = false),
    (r) => (r.draft.domain = 'medical'),
    (r) => (r.draft.claims[0].evidence[0].locator = ''),
    (r) => (r.review.confirmed = []),
    (r) => (r.draft.sources[0].recheck = day),
  ]) {
    const { d, r } = sample()
    mutate(r)
    r.assessment = evaluate(r.draft, r.review, false, day, policyVersion)
    assert.ok(checks(d, brand, r, day).issues.length)
  }
})
test('rights-reviewed media require provenance, real geodata, verified links and AI disclosure', () => {
  const { d, r } = sample()
  const fields = {
    reference: 'TEST',
    creator: 'TEST',
    edition: 'TEST',
    license: 'TEST',
    restrictions: 'TEST',
    credit: 'TEST',
    claimIds: ['test'],
  }
  const photo = { ...asset, ...fields, authentic: true }
  const map = {
    ...mapBrief,
    ...fields,
    question: 'TEST',
    extent: 'TEST',
    layers: 'TEST',
    time: 'TEST',
    precision: 'TEST',
    realData: true,
  }
  const gate = (a, m) =>
    checks({ ...d, pillar: 'nature-culture', assets: [a], maps: [m] }, 'patourlogy', r, day).issues.length
  assert.equal(gate(photo, map), 0)
  for (const patch of [{ authentic: false }, { credit: '' }, { claimIds: [] }, { kind: 'ai', aiLabel: '' }])
    assert.ok(gate({ ...photo, ...patch }, map))
  for (const patch of [{ realData: false }, { extent: '' }, { reference: '' }, { claimIds: ['missing'] }])
    assert.ok(gate(photo, { ...map, ...patch }))
})
test('science and medicine need separate expert assent dated for the saved revision', () => {
  const d = { ...decision, confirmed: true }
  assert.ok(!signed(d, true, day, day))
  const approved = { ...d, approved: true, expert: 'TEST', qualification: 'TEST', scope: 'TEST', date: day }
  assert.ok(signed(approved, true, day, day))
  for (const date of ['2025-12-31', '2026-01-02', ''])
    assert.ok(!signed({ ...approved, date }, true, day, day))
  assert.ok(!signed({ ...approved, confirmed: false }, false, day, day))
})
