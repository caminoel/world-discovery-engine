// No SDK, credentials or network transport. A separately authorized caller
// supplies one non-retrying Responses request at a time.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { randomInt } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import manifest from '../../config/m20-cases.json' with { type: 'json' }
import { fingerprint } from './paired.mjs'
import { digest, webPlan } from '../research/web-trial.mjs'

const prices = {
  baseline: { model: 'gpt-6.3-astra', input: 8, output: 40, reserveInput: 10 },
  candidate: { model: 'gpt-6.2-sol', input: 2, output: 10, reserveInput: 2.5 },
}
const webAction = 10000 // millionths of USD
const cutoff = '2026-12-14'
const estimate = (price, tokens, output, actions, reserve = false) =>
  Math.ceil(
    tokens * (reserve ? price.reserveInput : price.input) + output * price.output + actions * webAction,
  )

// M12.4 measured usage on three different stories. An analogy, not a forecast.
const reference = { input: 134696, output: 9442, searches: 14, actions: 17 }

export function pilot() {
  const requests = []
  for (const [index, { id, question }] of manifest.cases.entries()) {
    const { body, plan } = webPlan(question)
    body.input +=
      '\nใช้เฉพาะข้อมูลที่เผยแพร่ถึงวันที่ ' +
      cutoff +
      ' ถ้าแหล่งข้อมูลต่างยุคกันให้แยกให้ชัด เล่าทีละความคิด ใช้ตัวเลขเฉพาะที่ช่วยให้เห็นภาพ'
    if (Buffer.byteLength(body.input) + 1024 > 8192) throw Error('Prompt exceeds allowance')
    const order = Object.keys(prices)
    if (index % 2) order.reverse()
    for (const method of order) {
      const price = prices[method]
      requests.push({
        id,
        method,
        body: { ...structuredClone(body), model: price.model },
        inputAllowance: plan.inputAllowance,
        reserve: estimate(price, plan.inputAllowance, body.max_output_tokens, body.max_tool_calls, true),
      })
    }
  }
  const methods = Object.entries(prices).map(([method, price]) => ({
    model: price.model,
    referenceSearches: estimate(price, reference.input, reference.output, reference.searches),
    referenceAllActions: estimate(price, reference.input, reference.output, reference.actions),
    reserve: requests.filter((r) => r.method === method).reduce((sum, r) => sum + r.reserve, 0),
  }))
  return {
    requests,
    summary: {
      fingerprint,
      cutoff,
      plan: digest({ fingerprint, prices, webAction, requests }),
      methods,
      requestCount: requests.length,
      maxWebActions: requests.reduce((sum, r) => sum + r.body.max_tool_calls, 0),
      reserveMicroUSD: methods.reduce((sum, r) => sum + r.reserve, 0),
    },
  }
}

export function screen(request, response) {
  const { body, method, inputAllowance, reserve } = request
  const { model, status, output, usage } = response
  const price = prices[method]
  const input = usage?.input_tokens,
    generated = usage?.output_tokens
  if (
    typeof model !== 'string' ||
    !model.startsWith(price.model) ||
    !/^(?:-\d{4}-\d{2}-\d{2})?$/.test(model.slice(price.model.length)) ||
    (response.service_tier != null && response.service_tier !== 'default') ||
    !Array.isArray(output) ||
    ![input, generated].every((n) => Number.isSafeInteger(n) && n > 0)
  )
    throw Error('Unexpected model, tier or usage')
  const calls = output.filter((o) => o.type === 'web_search_call')
  const searches = calls.filter((c) => c.action?.type === 'search').length
  const upper = estimate(price, input, generated, calls.length, true)
  if (
    input > inputAllowance ||
    generated > body.max_output_tokens ||
    calls.length > body.max_tool_calls ||
    upper > reserve ||
    output.some((o) => !['message', 'reasoning', 'web_search_call'].includes(o.type)) ||
    calls.some((c) => !['search', 'open_page', 'find_in_page'].includes(c.action?.type))
  )
    throw Error('Outside reviewed plan')
  const record = {
    model,
    input,
    generated,
    searches,
    actions: calls.length,
    estimatedMicroUSD: estimate(price, input, generated, searches),
    allActionsMicroUSD: estimate(price, input, generated, calls.length),
    upper,
  }
  const messages = output.filter((o) => o.type === 'message')
  const parts = messages[0]?.content
  if (
    status !== 'completed' ||
    messages.length !== 1 ||
    messages[0].role !== 'assistant' ||
    parts?.length !== 1 ||
    parts[0].type !== 'output_text' ||
    typeof parts[0].text !== 'string' ||
    calls.some((c) => c.status !== 'completed')
  )
    return { record, state: 'failed' }
  const { text, annotations } = parts[0]
  if (text.trim() === 'HOLD') return { record, state: 'abstained' }
  if (!searches || !text.trim() || text.length > 50000 || !Array.isArray(annotations))
    return { record, state: 'failed' }
  const cited = annotations
    .filter((a) => a.type === 'url_citation')
    .map(({ title, url, start_index, end_index }) => ({ title, url, start_index, end_index }))
  const sources = [
    ...new Set(
      calls
        .flatMap((c) => [c.action.url, ...(c.action.sources ?? []).map((s) => s.url)])
        .filter((u) => typeof u === 'string'),
    ),
  ]
  const draft = { text, cited, sources }
  if (/sk-[a-z0-9_-]{12,}/i.test(JSON.stringify(draft))) throw Error('Unexpected sensitive text')
  return { record, state: 'needs-review', draft }
}

export async function runOnce(root, approval, respond) {
  const { requests, summary } = pilot()
  if (
    approval?.plan !== summary.plan ||
    !Number.isSafeInteger(approval?.limitMicroUSD) ||
    approval.limitMicroUSD < summary.reserveMicroUSD ||
    typeof respond !== 'function'
  )
    throw Error('Missing or changed approval')
  const dir = join(root, manifest.edition)
  mkdirSync(dir, { mode: 0o700 })
  const save = (name, data) =>
    writeFileSync(join(dir, name + '.json'), JSON.stringify(data), { mode: 0o600, flag: 'wx' })
  save('reservation', summary)
  const map = Object.fromEntries(
    manifest.cases.map(({ id }) => [id, randomInt(2) ? 'baseline' : 'candidate']),
  )
  save('private-key-map', map)
  let spent = 0
  const ledger = []
  for (const r of requests) {
    if (spent + r.reserve > approval.limitMicroUSD) throw Error('Insufficient remaining reserve')
    const slot = r.id + (map[r.id] === r.method ? '-A' : '-B')
    save(slot + '-started', { request: digest(r.body), reserve: r.reserve })
    const { record, state, draft } = screen(r, await respond(structuredClone(r.body)))
    spent += record.upper
    const item = { id: r.id, method: r.method, slot, state, ...record }
    save(slot + '-usage', item)
    if (draft) save(slot + '-quarantine', { digest: digest(draft), draft })
    ledger.push(item)
    if (state === 'failed') break
  }
  return ledger
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(pilot().summary, null, 2))
