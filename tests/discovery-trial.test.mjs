import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { days, engines, fingerprint, limits, select, trial } from '../scripts/discovery/trial.mjs'

function connect(t, filename = ':memory:') {
  const db = new DatabaseSync(filename)
  t.after(() => db.close())
  return { db, command: trial(db) }
}

function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), 'discovery-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

test('M11 frozen two-lens comparison covers the ranked pool, then abstains', (t) => {
  assert.equal(fingerprint, '10ea54cba1954065337b7df3f4fbda15b932f95d2cb506faf4bd1aed854d6c7c')
  const { command } = connect(t)
  const rows = Array.from({ length: days }, (_, i) => command('run', i + 1, limits))
  const picks = rows.flatMap((r) => r.picks)
  assert.equal(rows.length, 14)
  assert.equal(picks.length, 20)
  assert.equal(new Set(picks.map((p) => p.id)).size, 20)
  for (const row of rows.slice(0, 10)) {
    assert.deepEqual(
      row.picks.map((p) => p.lens),
      ['Curiosity', 'Experience'],
    )
    assert.notEqual(row.picks[0].seed.id, row.picks[1].seed.id)
    for (const [i, p] of row.picks.entries()) {
      assert.equal(p.gate, 'research_only')
      assert.ok(p.blocks.length && p.check && p.observation)
      assert.equal(p.score, engines[i].baseline.results[p.rank - 1].score)
    }
  }
  assert.deepEqual(
    rows[8].picks.map((p) => p.id),
    ['ports', 'crossing'],
  )
  assert.equal(rows[8].picks[1].deferredSamePlace, true)
  assert.equal(rows[9].picks[1].id, 'harbour')
  for (const result of rows.slice(10)) {
    assert.deepEqual(result.held, ['Curiosity', 'Experience'])
    assert.deepEqual(result.picks, [])
  }
  assert.throws(() => command('run', 15, limits), /day/)
})

test('exclude repeated IDs, normalized titles, and unscored leads across both lenses', () => {
  const a = engines[0].baseline.results[0]
  const b = engines[1].baseline.results[0]
  const alias = { ...b, title: '!  ' + a.title + '\u200b' }
  const twin = { ...b, id: a.id }
  const skip = { ...b, score: null }
  assert.deepEqual(select([], [[a], [alias, twin, skip]]).held, ['Experience'])
  assert.equal(select([a], [[alias], [twin]]).picks.length, 0)
  assert.deepEqual(select([], [[], [b]]).held, ['Curiosity'])
  for (const patch of [{ gate: 'verified' }, { blocks: [] }, { score: 101 }, { title: '—' }])
    assert.throws(() => select([], [[{ ...a, ...patch }], []]))
})

test('deny missing or nonzero budgets and invalid days before consuming a pick', (t) => {
  const { command } = connect(t)
  for (const budget of [undefined, {}, { calls: 0 }, { calls: 1, baht: 0 }, { calls: 0, baht: 1 }])
    assert.throws(() => command('run', 1, budget), /budget/)
  for (const day of [-1, 0, 1.5, 2, '1', 15]) assert.throws(() => command('run', day, limits))
  assert.equal(command('status').lastDay, 0)
})

test('manual replay, persistent stop, concurrent lock, rollback of latest only and recovery', (t) => {
  const file = join(temp(t), 'state.sqlite')
  const a = connect(t, file)
  const first = a.command('run', 1, limits)
  a.command('stop')
  const b = connect(t, file)
  assert.throws(() => b.command('run', 2, limits), /stopped/)
  assert.equal(b.command('resume').stopped, false)
  a.db.exec('BEGIN IMMEDIATE')
  try {
    assert.throws(() => b.command('run', 2, limits), /locked/)
  } finally {
    a.db.exec('ROLLBACK')
  }
  const second = b.command('run', 2, limits)
  assert.deepEqual(a.command('run', 1, limits), first)
  assert.deepEqual(a.command('run', 2, limits), second)
  assert.throws(() => a.command('rollback', 1), /latest/)
  a.command('rollback', 2)
  assert.equal(b.command('status').lastDay, 1)
  assert.deepEqual(b.command('run', 2, limits), second)
  assert.deepEqual(
    a.db
      .prepare('SELECT active FROM rounds ORDER BY seq')
      .all()
      .map((r) => r.active),
    [1, 0, 1],
  )
})

test('a failed commit leaves the previous day intact and corrupted history stops the trial', (t) => {
  const { db, command } = connect(t)
  const first = command('run', 1, limits)
  db.exec("CREATE TRIGGER interrupt AFTER INSERT ON rounds BEGIN SELECT RAISE(FAIL, 'interrupted'); END;")
  assert.throws(() => command('run', 2, limits), /interrupted/)
  db.exec('DROP TRIGGER interrupt')
  assert.equal(command('status').lastDay, 1)
  assert.deepEqual(command('run', 1, limits), first)
  db.exec("UPDATE rounds SET result=json_set(result, '$.picks[0].gate', 'verified')")
  assert.throws(() => command('run', 1, limits), /checkpoint/)
  assert.throws(() => command('run', 2, limits), /checkpoint/)
  db.exec("UPDATE control SET version='changed'")
  assert.throws(() => command('run', 2, limits), /Baseline changed/)
})

test('the standalone comparison matches the checked-in report and respects a manual stop', (t) => {
  const cwd = temp(t)
  const run = (...args) =>
    spawnSync(process.execPath, [import.meta.dirname + '/../scripts/discovery/cli.mjs', ...args], {
      cwd,
      encoding: 'utf8',
    })
  const comparison = run('compare')
  assert.equal(comparison.status, 0, comparison.stderr)
  assert.equal(comparison.stdout, readFileSync(new URL('../docs/M11-EXAMPLE.md', import.meta.url), 'utf8'))
  assert.equal(JSON.parse(run('status').stdout).lastDay, 0)
  assert.equal(run('stop').status, 0)
  assert.match(run('compare').stderr, /stopped/)
  assert.match(run('run', '1').stderr, /stopped/)
  assert.equal(run('resume').status, 0)
  const first = run('run', '1')
  assert.match(first.stdout, /วิธีตรวจ/)
  assert.equal(run('run', '1').stdout, first.stdout)
  assert.equal(run('run', '2', 'extra').status, 1)
  assert.equal(run('schedule').status, 1)
  assert.equal(run('rollback', '1').status, 0)
  assert.equal(JSON.parse(run('status').stdout).lastDay, 0)
})
