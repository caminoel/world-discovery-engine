import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DatabaseSync } from 'node:sqlite'
import { feeds, download, forestRecords, iceRecords, byteLimit } from '../scripts/discovery/sources.mjs'
import { propose } from '../scripts/discovery/questions.mjs'
import { intake, publicLimits } from '../scripts/discovery/public-trial.mjs'
import { trial } from '../scripts/discovery/trial.mjs'

// In-memory test records only. Never fetch from an upstream service in tests.
const today = '2026-12-13'
function iceberg(n, coords) {
  return {
    id: 'EONET_' + n,
    title: 'Iceberg A' + n,
    categories: [{ id: 'seaLakeIce' }],
    sources: [{ id: 'NATICE', url: 'https://ignored.invalid/' }],
    description: 'TEST-PRIVATE',
    geometry: coords.map(([lon, lat], i) => ({
      coordinates: [lon, lat],
      type: 'Point',
      date: '2025-0' + (i + 1) + '-01T00:00:00Z',
    })),
  }
}
function ice() {
  return {
    link: 'https://eonet.gsfc.nasa.gov/api/v3/events',
    events: [
      iceberg(1, [
        [179, -60],
        [-179, -60],
      ]),
      iceberg(2, [
        [5, -65],
        [7, -64],
      ]),
      iceberg(3, [
        [0, -60],
        [10, -60],
        [5, -60],
        [15, -60],
        [3, -60],
      ]),
      iceberg(4, [
        [0, -80],
        [3, -60],
      ]),
    ],
  }
}
function forest() {
  const rows = [
    ['THA', 10, 18, 20],
    ['BTN', 22, 15, 12],
    ['CHL', 11, 6, 11],
    ['ISL', 40, 40, 40],
  ].flatMap(([code, ...values]) =>
    values.map((value, i) => ({
      countryiso3code: code,
      indicator: { id: 'AG.LND.FRST.ZS' },
      date: ['2000', '2012', '2024'][i],
      value,
    })),
  )
  return [{ sourceid: '2', lastupdated: '2026-01-01', page: 1, pages: 1, total: rows.length }, rows]
}

function setup(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const calls = []
  const state = { day: today, reply: (url) => Response.json(url === feeds.ice ? ice() : forest()) }
  const config = {
    clock: () => state.day,
    request: (url, init) => {
      calls.push(url)
      assert.equal(init.method, 'GET')
      assert.equal(init.credentials, 'omit')
      assert.equal(init.redirect, 'error')
      assert.ok(init.signal instanceof AbortSignal)
      assert.deepEqual(init.headers, { Accept: 'application/json' })
      assert.equal(init.body, undefined)
      return state.reply(url)
    },
  }
  return { db, app: intake(db, config), calls, state, config }
}

test('only the two fixed feeds can produce research questions, one per angle and entity', async (t) => {
  const { app, calls } = setup(t)
  const report = await app.collect(publicLimits)
  assert.deepEqual(calls, [feeds.ice, feeds.forest])
  assert.equal(report.picks.length, 8)
  for (const field of ['entity', 'angle', 'title'])
    assert.equal(new Set(report.picks.map((p) => p[field])).size, 8)
  assert.equal(report.picks.filter((p) => p.lens === 'Experience').length, 4)
  assert.ok(
    report.picks.every((p) => p.gate === 'research_only' && p.score === null && p.locator && p.check),
  )
  assert.match(report.picks.find((p) => p.angle === 'seam').title, /110 กม/)
  for (const p of report.picks.filter((item) => item.id.startsWith('EONET_'))) {
    assert.ok(p.locator.includes(p.entity))
    assert.doesNotMatch(p.title, /[A-Z]|ละติจูด|ทำภาพเคลื่อนไหว/)
  }
  assert.doesNotMatch(JSON.stringify(report), /TEST-PRIVATE|ignored.invalid/)
  assert.deepEqual(app.show(), report)
  await assert.rejects(
    download('https://ignored.invalid/', () => assert.fail()),
    /validation/,
  )
})

test('reject redirects, wrong media, bad UTF-8, oversize, XML and error responses', async () => {
  for (const response of [
    Response.redirect('https://ignored.invalid/'),
    Response.json({}, { status: 429 }),
    new Response('{}', { headers: { 'Content-Type': 'text/html' } }),
    new Response('<rss/>', { headers: { 'Content-Type': 'application/rss+xml' } }),
    new Response(new Uint8Array([255]), { headers: { 'Content-Type': 'application/json' } }),
    Response.json({}, { headers: { 'Content-Length': String(byteLimit + 1) } }),
    new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(byteLimit))
          controller.enqueue(new Uint8Array([32]))
          controller.close()
        },
      }),
      { headers: { 'Content-Type': 'application/json' } },
    ),
  ])
    await assert.rejects(download('ice', () => response))
  const mislabeled = () =>
    new Response(JSON.stringify(ice()), { headers: { 'Content-Type': 'application/rss+xml' } })
  await assert.rejects(download('forest', mislabeled))
  assert.equal(iceRecords(await download('ice', mislabeled), today).length, 4)
})

test('validate locations, timestamps and source identifiers and ignore free text', () => {
  for (const patch of [
    { coordinates: [200, 0] },
    { coordinates: [0, -100] },
    { date: '2025-02-30T00:00:00Z' },
    { date: '2027-01-01T00:00:00Z' },
    { date: '2025-02-01T00:00:00Z' },
    { type: 'LineString' },
  ]) {
    const data = ice()
    Object.assign(data.events[0].geometry[0], patch)
    assert.throws(() => iceRecords(data, today))
  }
  const data = ice()
  data.events[0].title = 'Iceberg A1 [click](https://ignored.invalid)'
  data.events[1].sources = []
  data.events[2].geometry.reverse()
  const clean = iceRecords(data, today)
  assert.equal(clean.length, 2)
  assert.equal(clean[0].points[0].at, '2025-01-01T00:00:00Z')
  data.events.push(data.events[3])
  assert.throws(() => iceRecords(data, today))
})

test('country series reject ambiguous records and skip missing values without imputing zero', () => {
  for (const patch of [
    { date: '1990' },
    { value: 101 },
    { value: '2' },
    { value: -1 },
    { countryiso3code: 'XXX' },
    { indicator: { id: 'other' } },
  ]) {
    const data = forest()
    Object.assign(data[1][0], patch)
    assert.throws(() => forestRecords(data, today))
  }
  const data = forest()
  data[1][0].value = null
  assert.equal(forestRecords(data, today).length, 3)
  data[1][0].value = 0
  assert.equal(forestRecords(data, today).length, 4)
  data[1][0].date = data[1][1].date
  assert.throws(() => forestRecords(data, today))
  assert.throws(() => forestRecords(forest(), '2025-10-01'))
  assert.deepEqual(propose([], []), [])
})

test('persist reservations across restart and concurrency, hold repeats and rollback without refund', async (t) => {
  const { app, db, calls, state, config } = setup(t)
  const other = intake(db, config)
  const first = app.collect(publicLimits)
  await assert.rejects(other.collect(publicLimits), /limit/)
  const result = await first
  assert.equal(calls.length, 2)
  state.day = '2026-12-14'
  const second = await other.collect(publicLimits)
  assert.deepEqual(second.picks, [])
  assert.deepEqual(other.show(1), result)
  assert.throws(() => app.rollback(1), /Latest/)
  other.rollback(2)
  await assert.rejects(app.collect(publicLimits), /limit/)
  assert.deepEqual(app.show(), result)
  assert.equal(trial(db)('status').lastDay, 0)
})

test('no calls after stop or invalid budget, mid-run stop prevents the next request and any write', async (t) => {
  const { app, db, calls, state } = setup(t)
  for (const budget of [undefined, {}, { ...publicLimits, baht: 1 }, { ...publicLimits, perMonth: 30 }])
    await assert.rejects(app.collect(budget), /Budget/)
  const control = trial(db)
  control('stop')
  await assert.rejects(app.collect(publicLimits), /stopped/)
  assert.equal(calls.length, 0)
  control('resume')
  state.reply = () => {
    control('stop')
    return Response.json(ice())
  }
  await assert.rejects(app.collect(publicLimits), /stopped/)
  assert.deepEqual(calls, [feeds.ice])
  assert.equal(app.show(), undefined)
  assert.equal(app.status().reserved.today, 2)
})

test('an incomplete run preserves the last result and cannot retry or exceed monthly limits', async (t) => {
  const { app, state, calls } = setup(t)
  const first = await app.collect(publicLimits)
  state.reply = (url) => (url === feeds.ice ? Response.json(ice()) : Response.json({}, { status: 503 }))
  for (let i = 14; i <= 18; i++) {
    state.day = '2026-12-' + i
    await assert.rejects(app.collect(publicLimits), /validation/)
    await assert.rejects(app.collect(publicLimits), /limit/)
  }
  state.day = '2026-12-19'
  await assert.rejects(app.collect(publicLimits), /limit/)
  assert.equal(app.status().reserved.month, 12)
  assert.equal(calls.length, 12)
  assert.deepEqual(app.show(), first)
  state.day = '2027-01-01'
  assert.equal(app.status().reserved.month, 0)
})

test('stop before commit, date rollover and checksum changes cannot replace results', async (t) => {
  const { app, state, db, calls } = setup(t)
  const first = await app.collect(publicLimits)
  const base = state.reply
  state.day = '2026-12-14'
  state.reply = (url) => {
    if (url === feeds.forest) trial(db)('stop')
    return base(url)
  }
  await assert.rejects(app.collect(publicLimits), /stopped/)
  trial(db)('resume')
  state.day = '2026-12-15'
  state.reply = (url) => {
    state.day = '2026-12-16'
    return base(url)
  }
  await assert.rejects(app.collect(publicLimits), /UTC/)
  assert.deepEqual(app.show(), first)
  db.exec("UPDATE public_batches SET report='{}'")
  await assert.rejects(app.collect(publicLimits), /validation/)
  assert.equal(calls.length, 5)
})
