import { randomInt } from 'node:crypto'
import { methods } from './pilot.mjs'
import { holdout } from './holdout.mjs'
import { shortlist } from './round-two.mjs'

function shuffle(values) {
  const a = [...values]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Accept only a completed in-memory comparison. Nothing from provider replies
// supplies URLs, publisher names, model labels or the answer key.
export function pairedReview({ selected, rows }) {
  const stages = ['original', 'revised']
  const byModel = methods.map((m) =>
    rows.filter(
      (r) =>
        r.model === m.id ||
        r.model.startsWith(m.id + '-') ||
        (m === methods[0] && ['gpt-oss-120b', 'openai/gpt-oss-120b'].includes(r.model)),
    ),
  )
  const searches = byModel.map((group) => group.find((r) => r.stage === 'search'))
  const expected = shortlist(searches.map((r) => r.ids ?? []))
  if (
    selected.length !== expected.length ||
    !selected.length ||
    selected.some((p, i) => p !== expected[i]) ||
    rows.length !== 3 + selected.length * 6
  )
    throw Error('No complete comparison')
  const columns = methods.flatMap((m, j) =>
    stages.map((stage) => {
      const cells = selected.map((pair) => {
        const row = byModel[j].find((r) => r.stage === stage && r.pair === pair.detail.id)
        if (!row) throw Error('Missing row')
        return row
      })
      return {
        name: m.name + ' · ' + (stage === 'original' ? 'เดิม' : 'ใหม่'),
        skipped: cells.filter((c) => c.reason === 'skipped').length,
        invalid: cells.filter((c) => c.reason && c.reason !== 'skipped').length,
        microUSD: cells.reduce((sum, c) => sum + c.microUSD, 0),
        cells,
      }
    }),
  )
  const permutation = shuffle([0, 1, 2, 3, 4, 5])
  const order = shuffle([0, 2, 4])
    .slice(0, selected.length)
    .map((shift) => permutation.map((_, i) => permutation[(i + shift) % 6]))
  const rounds = selected.map(({ seed, detail }, i) => ({
    place: seed.place,
    facts: seed.fact + ' ' + detail.fact,
    check: detail.check,
    refs: [seed, detail].map(({ source, locator }) => ({ source, locator })),
    options: order[i].map((j) => columns[j].cells[i].question ?? null),
  }))
  const selection = searches.map((r, i) => ({
    name: methods[i].name,
    microUSD: r.microUSD,
    places: r.ids?.map((id) => holdout.find((p) => p.detail.id === id).seed.place) ?? [],
    invalid: !!r.reason && r.reason !== 'skipped',
  }))
  return {
    survey: { demo: false, paired: true, rounds },
    reveal: { order, selection, scores: columns.map(({ cells, ...rest }) => rest) },
  }
}
