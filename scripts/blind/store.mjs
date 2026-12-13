import { DatabaseSync } from 'node:sqlite'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { plan, methods } from './pilot.mjs'
import { briefs } from './briefs.mjs'

export function trialStore(root = '.m11-trial') {
  const dir = join(root, plan.version)
  const control = join(root, 'rehearsal.sqlite')
  const read = (name) => JSON.parse(readFileSync(join(dir, name), 'utf8'))
  const save = (name, data) =>
    writeFileSync(join(dir, name), JSON.stringify(data), { flag: 'wx', mode: 0o600 })
  return {
    stopped() {
      if (!existsSync(control)) return true
      const db = new DatabaseSync(control, { readOnly: true })
      try {
        return db.prepare('SELECT stopped FROM control WHERE id=1').get()?.stopped !== 0
      } finally {
        db.close()
      }
    },
    reserve(budget) {
      // Exclusive even across processes. An empty directory also blocks replay.
      mkdirSync(dir, { mode: 0o700 })
      save('plan.json', budget)
    },
    record(i, j, row) {
      save(i + '-' + j + '.json', row)
    },
    results() {
      if (JSON.stringify(read('plan.json')) !== JSON.stringify(plan)) throw Error('Plan mismatch')
      return briefs.map((_, i) => methods.map((_, j) => read(i + '-' + j + '.json')))
    },
  }
}
