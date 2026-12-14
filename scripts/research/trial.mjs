import { proposal, inspect } from './rehearsal.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Approval only applies to this exact payload. The caller supplies a private
// reservation directory and a single-use transport. No secrets enter the ledger.
const fingerprint = 'c9c82bc703de67d9cc412fa1d0ea7db8a2ca6fcfff9ac7b53c191404ebfcb233'
export function checkUsage(response) {
  const { model, usage } = response
  const input = usage?.input_tokens
  const output = usage?.output_tokens
  if (
    typeof model !== 'string' ||
    !/^gpt-6\.3-astra(-\d{4}-\d{2}-\d{2})?$/.test(model) ||
    ![input, output].every((x) => Number.isSafeInteger(x) && x > 0 && x <= 8192)
  )
    throw Error('Unexpected model or usage')
  return { model, input, output, microUSD: 8 * input + 40 * output }
}
export function screenResponse(response) {
  const usage = checkUsage(response)
  const held = { usage, ready: false, status: 'held' }
  if (response.status !== 'completed' || !Array.isArray(response.output)) return held
  const messages = response.output.filter((x) => x?.type === 'message')
  if (messages.length !== 1 || messages[0].role !== 'assistant') return held
  const content = messages[0].content
  if (!Array.isArray(content) || content.length !== 1 || content[0]?.type !== 'output_text') return held
  const text = content[0].text
  if (typeof text !== 'string' || text.length > 16384 || /sk-[A-Za-z0-9_-]{10,}|https?:|[<>]/iu.test(text))
    return held
  try {
    const candidate = JSON.parse(text)
    return { usage, ...inspect(candidate), candidate }
  } catch {
    return held
  }
}
export async function runOnce(parent, respond) {
  const { body, plan } = proposal()
  if (plan.fingerprint !== fingerprint || plan.calls !== 1 || plan.reserveMicroUSD > 500000)
    throw Error('Revisit approval')
  const directory = join(parent, 'atlas-01')
  // Exclusive before invocation, including timeouts or interruption. Never clear on failure.
  mkdirSync(directory, { mode: 0o700 })
  function save(file, data) {
    writeFileSync(join(directory, file), JSON.stringify(data), { mode: 0o600, flag: 'wx' })
  }
  save('reserved.json', plan)
  const response = await respond(body)
  const { candidate, ...result } = screenResponse(response)
  save('result.json', result)
  return candidate ? { ...result, candidate } : result
}
