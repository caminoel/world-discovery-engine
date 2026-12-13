import { createHash } from 'node:crypto'
import { trial } from './trial.mjs'
import { download, forestRecords, iceRecords, requireData } from './sources.mjs'
import { propose } from './questions.mjs'

const digest = (s) => createHash('sha256').update(s).digest('hex')
const dayAt = () => new Date().toISOString().slice(0, 10)
export const publicLimits = Object.freeze({ perDay: 2, perMonth: 12, baht: 0 })

export function intake(db, { request = fetch, clock = dayAt } = {}) {
  trial(db)
  db.exec(`
    CREATE TABLE IF NOT EXISTS public_attempts (
      day TEXT NOT NULL, feed TEXT NOT NULL, PRIMARY KEY(day, feed)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS public_batches (
      seq INTEGER PRIMARY KEY, day TEXT NOT NULL UNIQUE, report TEXT NOT NULL,
      checksum TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1))
    ) STRICT;
  `)
  function write(fn) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const value = fn()
      db.exec('COMMIT')
      return value
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
  function check(day) {
    if (day !== clock()) throw Error('UTC date changed')
    if (db.prepare('SELECT stopped FROM control WHERE id=1').get()?.stopped !== 0)
      throw Error('Trial stopped')
  }
  const usage = (day) =>
    db
      .prepare(
        `SELECT count(*) AS month, count(*) FILTER (WHERE day=?) AS today
    FROM public_attempts WHERE substr(day,1,7)=?`,
      )
      .get(day, day.slice(0, 7))
  function active() {
    return db
      .prepare('SELECT * FROM public_batches WHERE active=1 ORDER BY seq')
      .all()
      .map((row) => {
        requireData(digest(row.report) === row.checksum)
        return { seq: row.seq, ...JSON.parse(row.report) }
      })
  }
  async function collect(budget) {
    if (budget?.baht !== 0 || budget?.perDay !== 2 || budget?.perMonth !== 12)
      throw Error('Budget required')
    const day = clock()
    // Reserve the two slots together, including on a failed or interrupted run.
    // Never keep a transaction open across network operations.
    const revision = write(() => {
      check(day)
      const used = usage(day)
      if (used.today || used.month + publicLimits.perDay > publicLimits.perMonth)
        throw Error('Request limit reached')
      active() // Stop before sending any request if a stored checksum is wrong.
      db.prepare("INSERT INTO public_attempts(day,feed) VALUES (?,'ice'),(?,'forest')").run(day, day)
      return db.prepare('SELECT max(seq) AS seq FROM public_batches WHERE active=1').get().seq
    })
    const ice = iceRecords(await download('ice', request), day)
    check(day)
    const forest = forestRecords(await download('forest', request), day)
    return write(() => {
      check(day)
      const prior = active()
      if ((prior.at(-1)?.seq ?? null) !== revision) throw Error('History changed during collection')
      const picks = propose(
        ice,
        forest,
        prior.flatMap((r) => r.picks),
      )
      const report = JSON.stringify({ day, tracks: ice.length, countries: forest.length, picks })
      const row = db
        .prepare('INSERT INTO public_batches(day,report,checksum) VALUES (?,?,?) RETURNING seq')
        .get(day, report, digest(report))
      return { seq: row.seq, ...JSON.parse(report) }
    })
  }
  return {
    collect,
    status: () => ({
      day: clock(),
      reserved: usage(clock()),
      limits: publicLimits,
      latest: active().at(-1)?.seq ?? null,
    }),
    show: (seq) => (seq === undefined ? active().at(-1) : active().find((row) => row.seq === seq)),
    rollback: (seq) =>
      write(() => {
        if (!Number.isSafeInteger(seq) || active().at(-1)?.seq !== seq)
          throw Error('Latest public batch only')
        db.prepare('UPDATE public_batches SET active=0 WHERE seq=?').run(seq)
        return { rolledBack: seq }
      }),
  }
}
