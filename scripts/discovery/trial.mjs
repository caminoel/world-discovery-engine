// Development only. No service bindings, network client, owner data or clock.
import { createHash } from 'node:crypto'
import { curiosity } from '../../src/ranker.ts'
import { experience } from '../../src/experience.ts'

export const days = 14
export const engines = [curiosity, experience]
export const limits = Object.freeze({ calls: 0, baht: 0 })
export const fingerprint = createHash('sha256')
  .update(JSON.stringify(['m11-manual-v1', days, limits, ...engines.map((e) => e.baseline)]))
  .digest('hex')

const key = (title) =>
  title
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\p{Cf}\s]/gu, '')

export function select(previous, lists = engines.map((e) => e.baseline.results)) {
  const used = new Set(previous.map((p) => p.id))
  const titles = new Set(previous.map((p) => key(p.title)))
  const picks = []
  const held = []
  for (const [index, { lens }] of engines.entries()) {
    const list = lists[index]
    const fresh = list.filter((item) => {
      if (item.gate !== 'research_only' || !item.blocks?.length) throw Error('Unexpected evidence state')
      if (item.score === null) return false
      if (!Number.isFinite(item.score) || item.score < 0 || item.score > 100 || !key(item.title))
        throw Error('Invalid ranking input')
      return !used.has(item.id) && !titles.has(key(item.title))
    })
    const next = fresh.find((item) => !picks.some((p) => p.seed.id === item.seed.id)) ?? fresh[0]
    if (!next) {
      held.push(lens)
      continue
    }
    used.add(next.id)
    titles.add(key(next.title))
    picks.push({ lens, rank: list.indexOf(next) + 1, deferredSamePlace: next !== fresh[0], ...next })
  }
  return { picks, held }
}

// Writes serialize before reading the stop flag or inspecting the current round.
// A failed command cannot consume a question or clear an earlier checkpoint.
export function trial(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS control (
      id INTEGER PRIMARY KEY CHECK (id = 1), version TEXT NOT NULL,
      stopped INTEGER NOT NULL DEFAULT 0 CHECK (stopped IN (0,1))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS rounds (
      seq INTEGER PRIMARY KEY, day INTEGER NOT NULL, result TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1))
    ) STRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS one_active_day ON rounds(day) WHERE active=1;
  `)
  db.prepare('INSERT OR IGNORE INTO control(id, version) VALUES (1, ?)').run(fingerprint)

  function command(action, day, budget) {
    if (action === 'run' && (budget?.calls !== 0 || budget?.baht !== 0))
      throw Error('Only an explicit zero budget is allowed')
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = execute(action, day)
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }

  function execute(action, day) {
    const { version, stopped } = db.prepare('SELECT version, stopped FROM control WHERE id=1').get()
    if (action === 'stop' || action === 'resume') {
      if (action === 'resume' && version !== fingerprint) throw Error('Baseline changed')
      db.prepare('UPDATE control SET stopped=? WHERE id=1').run(Number(action === 'stop'))
      return { stopped: action === 'stop' }
    }
    const rows = db.prepare('SELECT day, result FROM rounds WHERE active=1 ORDER BY day').all()
    if (action === 'status')
      return { stopped: !!stopped, version, lastDay: rows.at(-1)?.day ?? 0, days, limits }
    if (!Number.isInteger(day) || day < 1 || day > days) throw Error('Expected simulated day 1–14')
    if (action === 'rollback') {
      if (rows.at(-1)?.day !== day) throw Error('Only the latest active day can be rolled back')
      db.prepare('UPDATE rounds SET active=0 WHERE active=1 AND day=?').run(day)
      return { rolledBack: day }
    }
    if (action !== 'run') throw Error('Unknown action')
    if (stopped) throw Error('Trial stopped')
    if (version !== fingerprint) throw Error('Baseline changed')
    // Recompute this small, bounded history before trusting any saved selection.
    const previous = []
    const build = (n) => ({ day: n, version, limits, ...select(previous) })
    let replay
    for (const [i, row] of rows.entries()) {
      const round = build(i + 1)
      if (row.day !== round.day || row.result !== JSON.stringify(round)) throw Error('Invalid checkpoint')
      previous.push(...round.picks)
      if (row.day === day) replay = round
    }
    if (replay) return replay
    if (day !== rows.length + 1) throw Error('Run the next day in sequence')
    const result = build(day)
    db.prepare('INSERT INTO rounds(day, result) VALUES (?, ?)').run(day, JSON.stringify(result))
    return result
  }
  return command
}
