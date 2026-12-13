import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { weights } from '../../discovery/relevance/rank.mjs'
import { screenWeb, digest } from '../web-trial.mjs'
import { prepare } from '../desk/desk.mjs'
import { render } from '../desk/reader.mjs'
import { ceiling, editionPlan } from './plan.mjs'

function must(ok, reason) {
  if (!ok) throw Error('Hold · ' + reason)
}
const label = (s) =>
  typeof s === 'string' &&
  s.length > 0 &&
  s.length < 260 &&
  /[ก-๙]/u.test(s) &&
  !/[<>\p{Cc}\p{Cf}]|https?:|sk-/iu.test(s)
const norm = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\p{Cf}\s]/gu, '')
export function shortlist(ideas, history = []) {
  must(Array.isArray(ideas) && ideas.length === 3, 'three ideas')
  const seen = new Set(history.map(norm)),
    ids = new Set()
  const factors = Object.values(weights)
  const ranked = ideas
    .map(({ id, question, reason, ratings }) => {
      must(
        typeof id === 'string' && /^[a-z][a-z0-9-]{0,40}$/.test(id) && !ids.has(id) && !seen.has(norm(id)),
        'idea ID',
      )
      ids.add(id)
      must(
        label(question) && label(reason) && question.endsWith('?') && !seen.has(norm(question)),
        'duplicate or invalid title',
      )
      seen.add(norm(question))
      must(
        Array.isArray(ratings) &&
          ratings.length === factors.length &&
          ratings.every((r) => Number.isInteger(r) && r >= 0 && r <= 5),
        'scores',
      )
      const score = factors.reduce((sum, w, i) => sum + (w * ratings[i]) / 5, 0)
      return { id, question, reason, score, eligible: ratings[0] >= 3 && ratings[1] >= 3 && score >= 70 }
    })
    .sort((a, b) => b.score - a.score)
  must(ranked[0].eligible, 'weak winner')
  return ranked
}
function canonical(value) {
  const url = new URL(value)
  must(url.protocol === 'https:' && !url.username && !url.password && !url.port, 'source')
  url.searchParams.delete('utm_source')
  url.hash = ''
  return url.href
}

// Never visit model-supplied URLs. A trace match cannot establish what a page actually says.
export function inspect(packet, trace, history = []) {
  const ranked = shortlist(packet.ideas, history)
  const [first] = ranked
  must(first.id === packet.chosen, 'different winner')
  const found = new Set(
    trace
      .filter((u) => typeof u === 'string' && u.startsWith('https://'))
      .map((u) => {
        try {
          return canonical(u)
        } catch {
          return null
        }
      }),
  )
  const brief = { ...packet.brief, question: first.question }
  must(
    Object.keys(brief.names).length > 0 && Array.isArray(brief.required) && brief.required.length > 0,
    'names or required evidence',
  )
  const documents = Object.values(brief.sources).map((s) => canonical(s.url))
  must(
    documents.every((u) => found.has(u)),
    'source absent from trace',
  )
  const result = prepare(brief, packet.draft)
  const cited = result.content.refs.map((r) => canonical(r.url))
  must(new Set(cited).size >= 4, 'four distinct documents')
  return {
    ranked,
    brief,
    draft: packet.draft,
    key: digest([result.key, ranked]),
    draftKey: result.key,
    signals: result.signals,
    documents: cited.length,
    state: 'needs-review',
    ready: false,
  }
}

export function readingCopy(packet, trace, reviewedKey, history = [], demo = false) {
  const result = inspect(packet, trace, history)
  must(reviewedKey === result.key, 'review changed')
  return render(result.brief, result.draft, result.draftKey, { edition: true, demo, ideas: result.ranked })
}

// Only a trusted development runner supplies the transport and a private attempt directory.
export async function runOnce(parent, consent, respond) {
  const { body, plan } = editionPlan()
  must(
    consent?.fingerprint === plan.fingerprint &&
      consent?.requests === 1 &&
      consent?.budgetMicroUSD === ceiling &&
      plan.reserveMicroUSD <= ceiling,
    'approval',
  )
  const dir = join(parent, 'edition-01')
  mkdirSync(dir, { mode: 0o700 })
  const save = (name, value) =>
    writeFileSync(join(dir, name + '.json'), JSON.stringify(value), { flag: 'wx', mode: 0o600 })
  save('reservation', plan)
  const { record, candidate } = screenWeb(await respond(body))
  save('usage', record)
  if (
    !candidate ||
    record.allCallsMicroUSD > ceiling ||
    /sk-[a-z0-9_-]{12,}/i.test(JSON.stringify(candidate))
  )
    return { ...record, state: 'held' }
  save('quarantine', candidate)
  try {
    const { key, signals, documents } = inspect(JSON.parse(candidate.text), candidate.sources)
    save('check', { key, signals, documents })
    return { ...record, state: 'needs-review', documents }
  } catch {
    return { ...record, state: 'held' }
  }
}
