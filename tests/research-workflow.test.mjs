import assert from 'node:assert/strict'
import test from 'node:test'
import { spawnSync } from 'node:child_process'
import { cases } from '../scripts/research/notes.mjs'
import { stories } from '../scripts/deep/stories.mjs'
import { compile, run } from '../scripts/research/compile.mjs'
import { validDraft } from '../worker/research.ts'

const story = (id) => stories.find((s) => s.id === id)
function changed(fn) {
  const c = structuredClone(cases[0])
  fn(c)
  return compile(c, story(c.id))
}

test('The fixed manual run produces only unreviewed M6 demo drafts and a bounded reading queue', () => {
  const packets = run()
  assert.deepEqual(packets, run())
  assert.deepEqual(
    packets.map(({ report: r }) => [r.id, r.rows.length, r.links, r.tasks.length, r.groups]),
    [
      ['border', 4, 11, 4, 4],
      ['water', 4, 12, 4, 2],
      ['chilli', 4, 5, 4, 4],
      ['atlas', 5, 8, 6, 5],
    ],
  )
  for (const { draft, assessment: a, report: r } of packets) {
    assert.ok(validDraft(draft, '2026-12-13'))
    assert.equal(draft.real, false)
    assert.ok(!a.ready && !a.checksComplete)
    assert.ok(a.blocks.some((b) => b.includes('ตรวจอิสระโดยคน')))
    assert.ok(a.editorial.some((b) => b.includes('สิทธิ์')))
    for (const c of a.claims) {
      assert.equal(c.count, 0)
      assert.notEqual(c.state, 'verified')
    }
    for (const q of r.rows) {
      assert.ok(q.text.includes(q.anchor))
      for (const n of q.comparisons) {
        const doc = r.tasks.find((s) => s.id === n.source)
        assert.ok(doc.questions.includes(q.id) && n.locator && n.note)
      }
    }
    assert.ok(draft.claims.every((c) => c.evidence.every((e) => e.rating === 'unknown')))
  }
  assert.ok(packets[2].assessment.editorial.some((x) => x.includes('ผู้เชี่ยวชาญ')))
})
test('Different populations, comparative dates and places do not create a false contradiction or support', () => {
  const [border, water, chilli] = run().map((p) => p.report)
  assert.deepEqual(
    border.rows[0].comparisons.map((c) => c.stance),
    ['supports', 'context'],
  )
  assert.equal(border.tasks[0].reference, '')
  assert.equal(water.rows[2].groups, 1)
  assert.equal(water.rows[2].comparisons.length, 3)
  assert.equal(water.rows[2].result, 'single')
  assert.equal(chilli.rows[0].result, 'missing')
  assert.equal(chilli.rows[0].comparisons[0].stance, 'context')
  assert.equal(chilli.rows[3].comparisons[1].fromSection, false)
})
test('Same scope with conflicting values remains visible and disputed. Duplicate notes do not add support', () => {
  const result = changed((c) => {
    c.notes[1].scope = c.notes[0].scope
    c.notes.push({ ...c.notes[0] })
  })
  assert.equal(result.report.rows[0].result, 'conflict')
  assert.equal(result.report.rows[0].comparisons.length, 2)
  assert.equal(result.assessment.claims[0].state, 'disputed')
  assert.equal(result.assessment.ready, false)
})
test('No partial output after cancellation, stale text, orphaned, ambiguous or incomplete evidence', () => {
  assert.throws(() => run({ signal: AbortSignal.abort() }), /abort/i)
  assert.throws(() => compile(cases[0], { ...story('border'), title: 'changed' }), /changed story/)
  for (const mutate of [
    (c) => (c.notes[0].source = 99),
    (c) => (c.questions[0].anchor = '1947'),
    (c) => (c.questions[0].anchor = 'TEST-MISSING'),
    (c) => (c.questions[0].id = c.questions[1].id),
    (c) => (c.sources[0].reference = 'https://example.invalid/'),
    (c) => (c.notes[0].locator = ' '),
    (c) => (c.notes[0].topic = 'orphan'),
    (c) => c.notes.push(...Array(90).fill(c.notes[0])),
  ])
    assert.throws(() => changed(mutate))
})
test('Permission-limited CLI returns only the same public reports and rejects extra inputs', () => {
  const args = [
    '--permission',
    ...['scripts/research', 'scripts/deep', 'src', 'worker', 'config'].map((p) => '--allow-fs-read=./' + p),
    'scripts/research/cli.mjs',
  ]
  const cmd = spawnSync(process.execPath, [...args, '--preview'], { encoding: 'utf8' })
  assert.equal(cmd.status, 0, cmd.stderr)
  assert.deepEqual(
    JSON.parse(cmd.stdout),
    run().map((p) => p.report),
  )
  const bad = spawnSync(process.execPath, [...args, '--live'], { encoding: 'utf8' })
  assert.notEqual(bad.status, 0)
  assert.equal(bad.stdout, '')
})
