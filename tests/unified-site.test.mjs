import test from 'node:test'
import assert from 'node:assert/strict'
import { getPlatformProxy } from 'wrangler'
import { readFileSync, readdirSync } from 'node:fs'
import { transfer, fields } from '../scripts/personal/transfer.mjs'
import { workspace, hash } from '../scripts/personal/workspace.mjs'
import { reader } from '../scripts/personal/worker.mjs'
import { curiosity } from '../src/ranker.ts'
import { experience } from '../src/experience.ts'

const origin = 'https://owner.test'
const visitor = 'test-user'
const email = 'reader@example.test'
const key = 'synthetic-copy-key'
function request(path, person, body, extra = {}) {
  return new Request(origin + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(person
        ? { origin, 'oai-authenticated-user-id': person, 'oai-authenticated-user-email': email }
        : {}),
      ...extra,
    },
    body: body ? JSON.stringify(body) : undefined,
  })
}
async function setup(t) {
  const proxy = await getPlatformProxy({ configPath: 'wrangler.jsonc', persist: false })
  t.after(() => proxy.dispose())
  const env = { DB: proxy.env.DB, DISCOVERY_TRANSFER_KEY: key }
  const folder = 'scripts/personal/drizzle/'
  for (const f of readdirSync(folder)
    .filter((f) => f.endsWith('.sql'))
    .sort())
    for (const part of readFileSync(folder + f, 'utf8').split('--> statement-breakpoint'))
      await env.DB.prepare(part).run()
  const call = (path, body, person = visitor, extra) =>
    workspace(request('/api/' + path, person, body, extra), env, '/api/' + path)
  const copy = (body, extra = {}) =>
    transfer(request('/api/initial-copy', null, body, { 'x-copy-key': key, ...extra }), env)
  return { env, call, copy }
}
const payload = async () => ({
  recipient: await hash(email),
  records: {
    notebook_events: [[7, 'language', 'bookmark', 1, 1, '[]', '2026-01-01']],
    curiosity_runs: [[2, '2026-01-01', '{}']],
    experience_runs: [[5, '2026-01-01', '{}']],
    research_revisions: [[4, 'language', '2026-01-01', 'draft', '', 1, '{}', null]],
    editorial_revisions: [
      [8, 'language', 'patourlogy', 'test', 1, 4, 7, '2026-01-01', '{}', null, null, null, null, null],
    ],
  },
})
test('one-time private copy preserves sequences and same-day data, isolated from the service and wrong identities', async (t) => {
  const { call, copy, env } = await setup(t)
  const data = await payload()
  await env.DB.prepare("INSERT INTO issues VALUES('2026-01-01','[]')").run()
  assert.equal((await copy(data, { 'x-copy-key': 'wrong' })).status, 403)
  assert.equal((await copy(data, { origin })).status, 403)
  const invalid = structuredClone(data)
  invalid.records.editorial_revisions[0][9] = 'bad json'
  assert.equal((await copy(invalid)).status, 409)
  assert.equal((await copy()).status, 404)
  const digest = await hash(
    JSON.stringify([data.recipient, ...Object.keys(fields).map((t) => data.records[t])]),
  )
  assert.equal((await (await copy(data)).json()).digest, digest)
  assert.equal((await (await copy()).json()).digest, digest)
  assert.equal((await copy(data)).status, 409)
  assert.equal((await env.DB.prepare('SELECT COUNT(*) n FROM issues').first()).n, 1)
  assert.equal((await call('notebook', null, null)).status, 403)
  assert.equal(
    (await call('notebook', null, 'other', { 'oai-authenticated-user-email': 'other@example.test' })).status,
    403,
  )
  assert.equal((await (await call('notebook')).json()).language.revision, 7)
  assert.equal((await call('notebook', null, 'other')).status, 403)
  assert.equal((await (await call('collection')).json())[0].id, 'language')
  const flag = { id: 'language', action: 'Not Credible', revision: 7 }
  assert.equal((await call('notebook', flag, visitor, { origin: 'https://elsewhere.test' })).status, 403)
  assert.equal((await call('notebook', flag)).status, 200)
  assert.equal((await call('notebook', flag)).status, 409)
  const log = await env.DB.prepare('SELECT seq,action FROM research_revisions ORDER BY seq').raw()
  assert.deepEqual(log, [
    [4, 'draft'],
    [5, 'flag'],
  ])
})
test('explorer on a clean Site preserves user separation, private rankings and route guards', async (t) => {
  const { call, copy, env } = await setup(t)
  const worker = reader({}, {})
  for (const route of ['curiosity', 'experience', 'notebook', 'research', 'editorial', 'collection']) {
    assert.equal((await worker.fetch(request('/api/' + route, null), env)).status, 403)
  }
  for (const [name, engine] of [
    ['curiosity', curiosity],
    ['experience', experience],
  ]) {
    assert.equal((await call(name, { weights: engine.defaults })).status, 200)
    assert.equal((await (await call(name)).json()).runs.length, 1)
    assert.equal((await (await call(name, null, 'other')).json()).runs.length, 0)
  }
  assert.equal((await copy(await payload())).status, 409)
  assert.equal((await call('editorial', { op: 'titles' })).status, 200)
  assert.equal((await call('research', { op: 'read', id: 'language' })).status, 200)
  assert.equal((await call('notebook', { action: 'bookmark', revision: 0, id: 'language' })).status, 200)
  assert.equal((await (await call('collection')).json()).length, 1)
  assert.equal((await (await call('collection', null, 'other')).json()).length, 0)
})
