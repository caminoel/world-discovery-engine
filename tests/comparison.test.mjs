import { test } from 'node:test'
import assert from 'node:assert/strict'
import { leads } from '../src/catalog.ts'
import { compareRoute, pins, keys } from '../src/geo.ts'
import { branches, linked } from '../src/connections.ts'
import { daylight, pairFor, scope, separation, pinView, frame } from '../src/comparison.ts'

test('M19 compares distinct prompts without creating directed edges or inventing periods', () => {
  assert.deepEqual(Object.keys(scope).sort(), leads.map((l) => l.id).sort())
  for (const a of leads) {
    assert.ok(scope[a.id].every((s) => s.trim()))
    for (const b of leads) {
      assert.deepEqual(pairFor(compareRoute(a.id, b.id)), a === b ? null : [a, b])
    }
  }
  for (const bad of [
    'earth/compare/light/nope',
    'earth/compare/light/waterline/test',
    'earth/compare/constructor/shore',
    'connections/light/waterline',
    'earth/compare/light',
  ])
    assert.equal(pairFor(bad), null)
  assert.equal(linked('waterline', 'light'), false)
  assert.equal(leads.flatMap(branches).length, 56)
})
test('M19 both views contain every reference, close pairs group and common pins coincide', () => {
  for (const left of keys)
    for (const right of keys) {
      for (const overview of [true, false]) {
        const { first, second, group, zoom } = pinView(left, right, overview)
        assert.ok(zoom >= 1 && zoom <= 24)
        for (const { x, y } of [first, second])
          assert.ok(x >= 32 && x <= frame.width - 32 && y >= 32 && y <= frame.height - 32)
        if (left === right) {
          assert.ok(group)
          assert.deepEqual(first, second)
        } else if (!overview) assert.ok(!group, left + ' ' + right)
      }
      assert.equal(separation(pins[left], pins[right]), separation(pins[right], pins[left]))
    }
  assert.ok(pinView('Andes', 'Potosí', true).group)
  const origin = { lat: 0, lon: 0 }
  assert.equal(separation(origin, origin), 0)
  assert.equal(separation(origin, { lat: 90, lon: 0 }), 10010)
  assert.equal(separation({ lat: 0, lon: 179 }, { lat: 0, lon: -179 }), 220)
})
test('M19 solar estimates use minutes, check mid-month reference values and reverse across hemispheres', () => {
  for (const key of keys)
    for (let month = 1; month <= 12; month++) {
      const m = daylight(pins[key].lat, month)
      assert.ok(Number.isInteger(m) && m >= 0 && m <= 1440)
    }
  assert.equal(daylight(0, 3), 727)
  assert.ok(Math.abs(daylight(45, 6) - 936) < 4)
  assert.ok(Math.abs(daylight(45, 12) - 528) < 4)
  assert.equal(daylight(90, 6), 1440)
  assert.equal(daylight(90, 12), 0)
  const a = pins.Patagonia.lat,
    b = pins['Aral Sea'].lat
  assert.ok(daylight(a, 6) < daylight(b, 6) && daylight(a, 12) > daylight(b, 12))
  for (const args of [
    [91, 1],
    [NaN, 6],
    [0, 13],
    [0, 0],
    [1, 2.5],
  ])
    assert.throws(() => daylight(...args), RangeError)
})
