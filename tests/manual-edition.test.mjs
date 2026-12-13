import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { demo } from '../scripts/research/edition/example.mjs'
import { editionPlan } from '../scripts/research/edition/plan.mjs'
import { inspect, readingCopy, runOnce, shortlist } from '../scripts/research/edition/run.mjs'

const fixture = () => structuredClone(demo())

test('three public leads become a private four-part proof, with optional selection notes', () => {
  const { packet, trace } = fixture()
  const result = inspect(packet, trace)
  assert.equal(result.ready, false)
  assert.equal(result.ranked[0].id, 'dejima-shore')
  assert.equal(result.ranked[0].score, 96)
  assert.equal(result.documents, 5)
  assert.throws(() => readingCopy(packet, trace), /review changed/)
  const html = readingCopy(packet, trace, result.key, [], true)
  assert.equal(html.match(/class="chapter"/g).length, 4)
  const text = html.replace(/<[^>]*>/g, '')
  assert.equal(text.match(/\(Dejima\)/g).length, 1)
  assert.match(text, /ญี่ปุ่น \(Japan\)/)
  assert.match(html, /ทำไมเลือกเรื่องนี้/)
  assert.ok(!html.includes('dejima-shore'))
  assert.ok(result.ranked.every((idea) => html.includes(idea.question)))
  packet.draft.lead.text += ' อ่านต่อ'
  assert.throws(() => readingCopy(packet, trace, result.key), /review changed/)
})

test('duplicate, unsafe, weak and incorrectly selected questions are held', () => {
  const { packet, trace } = fixture()
  const [a, b, c] = packet.ideas
  for (const list of [
    [a, b],
    [a, b, { ...c, question: a.question.replace('?', ' ?') }],
    [a, b, { ...c, id: b.id }],
    [a, b, { ...c, reason: 'ทดสอบ<script>' }],
    [a, b, { ...c, ratings: [9] }],
    packet.ideas.map((i) => ({ ...i, ratings: [2, 5, 5, 5, 5, 5] })),
  ]) {
    assert.throws(() => shortlist(list), /Hold/)
  }
  for (const seen of [a.id, b.question]) assert.throws(() => inspect(packet, trace, [seen]), /Hold/)
  packet.chosen = a.id
  assert.throws(() => inspect(packet, trace), /different winner/)
})

test('every document must match the trace and every paragraph must cite supporting notes', () => {
  const { packet, trace } = fixture()
  assert.throws(() => inspect(packet, trace.slice(1)), /source absent/)
  assert.equal(
    inspect(
      packet,
      trace.map((url) => url + '#note'),
    ).documents,
    5,
  )
  packet.draft.lead.text += ' ปี 9999'
  assert.throws(() => inspect(packet, trace), /number absent/)
  packet.draft.lead.facts = []
  assert.throws(() => inspect(packet, trace), /missing evidence/)
  packet.brief.names = {}
  assert.throws(() => inspect(packet, trace), /names or required/)
  const sample = fixture()
  sample.packet.brief.sources.port.url = 'http://example.com'
  assert.throws(() => inspect(sample.packet, sample.trace), /source/)
})

const consent = {
  fingerprint: '5a9e00d37d566ac45ba117c5664f8945a123eb07e59b36db3031d8f61f93fd5d',
  requests: 1,
  budgetMicroUSD: 2150000,
}
function directory(t) {
  const path = mkdtempSync(join(tmpdir(), 'edition-'))
  t.after(() => rmSync(path, { recursive: true, force: true }))
  return path
}
function mock(body) {
  const { packet, trace } = fixture()
  return {
    model: body.model,
    status: 'completed',
    usage: { input_tokens: 20000, output_tokens: 4000 },
    output: [
      {
        type: 'web_search_call',
        status: 'completed',
        action: { type: 'search', sources: trace.map((url) => ({ type: 'url', url })) },
      },
      {
        type: 'message',
        role: 'assistant',
        content: [{ type: 'output_text', text: JSON.stringify(packet), annotations: [] }],
      },
    ],
  }
}
test('one reserved mock request is held for editorial review, with no automatic proof', async (t) => {
  const path = directory(t)
  const { plan, body } = editionPlan()
  assert.equal(plan.reserveMicroUSD, 2128000)
  assert.equal(body.max_tool_calls, 8)
  assert.equal(body.store, false)
  assert.ok(!body.input.includes('เดจิมะ'))
  let calls = 0
  const respond = async (input) => {
    calls++
    assert.deepEqual(input, body)
    return mock(input)
  }
  for (const bad of [
    null,
    { ...consent, requests: 2 },
    { ...consent, budgetMicroUSD: 100 },
    { ...consent, fingerprint: 'other' },
  ])
    await assert.rejects(runOnce(path, bad, respond), /approval/)
  assert.equal(calls, 0)
  const result = await runOnce(path, consent, respond)
  assert.equal(result.state, 'needs-review')
  assert.equal(result.ready, false)
  assert.equal(result.estimateMicroUSD, 330000)
  const dir = join(path, 'edition-01')
  assert.deepEqual(readdirSync(dir).sort(), [
    'check.json',
    'quarantine.json',
    'reservation.json',
    'usage.json',
  ])
  assert.equal(statSync(join(dir, 'quarantine.json')).mode & 0o077, 0)
  await assert.rejects(runOnce(path, consent, respond), /EEXIST/)
  assert.equal(calls, 1)
})
test('timeout, missing trace and malformed output never get a retry or a reading copy', async (t) => {
  const path = directory(t)
  await assert.rejects(
    runOnce(path, consent, async () => {
      throw Error('timeout')
    }),
    /timeout/,
  )
  await assert.rejects(runOnce(path, consent, mock), /EEXIST/)
  for (const change of [
    (r) => (r.output[0].action.sources = []),
    (r) => (r.output[1].content[0].text = 'invalid'),
    (r) => (r.output[1].content[0].text = 'HOLD'),
    (r) => (r.usage.input_tokens = 250000),
  ]) {
    const next = directory(t)
    const record = await runOnce(next, consent, (input) => {
      const response = mock(input)
      change(response)
      return response
    })
    assert.equal(record.state, 'held')
    assert.ok(!readdirSync(join(next, 'edition-01')).includes('check.json'))
    await assert.rejects(runOnce(next, consent, mock), /EEXIST/)
  }
})
