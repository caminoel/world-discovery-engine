import { interests } from './paths.mjs'

// Only the latest explicit response per story is stored. Never infer a read
// from an impression, an open, a bookmark or an editorial decision.
export function readingSet(profile, { personal = true, exclude = [] } = {}) {
  const enabled = personal && ['personal', 'morning'].includes(profile.mode)
  const topics = new Map(profile.items.filter((s) => !s.hold).map((s) => [s.id, s]))
  const votes = new Map()
  if (enabled) {
    for (const v of profile.signals) {
      const s = topics.get(v.topic)
      if (s && !votes.has(s.id) && ['later', 'visit', 'less'].includes(v.kind))
        votes.set(s.id, { topic: s.id, kind: v.kind, theme: s.theme })
    }
  }
  const signals = [...votes.values()]
  const scores = interests({ mode: 'personal', signals })
  const seeds = signals.filter((v) => v.kind !== 'less').map((v) => topics.get(v.topic))
  const hidden = new Set([...exclude, ...votes.keys()])
  const candidates = []
  for (const s of topics.values()) {
    const score = scores[s.theme] || 0
    if (hidden.has(s.id) || score < 0) continue
    const seed = seeds.find((other) => other.links.includes(s.id) || s.links.includes(other.id))
    const same = score > 0 && seeds.find((other) => other.theme === s.theme)
    const source = seed || same || null
    const kind = source ? votes.get(source.id).kind : null
    const intent = kind === 'visit' && s.encounter ? 1 : 0
    candidates.push({
      s,
      source,
      kind,
      reason: seed ? 'linked' : same ? 'theme' : 'open',
      weight: (seed ? 5 : 0) + Math.min(score, 3) + intent,
    })
  }
  // Keep the catalog order on ties. Reserve one theme without votes when
  // possible, even when several highly ranked topics come from the same place.
  candidates.sort((a, b) => b.weight - a.weight)
  const picks = []
  const available = (entry) => !picks.some(({ s }) => s.theme === entry.s.theme)
  for (let i = 0; i < 3; i++) {
    const pool = candidates.filter(available)
    const next = (i === 2 && signals.length && pool.find(({ s }) => !(s.theme in scores))) || pool[0]
    if (!next) break
    picks.push({ ...next, fresh: !!signals.length && !(next.s.theme in scores) })
  }
  return { picks, signals, scores }
}
