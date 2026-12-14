import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runOnce, screenResponse } from '../scripts/research/trial.mjs'
import { proof } from '../scripts/research/short.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { atlas } from '../scripts/deep/atlas.mjs'
import { stories } from '../scripts/deep/stories.mjs'
import { outlines } from '../scripts/deep/projection.mjs'
import { compile } from '../scripts/research/compile.mjs'
import { extract, fragments } from '../scripts/research/fieldwork.mjs'
import { proposal, inspect } from '../scripts/research/rehearsal.mjs'

test('Land area, units and dates are extracted independently and mismatches stay visible', () => {
  const { batch, ratio } = extract()
  assert.ok(ratio > 14 && ratio < 14.1)
  assert.deepEqual(
    compile(batch, atlas).report.rows.map((r) => r.groups),
    [1, 1, 2, 3, 1],
  )
  assert.throws(() =>
    extract({ ...fragments, africa: fragments.africa.replace('square km', 'square miles') }),
  )
  assert.throws(() => extract({ ...fragments, island: 'Ice-free area: 2,166,086 km2' }))
  assert.throws(() => extract({ ...fragments, bearing: 'not a constant bearing' }))
  const changed = extract({ ...fragments, arc: fragments.arc.replace('1569', '1596') })
  assert.equal(compile(changed.batch, atlas).report.rows[2].result, 'conflict')
})
test('Shared-scale silhouettes exhibit the distortion and recover the documented area ratio within 1%', () => {
  const area = (shape) =>
    shape.reduce((sum, ring) => {
      assert.deepEqual(ring[0], ring.at(-1))
      for (const [x, y] of ring) assert.ok(Math.abs(x * 155) < 145 && Math.abs(y * 155) < 135)
      return (
        sum + Math.abs(ring.slice(1).reduce((a, [x, y], i) => a + x * ring[i][1] - y * ring[i][0], 0) / 2)
      )
    }, 0)
  const [green, africa] = outlines(false).map(area)
  assert.ok(africa / green > 0.9 && africa / green < 1.1)
  const [g, a] = outlines(true).map(area)
  assert.ok(Math.abs(a / g / extract().ratio - 1) < 0.01)
})
test('Searchable names occur in the prose itself', () => {
  const terms = {
    water: ['Netherlands', 'Kinderdijk', 'Lek River'],
    border: ['Delhi', 'Sialkot', 'Cyril Radcliffe', 'Punjab'],
    chilli: ['Óc Eo', 'Mekong Delta', 'Mexico'],
    atlas: ['Greenland', 'Africa', 'Gerardus Mercator', 'Ilulissat Icefjord', 'Sermeq Kujalleq'],
  }
  for (const s of stories) {
    const body = [s.intro, ...s.sections.flatMap((r) => r.slice(2))].join(' ')
    for (const term of terms[s.id]) assert.ok(body.includes('(' + term + ')'), term)
  }
})
test('Offline rehearsal contains only a bounded one-shot proposal and uses public notes', () => {
  const { plan, body } = proposal()
  assert.deepEqual(proposal(), { plan, body })
  assert.equal(plan.calls, 1)
  assert.equal(body.store, false)
  assert.equal(body.tools, undefined)
  assert.equal(body.max_output_tokens, 8192)
  assert.ok(plan.inputBytes + 1024 <= 8192)
  assert.equal(plan.reserveMicroUSD, 491520)
  assert.doesNotMatch(body.input, /https?:|@|sk-/u)
  assert.ok(!body.input.includes(atlas.intro))
})
// Synthetic response fixture, never a generated result.
const fixture = {
  facts: { greenlandKm2: 2166086, africaKm2: 30365000, year: 1569, glacier: 'Sermeq Kujalleq' },
  paragraphs: [
    {
      text: 'ลองตัดกรีนแลนด์ (Greenland) จากแผนที่แบบเมอร์เคเตอร์ (Mercator projection) ใกล้ขั้วโลกพื้นที่ถูกขยายจนเราอาจลืมว่าแอฟริกา (Africa) มีพื้นที่ประมาณ 14 เท่าของเกาะนี้',
      sources: [1, 2, 3],
    },
    {
      text: 'ในปี 1569 เกราร์ดุส เมอร์เคเตอร์ (Gerardus Mercator) เสนอวิธีวาดโลกที่ทำให้คนเดินเรือลากเส้นตรงแทนเส้นทางที่รักษาทิศคงที่ได้',
      sources: [3, 4, 5],
    },
    {
      text: 'คราวนี้ลองมองใกล้เข้าไปจนเห็นอิลูลิสแซตไอซ์ฟยอร์ด (Ilulissat Icefjord) ที่ซึ่งธารน้ำแข็งเซอร์เมก คูยัลเลก (Sermeq Kujalleq) ไหลออกสู่ทะเล',
      sources: [8],
    },
  ],
}
test('Draft screen refuses unexpected amounts, references or missing search terms and never approves', () => {
  assert.deepEqual(inspect(fixture), { status: 'needs-editor', ready: false })
  for (const edit of [
    (c) => (c.facts.africaKm2 = 11724000),
    (c) => (c.paragraphs[2].sources = [1]),
    (c) => (c.paragraphs[0].text += ' 14'),
    (c) => (c.paragraphs[0].text = c.paragraphs[0].text.replace('14', '114')),
    (c) => (c.paragraphs[0].text = c.paragraphs[0].text.replace('(Greenland)', '')),
    (c) => (c.paragraphs[1].text += ' (Gerardus Mercator)'),
    (c) => (c.ready = true),
  ]) {
    const candidate = structuredClone(fixture)
    edit(candidate)
    assert.throws(() => inspect(candidate))
  }
})

function response() {
  return {
    model: 'gpt-6.3-astra',
    status: 'completed',
    usage: { input_tokens: 925, output_tokens: 1710 },
    output: [
      { type: 'reasoning' },
      {
        type: 'message',
        role: 'assistant',
        content: [{ type: 'output_text', text: JSON.stringify(fixture) }],
      },
    ],
  }
}
test('One story is a review candidate. Refusals, missing output and incomplete messages never yield prose', () => {
  const result = screenResponse(response())
  assert.equal(result.ready, false)
  assert.equal(result.status, 'needs-editor')
  assert.equal(result.usage.microUSD, 75800)
  assert.deepEqual(result.candidate, fixture)
  for (const edit of [
    (r) => (r.status = 'incomplete'),
    (r) => (r.output[1].role = 'user'),
    (r) => (r.output[1].content[0].type = 'refusal'),
    (r) => (r.output[1].content[0].text = '{}'),
    (r) => (r.output[1].content[0].text = 'broken'),
    (r) => r.output.push(r.output[1]),
    (r) => (r.output[1].content[0].text = r.output[1].content[0].text.replace('Greenland', 'Iceland')),
  ]) {
    const r = response()
    edit(r)
    assert.deepEqual(screenResponse(r), { usage: result.usage, ready: false, status: 'held' })
  }
  assert.throws(() => screenResponse({ ...response(), model: 'other' }))
  assert.throws(() => screenResponse({ ...response(), usage: { input_tokens: 1, output_tokens: 8193 } }))
})
test('An exclusive reservation survives a network error and blocks subsequent attempts', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'atlas-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  let calls = 0
  const fail = async () => {
    calls++
    throw Error('timeout')
  }
  await assert.rejects(runOnce(dir, fail), /timeout/)
  await assert.rejects(runOnce(dir, fail), { code: 'EEXIST' })
  assert.equal(calls, 1)
})
test('A parallel run is blocked even before the first response and the ledger omits prose', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'atlas-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const pending = runOnce(dir, async (body) => {
    assert.deepEqual(body, proposal().body)
    await assert.rejects(
      runOnce(dir, async () => assert.fail('duplicate')),
      { code: 'EEXIST' },
    )
    return response()
  })
  const { candidate, ...result } = await pending
  assert.deepEqual(candidate, fixture)
  assert.deepEqual(JSON.parse(readFileSync(join(dir, 'atlas-01', 'result.json'), 'utf8')), result)
  assert.ok(!JSON.stringify(result).includes(fixture.paragraphs[0].text))
})

test('Static proof requires the reviewed bytes, escapes prose and contains only the selected sources', () => {
  const digest = (c) => createHash('sha256').update(JSON.stringify(c)).digest('hex')
  const candidate = structuredClone(fixture)
  const reviewed = digest(candidate)
  const html = proof(candidate, reviewed)
  const split = proof(candidate, reviewed, [[candidate.paragraphs[0].text.indexOf(' ใกล้')]])
  assert.equal(split.replace('<span class="pause" aria-hidden="true"></span>', ''), html)
  assert.throws(() => proof(candidate, reviewed, [[0]]))
  assert.match(html, /\(<span lang="en">Greenland<\/span>\)/)
  assert.doesNotMatch(html, /<script|<iframe|<form|<input/i)
  assert.equal((html.match(/<li value=/g) ?? []).length, 6)
  candidate.paragraphs[2].text += ' & "ทดสอบ"'
  assert.throws(() => proof(candidate, reviewed))
  assert.match(proof(candidate, digest(candidate)), /&amp; &quot;ทดสอบ&quot;/)
  candidate.paragraphs[2].text += '<script>'
  assert.throws(() => proof(candidate, digest(candidate)))
})
