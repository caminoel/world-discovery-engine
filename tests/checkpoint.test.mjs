import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { spreads, leads, shelf, index } from '../src/dailyShelf.ts'
import { journeys } from '../src/journeys.ts'
import { stories } from '../src/orbit.ts'
import { entries } from '../src/daily.ts'
import { specials, destination } from '../src/readingLinks.ts'
import { summary, week, change, parseWeek } from '../scripts/checkpoint/rules.mjs'

test('Each story has one distinct reader question, one turn in the spotlight and a complete route', () => {
  const ids = [...entries, ...stories]
    .map((x) => x.id)
    .concat(Object.keys(specials))
    .sort()
  assert.equal(ids.length, 18)
  assert.deepEqual(spreads.flat().sort(), ids)
  assert.equal(new Set(index.map((x) => x.route)).size, 18)
  const titles = index.map((x) => x.title.normalize('NFKC').replace(/[\p{P}\p{Z}\p{Cf}]/gu, ''))
  assert.equal(new Set(titles).size, 18)
  for (const { title, place } of index) {
    assert.ok(place && title.endsWith('?') && title.length <= 100)
    assert.doesNotMatch(title + place, /\b[A-Z]\d{2}|[A-Z]{3,}|ใครจะคิด|คุณรู้หรือไม่|ที่สุดในโลก/i)
  }
  for (const [n, picks] of spreads.entries()) {
    const cover = destination(picks[0])
    assert.ok(leads[picks[0]] && cover.image && existsSync('public/images/' + cover.image + '.jpg'))
    assert.equal(new Set(picks.map((id) => index.find((item) => item.id === id).theme)).size, 3)
    assert.deepEqual([...picks, ...shelf(n, -1).rest.map((x) => x.id)].sort(), ids)
  }
})
test('Shelf filters use all map stops, including promoted items. Bad history is ignored', () => {
  for (const [theme, journey] of journeys.entries()) {
    assert.deepEqual(
      shelf(3, theme).rest.map((x) => x.id),
      journey.stops.map((x) => x.id),
    )
  }
  for (const x of [undefined, null, '1', false, 22, 1.5, -2, 'constructor', {}])
    assert.deepEqual(shelf(x, x), shelf(0, -1))
})
test('A week distinguishes missing days, days away and voluntary continuation. Concerns override volume', () => {
  const days = week()
  assert.equal(summary(days).result, 'pending')
  for (const [i, s] of ['more', 'more', 'read', 'read', 'passed', 'away', 'away'].entries()) {
    days[i] = change(days[i], s)
    if (i < 3) days[i].fresh = days[i].limits = true
  }
  assert.deepEqual(summary(days), {
    done: 7,
    read: 4,
    more: 2,
    fresh: 3,
    limits: 3,
    away: 2,
    passed: 1,
    concern: 0,
    result: 'discuss',
  })
  days[4].concern = true
  assert.equal(summary(days).result, 'check')
  days[4] = change(days[4], 'away')
  days[0] = change(days[0], 'passed')
  assert.equal(summary(days).result, 'revise')
  assert.equal(summary(days).fresh, 2)
  assert.equal(summary(days).limits, 2)
})
test('Only seven fixed answers can be restored. No free text, personal fields or impossible combinations', () => {
  const record = { version: 'm11-week-1', days: week() }
  const parse = (x) => parseWeek(JSON.stringify(x))
  assert.deepEqual(parse(record), week())
  for (const invalid of [
    null,
    {},
    { ...record, version: 'v2' },
    { ...record, name: 'extra' },
    { ...record, days: week().slice(1) },
  ])
    assert.throws(() => parse(invalid))
  for (const fields of [
    { outcome: 'bad' },
    { limits: 'yes' },
    { fresh: true },
    { concern: true },
    { url: 'bad' },
    { outcome: 'passed', limits: true },
  ]) {
    const days = week()
    Object.assign(days[0], fields)
    assert.throws(() => parse({ ...record, days }))
  }
})
