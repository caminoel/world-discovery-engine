// Editorial judgement, distinct from verification, live preferences or M4/M5.
export const weights = Object.freeze({
  relevance: 25,
  significance: 20,
  surprise: 20,
  history: 15,
  travel: 10,
  follow: 10,
})
const values = Object.values(weights)
const present = (v) => typeof v === 'string' && !!v.trim()
function evidence(notes) {
  if (!Array.isArray(notes) || notes.length < 2) return false
  const hosts = new Set()
  const publishers = new Set()
  for (const note of notes) {
    if (!note || ![note.publisher, note.fact, note.locator, note.url].every(present)) return false
    if (!URL.canParse(note.url)) return false
    const u = new URL(note.url)
    if (u.protocol !== 'https:' || u.username || u.password) return false
    hosts.add(u.hostname.replace(/^www\./, ''))
    publishers.add(note.publisher.trim().toLowerCase())
  }
  // Distinct origins are a minimum filter. Syndication still needs human review.
  return (
    hosts.size >= 2 && publishers.size >= 2 && new Set(notes.map((n) => n.fact.trim())).size === notes.length
  )
}

export function evaluate(t) {
  if (!evidence(t.notes) || !present(t.limit)) return { reason: 'missing_evidence' }
  if (!present(t.hook) || !present(t.angle)) return { reason: 'missing_context' }
  const r = t.ratings
  if (
    !Array.isArray(r) ||
    r.length !== values.length ||
    !values.every((_, i) => Number.isInteger(r[i]) && r[i] >= 0 && r[i] <= 5)
  )
    return { reason: 'invalid_rating' }
  if (r[0] < 3 || r[1] < 3) return { reason: 'too_narrow' }
  const score = values.reduce((sum, w, i) => sum + (w * r[i]) / 5, 0)
  return score >= 70 ? { score, gate: 'research_only' } : { reason: 'low_score' }
}

export function rank(items, history = []) {
  const held = []
  const eligible = []
  const seen = new Set(history.map((h) => h.topic))
  for (const item of items) {
    const result = evaluate(item)
    if (result.reason) held.push({ topic: item.id, reason: result.reason })
    else eligible.push({ ...item, ...result })
  }
  const ranked = []
  const angles = new Set()
  for (const item of eligible.sort((a, b) => b.score - a.score)) {
    if (seen.has(item.id) || angles.has(item.angle)) {
      held.push({ topic: item.id, reason: 'repeat' })
      continue
    }
    ranked.push(item)
    seen.add(item.id)
    angles.add(item.angle)
  }
  return { ranked, held }
}
