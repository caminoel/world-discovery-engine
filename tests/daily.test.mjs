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
      assert.ok(view === 'all' || view === p.kind || view === p.lens.toLowerCase())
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
