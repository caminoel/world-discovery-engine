import assert from 'node:assert/strict'
import { randomUUID, randomBytes } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { getPlatformProxy } from 'wrangler'
import { editorial } from '../../worker/editorial.ts'
import { notebook } from '../../worker/notebook.ts'
import { researchCases } from '../../worker/research.ts'
import { story, decision } from '../../src/editorial.ts'
import { fixture } from '../research-fixture.mjs'
import { channel } from '../../planner/protocol.ts'
import { rehearsal } from '../../planner/rehearsal.ts'
import { receiver } from './receiver.mjs'

export async function sandbox(t) {
  const platform = await getPlatformProxy({ configPath: 'tests/local.json', persist: false })
  t.after(() => platform.dispose())
  const db = platform.env.DB
  const files = [
    ...readdirSync('migrations')
      .sort()
      .map((name) => 'migrations/' + name),
    'tests/planner/ledger.sql',
  ]
  const sql = files.map((file) => readFileSync(file, 'utf8')).join('\n')
  await db.batch(
    sql
      .split(/;(?=\s*(?:--|CREATE|$))/i)
      .filter((s) => s.trim())
      .map((s) => db.prepare(s)),
  )
  return db
}

export const first = { id: 'language', brand: 'connected-world' }
export const second = { id: 'language', brand: 'patourlogy' }
export const basis = ({ seq, research, assignment }) => ({ seq, research, assignment })
export function consent(desk) {
  return {
    confirmed: true,
    seq: desk.seq,
    packageId: JSON.parse(desk.snapshot).packageId,
    digest: desk.digest,
  }
}
export async function ephemeralKey(bytes = randomBytes(32)) {
  return crypto.subtle.importKey('raw', bytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}
export async function lab(db) {
  const owner = randomUUID(),
    bytes = randomBytes(32),
    secret = await ephemeralKey(bytes)
  const peer = receiver(bytes)
  const transport = channel(peer.handle, secret, 500)
  const delays = []
  const connect = (
    wait = async (ms) => {
      delays.push(ms)
    },
    wire = transport,
  ) => rehearsal(db, owner, wire, wait)
  const bridge = connect()
  const origin = 'https://desk.invalid'
  async function post(handler, input) {
    const req = new Request(origin + '/', {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: first.id, ...input }),
    })
    const res = await handler(req, db, owner, { 'Cache-Control': 'no-store' })
    assert.equal(res.status, 200)
    return res.json()
  }
  const edit = (scope, input) => post(editorial, { ...scope, ...input })
  const read = (scope) => edit(scope, { op: 'read' })
  let revision = 0
  async function toggle(action) {
    const entries = await post(notebook, { action, revision })
    revision = entries[first.id].revision
  }
  await toggle('brand:' + first.brand)
  await toggle('brand:' + second.brand)
  const { draft, review } = fixture()
  const raw = await post(researchCases, { op: 'draft', draft, reason: '', revision: 0 })
  const reviewed = await post(researchCases, { op: 'review', review, revision: raw.record.seq })
  async function reopen() {
    await post(researchCases, { op: 'reopen', revision: reviewed.record.seq, reason: 'TEST-REOPEN' })
  }
  async function approve(scope = first, title = 'TEST-ฉบับทดลอง') {
    const prior = await read(scope)
    const draft = {
      ...story,
      title,
      real: true,
      pillar: scope.brand === first.brand ? 'maps' : 'journeys',
      question: 'TEST-Q',
      angle: 'TEST-' + scope.brand,
      sections: [{ text: 'TEST-ข้อความ', claimIds: ['test'] }],
      proof: 'TEST-PRIVATE-PROOF',
      purpose: 'TEST-NO-IMAGE',
      expires: '2099-01-01',
    }
    const saved = await edit(scope, { op: 'save', ...basis(prior), draft })
    const result = await edit(scope, {
      op: 'approve',
      ...basis(saved),
      decision: { ...decision, confirmed: true },
    })
    assert.equal(result.status, 'approved')
    return result
  }
  return { owner, secret, peer, bridge, connect, transport, delays, read, reopen, toggle, approve }
}
