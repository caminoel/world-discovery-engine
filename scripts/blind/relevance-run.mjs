import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { relevant, nominate, compose, focusedCard } from '../discovery/relevance/pipeline.mjs'
import { methods, usage, validQuestion } from './pilot.mjs'
import { trialStore } from './store.mjs'
import { topics } from './relevance-notes.mjs'
import { checkDraft } from '../discovery/inquiry.mjs'

const maxOutput = 4096
const maxCards = 3
const reserve = (m, input) => Math.ceil(m.reserveInput * input + m.output * maxOutput)
const { pairs: holdout } = relevant('', [], topics)
const inputs = () => ({
  search: nominate(holdout),
  pairs: holdout.map((pair) => compose(pair, [])),
})
const limits = { search: 12288, write: 4096 }
export function estimate() {
  const prompts = inputs()
  function check(stage, input) {
    if (Buffer.byteLength(input) + 1024 > limits[stage]) throw Error('Input too large')
  }
  check('search', prompts.search)
  for (const input of prompts.pairs) check('write', input)
  const costs = methods.map((m) => ({
    model: m.id,
    reservedMicroUSD: reserve(m, limits.search) + maxCards * reserve(m, limits.write),
  }))
  return {
    version: 'm11-relevance-01',
    fingerprint: createHash('sha256')
      .update(JSON.stringify([holdout, methods, prompts, limits, maxOutput, maxCards, 'high']))
      .digest('hex'),
    requests: methods.length * (1 + maxCards),
    limits,
    maxOutput,
    costs,
    reservedMicroUSD: costs.reduce((n, x) => n + x.reservedMicroUSD, 0),
  }
}
function selection(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  const ids = parsed?.choose
  if (
    !Array.isArray(ids) ||
    Object.keys(parsed).length !== 1 ||
    ids.length > maxCards ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !holdout.some((p) => p.detail.id === id))
  )
    return null
  // Enforce the one-per-theme rule even if a model nominates two.
  const seen = new Set()
  return ids.filter((id) => {
    const theme = holdout.find((p) => p.detail.id === id).item.theme
    if (seen.has(theme)) return false
    seen.add(theme)
    return true
  })
}

// Select by number of nominations, then rank points, then frozen list order.
// No backfilling when all three models abstain on the remaining topics.
export function shortlist(ballots) {
  const used = new Set()
  return holdout
    .map((pair) => {
      const ranks = ballots.map((b) => b.indexOf(pair.detail.id)).filter((n) => n >= 0)
      return { pair, votes: ranks.length, points: ranks.reduce((s, i) => s + maxCards - i, 0) }
    })
    .filter((x) => x.votes)
    .sort((a, b) => b.votes - a.votes || b.points - a.points)
    .filter(({ pair }) => {
      if (used.has(pair.item.theme)) return false
      used.add(pair.item.theme)
      return true
    })
    .slice(0, maxCards)
    .map((x) => x.pair)
}

function evaluate(raw, method, stage, pair, prior) {
  const meter = usage(
    method,
    { model: raw.model, input: raw.usage?.input_tokens, output: raw.usage?.output_tokens },
    limits[stage],
  )
  if (meter.microUSD > reserve(method, limits[stage])) throw Error('Cost mismatch')
  const row = { ...meter, stage, pair: pair?.detail.id ?? null }
  if (raw.status === 'incomplete') return { ...row, reason: 'incomplete' }
  if (raw.status !== 'completed') throw Error('Provider failure')
  const parts = raw.output
    ?.filter((item) => item.type === 'message' && item.role === 'assistant')
    .flatMap((item) => item.content)
  if (
    parts?.length !== 1 ||
    parts[0].type !== 'output_text' ||
    typeof parts[0].text !== 'string' ||
    parts[0].text.length > 1024
  )
    return { ...row, reason: 'format' }
  const text = parts[0].text.trim().normalize('NFC')
  if (stage === 'search') {
    const ids = selection(text)
    if (!ids) return { ...row, reason: 'selection' }
    return ids.length ? { ...row, ids } : { ...row, reason: 'skipped' }
  }
  if (text === 'SKIP') return { ...row, reason: 'skipped' }
  const draft = checkDraft(pair, text, prior)
  if (draft.reason) return { ...row, reason: draft.reason }
  if (!validQuestion(draft.question)) return { ...row, reason: 'format' }
  const { reason } = focusedCard(pair, draft.question)
  if (reason) return { ...row, reason }
  return { ...row, question: draft.question }
}

// Transport must be supplied separately. No credentials, private notes,
// user data, model-generated instructions, URLs or tools enter the next call.
export async function compare({ respond, store }) {
  const plan = estimate()
  if (
    plan.fingerprint !== 'd4df448a60d6c888a453b9b234fc70e8f31af1baaefdf76c8833b86b5c11054e' ||
    plan.requests !== 12 ||
    plan.reservedMicroUSD > 1460000 ||
    typeof respond !== 'function' ||
    store.stopped()
  )
    throw Error('Blocked')
  store.reserve(plan)
  const rows = []
  const prompts = inputs()
  async function ask(j, stage, pair, prior = []) {
    if (store.stopped() || rows.length >= plan.requests) throw Error('Stopped')
    const m = methods[j]
    const input = stage === 'search' ? prompts.search : prompts.pairs[holdout.indexOf(pair)]
    const body = {
      model: m.id,
      input,
      reasoning: { effort: 'high' },
      max_output_tokens: maxOutput,
      stream: false,
    }
    if (j !== 0) body.store = false
    let row
    try {
      const raw = await respond(body)
      row = evaluate(raw, m, stage, pair, prior)
    } catch {
      throw Error('Stopped on request ' + (rows.length + 1) + ' without retry')
    }
    if (store.stopped()) throw Error('Stopped')
    store.record(rows.length, row)
    rows.push(row)
    return row
  }
  const ballots = []
  for (const j of methods.keys()) ballots.push((await ask(j, 'search')).ids ?? [])
  const selected = shortlist(ballots)
  const prior = methods.map(() => [])
  for (const pair of selected) {
    for (const j of methods.keys()) {
      const row = await ask(j, 'write', pair, prior[j])
      if (row.question) prior[j].push({ title: row.question })
    }
  }
  return { selected, rows }
}

export function privateStore(root = '.m11-trial') {
  const dir = join(root, estimate().version)
  const save = (name, data) =>
    writeFileSync(join(dir, name + '.json'), JSON.stringify(data), { flag: 'wx', mode: 0o600 })
  return {
    stopped: trialStore(root).stopped,
    reserve(plan) {
      mkdirSync(dir, { mode: 0o700 })
      save('plan', plan)
    },
    record(i, row) {
      save(i, row)
    },
  }
}
