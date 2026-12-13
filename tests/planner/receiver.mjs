// In-process test double, no listener, credentials, filesystem or outward requests.
// Compute signatures independently of the Workers Web Crypto adapter.
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { pillars } from '../../src/editorial.ts'

const origin = 'https://planner.invalid/v1'
const hash = (value) => createHash('sha256').update(value).digest('hex')
const mac = (key, fields) => createHmac('sha256', key).update(JSON.stringify(fields)).digest()

function synthetic(pkg) {
  const claims = pkg.verifiedClaims
  const sources = pkg.sourceReferences
  const brand = pkg.brandAssignment?.brandId
  if (
    pkg.schemaVersion !== '1.0' ||
    !Object.hasOwn(pillars, brand) ||
    !pillars[brand].some((p) => p.id === pkg.contentPillar) ||
    !pkg.masterStory.title.startsWith('TEST-') ||
    pkg.rightsStopAt <= new Date().toISOString().slice(0, 10) ||
    !claims?.length ||
    !sources?.length ||
    !pkg.masterStory.sections.length
  )
    return false
  return (
    pkg.masterStory.sections.every(
      (s) => s.claimIds.length && s.claimIds.every((id) => claims.some((c) => c.id === id)),
    ) &&
    claims.every(
      (c) =>
        c.evidence.length &&
        c.evidence.every(
          (e) => e.locator && sources.some((s) => s.id === e.sourceId && s.rights && s.credit),
        ),
    )
  )
}

export function receiver(secret) {
  const entries = new Map()
  const nonces = new Set()
  const calls = []
  const faults = []
  async function handle(request) {
    const method = request.method
    const url = request.url
    const h = request.headers
    const key = h.get('Idempotency-Key'),
      nonce = h.get('X-Nonce'),
      stamp = h.get('X-Time')
    const body = await request.text()
    const digest = hash(body)
    const signature = h.get('X-Signature') ?? ''
    const expected = mac(secret, [method, url, stamp, nonce, key, digest])
    function reply(status, data = {}) {
      const text = JSON.stringify(data)
      return new Response(text, {
        status,
        headers: {
          'Content-Type': 'application/json',
          'X-Signature': mac(secret, [nonce, status, hash(text)]).toString('hex'),
        },
      })
    }
    if (
      !nonce ||
      nonces.has(nonce) ||
      !stamp ||
      !Number.isFinite(Date.parse(stamp)) ||
      Math.abs(Date.now() - Date.parse(stamp)) > 60000 ||
      !/^[a-f0-9]{64}$/.test(signature) ||
      !timingSafeEqual(expected, Buffer.from(signature, 'hex'))
    )
      return reply(401)
    nonces.add(nonce)
    calls.push({ method, key, digest })
    const fault = faults.shift()
    if (typeof fault === 'number') return reply(fault)
    if (fault === 'timeout') throw new Error('Simulated network interruption')
    if (fault === 'hang') return new Promise(() => {})
    if (fault === 'redirect') return Response.redirect('https://unreachable.invalid/')
    if (fault === 'unsigned') return Response.json({})
    const current = entries.get(key)
    if (method === 'GET' && url === origin + '/receipts/' + key) {
      return current ? reply(200, current.receipt) : reply(404, { outcome: 'missing', key })
    }
    if (method !== 'POST' || url !== origin + '/packages' || request.redirect !== 'error') return reply(400)
    if (current) return current.receipt.digest === digest ? reply(200, current.receipt) : reply(409)
    const pkg = JSON.parse(body)
    if (key !== hash(JSON.stringify([origin, pkg.storyId, pkg.revision])) || !synthetic(pkg))
      return reply(422)
    const prior = [...entries.values()].findLast((s) => s.pkg.storyId === pkg.storyId)
    if (
      (prior?.receipt.packageId ?? null) !== pkg.previousPackageId ||
      (prior && prior.pkg.revision >= pkg.revision)
    )
      return reply(409)
    const receipt = {
      key,
      packageId: pkg.packageId,
      revision: pkg.revision,
      digest,
      receiptId: randomUUID(),
      receivedAt: new Date().toISOString(),
      outcome: 'accepted',
    }
    entries.set(key, { receipt, pkg })
    if (fault === 'lost') throw new Error('Simulated loss after acceptance')
    if (fault === 'mismatch') return reply(200, { ...receipt, packageId: randomUUID() })
    if (fault === 'oversized') return reply(200, { ...receipt, extra: 'x'.repeat(4097) })
    return reply(200, receipt)
  }
  return { handle, calls, entries, faults }
}
