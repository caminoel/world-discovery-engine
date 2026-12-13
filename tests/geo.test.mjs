import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { places, leads } from '../src/catalog.ts'
import {
  bound,
  clusters,
  focus,
  initial,
  keys,
  maxZoom,
  move,
  notes,
  pins,
  project,
  reference,
} from '../src/geo.ts'
import data from '../src/geography.json' with { type: 'json' }
import cities from '../src/cities.json' with { type: 'json' }

test('Every catalog place has a sourced, bounded reference with stated limitations', () => {
  assert.deepEqual(keys, Object.keys(places))
  assert.equal(leads.length, 23)
  for (const key of keys) {
    const p = pins[key]
    assert.ok(Number.isFinite(p.lat) && Math.abs(p.lat) <= 90)
    assert.ok(Number.isFinite(p.lon) && Math.abs(p.lon) <= 180)
    assert.ok(notes[key] && leads.some((l) => l.place === key))
    assert.ok(reference(key).label.includes(String(p.id)))
    assert.match(reference(key).url, /^https:\/\/(naturalearth\.s3\.amazonaws\.com|volcano\.si\.edu)\//)
  }
  assert.equal(pins['Wallace Line'].name, 'Makassar Strait')
  assert.equal(pins['Aral Sea'].name, 'North Aral Sea')
  assert.equal(pins['Potosí'].id, 1159144841)
  assert.equal(pins.Tambora.lat, -8.25)
  assert.equal(pins.Tambora.lon, 118)
  for (const p of data.ocean) assert.equal(p.source, 'marine')
  for (const [, id, name, lon, lat] of cities)
    assert.ok(id && name && Math.abs(lon) <= 180 && Math.abs(lat) <= 90)
})
test('Vector layers are static paths in the same coordinate system', () => {
  for (const name of ['land', 'lakes']) {
    const svg = readFileSync('public/images/world-' + name + '.svg', 'utf8')
    assert.match(svg, /viewBox="0 0 36000 18000"/)
    assert.doesNotMatch(svg, /<script|<foreignObject|<image|href=|\son\w+=/i)
    assert.match(svg, / d="M[0-9Mlz -]+"/)
  }
})
test('Map projection, pan, pointer zoom and edges preserve geographic positions', () => {
  const size = { width: 1080, height: 540 },
    cam = bound(initial.camera, size)
  assert.deepEqual(project({ lat: 90, lon: -180 }, cam, size), { x: 0, y: 0 })
  assert.deepEqual(project({ lat: -90, lon: 180 }, cam, size), { x: 1080, y: 540 })
  const p = project(pins.Tambora, cam, size)
  const q = move(cam, size, p, p, 5)
  const samePixel = (a, b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-8)
  samePixel(project(pins.Tambora, q, size), p)
  const end = { x: p.x + 10, y: p.y - 35 }
  samePixel(project(pins.Tambora, move(q, size, p, end), size), end)
  assert.equal(bound({ ...cam, zoom: 999 }, size).zoom, maxZoom)
  assert.deepEqual(bound({ lat: 999, lon: -999, zoom: 0 }, size), cam)
})
test('Every cluster resolves on phones, tablets and desktops, including neighboring Andean references', () => {
  for (const width of [286, 341, 356, 545, 640, 720, 801, 1080, 1450]) {
    const size = { width, height: Math.round(width / (width < 560 ? 1.35 : width < 800 ? 1.65 : 2)) }
    const groups = clusters(bound(initial.camera, size), size)
    assert.equal(groups.flatMap((g) => g.members).length, keys.length)
    for (const key of keys) {
      let cam = bound(initial.camera, size)
      for (let i = 0; i < 4; i++) {
        const group = clusters(cam, size).find((g) => g.members.includes(key))
        assert.ok(group, key + ' ' + width)
        if (group.members.length === 1) break
        const next = focus(group.members, size, cam.zoom)
        assert.ok(next.zoom > cam.zoom)
        cam = next
      }
      assert.ok(clusters(cam, size).some((g) => g.members.length === 1 && g.members[0] === key))
      const selected = focus([key], size, 1)
      const pos = project(pins[key], selected, size)
      assert.equal(pos.x, width / 2)
      assert.equal(pos.y, size.height / 2)
    }
  }
})
