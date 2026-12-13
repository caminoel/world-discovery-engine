import { photos, scenes, waterline } from '../src/nileStory.ts'
import { paths, detours, specials, isSpecial } from '../src/readingLinks.ts'
import { stories } from '../src/orbit.ts'
import { readings } from '../src/dailyStories.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { entries, edition, years, issue, views, listPath, citation, mapX } from '../src/daily.ts'

test('all eight questions, observations and citations match the frozen public trial', () => {
  const md = readFileSync(new URL('../docs/M11-PUBLIC-EXAMPLE.md', import.meta.url), 'utf8')
  const [header, ...questions] = md.split(/^### /m)
  assert.ok(header.includes(edition))
  assert.equal(questions.length, 8)
  assert.equal(entries.length, 8)
  assert.equal(new Set(entries.map((p) => p.id)).size, 8)
  assert.equal(new Set(entries.map((p) => p.title)).size, 8)
  for (const p of entries) {
    const s = citation(p)
    const facts =
      p.kind === 'ice'
        ? p.points.map((o) => o.date + ' (' + o.lat + '°, ' + o.lon + '°)').join(' → ') +
          ('note' in p ? ' · ' + p.note : '')
        : 'ปี ' + years.map((y, i) => y + ' · ' + p.values[i].toFixed(2) + '%').join(' / ')
    const section = [
      p.title,
      p.lens + ' · [' + s.locator + '](' + s.url + ')',
      facts,
      '**วิธีตรวจต่อ** ' + p.check,
    ].join('\n\n')
    assert.ok(
      questions.some((q) => q.split('\n## ')[0].trim() === section),
      p.id,
    )
    const u = new URL(s.url)
    assert.equal(u.origin, p.kind === 'ice' ? 'https://eonet.gsfc.nasa.gov' : 'https://data.worldbank.org')
  }
})

test('view-specific links round-trip and malformed or mismatched paths fail closed', () => {
  for (const [view] of views) {
    const { items } = issue(listPath(view))
    assert.equal(items.length, view === 'all' ? 8 : 4)
    for (const p of items) {
      assert.ok(view === 'history' || view === 'all' || view === p.kind || view === p.lens.toLowerCase())
      assert.equal(issue('daily/' + view + '/' + p.id).current, p)
    }
  }
  for (const value of [
    'discover',
    'daily/',
    'daily/constructor',
    'daily/all/',
    'daily/all/a84/details',
    'daily/forest/b22f',
    'daily/ice/vnm',
    'daily/all/%2F',
    'daily/all/__proto__',
  ])
    assert.equal(issue(value), null)
})

test('moving the map seam preserves longitudes and reveals the B22F pair', () => {
  const [a, b] = entries[0].points
  const width = (pacific) => Math.abs(mapX(a.lon, pacific) - mapX(b.lon, pacific))
  assert.ok(width(false) > 719)
  assert.ok(width(true) < 1)
  assert.equal(mapX(0, false), 360)
  assert.equal(mapX(-180, true), 360)
  assert.equal(mapX(180, true), 360)
  for (const p of entries.filter((p) => p.kind === 'ice')) {
    for (const { lon } of p.points)
      assert.ok(Math.abs(Math.abs(mapX(lon, false) - mapX(lon, true)) - 360) < 1e-8)
  }
})

test('readers see a place, a story and a source for context without needing a tracking code', () => {
  const history = issue('daily/history')
  assert.deepEqual(
    history.items.map((e) => e.id),
    ['d33c', 'a85', 'prt', 'b22f'],
  )
  assert.equal(issue('daily/history/a84'), null)
  assert.deepEqual(Object.keys(readings).sort(), entries.map((e) => e.id).sort())
  for (const entry of entries) {
    const { title, teaser, place, account, observation, references } = readings[entry.id]
    for (const line of [title, teaser, place, account, observation]) {
      assert.ok(line.length > 0)
      assert.doesNotMatch(line, /D33C|A84|A85|B22F|EONET|NATICE|Curiosity|Experience/i)
    }
    assert.ok(references.length)
    for (const [, link] of references) assert.equal(new URL(link).protocol, 'https:')
  }
})

test('the specials, all map stories and all photo stories can be reached from each other', () => {
  const links = new Map(Object.entries(paths))
  for (const story of stories) links.set(story.id, [detours[story.id], [story.next, story.bridge]])
  assert.equal(links.size, entries.length + stories.length + Object.keys(specials).length)
  for (const start of [
    ...Object.keys(specials),
    ...entries.map((e) => e.id),
    ...stories.map((s) => s.id),
  ]) {
    const reached = new Set([start])
    for (const key of reached) {
      const choices = links.get(key)
      assert.equal(choices.length, 2)
      assert.notEqual(choices[0][0], choices[1][0])
      for (const [id, question] of choices) {
        assert.ok(links.has(id) && key !== id)
        assert.ok(question && !/D33C|A84|A85|B22F|NATICE|EONET/i.test(question))
        reached.add(id)
      }
    }
    assert.equal(reached.size, links.size, start)
  }
})

test('the illustrated reservoir covers the old site but stays below the rebuilt one', () => {
  const low = waterline(0),
    high = waterline(100)
  assert.ok(low.y > 215 && high.y < 152 && high.y > 86)
  assert.match(low.description, /ต่ำกว่า/)
  assert.match(high.description, /ใต้น้ำ/)
  for (let i = 1; i <= 100; i++) assert.ok(waterline(i).y < waterline(i - 1).y)
})

test('the Nile feature has four attributed local photos and strict special routes', () => {
  assert.deepEqual(
    scenes.map((s) => s.label),
    ['1967', '1857', 'น้ำขึ้น', 'หลังย้าย'],
  )
  for (const bad of ['__proto__', 'constructor', 'nile/', 'nile/x', '%6Eile'])
    assert.equal(isSpecial(bad), false)
  assert.equal(isSpecial('nile'), true)
  assert.equal(Object.keys(photos).length, 4)
  for (const [key, photo] of Object.entries(photos)) {
    const file = readFileSync(new URL('../public/images/nile-' + key + '.jpg', import.meta.url))
    assert.equal(file.readUInt16BE(0), 0xffd8)
    assert.ok(photo.credit && photo.alt && photo.file.endsWith('.jpg'))
  }
})
