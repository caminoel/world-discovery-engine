import { test } from 'node:test'
import assert from 'node:assert/strict'
import { searchKey } from '../src/search.ts'
import { editorial } from '../worker/editorial.ts'
import { lab, sandbox, first, second, basis } from './planner/lab.mjs'

test('fold Latin accents while retaining Thai vowels and tones', () => {
  assert.equal(searchKey('POTOSÍ '), 'potosi')
  assert.notEqual(searchKey('มา'), searchKey('ม้า'))
  assert.notEqual(searchKey('มี'), searchKey('มีด'))
  assert.notEqual(searchKey('ม'), searchKey('มี'))
})
test('title lookup returns only the current owner, current version and directory fields', async (t) => {
  const db = await sandbox(t)
  const { owner, approve } = await lab(db)
  const current = await approve(first, 'TEST-OLD')
  await approve(second, 'TEST-B')
  async function post(user, input) {
    const url = 'https://test.invalid'
    return editorial(
      new Request(url, {
        method: 'POST',
        headers: { Origin: url, 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }),
      db,
      user,
      { 'Cache-Control': 'no-store' },
    )
  }
  const list = async (user) => (await post(user, { op: 'titles' })).json()
  assert.deepEqual(await list('other'), [])
  assert.equal((await post(owner, { op: 'titles', owner: 'other' })).status, 400)
  const update = await post(owner, {
    ...first,
    ...basis(current),
    op: 'save',
    draft: { ...current.draft, title: 'TEST-A' },
  })
  assert.equal(update.status, 200)
  const all = await list(owner)
  assert.equal(all.length, 3)
  for (const row of all) assert.deepEqual(Object.keys(row).sort(), ['brand', 'lead', 'title'])
  assert.equal(all.find((r) => r.brand === null).lead, first.id)
  assert.equal(all.find((r) => r.brand === first.brand).title, 'TEST-A')
  assert.equal(all.find((r) => r.brand === second.brand).title, 'TEST-B')
  assert.equal((await post(owner, { op: 'erase', ...first, seq: (await update.json()).seq })).status, 200)
  assert.equal((await list(owner)).length, 2)
  assert.deepEqual(await list('other'), [])
})
