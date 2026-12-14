import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import manifest from '../config/m20-cases.json' with { type: 'json' }
import { pilot, runOnce, screen } from '../scripts/evaluation/pilot.mjs'

const { summary, requests } = pilot()
const approval = {
  plan: 'd153971078044e9f8711d64392d4a41b703b12acfd35e5c05c378b9d51946c9b',
  limitMicroUSD: 8200000,
}
function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), 'wde-m20-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}
function response(body) {
  return {
    status: 'completed',
    model: body.model + '-2026-12-01',
    service_tier: 'default',
    usage: { input_tokens: 20000, output_tokens: 4000 },
    output: [
      {
        type: 'web_search_call',
        status: 'completed',
        action: { type: 'search', sources: [{ url: 'https://example.org' }] },
      },
      {
        type: 'web_search_call',
        status: 'completed',
        action: { type: 'open_page', url: 'https://example.org' },
      },
      {
        type: 'message',
        role: 'assistant',
        content: [{ type: 'output_text', text: 'ร่างจำลอง', annotations: [] }],
      },
    ],
  }
}

test('M20 freezes identical public writing tasks and search limits, keeping checks private', () => {
  assert.equal(summary.plan, approval.plan)
  assert.equal(summary.requestCount, 6)
  assert.equal(summary.maxWebActions, 48)
  assert.equal(summary.reserveMicroUSD, 8160000)
  assert.deepEqual(
    summary.methods.map((m) => m.reserve),
    [6384000, 1776000],
  )
  assert.equal(
    summary.methods.reduce((sum, m) => sum + m.referenceAllActions, 0),
    2159060,
  )
  for (const { id, question, check } of manifest.cases) {
    const pair = requests.filter((r) => r.id === id)
    assert.equal(pair.length, 2)
    const [{ model: a, ...x }, { model: b, ...y }] = pair.map((r) => r.body)
    assert.deepEqual(x, y)
    assert.notEqual(a, b)
    assert.equal(x.reasoning.effort, 'high')
    assert.equal(x.store, false)
    assert.equal(x.max_tool_calls, 8)
    assert.equal(x.max_output_tokens, 16384)
    assert.deepEqual(
      x.tools.map((t) => t.type),
      ['web_search'],
    )
    assert(x.input.includes(question) && !x.input.includes(check))
  }
})

test('six isolated simulated calls produce blinded quarantine pairs with separate usage, never a replay', async (t) => {
  const root = temp(t)
  let calls = 0
  const mock = async (body) => {
    calls++
    return response(body)
  }
  const result = await runOnce(root, approval, mock)
  assert.equal(calls, 6)
  assert.equal(new Set(result.map((r) => r.slot)).size, 6)
  assert(result.every((r) => r.state === 'needs-review'))
  assert.deepEqual(
    result.slice(0, 2).map((r) => r.allActionsMicroUSD),
    [340000, 100000],
  )
  const folder = join(root, manifest.edition)
  for (const r of result) {
    const data = readFileSync(join(folder, r.slot + '-quarantine.json'), 'utf8')
    assert(!data.includes('gpt-'))
    assert.equal(JSON.parse(data).draft.text, 'ร่างจำลอง')
  }
  await assert.rejects(runOnce(root, approval, mock), /EEXIST/)
  assert.equal(calls, 6)
})

test('changed plans or lower limits cannot start, timeouts and unsupported usage cannot retry', async (t) => {
  const root = temp(t)
  let calls = 0
  const stop = async () => {
    calls++
    throw Error('timeout')
  }
  await assert.rejects(runOnce(root, { ...approval, limitMicroUSD: 8159999 }, stop), /approval/)
  await assert.rejects(runOnce(root, { ...approval, plan: 'other' }, stop), /approval/)
  assert.equal(calls, 0)
  await assert.rejects(runOnce(root, approval, stop), /timeout/)
  await assert.rejects(runOnce(root, approval, stop), /EEXIST/)
  assert.equal(calls, 1)
  assert(readdirSync(join(root, manifest.edition)).some((n) => n.endsWith('-started.json')))
  const req = requests[0]
  for (const patch of [
    { model: 'unknown' },
    { service_tier: 'priority' },
    { usage: null },
    { usage: { input_tokens: 139265, output_tokens: 3000 } },
    { usage: { input_tokens: 100, output_tokens: 16385 } },
    { output: [{ type: 'function_call' }] },
    { output: Array(9).fill(response(req.body).output[0]) },
  ])
    assert.throws(() => screen(req, { ...response(req.body), ...patch }))
})

test('HOLD has cost but no draft and unexpected incomplete output stops the batch', async (t) => {
  const root = temp(t)
  let count = 0
  const results = await runOnce(root, approval, async (body) => {
    const r = response(body)
    if (++count === 1) r.output.at(-1).content[0].text = 'HOLD'
    else r.status = 'incomplete'
    return r
  })
  assert.deepEqual(
    results.map((r) => r.state),
    ['abstained', 'failed'],
  )
  assert(results.every((r) => r.estimatedMicroUSD > 0))
  assert(!readdirSync(join(root, manifest.edition)).some((n) => n.includes('quarantine')))
})

test('review joins mixed blind slots by case, separates flow from accuracy, and does not leak answers', async (t) => {
  const { review } = await import('../scripts/evaluation/review.mjs')
  const ledger = await runOnce(temp(t), approval, response)
  const ratings = Object.fromEntries(
    ledger.map((r) => [
      r.slot,
      { readability: r.method === 'candidate' ? 4 : 3, note: 'private fixture', costUSD: 999 },
    ]),
  )
  const packet = { plan: summary.plan, ledger, ratings }
  const result = review(packet)
  assert.equal(result.paired.readability.n, 3)
  assert.equal(result.paired.readability.medianChange, 1)
  assert.equal(result.paired.accuracy.n, 0)
  assert.equal(result.baseline.totalUSD, 1.02)
  assert(!JSON.stringify(result).includes('private fixture'))
  assert.throws(() => review({ ...packet, ledger: ledger.slice(1) }))
  assert.throws(() => review({ ...packet, ratings: { 'other-slot': {} } }))
  assert.throws(() => review({ ...packet, plan: 'changed' }))
})
