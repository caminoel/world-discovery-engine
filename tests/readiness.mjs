// Development-only checkpoint. Read the checked-in prompts and rules, never a notebook.
import assert from 'node:assert/strict'
import { leads } from '../src/catalog.ts'
import { branches, recommend } from '../src/connections.ts'
import { curiosity } from '../src/ranker.ts'
import { experience } from '../src/experience.ts'
import { initialTrial, profile, tags } from '../src/taste.ts'

function median(numbers) {
  if (!numbers.length) return null
  const sorted = numbers.toSorted((a, b) => a - b)
  const i = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[i] : (sorted[i - 1] + sorted[i]) / 2
}

function ranking(engine) {
  const run = engine.baseline
  const results = run.results
  assert.ok(results.every((item) => item.gate === 'research_only' && item.blocks.length))
  return {
    method: run.method,
    corpus: run.corpusDate,
    weights: run.weights,
    duplicates: run.checks.filter((x) => x.duplicate).length,
    researchOnly: results.length,
    medianRankScore: median(results.map((x) => x.score).filter((n) => n !== null)),
    orderedScores: results.map(({ id, score }) => [id, score]),
  }
}

function routes(withCrossings) {
  const choices = new Map(leads.map((l) => [l, branches(l).filter((b) => withCrossings || !b.check)]))
  const edges = [...choices.values()].flat()
  const reachable = leads.map((start) => {
    const seen = new Set([start])
    for (const current of seen) for (const edge of choices.get(current)) seen.add(edge.target)
    return seen.size
  })
  const hops = leads.map((start) => {
    const path = [start]
    while (true) {
      const next = recommend(path, choices.get(path.at(-1)), false)
      if (!next || path.includes(next.target)) return path.length - 1
      path.push(next.target)
    }
  })
  return {
    edges: edges.length,
    noIncoming: leads.length - new Set(edges.map((b) => b.target)).size,
    medianReach: median(reachable),
    medianHops: median(hops),
    shortPaths: hops.filter((n) => n <= 2).length,
  }
}

function manualTrial() {
  const frequency = Object.fromEntries(leads.map(({ id }) => [id, 0]))
  const eligible = new Set()
  const original = { ...frequency }
  let triples = 0,
    ties = 0,
    unchangedFirst = 0,
    unchangedSet = 0,
    outside = 0
  for (const [i, a] of leads.entries()) {
    for (let j = i + 1; j < leads.length; j++) {
      for (const c of leads.slice(j + 1)) {
        const selected = [a.id, leads[j].id, c.id]
        const { suggestions, baseline, detour } = profile({ ...initialTrial, selected })
        triples++
        if (suggestions[0]?.lead === baseline[0]) unchangedFirst++
        if (suggestions.length === baseline.length && suggestions.every((s) => baseline.includes(s.lead)))
          unchangedSet++
        if (!detour) continue
        outside++
        frequency[detour.lead.id]++
        // Count all equal winners before the catalog-order tie break, without replacing the live choice.
        const used = new Set(selected.flatMap((id) => tags[id]))
        const tied = leads.filter(({ id }) => {
          if (selected.includes(id)) return false
          const fresh = tags[id].filter((tag) => !used.has(tag))
          const shared = selected.filter((s) => tags[s].some((t) => tags[id].includes(t)))
          return fresh.length === detour.fresh.length && shared.length === detour.matches.length
        })
        assert.ok(tied.includes(detour.lead))
        original[tied[0].id]++
        for (const lead of tied) eligible.add(lead.id)
        if (tied.length > 1) ties++
        assert.ok(!selected.includes(detour.lead.id))
        assert.equal(new Set(suggestions.map((s) => s.lead)).size, suggestions.length)
      }
    }
  }
  return {
    triples,
    unchangedFirst,
    unchangedSet,
    outside,
    ties,
    eligible: eligible.size,
    picked: Object.values(frequency).filter(Boolean).length,
    frequency,
    originalPicked: Object.values(original).filter(Boolean).length,
    original,
  }
}

const report = {
  questions: leads.length,
  curiosity: ranking(curiosity),
  experience: ranking(experience),
  originalEdges: routes(false),
  currentEdges: routes(true),
  manualTrial: manualTrial(),
}
console.log(JSON.stringify(report, null, 2))
