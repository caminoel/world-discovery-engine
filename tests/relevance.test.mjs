import test from 'node:test'
import assert from 'node:assert/strict'
import { issue, themes } from '../scripts/discovery/relevance/issue.mjs'
import { rank, weights, evaluate } from '../scripts/discovery/relevance/rank.mjs'
import { discover } from '../scripts/discovery/inquiry.mjs'

const one = issue[0]
const focus = (ids, options = {}) =>
  discover({
    focus: true,
    respond(stage, input) {
      const data = JSON.parse(input.split('\n').at(-1))
      if (stage === 'search') return JSON.stringify({ choose: ids.map((id) => id + '-b') })
      const evidence = data.evidence.map((n) => n.id)
      const item = issue.find((t) => t.id + '-a' === evidence[0])
      return JSON.stringify({ question: options.question || item.title, evidence })
    },
    ...options,
  })

test('Relevance and scale both veto trivia even when every other rating is high', () => {
  assert.deepEqual(Object.values(weights), [25, 20, 20, 15, 10, 10])
  const score = (ratings) => evaluate({ ...one, ratings })
  assert.equal(score([5, 5, 5, 5, 5, 5]).score, 100)
  assert.equal(score([2, 5, 5, 5, 5, 5]).reason, 'too_narrow')
  assert.equal(score([5, 2, 5, 5, 5, 5]).reason, 'too_narrow')
  assert.equal(score([3, 3, 2, 2, 2, 2]).reason, 'low_score')
  assert.equal(score([4, 4, 4, 4, 1, 2]).score, 70)
  for (const r of [[5], [5, 5, 5, 5, 5, 6], [5, 5, 5, 5, 5, NaN], Array(6)])
    assert.equal(score(r).reason, 'invalid_rating')
  assert.equal(evaluate({ ...one, hook: '' }).reason, 'missing_context')
})

test('A high score cannot repair missing or recycled evidence', () => {
  const [a, b] = one.notes
  for (const notes of [
    [a],
    [a, a],
    [a, { ...b, locator: '' }],
    [a, { ...b, fact: a.fact }],
    [a, { ...b, publisher: a.publisher }],
    [a, { ...b, url: a.url }],
    [a, { ...b, url: 'javascript:void(0)' }],
  ]) {
    assert.equal(evaluate({ ...one, notes, ratings: Array(6).fill(5) }).reason, 'missing_evidence')
  }
  const { ranked, held } = rank([...issue, one, { ...one, id: 'repeat-angle' }])
  assert.equal(held.length, 2)
  assert.equal(ranked.length, 8)
  assert.deepEqual(new Set(ranked.map((t) => t.theme)), new Set(Object.keys(themes)))
  assert.ok(
    ranked.every(
      (t, i) =>
        t.gate === 'research_only' &&
        (!i || t.score <= ranked[i - 1].score) &&
        t.next !== t.id &&
        ranked.some((other) => other.id === t.next),
    ),
  )
})

test('All eight editorial questions pass the offline writer and keep their references', async () => {
  for (const t of issue) {
    const { cards, held } = await focus([t.id])
    assert.deepEqual(held, [])
    assert.equal(cards[0].title, t.title)
    assert.equal(cards[0].gate, 'research_only')
    assert.deepEqual(
      cards[0].refs.map((r) => r.url),
      t.notes.map((n) => n.url),
    )
  }
  const run = await focus(['ports', 'rubber', 'rain'])
  assert.deepEqual(
    run.cards.map((c) => c.topic),
    ['ports', 'rain'],
  )
  assert.equal(run.held[0].reason, 'repeat_theme')
})
test('Hold microscopic drafts and unstated assumptions before review', async () => {
  assert.equal(
    (await focus(['ports'], { question: 'ภูเก็ตกับปีนังห่างกันกี่กิโลเมตร?' })).held[0].reason,
    'missing_stakes',
  )
  assert.equal(
    (await focus(['strait'], { question: 'ช่องแคบมะละกาปิด เรือขนน้ำมันต้องไปทางไหน?' })).held[0].reason,
    'scenario',
  )
})
test('Filter locally, keep private notes and examples out, stop or abstain without a second call', async () => {
  let n = 0
  const options = {
    focus: true,
    history: [{ topic: 'ports', title: 'PRIVATE' }],
    respond(stage, input) {
      n++
      assert.equal(stage, 'search')
      assert.doesNotMatch(input, /PRIVATE|https:|ports-b/)
      assert.ok(issue.every((t) => !input.includes(t.title)))
      return '{"choose":[]}'
    },
  }
  assert.deepEqual((await discover(options)).cards, [])
  assert.equal(n, 1)
  assert.deepEqual((await discover({ ...options, query: 'ภูเก็ต' })).cards, [])
  assert.equal(n, 1)
  await assert.rejects(focus(['ports'], { stopped: () => true }), /stopped/)
  await assert.rejects(focus(['ports'], { query: 'น้ำมัน' }), /Invalid search/)
})
