import { readFileSync } from 'node:fs'
import { demo } from './example.mjs'
import { editionPlan } from './plan.mjs'
import { inspect, readingCopy } from './run.mjs'

const demoKey = 'd5541a963d292cf07aa1a9da1df04c073b97e03fff3c162fa2463f4d15fdeb90'
function execute(mode) {
  if (mode === 'plan') return editionPlan().plan
  if (mode === 'demo') {
    const { packet, trace } = demo()
    return readingCopy(packet, trace, demoKey, [], true)
  }
  if (!['check', 'proof'].includes(mode)) throw Error('Unknown mode')
  const { packet, trace, reviewedKey, history = [] } = JSON.parse(readFileSync(0, 'utf8'))
  if (mode === 'proof') return readingCopy(packet, trace, reviewedKey, history)
  const { key, signals, ranked, documents, state, ready } = inspect(packet, trace, history)
  return {
    key,
    signals,
    ranking: ranked.map(({ score, eligible }) => ({ score, eligible })),
    documents,
    state,
    ready,
  }
}
try {
  const result = execute(process.argv[2] ?? 'plan')
  process.stdout.write(typeof result === 'string' ? result : JSON.stringify(result, null, 2) + '\n')
} catch {
  console.error('Held for review. Check the packet, ranking, trace and review key.')
  process.exitCode = 1
}
