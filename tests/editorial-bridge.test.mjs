import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog } from '../scripts/matching/catalog.mjs'
import { match, fresh, decide, understand, experience } from '../scripts/matching/model.mjs'
import { propose, revisionBook } from '../scripts/matching/transfer.ts'
import { story, pillars } from '../src/editorial.ts'
import { findLead } from '../src/catalog.ts'

const cases = catalog.entries.map((topic) => match(topic, catalog.brands, catalog.pillars))
const water = cases.find((s) => s.id === 'water')
const both = (topic) => decide(topic, decide(topic, fresh(topic), understand), experience)
test('public article IDs stay separate from private questions, with no drafts for holds or personal reading', () => {
  for (const topic of cases) {
    assert.ok(!findLead(topic.id))
    assert.deepEqual(propose(topic, fresh(topic)), [])
    assert.deepEqual(propose(topic, decide(topic, both(topic), 'personal')), [])
    const proposed = propose(topic, both(topic))
    assert.equal(proposed.length, topic.hold ? 0 : 2)
    for (const item of proposed) {
      const { draft, brand } = item
      assert.deepEqual(Object.keys(draft).sort(), Object.keys(story).sort())
      assert.equal(draft.real, false)
      assert.ok(pillars[brand].some((p) => p.id === draft.pillar))
      assert.equal(draft.sections.length, 2)
      assert.ok(draft.sections.every((s) => s.text && !s.claimIds.length))
      assert.equal(draft.question, topic.title)
      if (topic.care) assert.ok(item.warning.includes(topic.care))
      if (brand === experience) assert.ok(item.warning.includes(topic.limit))
    }
  }
})
test('only selected hooks transfer, without approval, assignments or references becoming verified', () => {
  const pick = decide(water, fresh(water), experience)
  pick.hooks[experience] = 'ลองใช้ประโยคนี้'
  const [chosen, ...others] = propose(water, pick)
  assert.equal(chosen.brand, experience)
  assert.equal(others.length, 0)
  assert.equal(chosen.draft.sections[0].text, pick.hooks[experience])
  const state = both(water)
  state.hooks[experience] = state.hooks[understand] + ' !'
  assert.throws(() => propose(water, state))
  for (const choices of [[understand, understand], ['other'], ['__proto__']])
    assert.throws(() => propose(water, { ...pick, choices }))
  assert.throws(() => propose({ ...water, id: 'unknown' }, pick))
})
test('manual revision history isolates both brands and stories, blocks stale saves and supports restore as a new revision', () => {
  const book = revisionBook()
  const [first, second] = propose(water, both(water)).map((p) => p.draft)
  assert.deepEqual(book.history('water', understand), [])
  const before = structuredClone(first)
  const result = book.save('water', understand, 0, first)
  result[0].draft.sections[0].text = 'แก้เฉพาะหน้าจอ'
  first.title = 'รุ่นที่สอง'
  assert.deepEqual(book.history('water', understand)[0].draft, before)
  assert.throws(() => book.save('water', understand, 0, first))
  book.save('water', understand, 1, first)
  assert.deepEqual(book.history('water', experience), [])
  assert.deepEqual(book.history('atlas', understand), [])
  assert.throws(() => book.save('water', experience, 0, { ...second, sections: before.sections }))
  book.save('water', experience, 0, second)
  assert.equal(book.save('water', understand, 2, before).at(-1).revision, 3)
  assert.deepEqual(book.history('water', experience)[0].draft, second)
  assert.deepEqual(revisionBook().history('water', experience), [])
})
test('temporary revisions cannot import real claims, approvals or a foreign pillar', () => {
  const book = revisionBook()
  const [{ draft }] = propose(water, both(water))
  for (const change of [
    { real: true },
    { title: '' },
    { pillar: 'experiences' },
    { sections: [{ text: 'ลอง', claimIds: ['private'] }] },
    { sections: [] },
  ]) {
    assert.throws(() => book.save('water', understand, 0, { ...draft, ...change }))
  }
  assert.throws(() => book.save('border', understand, 0, draft))
  const [record] = book.save('water', understand, 0, { ...draft, proof: 'private', assigned: true })
  assert.equal(record.draft.proof, '')
  assert.equal('assigned' in record.draft, false)
})
