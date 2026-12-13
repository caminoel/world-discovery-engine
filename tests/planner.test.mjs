import { test } from 'node:test'
import assert from 'node:assert/strict'
import { channel, sha256, deliveryKey } from '../planner/protocol.ts'
import { rehearsal } from '../planner/rehearsal.ts'
import { first, second, lab, consent, ephemeralKey, sandbox } from './planner/lab.mjs'

const methods = (p) => p.calls.map((c) => c.method)
async function envelope(desk) {
  const { storyId, revision, packageId } = JSON.parse(desk.snapshot)
  return { key: await deliveryKey(storyId, revision), revision, packageId, digest: desk.digest }
}

test('M10 · isolated synthetic Planner rehearsal', async (t) => {
  const db = await sandbox(t)
  await t.test('only explicit confirmation of a current owner-scoped approval can submit', async () => {
    const { bridge, approve, peer, transport } = await lab(db)
    const approved = await approve()
    const c = consent(approved)
    for (const change of [
      { confirmed: false },
      { confirmed: 'true' },
      { seq: c.seq + 1 },
      { digest: 'wrong' },
      { packageId: 'wrong' },
    ]) {
      assert.equal((await bridge.deliver(first, { ...c, ...change })).state, 'blocked')
    }
    assert.equal((await bridge.deliver(second, c)).state, 'blocked')
    const stranger = rehearsal(db, crypto.randomUUID(), transport)
    assert.equal((await stranger.deliver(first, c)).state, 'blocked')
    assert.deepEqual(await stranger.history(first), [])
    assert.equal(peer.calls.length, 0)
  })
  await t.test(
    'receipts match exact UTF-8 bytes, remain isolated per brand and survive a new sender instance',
    async () => {
      const { bridge, approve, peer, connect } = await lab(db)
      const a = await approve(),
        b = await approve(second)
      const initial = await bridge.deliver(first, consent(a))
      const other = await bridge.deliver(second, consent(b))
      assert.equal(initial.state, 'accepted')
      assert.equal(other.state, 'accepted')
      assert.equal(initial.receipt.digest, await sha256(a.snapshot))
      assert.notEqual(initial.receipt.key, other.receipt.key)
      assert.deepEqual(await connect().deliver(first, consent(a)), initial)
      assert.deepEqual(methods(peer), ['POST', 'POST'])
      assert.equal(peer.entries.size, 2)
      for (const { pkg } of peer.entries.values()) {
        assert.equal(pkg.masterStory.title, 'TEST-ฉบับทดลอง')
        assert.doesNotMatch(
          JSON.stringify(pkg),
          /TEST-(PRIVATE-PROOF|NOTE|REVIEWER|RELEVANCE|REASON)|"owner"/,
        )
      }
      assert.equal((await bridge.history(first))[0].review, 'current')
    },
  )
  await t.test(
    'identical submissions replay one receipt and changed bytes conflict under the same key',
    async () => {
      const { transport, approve, peer } = await lab(db)
      const a = await approve()
      const e = await envelope(a)
      const firstResult = await transport.submit(e, a.snapshot)
      assert.equal(firstResult.state, 'accepted')
      assert.deepEqual(await transport.submit(e, a.snapshot), firstResult)
      const changed = a.snapshot + ' '
      assert.equal(
        (await transport.submit({ ...e, digest: await sha256(changed) }, changed)).state,
        'conflict',
      )
      assert.equal(peer.entries.size, 1)
    },
  )
  await t.test('a lost success response is recovered by lookup without a second POST', async () => {
    const { bridge, approve, peer } = await lab(db)
    const a = await approve()
    peer.faults.push('lost')
    const result = await bridge.deliver(first, consent(a))
    assert.equal(result.state, 'accepted')
    assert.deepEqual(methods(peer), ['POST', 'GET'])
    assert.equal(peer.entries.size, 1)
    assert.deepEqual(
      (await bridge.history(first)).map((e) => e.state),
      ['accepted', 'unknown', 'pending'],
    )
  })
  await t.test('unknown lookup result keeps the package on hold until later reconciliation', async () => {
    const { bridge, approve, peer, connect } = await lab(db)
    const c = consent(await approve())
    peer.faults.push('lost', 'timeout')
    assert.equal((await bridge.deliver(first, c)).state, 'unknown')
    assert.deepEqual(methods(peer), ['POST', 'GET'])
    assert.equal((await connect().deliver(first, c)).state, 'accepted')
    assert.deepEqual(methods(peer), ['POST', 'GET', 'GET'])
    assert.equal(peer.entries.size, 1)
  })
  await t.test(
    'real deadline and signed absence permit a bounded retry with the original bytes and key',
    async () => {
      const { connect, approve, peer, secret, delays } = await lab(db)
      const bridge = connect(undefined, channel(peer.handle, secret, 100))
      const a = await approve()
      peer.faults.push('hang', null, 429, null)
      assert.equal((await bridge.deliver(first, consent(a))).state, 'accepted')
      assert.deepEqual(methods(peer), ['POST', 'GET', 'POST', 'GET', 'POST'])
      assert.deepEqual(delays, [250, 500])
      assert.equal(new Set(peer.calls.map((c) => c.key)).size, 1)
      assert.deepEqual(
        peer.calls.filter((c) => c.method === 'POST').map((c) => c.digest),
        Array(3).fill(a.digest),
      )
    },
  )
  await t.test('server failure exhausts the persisted attempt cap, including after restart', async () => {
    const { bridge, approve, peer, delays, connect } = await lab(db)
    const c = consent(await approve())
    peer.faults.push(503, null, 503, null, 503, null)
    assert.equal((await bridge.deliver(first, c)).state, 'limit')
    assert.equal((await connect().deliver(first, c)).state, 'limit')
    assert.deepEqual(methods(peer), ['POST', 'GET', 'POST', 'GET', 'POST', 'GET'])
    assert.deepEqual(delays, [250, 500])
  })
  await t.test(
    'permanent rejection and unauthenticated, mismatched or oversized receipts never succeed or retry',
    async () => {
      const { bridge, approve, peer, read } = await lab(db)
      for (const [fault, state] of [
        [401, 'auth'],
        [403, 'auth'],
        [422, 'rejected'],
        [409, 'conflict'],
        ['redirect', 'invalid'],
        ['unsigned', 'invalid'],
        ['oversized', 'invalid'],
        ['mismatch', 'invalid'],
      ]) {
        const c = consent(await approve())
        const count = peer.calls.length
        peer.faults.push(fault)
        assert.equal((await bridge.deliver(first, c)).state, state, String(fault))
        assert.equal((await bridge.deliver(first, c)).state, state, String(fault))
        assert.equal(peer.calls.length, count + 1)
        assert.equal((await read(first)).digest, c.digest)
      }
    },
  )
  await t.test(
    'authentication binds both directions and rejects captured requests and responses',
    async () => {
      const { peer, approve, secret } = await lab(db)
      const a = await approve(),
        e = await envelope(a)
      const wrong = channel(peer.handle, await ephemeralKey())
      assert.equal((await wrong.submit(e, a.snapshot)).state, 'invalid')
      assert.equal(peer.entries.size, 0)
      let replay, response
      const capture = channel(async (request) => {
        replay = request.clone()
        const accepted = await peer.handle(request)
        response = accepted.clone()
        return accepted
      }, secret)
      assert.equal((await capture.submit(e, a.snapshot)).state, 'accepted')
      assert.equal((await peer.handle(replay)).status, 401)
      assert.equal((await channel(async () => response, secret).submit(e, a.snapshot)).state, 'invalid')
    },
  )
  await t.test('fresh review and new key link a correction without overwriting the original', async () => {
    const { bridge, approve, peer } = await lab(db)
    const a = await approve()
    const before = await bridge.deliver(first, consent(a))
    const b = await approve(first, 'TEST-แก้ไข')
    assert.equal((await bridge.history(first))[0].review, 'review-required')
    assert.equal((await bridge.deliver(first, consent(a))).state, 'blocked')
    const after = await bridge.deliver(first, consent(b))
    assert.equal(after.state, 'accepted')
    assert.notEqual(before.receipt.key, after.receipt.key)
    assert.equal(peer.entries.get(after.receipt.key).pkg.previousPackageId, before.receipt.packageId)
    assert.equal(peer.entries.size, 2)
    assert.deepEqual(
      (await bridge.history(first)).filter((e) => e.receipt).map((e) => e.review),
      ['current', 'corrected'],
    )
  })
  await t.test('an independent review reopened during backoff stops the next submit', async () => {
    const { connect, approve, peer, reopen } = await lab(db)
    const a = await approve()
    peer.faults.push(503)
    assert.equal((await connect(reopen).deliver(first, consent(a))).state, 'blocked')
    assert.deepEqual(methods(peer), ['POST', 'GET'])
  })
  await t.test('credibility revocation flags prior receipts and blocks further delivery', async () => {
    const { bridge, approve, peer, toggle } = await lab(db)
    const c = consent(await approve())
    assert.equal((await bridge.deliver(first, c)).state, 'accepted')
    await toggle('Not Credible')
    await toggle('Not Credible')
    assert.equal((await bridge.history(first))[0].review, 'review-required')
    assert.equal((await bridge.deliver(first, c)).state, 'blocked')
    assert.equal(peer.calls.length, 1)
  })

  await t.test(
    'an unmarked title, a revoked brand or a changed snapshot cannot leave the desk',
    async () => {
      const { bridge, approve, peer, toggle, owner } = await lab(db)
      const ordinary = await approve(first, 'UNMARKED')
      assert.equal((await bridge.deliver(first, consent(ordinary))).state, 'blocked')
      const a = await approve()
      await toggle('brand:' + first.brand)
      await toggle('brand:' + first.brand)
      assert.equal((await bridge.deliver(first, consent(a))).state, 'blocked')
      const b = await approve()
      await db
        .prepare(
          "UPDATE editorial_revisions SET snapshot=json_set(snapshot,'$.revision',99) WHERE owner=? AND seq=?",
        )
        .bind(owner, b.seq)
        .run()
      assert.equal((await bridge.deliver(first, consent(b))).state, 'blocked')
      assert.equal(peer.calls.length, 0)
    },
  )
  await t.test('a concurrent confirmation during dispatch is busy, then reuses the receipt', async () => {
    const { bridge, approve, peer, secret, connect } = await lab(db)
    const c = consent(await approve())
    const entered = Promise.withResolvers(),
      release = Promise.withResolvers()
    const gated = connect(
      undefined,
      channel(async (req) => {
        entered.resolve()
        await release.promise
        return peer.handle(req)
      }, secret),
    )
    const inFlight = gated.deliver(first, c)
    await entered.promise
    try {
      assert.equal((await bridge.deliver(first, c)).state, 'busy')
    } finally {
      release.resolve()
    }
    const result = await inFlight
    assert.equal(result.state, 'accepted')
    assert.deepEqual(await bridge.deliver(first, c), result)
    assert.deepEqual(methods(peer), ['POST'])
  })
  await t.test('invalid lookup proof cannot authorize another submission', async () => {
    const { bridge, approve, peer } = await lab(db)
    const c = consent(await approve())
    peer.faults.push('timeout', 'unsigned')
    assert.equal((await bridge.deliver(first, c)).state, 'invalid')
    assert.equal((await bridge.deliver(first, c)).state, 'invalid')
    assert.deepEqual(methods(peer), ['POST', 'GET'])
  })

  await t.test('a generic signed 404 is not evidence of a missing receipt', async () => {
    const { bridge, approve, peer } = await lab(db)
    const c = consent(await approve())
    peer.faults.push('lost', 404)
    assert.equal((await bridge.deliver(first, c)).state, 'invalid')
    assert.equal(peer.entries.size, 1)
    assert.deepEqual(methods(peer), ['POST', 'GET'])
  })
  await t.test('oversized UTF-8 payloads and incorrect source digests fail before dispatch', async () => {
    const { transport, approve, peer } = await lab(db)
    const a = await approve()
    const e = await envelope(a)
    const bytes = 'ก'.repeat(88000)
    assert.equal((await transport.submit({ ...e, digest: await sha256(bytes) }, bytes)).state, 'invalid')
    assert.equal((await transport.submit(e, a.snapshot + ' ')).state, 'invalid')
    assert.equal(peer.calls.length, 0)
  })
})
