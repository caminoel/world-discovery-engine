import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { getStory, stories, clocks } from '../src/orbit.ts'

test('the photo series is one connected walk, with fixed links, distinct choices and local photography', () => {
  const seen = new Set()
  assert.equal(getStory('daily'), undefined)
  let current = getStory('daily/all')
  for (let i = 0; i < 5; i++) {
    assert.ok(current && !seen.has(current.id))
    seen.add(current.id)
    assert.equal(stories[i], current)
    assert.equal(new Set(current.choices).size, 3)
    assert.ok(current.choices[current.answer] && current.limit && current.check && current.credit)
    assert.ok(existsSync('public/images/orbit-' + current.cover + '.jpg'))
    assert.ok(current.sources.length)
    for (const [, s] of current.sources) {
      assert.ok(
        ['https://science.nasa.gov', 'https://www.britannica.com', 'https://data.iana.org'].includes(
          new URL(s).origin,
        ),
      )
    }
    current = getStory('daily/sky/' + current.next)
  }
  assert.equal(current, stories[0])
  assert.equal(seen.size, stories.length)
  for (const bad of [
    'daily/sky/',
    'daily/sky/gulf/',
    'daily/sky/gulf/extra',
    'daily/ice',
    'daily/sky/__proto__',
    'daily/sky/%2e%2e',
  ])
    assert.equal(getStory(bad), undefined)
})

test('New Year clocks agree with IANA rules for every hour of 1 January in Nome', () => {
  for (let hour = 0; hour < 24; hour++) {
    const pair = clocks(hour)
    const instant = new Date(Date.UTC(2026, 0, 1, hour + 9))
    for (const [timeZone, stamp] of [
      ['America/Nome', pair.alaska],
      ['Asia/Anadyr', pair.russia],
    ]) {
      const fmt = new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone,
        hourCycle: 'h23',
      })
      const parts = Object.fromEntries(fmt.formatToParts(instant).map(({ type, value }) => [type, value]))
      assert.equal(stamp.day, Number(parts.day))
      assert.equal(stamp.time, parts.hour + ':' + parts.minute)
    }
  }
  assert.equal(clocks(2).russia.day, 1)
  assert.deepEqual(clocks(3).russia, { day: 2, time: '00:00' })
})
