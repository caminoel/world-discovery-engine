import test from 'node:test'
import assert from 'node:assert/strict'
import { stories } from '../scripts/water/stories.js'
import { scene } from '../scripts/water/scenes.js'

test('Three water drafts form a complete loop with explicit answer and source limits', () => {
  let id = 'siam'
  const seen = new Set()
  for (let i = 0; i < 3; i++) {
    assert.ok(!seen.has(id))
    seen.add(id)
    const item = stories.find((story) => story.id === id)
    assert.equal(new Set(item.options).size, 2)
    assert.equal(item.reply.length, item.options.length)
    assert.ok(item.options[item.answer] && item.reply[item.answer])
    assert.ok(item.hint && item.notes.length === 2)
    assert.ok(new Set(item.refs.map(([, url]) => new URL(url).hostname)).size >= 2)
    for (const [title, url, locator] of item.refs) {
      assert.equal(new URL(url).protocol, 'https:')
      assert.ok(title && locator)
    }
    assert.match(item.related, /^(locks|nile|sky\/aral)$/)
    id = item.next
  }
  assert.equal(id, 'siam')
  assert.equal(seen.size, stories.length)
})

test('Each scene has two distinct inline illustrations without active or remote content', () => {
  for (const { id } of stories) {
    const views = [scene(id, false), scene(id, true)]
    assert.notEqual(...views)
    for (const svg of views) {
      assert.match(svg, /<path /)
      assert.doesNotMatch(svg, /script|foreignObject|href|on[a-z]+=|https?:/i)
    }
  }
})
