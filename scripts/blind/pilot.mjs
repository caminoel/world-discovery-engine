import { createHash } from 'node:crypto'
import { briefs, promptFor } from './briefs.mjs'

// USD per million tokens. Reserve at the higher of standard input and
// published long cache-write rates. No caching options, tools or retries.
export const methods = [
  { id: '@cf/openai/gpt-oss-120b', name: 'GPT-OSS-120B', input: 0.35, reserveInput: 0.35, output: 0.75 },
  { id: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', input: 2, reserveInput: 5, output: 10 },
  { id: 'gpt-6.3-astra', name: 'GPT-6.3 Astra', input: 8, reserveInput: 20, output: 40 },
]
const tokens = 4096
const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex')
const maxCharge = (m) => Math.ceil((m.reserveInput + m.output) * tokens)
export const plan = {
  version: 'm11-blind-02',
  fingerprint: sha([methods, briefs, briefs.map(promptFor), tokens, 'high']),
  requests: methods.length * briefs.length,
  reservedMicroUSD: methods.reduce((sum, m) => sum + maxCharge(m), 0) * briefs.length,
}

export function buildRequest(method, brief, account) {
  const input = promptFor(brief)
  if (!methods.includes(method) || !briefs.includes(brief) || Buffer.byteLength(input) > tokens - 1024)
    throw Error('Unapproved input')
  const cloud = method === methods[0]
  if (cloud && !/^[0-9a-f]{32}$/.test(account)) throw Error('Invalid account')
  const url = cloud
    ? 'https://api.cloudflare.com/client/v4/accounts/' + account + '/ai/v1/responses'
    : 'https://api.openai.com/v1/responses'
  const body = {
    model: method.id,
    input,
    reasoning: { effort: 'high' },
    max_output_tokens: tokens,
    stream: false,
  }
  if (!cloud) body.store = false
  return { url, body }
}

export function validQuestion(question) {
  return (
    typeof question === 'string' &&
    /^[\p{Script=Thai}0-9 ,.!()“”‘’–—\-]{12,149}\?$/u.test(question) &&
    /[ก-ฮ]/u.test(question) &&
    !/แอสตรา|จีพีที|โอเพนเอไอ|คลาวด์แฟลร์/.test(question)
  )
}
export function usage(method, { model, input, output }, inputLimit = tokens) {
  const cf = method === methods[0]
  if (
    ![input, output].every((n) => Number.isSafeInteger(n) && n > 0) ||
    input > inputLimit ||
    output > tokens
  )
    throw Error('Usage unavailable')
  if (
    typeof model !== 'string' ||
    !(
      model === method.id ||
      (cf && ['gpt-oss-120b', 'openai/gpt-oss-120b'].includes(model)) ||
      (!cf &&
        model.startsWith(method.id + '-') &&
        /^\d{4}-\d\d-\d\d$/.test(model.slice(method.id.length + 1)))
    )
  )
    throw Error('Model mismatch')
  return { model, input, output, microUSD: Math.ceil(input * method.input + output * method.output) }
}
export function parse(method, raw) {
  const result = usage(method, {
    model: raw.model,
    input: raw.usage?.input_tokens,
    output: raw.usage?.output_tokens,
  })
  const text =
    raw.status === 'completed'
      ? raw.output
          ?.filter((item) => item.type === 'message' && item.role === 'assistant')
          .flatMap((item) => item.content)
          .filter((item) => item.type === 'output_text')
          .map((item) => item.text)
          .join('\n')
      : null
  const question = typeof text === 'string' ? text.trim().normalize('NFC') : ''
  if (question === 'SKIP') return { ...result, status: 'skip' }
  if (!validQuestion(question)) return { ...result, status: 'invalid' }
  return { ...result, status: 'ok', question }
}

async function boundedJSON(res) {
  if (!res.ok || !res.headers.get('content-type')?.includes('application/json'))
    throw Error('Provider rejected request')
  const chunks = []
  let length = 0
  for await (const chunk of res.body) {
    length += chunk.length
    if (length > 128 * 1024) throw Error('Oversize')
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

// The caller must durably reserve the entire run before the first request.
// Any failure leaves the reservation spent and prevents a second run.
export async function runOnce({ account, openai, cloudflare, store, request }) {
  if (
    !/^sk-[a-zA-Z0-9_-]{20,}$/.test(openai) ||
    ![openai, cloudflare].every((k) => typeof k === 'string' && k.length > 10 && !/\s/.test(k)) ||
    openai === cloudflare
  )
    throw Error('Missing credentials')
  if (typeof request !== 'function') throw Error('Transport not configured')
  const work = briefs.flatMap((b, i) =>
    methods.map((m, j) => ({ i, j, m, ...buildRequest(m, b, account) })),
  )
  if (
    plan.fingerprint !== 'f17d715895c19e8c8df62280f45acfc8167c80971667a64de8447cd7c09a856f' ||
    plan.requests !== 9 ||
    plan.reservedMicroUSD > 1000000 ||
    store.stopped()
  )
    throw Error('Pilot blocked')
  store.reserve(plan)
  for (const { i, j, m, url, body } of work) {
    if (store.stopped()) throw Error('Pilot stopped')
    const key = j === 0 ? cloudflare : openai
    let result
    let status
    try {
      const response = await request(url, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(150000),
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
        body: JSON.stringify(body),
      })
      status = response.status
      result = parse(m, await boundedJSON(response))
      if (result.microUSD > maxCharge(m)) throw Error()
    } catch (cause) {
      const failure = Error(
        'Stopped on provider or usage error at request ' + (i * 3 + j + 1) + '; no retry',
      )
      if (Number.isInteger(status)) failure.httpStatus = status
      if (['Usage unavailable', 'Model mismatch', 'Oversize'].includes(cause?.message))
        failure.reason = cause.message
      throw failure
    }
    store.record(i, j, result)
  }
}
