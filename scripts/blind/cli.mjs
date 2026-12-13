import { plan } from './pilot.mjs'
import { trialStore } from './store.mjs'

try {
  const action = process.argv[2]
  if (process.argv.length !== 3) throw Error()
  const store = trialStore()
  if (action === 'plan') console.log({ ...plan, stopped: store.stopped() })
  else if (action === 'demo' || action === 'review') {
    const { exportReview } = await import('./review.mjs')
    exportReview(action === 'demo' ? null : store.results())
  } else throw Error()
} catch {
  console.error('Review unavailable. Check local state and completeness. Never retry a reserved run.')
  process.exitCode = 1
}
