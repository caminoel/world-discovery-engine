import { readFrame, trip, chapters } from '../src/lockTrip.ts'
import { callAt } from '../src/callTime.ts'
import { midnights } from '../src/samoaDates.ts'
import { photos, scenes, waterline } from '../src/nileStory.ts'
import { journeys, selection, layout, anchors } from '../src/journeys.ts'
import { paths, detours, specials, isSpecial, destination } from '../src/readingLinks.ts'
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

test('the story map reaches each existing question exactly once, with a reference for each pin', () => {
  const stops = journeys.flatMap((j) => j.stops)
  const expected = [...entries, ...stories]
    .map((e) => e.id)
    .concat(Object.keys(specials))
    .sort()
  assert.deepEqual(stops.map((s) => s.id).sort(), expected)
  assert.deepEqual(Object.keys(anchors).sort(), expected)
  for (const { id, hook } of stops) {
    const { theme, index } = selection(id)
    assert.equal(theme.stops[index].id, id)
    const { lat, lon, url, source, meaning } = anchors[id]
    assert.ok(Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && source && meaning)
    assert.equal(new URL(url).protocol, 'https:')
    const { route, title } = destination(id)
    assert.ok(title && hook)
    assert.doesNotMatch(hook + title, /D33C|A84|A85|B22F|NATICE|EONET/i)
    if (isSpecial(id)) assert.equal(route, 'daily/' + id)
    else if (Object.hasOwn(detours, id)) assert.equal(route, 'daily/sky/' + id)
    else assert.equal(issue(route).current.id, id)
  }
  for (const invalid of ['__proto__', 'constructor', 'unknown', null, {}])
    assert.deepEqual(selection(invalid), selection())
})

test('map targets stay apart at narrow widths and retain the true position under each label', () => {
  for (const { stops } of journeys) {
    for (const width of [220, 260, 284, 320, 340, 354, 390, 600, 710, 950, 1100]) {
      const world = layout(stops, width)
      for (const [i, stop] of stops.entries()) {
        const b = world.badges[i]
        assert.ok(b.x >= 22 && b.y >= 22 && b.x <= width - 22 && b.y <= world.height - 22)
        for (const other of world.badges.slice(i + 1)) {
          assert.ok(Math.abs(b.x - other.x) >= 44 || Math.abs(b.y - other.y) >= 44)
        }
        for (const dot of world.dots) assert.ok(Math.hypot(dot.x - b.x, dot.y - b.y) >= 30)
        const pin = anchors[stop.id]
        assert.ok(Math.abs((world.dots[i].x - world.left) / world.scale - 180 - pin.lon) < 1e-6)
        assert.ok(Math.abs(90 - (world.dots[i].y - world.top) / world.scale - pin.lat) < 1e-6)
        const zoom = layout(stops, width, i)
        assert.equal(zoom.badges.filter(Boolean).length, 1)
        assert.ok(Math.abs(zoom.dots[i].x - width / 2) < 1e-6)
        assert.ok(zoom.dots[i].y >= 0 && zoom.dots[i].y <= zoom.height)
      }
    }
  }
})

for (const [year, utc] of [
  [1892, '1892-07-04T11:26:56Z'],
  [2011, '2011-12-30T10:00:00Z'],
]) {
  test('Samoa calendar agrees with tzdb for the seconds around midnight in ' + year, () => {
    const local = (timeZone, instant) =>
      Object.fromEntries(
        new Intl.DateTimeFormat('th-TH-u-ca-gregory', {
          timeZone,
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          weekday: 'long',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hourCycle: 'h23',
        })
          .formatToParts(instant)
          .map(({ type, value }) => [type, value]),
      )
    const clock = (d) => [d.hour, d.minute, d.second].join(':')
    for (const [i, date] of midnights[year].entries()) {
      const instant = Date.parse(utc) + (i - 1) * 1000
      const apia = local('Pacific/Apia', instant)
      assert.deepEqual(
        [Number(apia.year), Number(apia.month), Number(apia.day), apia.weekday, clock(apia)],
        [year, year === 2011 ? 12 : 7, date.day, 'วัน' + date.weekday, date.time],
      )
      if (year === 2011) {
        const thai = local('Asia/Bangkok', instant)
        assert.deepEqual([thai.day, thai.weekday, clock(thai)], ['30', 'วันศุกร์', date.bangkok])
      }
    }
  })
}

test('all three clocks match tzdb for every selectable minute of both New Year’s Eves', () => {
  const zones = { apia: 'Pacific/Apia', bangkok: 'Asia/Bangkok', pago: 'Pacific/Pago_Pago' }
  for (const [key, timeZone] of Object.entries(zones)) {
    const format = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
    for (const year of [2011, 2025]) {
      for (let minute = 0; minute <= 180; minute++) {
        const instant = Date.UTC(year, 11, 31, 9, minute)
        const parts = Object.fromEntries(format.formatToParts(instant).map((p) => [p.type, p.value]))
        const { date, time } = callAt(year, minute)[key]
        assert.equal(date, [parts.year, parts.month, parts.day].join('-'))
        assert.equal(time, [parts.hour, parts.minute].join(':'))
      }
    }
  }
})

test('the three-date window lasts exactly one hour in 2011 and disappears in 2025', () => {
  for (let i = 0; i <= 180; i++) {
    assert.equal(callAt(2011, i).threeDays, i >= 60 && i < 120)
    assert.equal(callAt(2025, i).threeDays, false)
  }
  for (const invalid of [-1, 181, 1.5, Infinity, NaN])
    assert.throws(() => callAt(2011, invalid), RangeError)
  const svg = readFileSync(new URL('../public/images/samoa-islands.svg', import.meta.url), 'utf8')
  assert.equal(svg.match(/M[0-9]/g).length, 3)
  assert.doesNotMatch(svg, /script|href|foreignObject/i)
})

test('the original Panama passage climbs three chambers and descends one plus two', () => {
  assert.deepEqual(
    trip.map((t) => t.level),
    [0, 0, 1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1, 0, 0],
  )
  assert.deepEqual(
    chapters.map((c) => trip[c.index].position),
    [0, 4, 5, 9],
  )
  const lifts = []
  for (let i = 1; i < trip.length; i++) {
    const prev = trip[i - 1],
      cur = trip[i]
    assert.ok(prev.next)
    assert.equal(cur.levels[cur.position], cur.level)
    if (cur.position === prev.position) {
      lifts.push(cur.position)
      assert.deepEqual(
        cur.levels.map((v, j) => (v === prev.levels[j] ? null : j)).filter((v) => v !== null),
        [cur.position],
      )
      assert.equal(cur.level, cur.levels[cur.position + 1])
    } else {
      assert.equal(cur.position, prev.position + 1)
      assert.deepEqual(cur.levels, prev.levels)
      assert.equal(cur.level, prev.level)
    }
  }
  assert.deepEqual(lifts, [1, 2, 3, 5, 7, 8])
  assert.equal(trip.at(-1).next, undefined)
})

test('the lock reader restores only a valid step', () => {
  trip.forEach((_, i) => assert.equal(readFrame(i), i))
  for (const value of [-1, trip.length, NaN, 1.5, '7', null, {}]) assert.equal(readFrame(value), 0)
})
