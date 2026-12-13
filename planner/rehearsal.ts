// Used only by the synthetic rehearsal. There is no route to this module from the app.
import { editorial } from '../worker/editorial.ts'
import type { Brand, Desk } from '../src/editorial.ts'
import { deliveryKey, sha256, type channel, type Envelope, type Receipt, type Result } from './protocol.ts'

type Scope = { id: string; brand: Brand }
type Consent = { confirmed: boolean; seq: number; packageId: string; digest: string }
type Outcome = Result | { state: 'blocked' | 'busy' | 'limit' }
type Event = {
  seq: number
  delivery_key: string
  package_id: string
  revision: number
  digest: string
  previous: string | null
  state: Outcome['state'] | 'pending'
  receipt: string | null
  recorded: string
}
const inFlight = (row?: Event) => row?.state === 'pending' && Date.now() - Date.parse(row.recorded) < 10000
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function rehearsal(
  db: D1Database,
  owner: string,
  transport: ReturnType<typeof channel>,
  wait = pause,
) {
  // Reuse the M9 Worker gate, including source dates, reviewer decisions and notebook changes.
  async function read({ id, brand }: Scope): Promise<Desk | null> {
    const origin = 'https://desk.invalid'
    const req = new Request(origin + '/api/editorial', {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, brand, op: 'read' }),
    })
    const result = await editorial(req, db, owner, { 'Cache-Control': 'no-store' })
    return result.ok ? result.json<Desk>() : null
  }
  async function approved(scope: Scope, c: Consent) {
    const desk = await read(scope)
    if (
      !desk ||
      desk.status !== 'approved' ||
      !desk.snapshot ||
      desk.seq !== c.seq ||
      desk.digest !== c.digest ||
      (await sha256(desk.snapshot)) !== c.digest
    )
      return null
    const pkg = JSON.parse(desk.snapshot)
    // Refuse ordinary editorial titles even if a caller accidentally supplies another database.
    if (!pkg.masterStory.title.startsWith('TEST-')) return null
    if (
      pkg.schemaVersion !== '1.0' ||
      pkg.packageId !== c.packageId ||
      pkg.revision !== desk.revision ||
      pkg.brandAssignment.brandId !== scope.brand ||
      pkg.rightsStopAt <= new Date().toISOString().slice(0, 10)
    )
      return null
    return {
      bytes: desk.snapshot,
      previous: desk.previous,
      revision: desk.revision,
      storyId: pkg.storyId as string,
    }
  }
  const where = 'FROM planner_attempts WHERE owner=? AND lead=? AND brand=?'
  async function events(scope: Scope) {
    return (
      await db
        .prepare('SELECT * ' + where + ' ORDER BY seq DESC')
        .bind(owner, scope.id, scope.brand)
        .all<Event>()
    ).results
  }
  async function history(scope: Scope) {
    const rows = await events(scope)
    const desk = await read(scope)
    const current = desk?.status === 'approved' ? desk.digest : null
    const corrected = new Set(rows.filter((r) => r.state === 'accepted').map((r) => r.previous))
    return rows.map(({ package_id: packageId, revision, receipt, state, digest, recorded }) => ({
      packageId,
      revision,
      state,
      recorded,
      receipt: receipt ? (JSON.parse(receipt) as Receipt) : null,
      review:
        state !== 'accepted'
          ? null
          : corrected.has(packageId)
            ? 'corrected'
            : digest === current
              ? 'current'
              : 'review-required',
    }))
  }
  async function deliver(scope: Scope, c: Consent): Promise<Outcome> {
    if (c.confirmed !== true) return { state: 'blocked' }
    const pkg = await approved(scope, c)
    if (!pkg) return { state: 'blocked' }
    const { revision, storyId, previous } = pkg
    const key = await deliveryKey(storyId, revision)
    const envelope: Envelope = { key, revision, digest: c.digest, packageId: c.packageId }
    const log = await events(scope)
    const prior = log.filter((e) => e.delivery_key === key)
    const last = prior[0]
    if (last && (last.digest !== c.digest || last.package_id !== c.packageId)) return { state: 'conflict' }
    if (last?.state === 'accepted') return { state: 'accepted', receipt: JSON.parse(last.receipt!) }
    if (inFlight(last)) return { state: 'busy' }
    switch (last?.state) {
      case 'auth':
      case 'rejected':
      case 'conflict':
      case 'invalid':
      case 'limit':
        return { state: last.state }
    }
    let cursor = log[0]?.seq ?? 0
    const ids = [owner, scope.id, scope.brand]
    // Reserve each attempt before dispatch. Competing callers cannot both advance the same cursor.
    async function append(state: Event['state'], receipt?: Receipt, item = envelope, parent = previous) {
      const row = await db
        .prepare(
          `INSERT INTO planner_attempts(owner,lead,brand,delivery_key,package_id,revision,digest,previous,state,receipt)
 SELECT ?,?,?,?,?,?,?,?,?,? WHERE COALESCE((SELECT max(seq) ${where}),0)=? RETURNING seq`,
        )
        .bind(
          ...ids,
          item.key,
          item.packageId,
          item.revision,
          item.digest,
          parent,
          state,
          receipt ? JSON.stringify(receipt) : null,
          ...ids,
          cursor,
        )
        .first<{ seq: number }>()
      if (!row) return false
      cursor = row.seq
      return true
    }
    async function record(result: Outcome): Promise<Outcome> {
      return (await append(result.state, result.state === 'accepted' ? result.receipt : undefined))
        ? result
        : { state: 'busy' }
    }
    // An approved predecessor may never have reached the receiver. Only reconcile
    // its receipt. The current confirmation cannot authorize sending an older story.
    if (previous) {
      const parent = log.find((event) => event.package_id === previous)
      if (
        !parent ||
        parent.revision >= revision ||
        parent.delivery_key !== (await deliveryKey(storyId, parent.revision))
      )
        return { state: 'blocked' }
      if (inFlight(parent)) return { state: 'busy' }
      if (parent.state !== 'accepted') {
        if (!['pending', 'unknown', 'transient'].includes(parent.state)) return { state: 'blocked' }
        const priorEnvelope = {
          key: parent.delivery_key,
          packageId: previous,
          revision: parent.revision,
          digest: parent.digest,
        }
        const found = await transport.lookup(priorEnvelope)
        if (found.state !== 'accepted') return { state: 'blocked' }
        if (!(await append('accepted', found.receipt, priorEnvelope, parent.previous)))
          return { state: 'busy' }
      }
    }
    let posts = prior.filter((r) => r.state === 'pending').length
    while (true) {
      if (posts) {
        // Reconcile every ambiguous POST. Only an authenticated negative reply permits another.
        const found = await transport.lookup(envelope)
        if (found.state !== 'missing') return record(found)
        if (posts >= 3) return record({ state: 'limit' })
        await wait(250 * 2 ** (posts - 1))
      }
      if (!(await append('pending'))) return { state: 'busy' }
      if (!(await approved(scope, c))) return record({ state: 'blocked' })
      posts++
      const result = await transport.submit(envelope, pkg.bytes)
      if (result.state !== 'unknown' && result.state !== 'transient') return record(result)
      if (!(await append(result.state))) return { state: 'busy' }
    }
  }
  return { deliver, history }
}
