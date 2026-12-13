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
