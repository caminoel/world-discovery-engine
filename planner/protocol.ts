// Proposed wire format. The only peer is an injected in-process test receiver.
export const target = 'https://planner.invalid/v1'
const encoder = new TextEncoder()
const hex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
export async function sha256(s: string) {
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(s)))
}
export function deliveryKey(storyId: string, revision: number) {
  return sha256(JSON.stringify([target, storyId, revision]))
}
async function sign(key: CryptoKey, fields: (string | number)[]) {
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(JSON.stringify(fields))))
}
async function verify(key: CryptoKey, fields: (string | number)[], signature: string | null) {
  if (!signature || !/^[a-f0-9]{64}$/.test(signature)) return false
  return crypto.subtle.verify(
    'HMAC',
    key,
    Uint8Array.from(signature.match(/../g)!, (b) => parseInt(b, 16)),
    encoder.encode(JSON.stringify(fields)),
  )
}

export type Envelope = { key: string; packageId: string; revision: number; digest: string }
export type Receipt = Envelope & { receiptId: string; receivedAt: string; outcome: 'accepted' }
export type Result =
  | { state: 'accepted'; receipt: Receipt }
  | { state: 'unknown' | 'missing' | 'rejected' | 'auth' | 'conflict' | 'transient' | 'invalid' }
export type Receiver = (request: Request) => Promise<Response>

function validReceipt(r: unknown, expected: Envelope): r is Receipt {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return false
  const v = r as Record<string, unknown>
  return (
    Object.keys(v).length === 7 &&
    v.outcome === 'accepted' &&
    typeof v.receiptId === 'string' &&
    /^[a-zA-Z0-9_-]{1,80}$/.test(v.receiptId) &&
    typeof v.receivedAt === 'string' &&
    Number.isFinite(Date.parse(v.receivedAt)) &&
    new Date(v.receivedAt).toISOString() === v.receivedAt &&
    v.packageId === expected.packageId &&
    v.revision === expected.revision &&
    v.key === expected.key &&
    v.digest === expected.digest
  )
}

async function readSmall(response: Response) {
  if (!response.body) return ''
  const reader = response.body.getReader()
  const bytes = new Uint8Array(4096)
  let used = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done)
      return new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(bytes.subarray(0, used))
    if (value.byteLength > bytes.length - used) {
      await reader.cancel()
      throw new Error('Oversized receipt')
    }
    bytes.set(value, used)
    used += value.byteLength
  }
}

// A lookup carries no story or credentials from the owner's browser.
export function channel(peer: Receiver, secret: CryptoKey, timeoutMs = 3000) {
  async function exchange(expected: Envelope, body?: string): Promise<Result> {
    const lookup = body === undefined
    const method = lookup ? 'GET' : 'POST'
    const url = lookup ? target + '/receipts/' + expected.key : target + '/packages'
    const nonce = crypto.randomUUID()
    const timestamp = new Date().toISOString()
    if (!/^[a-f0-9]{64}$/.test(expected.key) || (!lookup && encoder.encode(body).length > 262144))
      return { state: 'invalid' }
    const digest = await sha256(body ?? '')
    if (!lookup && expected.digest !== digest) return { state: 'invalid' }
    const signature = await sign(secret, [method, url, timestamp, nonce, expected.key, digest])
    const controller = new AbortController()
    const request = new Request(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': expected.key,
        'X-Nonce': nonce,
        'X-Time': timestamp,
        'X-Signature': signature,
      },
      body,
      redirect: 'error',
      signal: controller.signal,
    })
    async function run(): Promise<Result> {
      const response = await peer(request)
      if (response.redirected || (response.status >= 300 && response.status < 400))
        return { state: 'invalid' }
      let text: string
      try {
        text = await readSmall(response)
      } catch {
        return { state: 'invalid' }
      }
      const authenticated = await verify(
        secret,
        [nonce, response.status, await sha256(text)],
        response.headers.get('X-Signature'),
      )
      if (!authenticated) return { state: 'invalid' }
      const status = response.status
      if (status === 401 || status === 403) return { state: 'auth' }
      if (status === 409) return { state: 'conflict' }
      if (status === 404 && lookup) {
        try {
          const result = JSON.parse(text)
          if (
            result?.outcome === 'missing' &&
            result.key === expected.key &&
            Object.keys(result).length === 2
          )
            return { state: 'missing' }
        } catch {
          return { state: 'invalid' }
        }
        return { state: 'invalid' }
      }
      if (status === 408 || status === 429 || status >= 500) return { state: 'transient' }
      if (status >= 400) return { state: 'rejected' }
      if (status !== 200 || response.headers.get('Content-Type')?.split(';')[0] !== 'application/json')
        return { state: 'invalid' }
      let value: unknown
      try {
        value = JSON.parse(text)
      } catch {
        return { state: 'invalid' }
      }
      return validReceipt(value, expected) ? { state: 'accepted', receipt: value } : { state: 'invalid' }
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      const timeout = new Promise<Result>((resolve) => {
        timer = setTimeout(() => {
          controller.abort()
          resolve({ state: 'unknown' })
        }, timeoutMs)
      })
      return await Promise.race([run(), timeout])
    } catch {
      return { state: 'unknown' }
    } finally {
      if (timer !== undefined) clearTimeout(timer)
    }
  }
  return {
    submit: (e: Envelope, bytes: string) => exchange(e, bytes),
    lookup: (e: Envelope) => exchange(e),
  }
}
