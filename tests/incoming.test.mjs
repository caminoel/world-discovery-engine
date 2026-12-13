import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sandbox } from './planner/lab.mjs'
import { fixture } from './research-fixture.mjs'
import { researchCases } from '../worker/research.ts'
import { inspect } from '../src/connections.ts'

test('incoming claims follow the latest source, owner, correction and erasure', async (t) => {
  const db = await sandbox(t)
  async function post(input, owner = 'one') {
    const origin = 'https://fixture.invalid'
    const result = await researchCases(
      new Request(origin, {
        method: 'POST',
        headers: { Origin: origin, 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }),
      db,
      owner,
      {},
    )
    assert.equal(result.status, 200)
    return result.json()
  }
  const id = 'language'
  const incoming = (id, owner) => post({ id, op: 'incoming' }, owner)
  const { draft, review } = fixture()
  const claim = draft.claims[0]
  Object.assign(claim, { kind: 'relationship', from: 'TEST-1', to: 'TEST-2', targetId: 'migration' })
  const save = async (revision) => (await post({ id, op: 'draft', reason: 'TEST', revision, draft })).record
  const written = await save(0)
  const reviewed = (await post({ id, op: 'review', review, revision: written.seq })).record
  assert.equal(inspect(id, 'migration', { ownerLead: id, record: reviewed }).status, 'reviewed')
  assert.deepEqual(await incoming('migration'), [id])
  assert.deepEqual(await incoming('migration', 'two'), [])
  assert.deepEqual(await incoming(id), [])
  claim.targetId = 'trees'
  claim.evidence[1].stance = 'contradicts'
  const updated = await save(reviewed.seq)
  assert.equal(inspect(id, 'trees', { ownerLead: id, record: updated }).status, 'disputed')
  assert.deepEqual(await incoming('migration'), [])
  assert.deepEqual(await incoming('trees'), [id])
  const prior = await post({ op: 'read', id, seq: reviewed.seq })
  assert.equal(prior.record.draft.claims[0].targetId, 'migration')
  await post({ op: 'erase', id, revision: updated.seq })
  assert.deepEqual(await incoming('trees'), [])
})
