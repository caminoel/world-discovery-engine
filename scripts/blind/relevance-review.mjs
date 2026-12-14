import { randomInt } from 'node:crypto'
import { shortlist } from './relevance-run.mjs'
import { usage, methods, validQuestion } from './pilot.mjs'
import { topics } from './relevance-notes.mjs'

// Rebuild from normalized records only. No caller-supplied links or model labels.
export function review(rows) {
  const ballots = rows.slice(0, 3)
  const selected = shortlist(ballots.map((b) => b.ids ?? []))
  if (!selected.length || rows.length !== (1 + selected.length) * 3) throw Error('Incomplete selection')
  const scores = methods.map(({ name }) => ({ name, microUSD: 0, invalid: 0, skipped: 0 }))
  rows.forEach((row, i) => {
    const j = i % 3
    const { microUSD } = usage(methods[j], row, i < 3 ? 12288 : 4096)
    if (
      microUSD !== row.microUSD ||
      row.stage !== (i < 3 ? 'search' : 'write') ||
      row.pair !== (i < 3 ? null : selected[Math.floor(i / 3) - 1].detail.id)
    )
      throw Error('Unexpected result')
    scores[j].microUSD += microUSD
    if (i < 3) return
    if (row.question) {
      if (row.reason || !validQuestion(row.question)) throw Error('Invalid question')
    } else if (row.reason === 'skipped') scores[j].skipped++
    else scores[j].invalid++
  })
  const selection = ballots.map((b, i) => ({
    name: methods[i].name,
    places: (b.ids ?? []).map((id) => topics.find((t) => t.id + '-b' === id).place),
    invalid: !!b.reason && b.reason !== 'skipped',
  }))
  const start = randomInt(3),
    step = randomInt(1, 3)
  const order = selected.map((_, i) => methods.map((_, j) => (start + i + step * j) % 3))
  const rounds = selected.map(({ item }, i) => ({
    place: item.place,
    facts: item.notes.map((n) => n.fact).join(' '),
    check: item.limit,
    refs: item.notes.map((n) => ({ source: n.url, locator: n.publisher + ' · ' + n.locator })),
    options: order[i].map((j) => rows[(i + 1) * 3 + j].question ?? null),
  }))
  return { survey: { demo: false, relevance: true, rounds }, reveal: { order, selection, scores } }
}
