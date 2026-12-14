import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { stories } from '../scripts/deep/stories.mjs'

test('Each deep read has a working evidence trail, a distinct visual and two onward routes', () => {
  const ids = ['atlas', 'water', 'border', 'chilli']
  assert.deepEqual(
    stories.map((s) => s.id),
    ids,
  )
  const html = readFileSync('scripts/deep/index.html', 'utf8')
  for (const s of stories) {
    assert.ok(s.quick && s.intro && s.lab && s.visit[1])
    assert.equal(s.sections.length, 4)
    const citations = new Set()
    for (const [title, refs, ...paragraphs] of s.sections) {
      assert.ok(title && refs.length && paragraphs.length >= 3)
      for (const n of refs) {
        assert.ok(s.sources[n - 1])
        citations.add(n)
      }
    }
    assert.equal(citations.size, s.sources.length)
    for (const [title, locator, url] of s.sources) {
      assert.ok(title && locator)
      if (url === null) assert.match(title, /^Partition Museum/)
      else assert.equal(new URL(url).protocol, 'https:')
    }
    assert.ok(html.includes('<template id="' + s.id + '">'))
    assert.equal(s.explore.steps.length, ['atlas', 'water'].includes(s.id) ? 3 : 4)
    assert.ok(s.explore.steps.every((row) => row.length === 3 && row.every(Boolean)))
    assert.equal(s.next.length, 2)
    assert.equal(new Set(s.next.map(([id]) => id)).size, 2)
    assert.ok(s.next.every(([id]) => ids.includes(id) && id !== s.id))
  }
})
test('Reader photography is local, attributed and identical in the private reader', () => {
  for (const s of stories) {
    for (const [id, alt, author, source, license] of [s.cover, ...Object.values(s.images || {})]) {
      assert.ok(alt && author && source && license)
      const bytes = readFileSync('scripts/deep/' + id + '.jpg')
      assert.equal(bytes.readUInt16BE(), 0xffd8)
      assert.ok(bytes.length < 700000)
      assert.deepEqual(readFileSync('dist/deep/' + id + '.jpg'), bytes)
    }
  }
  assert.ok(existsSync('dist/deep/index.html'))
  for (const name of ['angles.html', 'bridge.mjs', 'wind.html', 'edition-story.html'])
    assert.ok(existsSync('dist/deep/' + name))
  for (const name of [
    'report.mjs',
    'check.html',
    'draft.json',
    'quarantine.json',
    'series.html',
    'field.html',
    'run.mjs',
  ])
    assert.ok(!existsSync('dist/deep/' + name))
})
