import { run } from './compile.mjs'

if (process.argv.length > 3 || !['--preview', undefined].includes(process.argv[2]))
  throw new Error('Unexpected argument')
const packets = run()
if (process.argv[2] === '--preview') {
  // The static preview exposes only the public report, never a case payload or review.
  process.stdout.write(JSON.stringify(packets.map((p) => p.report)))
} else {
  console.table(
    packets.map(({ report: r, assessment: a }) => ({
      story: r.id,
      questions: r.rows.length,
      links: r.links,
      documents: r.tasks.length,
      groups: r.groups,
      unsupported: r.rows.filter((x) => x.result === 'missing').length,
      ready: a.ready,
    })),
  )
}
