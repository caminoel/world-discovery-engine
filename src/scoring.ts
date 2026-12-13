import benchmark from '../config/benchmark.json' with { type: 'json' }
import scoring from '../config/discovery-scoring.json' with { type: 'json' }
import rules from '../config/editorial-rules.json' with { type: 'json' }
import { findLead } from './catalog.ts'

import { fieldwork } from './fieldwork.ts'
export type Mark = [number, string]
export function createEngine<Factor extends string>(
  lens: 'Curiosity' | 'Experience',
  factors: Factor[],
  labels: Record<Factor, string>,
  defaults: Record<Factor, number>,
  reviews: Record<string, [string, ...Mark[]]>,
) {
  type Weights = Record<Factor, number>
  function validWeights(value: unknown): value is Weights {
    if (!value || typeof value !== 'object' || Object.keys(value).length !== factors.length) return false
    const w = value as Weights
    return (
      factors.every((f) => Number.isInteger(w[f]) && w[f] >= 0 && w[f] <= 100) &&
      factors.reduce((sum, f) => sum + w[f], 0) === 100
    )
  }
  function score(weights: Weights, ratings: Partial<Weights>) {
    if (!validWeights(weights)) throw new RangeError('Invalid weights')
    let sum = 0
    for (const k of factors) {
      const n = ratings[k]
      if (n === undefined || n === null) return null
      if (!Number.isFinite(n) || n < 0 || n > 5) throw new RangeError('Invalid rating')
      sum += weights[k] * n
    }
    return sum / 5
  }
  // Redistribute the remaining percentage proportionally using largest remainders.
  function adjust(weights: Weights, key: Factor, n: number): Weights {
    if (!Number.isInteger(n) || n < 0 || n > 100) throw new RangeError('Invalid percentage')
    const base = weights[key] === 100 ? defaults : weights
    const out: Weights = { ...weights }
    out[key] = n
    const remaining = 100 - n,
      total = 100 - base[key]
    const rest = factors.filter((k) => k !== key)
    let left = remaining
    for (const k of rest) {
      out[k] = Math.floor((remaining * base[k]) / total)
      left -= out[k]
    }
    const fraction = (k: Factor) => (remaining * base[k]) % total
    for (const k of rest.sort((a, b) => fraction(b) - fraction(a)).slice(0, left)) out[k]++
    return out
  }
  function candidates() {
    return benchmark.seeds.map((seed) => {
      const [id, ...marks] = reviews[seed.id]
      const lead = findLead(id)
      if (!lead || lead.lens !== lens || seed.topic !== lead.place)
        throw new Error('Missing ' + lens + ' lead')
      const field = lens === 'Experience' ? fieldwork[id] : undefined
      if (lens === 'Curiosity') marks.push([0, 'ยังไม่มีแหล่งข้อมูลที่ผ่านการตรวจสอบ'])
      else if (!field) throw new Error('Missing field research')
      if (marks.length !== factors.length) throw new Error('Missing dimensions')
      const ratings = {} as Weights,
        reasons = {} as Record<Factor, string>
      factors.forEach((k, i) => {
        ;[ratings[k], reasons[k]] = marks[i]
      })
      return {
        seed,
        id,
        ...(field ? { field } : {}),
        title: lead.title,
        check: lead.check,
        observation: lead.observation,
        ratings,
        reasons,
      }
    })
  }
  const normalize = (text: string) =>
    text
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s\p{P}]/gu, '')
  function rank(weights: Weights, inputs = candidates()) {
    if (!validWeights(weights)) throw new RangeError('Invalid weights')
    const ids = new Set<string>(),
      titles = new Set<string>()
    const checks = inputs.map(({ id, seed, title }) => {
      const key = normalize(title)
      const duplicate = ids.has(id) || titles.has(key)
      if (!duplicate) {
        ids.add(id)
        titles.add(key)
      }
      return { id, seed: seed.id, key, duplicate }
    })
    const results = inputs
      .filter((_, i) => !checks[i].duplicate)
      .map((input) => ({
        ...input,
        score: score(weights, input.ratings),
        gate: rules.evidenceGate.onFailure,
        blocks: ['คำถามสาธิต', 'ยังไม่มีข้อเท็จจริงที่ยืนยันแล้ว', 'ยังไม่มีการตรวจอิสระจากสองแหล่ง'],
      }))
      .sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    return {
      method: lens === 'Curiosity' ? 'manual-v1' : 'experience-manual-v1',
      corpusDate: '2026-12-13',
      scoringVersion: scoring.version,
      benchmarkVersion: benchmark.version,
      gateVersion: rules.version,
      weights: { ...weights },
      checks,
      results,
    }
  }

  return {
    lens,
    factors,
    labels,
    defaults,
    validWeights,
    score,
    adjust,
    candidates,
    rank,
    baseline: rank(defaults),
  }
}
export type Engine<K extends string> = ReturnType<typeof createEngine<K>>
export type ResultSet<K extends string> = Engine<K>['baseline']
export type RecordRun<K extends string> = { seq: number; created: string; run: ResultSet<K> }
