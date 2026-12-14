// Join a private A/B assessment with a completed usage ledger only after review.
// Costs come from recorded usage. Missing assessments are never turned into zeroes.
import { compare } from './paired.mjs'
import { pilot } from './pilot.mjs'
import { pathToFileURL } from 'node:url'

export function review({ plan, ledger, ratings }) {
  const { requests, summary } = pilot()
  if (plan !== summary.plan || !Array.isArray(ledger) || ledger.length !== requests.length)
    throw Error('Expected a complete ledger for the reviewed plan')
  const slots = new Set(ledger.map((r) => r.slot))
  if (slots.size !== ledger.length || Object.keys(ratings).some((k) => !slots.has(k)))
    throw Error('Mismatched slots')
  const baseline = { fingerprint: summary.fingerprint, rows: [] }
  const candidate = { fingerprint: summary.fingerprint, rows: [] }
  for (const [i, req] of requests.entries()) {
    const { id, method, model, slot, state, estimatedMicroUSD, allActionsMicroUSD } = ledger[i]
    if (
      req.id !== id ||
      method !== req.method ||
      ![id + '-A', id + '-B'].includes(slot) ||
      typeof model !== 'string' ||
      !model.startsWith(req.body.model) ||
      !['needs-review', 'abstained', 'failed'].includes(state) ||
      ![estimatedMicroUSD, allActionsMicroUSD].every(
        (n) => Number.isSafeInteger(n) && n >= 0 && n <= req.reserve,
      ) ||
      allActionsMicroUSD < estimatedMicroUSD
    )
      throw Error('Ledger mismatch')
    const assessment = ratings[slot] ?? {}
    const row = {
      evidence: 'unchecked',
      ...assessment,
      id,
      status: state === 'needs-review' ? 'answered' : state,
      costUSD: allActionsMicroUSD / 1e6,
    }
    const run = method === 'baseline' ? baseline : candidate
    run.rows.push(row)
  }
  return compare(baseline, candidate)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const chunks = []
  for await (const chunk of process.stdin) chunks.push(chunk)
  console.log(JSON.stringify(review(JSON.parse(Buffer.concat(chunks).toString())), null, 2))
}
