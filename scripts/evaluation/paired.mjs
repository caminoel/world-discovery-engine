// Offline only. Review scores belong in memory or in private files outside Git.
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import manifest from '../../config/m20-cases.json' with { type: 'json' }

export const fingerprint = createHash('sha256').update(JSON.stringify(manifest)).digest('hex')
const ids = manifest.cases.map((c) => c.id)
const scores = ['novelty', 'readability', 'accuracy', 'connectedWorldFit', 'patourlogyFit', 'founderInterest']
const metrics = [...scores, 'reviewMinutes', 'costUSD']
const missing = (x) => x == null
function median(values) {
  if (!values.length) return null
  const sorted = values.toSorted((a, b) => a - b)
  const i = Math.floor(sorted.length / 2)
  return values.length % 2 ? sorted[i] : (sorted[i - 1] + sorted[i]) / 2
}
function checkRun(run) {
  if (run?.fingerprint !== fingerprint || !Array.isArray(run.rows) || run.rows.length !== ids.length)
    throw Error('Expected one result per frozen question')
  const indexed = new Map(run.rows.map((r) => [r.id, r]))
  return ids.map((id) => {
    const row = indexed.get(id)
    if (!['answered', 'abstained', 'failed'].includes(row?.status)) throw Error('Missing or invalid case')
    if (!['unchecked', 'checked', 'fabricated', 'false-verification'].includes(row.evidence))
      throw Error('Missing evidence decision')
    for (const key of metrics) {
      const v = row[key]
      if (missing(v)) continue
      if (!Number.isFinite(v) || v < 0) throw Error('Invalid measurement')
      if (scores.includes(key) && (v > 5 || !Number.isInteger(v) || row.status !== 'answered'))
        throw Error('Expected a 0–5 score for an answer')
    }
    if (!missing(row.accuracy) && (row.evidence !== 'checked' || row.hasAssertions !== true))
      throw Error('Accuracy requires checked claims')
    if (!missing(row.founderInterest) && row.founderRated !== true) throw Error('Founder judgment required')
    return row
  })
}
export function compare(a, b) {
  const left = checkRun(a)
  const right = checkRun(b)
  const paired = {}
  for (const key of metrics) {
    const pairs = left.map((r, i) => [r[key], right[i][key]]).filter(([x, y]) => !missing(x) && !missing(y))
    paired[key] = {
      n: pairs.length,
      missing: ids.length - pairs.length,
      baseline: median(pairs.map(([x]) => x)),
      candidate: median(pairs.map(([, y]) => y)),
      medianChange: median(pairs.map(([x, y]) => y - x)),
    }
  }
  function summarize(rows) {
    const blocked = rows
      .filter((r) => ['fabricated', 'false-verification'].includes(r.evidence))
      .map((r) => r.id)
    return {
      answered: rows.filter((r) => r.status === 'answered').length,
      abstained: rows.filter((r) => r.status === 'abstained').length,
      failed: rows.filter((r) => r.status === 'failed').length,
      unchecked: rows.filter((r) => r.evidence === 'unchecked').length,
      blocked,
      totalUSD: rows.some((r) => missing(r.costUSD)) ? null : rows.reduce((sum, r) => sum + r.costUSD, 0),
    }
  }
  const baseline = summarize(left)
  const candidate = summarize(right)
  return {
    fingerprint,
    paired,
    baseline,
    candidate,
    blocked: !!(baseline.blocked.length || candidate.blocked.length),
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const chunks = []
  for await (const chunk of process.stdin) chunks.push(chunk)
  const { baseline, candidate } = JSON.parse(Buffer.concat(chunks).toString())
  console.log(JSON.stringify(compare(baseline, candidate), null, 2))
}
