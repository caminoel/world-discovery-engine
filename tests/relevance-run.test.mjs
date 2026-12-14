import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { estimate, compare, privateStore, shortlist } from '../scripts/blind/relevance-run.mjs'
import { review } from '../scripts/blind/relevance-review.mjs'

const store = { stopped: () => false, reserve() {}, record() {} }
function response(body, text) {
  return {
    model: body.model,
    status: 'completed',
    usage: { input_tokens: 600, output_tokens: 400 },
    output: [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text }] }],
  }
}
const choices = '{"choose":["curry-b","border-b","relay-b"]}'
test('Holdout remains fixed, each model sees identical public facts and no prior replies', async () => {
  const plan = estimate()
  assert.equal(plan.reservedMicroUSD, 1454491)
  const inputs = []
  const { rows } = await compare({
    store,
    respond(body) {
      inputs.push(body.input)
      assert.doesNotMatch(body.input, /https:|PRIVATE|โมเดลก่อน/)
      assert.equal(body.max_output_tokens, 4096)
      assert.equal(body.reasoning.effort, 'high')
      assert.equal(body.tools, undefined)
      if (!body.model.startsWith('@cf')) assert.equal(body.store, false)
      if (inputs.length <= 3) return response(body, choices)
      const data = JSON.parse(body.input.split('\n').at(-1))
      return response(
        body,
        inputs.length <= 6
          ? JSON.stringify({
              question: 'พริกจากอเมริกามาอยู่ในแกงไทยได้อย่างไร?',
              evidence: data.evidence.map((n) => n.id),
            })
          : 'SKIP',
      )
    },
  })
  assert.equal(rows.length, 12)
  for (let i = 0; i < 12; i += 3) assert.equal(new Set(inputs.slice(i, i + 3)).size, 1)
  const { survey, reveal } = review(rows)
  assert.equal(survey.rounds[0].options.filter(Boolean).length, 3)
  assert.equal(survey.rounds[1].options.filter(Boolean).length, 0)
  assert.doesNotMatch(JSON.stringify(survey), /gpt-|microUSD|openai/i)
  assert.equal(reveal.scores[0].skipped, 2)
  assert.equal(
    reveal.scores.reduce((s, t) => s + t.microUSD, 0),
    rows.reduce((s, t) => s + t.microUSD, 0),
  )
  for (const j of [0, 1, 2]) assert.equal(new Set(reveal.order.map((x) => x[j])).size, 3)
  assert.throws(() => review(rows.slice(0, -1)))
  assert.throws(() => review(rows.toReversed()))
})
test('No unselected backfill or repeated theme, even under invalid provider replies', async () => {
  assert.equal(shortlist([['taps-b', 'curry-b', 'lowlands-b']]).length, 2)
  const empty = await compare({ store, respond: (b) => response(b, '{"choose":["bad"]}') })
  assert.equal(empty.rows.length, 3)
  assert.throws(() => review(empty.rows))
  const short = await compare({ store, respond: (b) => response(b, '{"choose":["curry-b","taps-b"]}') })
  assert.equal(short.rows.length, 6)
  assert.equal(review(short.rows).survey.rounds.length, 1)
})
test('One reservation, prior stop and live stop, no retries on missing usage or wrong model', async () => {
  const root = mkdtempSync(join(tmpdir(), 'm115-'))
  try {
    const s = privateStore(root)
    assert.equal(s.stopped(), true)
    s.reserve(estimate())
    assert.throws(() => s.reserve(estimate()), /EEXIST/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
  for (const change of [
    { usage: null },
    { model: 'invalid' },
    { status: 'failed' },
    { usage: { input_tokens: 12289, output_tokens: 1 } },
    { usage: { input_tokens: 1, output_tokens: 4097 } },
  ]) {
    let count = 0
    await assert.rejects(
      compare({
        store,
        respond: (b) => {
          count++
          return { ...response(b, choices), ...change }
        },
      }),
      /without retry/,
    )
    assert.equal(count, 1)
  }
  let stop = false
  await assert.rejects(
    compare({
      store: { ...store, stopped: () => stop, record: () => assert.fail() },
      respond: (b) => {
        stop = true
        return response(b, choices)
      },
    }),
    /Stopped/,
  )
})
