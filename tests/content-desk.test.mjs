import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog } from '../scripts/matching/catalog.mjs'
import { match, fresh, decide } from '../scripts/matching/model.mjs'
import { propose, revisionBook } from '../scripts/matching/transfer.ts'
import { postFor, usePost, paragraphs, facebookText, internalCopy } from '../scripts/matching/posts.ts'

const topics = catalog.entries.map((topic) => match(topic, catalog.brands, catalog.pillars))
const both = (topic) => propose(topic, decide(topic, fresh(topic), 'suggestion'))
test('two researched stories have eight distinct editable drafts without granting handoff', () => {
  const texts = new Set()
  for (const topic of topics) {
    for (const item of both(topic)) {
      const post = postFor(topic, item.brand)
      if (!['water', 'dejima'].includes(topic.id)) {
        assert.equal(post, undefined)
        continue
      }
      assert.equal(postFor({ ...topic, hold: 'check' }, item.brand), undefined)
      assert.equal(postFor({ ...topic, angles: [] }, item.brand), undefined)
      const draft = usePost(item, post)
      assert.equal(draft.real, false)
      assert.ok(draft.sections.every((s) => !s.claimIds.length))
      assert.deepEqual(paragraphs(facebookText(draft)), draft.sections)
      assert.equal(post.frames.length, 3)
      assert.ok(draft.instagram.length < 2200)
      for (const [channel, text] of [
        ['Facebook', facebookText(draft)],
        ['Instagram', draft.instagram],
      ]) {
        texts.add(text)
        const output = internalCopy(item.name, channel, {
          ...draft,
          title: 'private',
          angle: 'private',
          question: 'private',
        })
        assert.equal(output, '[ร่างภายใน · ' + item.name + ' · ' + channel + ' · ยังไม่อนุมัติ]\n\n' + text)
      }
      assert.equal(internalCopy(item.name, 'Instagram', item.draft), '')
    }
  }
  assert.equal(texts.size, 8)
})
test('a caption versions with the selected brand without altering old editions or the peer', () => {
  const water = topics.find((t) => t.id === 'water')
  const [a, b] = both(water)
  const book = revisionBook()
  book.save(water.id, a.brand, 0, a.draft)
  const save = (value) => book.save(water.id, a.brand, 1, { ...a.draft, instagram: value })
  for (const invalid of [false, {}, '  ', 'a'.repeat(2201)]) assert.throws(() => save(invalid))
  const rows = save('ทดสอบ')
  assert.deepEqual(rows[0].draft, a.draft)
  assert.equal(rows[1].draft.instagram, 'ทดสอบ')
  assert.throws(() => book.save(water.id, b.brand, 0, { ...b.draft, instagram: 'ทดสอบ!' }))
  book.save(water.id, b.brand, 0, { ...b.draft, instagram: 'อีกมุม' })
  assert.equal(book.save(water.id, a.brand, 2, rows[0].draft).at(-1).draft.instagram, undefined)
  assert.equal(book.history(water.id, b.brand)[0].draft.instagram, 'อีกมุม')
})
