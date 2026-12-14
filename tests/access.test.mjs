import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'
import worker from '../worker/index.ts'

const team = 'demo-team'
const issuer = 'https://' + team + '.cloudflareaccess.com'
const owner = 'founder@example.invalid'
const host = 'world-discovery-engine.example.workers.dev'
const { publicKey, privateKey } = await generateKeyPair('RS256')
const key = { ...(await exportJWK(publicKey)), kid: 'test', alg: 'RS256' }
const signed = (claims = {}, signer = privateKey) =>
  new SignJWT({
    type: 'app',
    email: owner,
    iss: issuer,
    sub: 'id',
    aud: ['test-app'],
    exp: Math.floor(Date.now() / 1000) + 120,
    ...claims,
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'test' })
    .sign(signer)

const valid = await signed()
const env = {
  APP_HOST: host,
  ACCESS_TEAM: team,
  ACCESS_AUD: 'test-app',
  OWNER_EMAIL: owner,
  ASSETS: { fetch: async () => new Response('private data') },
}
function request(path, jwt, method = 'GET', origin = 'https://' + host) {
  const headers = { 'Cf-Access-Authenticated-User-Email': owner, Cookie: 'CF_Authorization=fake' }
  if (jwt) headers['Cf-Access-Jwt-Assertion'] = jwt
  return new Request(origin + path, { headers, method })
}

test('route all traffic through the Worker and omit preview URLs', () => {
  const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'))
  assert.equal(config.assets.run_worker_first, true)
  assert.equal(config.preview_urls, false)
  assert.equal(config.assets.directory, './dist')
  assert.equal(config.assets.html_handling, 'none')
  assert.equal(config.assets.not_found_handling, 'none')
})

test('without Access every path is closed, including known asset paths', async () => {
  for (const path of [
    '/',
    '/index.html',
    '/deep/',
    '/deep/angles.html',
    '/deep/bridge.mjs',
    '/deep/edition-story.html',
    '/images/peaks.jpg',
    '/images/orbit-city.jpg',
    '/images/world-land.svg',
    '/images/world-lakes.svg',
    '/images/samoa-islands.svg',
    '/assets/main.js',
    '/api/private',
    '/api/curiosity',
    '/api/experience',
    '/api/research',
    '/mark.svg',
  ]) {
    const res = await worker.fetch(request(path), env)
    assert.equal(res.status, 403)
    assert.equal(await res.text(), '')
    assert.equal(res.headers.get('cache-control'), 'private, no-store')
  }
})

test('missing configuration, other hosts and cleartext are denied', async () => {
  for (const origin of ['http://' + host, 'https://preview-' + host, 'https://other.invalid']) {
    assert.equal((await worker.fetch(request('/', valid, 'GET', origin), env)).status, 403)
  }
  for (const field of ['OWNER_EMAIL', 'ACCESS_TEAM', 'ACCESS_AUD', 'APP_HOST']) {
    assert.equal((await worker.fetch(request('/', valid), { ...env, [field]: '' })).status, 403)
  }
})

test('unavailable signing keys fail closed', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('offline')
  })
  assert.equal((await worker.fetch(request('/', valid), env)).status, 403)
})

test('verify Access signature and claims before serving the app', async (t) => {
  const fetchKeys = t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(String(url), issuer + '/cdn-cgi/access/certs')
    return Response.json({ keys: [key] })
  })
  const load = t.mock.fn(async () => new Response('private data'))
  const config = { ...env, ASSETS: { fetch: load } }
  const outsider = await generateKeyPair('RS256')
  const badClaims = [
    { email: 'second@example.invalid' },
    { sub: '' },
    { iss: 'https://other.invalid' },
    { aud: ['other'] },
    { exp: 1 },
    { exp: undefined },
    { nbf: 4000000000 },
    { type: 'org' },
  ]
  const badTokens = [
    'bad',
    await signed({}, outsider.privateKey),
    ...(await Promise.all(badClaims.map((c) => signed(c)))),
  ]
  for (const jwt of badTokens) {
    assert.equal((await worker.fetch(request('/images/peaks.jpg', jwt), config)).status, 403)
  }
  for (const path of [
    '/deep/check.html',
    '/deep/note.json',
    '/deep/work.mjs',
    '/deep/draft.html',
    '/api/anything',
    '/.env',
    '/not-found',
    '/assets/app.js.map',
    '/images/arbitrary.svg',
    '/images/samoa-other.svg',
  ]) {
    assert.equal((await worker.fetch(request(path, valid), config)).status, 404)
  }
  assert.equal((await worker.fetch(request('/', valid, 'POST'), config)).status, 405)
  assert.equal(load.mock.callCount(), 0)
  const res = await worker.fetch(request('/?test=1', valid), config)
  assert.equal(res.status, 200)
  assert.equal(await res.text(), 'private data')
  assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/)
  assert.equal(res.headers.get('cache-control'), 'private, no-store')
  const [asset] = load.mock.calls[0].arguments
  assert.equal(asset.url, 'https://' + host + '/index.html')
  assert.equal([...asset.headers].length, 0)
  assert.equal((await worker.fetch(request('/', valid, 'HEAD'), config)).body, null)
  const library = await worker.fetch(request('/deep/?test=1', valid), config)
  assert.equal(library.status, 200)
  assert.equal(load.mock.calls.at(-1).arguments[0].url, 'https://' + host + '/deep/index.html')
  assert.match(library.headers.get('content-security-policy'), /connect-src 'none'/)
  const module = await worker.fetch(request('/deep/bridge.mjs', valid), config)
  assert.match(module.headers.get('content-type'), /^text\/javascript/)
  assert.equal(fetchKeys.mock.callCount(), 1)
})

test('every file in the build passes the route allowlist for the owner', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ keys: [key] }))
  for (const file of readdirSync('dist', { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const path = file.parentPath.slice('dist'.length) + '/' + file.name
    assert.equal((await worker.fetch(request(path, valid), env)).status, 200, path)
  }
})

test('the notebook uses only the verified owner and fails closed', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ keys: [key] }))
  for (const jwt of [
    undefined,
    await signed({ email: 'other@example.invalid' }),
    await signed({ sub: 12 }),
  ]) {
    for (const method of ['GET', 'POST']) {
      const res = await worker.fetch(request('/api/notebook', jwt, method), env)
      assert.equal(res.status, 403)
      assert.equal(await res.text(), '')
    }
  }
  assert.equal((await worker.fetch(request('/api/notebook', valid), env)).status, 503)
})

test('owner-scoped D1 notebook on the local Workers runtime', async (t) => {
  const { getPlatformProxy } = await import('wrangler')
  const { feedback } = await import('../src/catalog.ts')
  const proxy = await getPlatformProxy({ configPath: 'tests/local.json', persist: false })
  t.after(() => proxy.dispose())
  const { DB } = proxy.env
  const sql = readdirSync('migrations')
    .sort()
    .map((name) => readFileSync('migrations/' + name, 'utf8'))
    .join('\n')
  await DB.batch(
    sql
      .split(/;(?=\s*(?:--|CREATE|$))/i)
      .filter((s) => s.trim())
      .map((s) => DB.prepare(s)),
  )
  t.mock.method(globalThis, 'fetch', async () => Response.json({ keys: [key] }))
  const other = await signed({ sub: 'different-id' })
  const origin = 'https://' + host
  async function call(body, token = valid, overrides = {}, status = 200, path = '/api/notebook') {
    const headers = {
      'Cf-Access-Jwt-Assertion': token,
      Origin: origin,
      'Content-Type': 'application/json',
      ...overrides,
    }
    const data = JSON.stringify(body)
    if (data) headers['Content-Length'] = String(Buffer.byteLength(data))
    const req = new Request(origin + path, {
      method: data ? 'POST' : 'GET',
      headers,
      body: data,
    })
    const res = await worker.fetch(req, { ...env, DB })
    assert.equal(res.status, status)
    assert.equal(res.headers.get('cache-control'), 'private, no-store')
    if (status === 200) return res.json()
    assert.equal(await res.text(), '')
  }
  await t.test('only the owner can save and retrieve immutable Curiosity runs', async () => {
    const { defaults, adjust, rank } = await import('../src/ranker.ts')
    const runs = (body, jwt = valid, status = 200, headers = {}, suffix = '') =>
      call(body, jwt, headers, status, '/api/curiosity' + suffix)
    const weights = adjust(defaults, 'connection', 100)
    await runs({ weights }, await signed({ email: 'other@example.invalid' }), 403)
    await runs({ weights }, valid, 403, { Origin: 'https://other.invalid' })
    for (const body of [
      { weights, score: 99 },
      { weights, owner: 'id' },
      { weights: { ...weights, curiosity: 12 } },
      { remove: -1 },
    ]) {
      await runs(body, valid, 400)
    }
    const first = await runs({ weights: defaults })
    const second = await runs({ weights })
    assert.deepEqual(first.run, rank(defaults))
    assert.deepEqual(second.run, rank(weights))
    assert.deepEqual((await runs()).runs, [second, first])
    assert.deepEqual((await runs(undefined, other)).runs, [])
    await runs({ remove: first.seq }, other, 404)
    assert.deepEqual((await runs(undefined, valid, 200, {}, '?before=' + second.seq)).runs, [first])
    await runs({ remove: second.seq })
    assert.deepEqual((await runs()).runs, [first])
    assert.deepEqual(await call(), {})
  })
  await t.test('Experience runs isolate the owner and lens even at the same sequence number', async () => {
    const { experience } = await import('../src/experience.ts')
    const { curiosity } = await import('../src/ranker.ts')
    const travel = (body, jwt = valid, status = 200, headers = {}, suffix = '') =>
      call(body, jwt, headers, status, '/api/experience' + suffix)
    const inquiry = (body, status = 200) => call(body, valid, {}, status, '/api/curiosity')
    const old = await inquiry()
    const weights = experience.defaults
    await travel({ weights }, await signed({ email: 'another@example.invalid' }), 403)
    await travel({ weights }, valid, 403, { Origin: 'https://other.invalid' })
    await travel({ weights: curiosity.defaults }, valid, 400)
    await inquiry({ weights }, 400)
    await travel({ weights, gate: 'verified' }, valid, 400)
    await travel({ weights, owner: 'another' }, valid, 400)
    const saved = await travel({ weights })
    assert.deepEqual(saved.run, experience.baseline)
    assert.equal(saved.seq, old.runs[0].seq)
    assert.deepEqual((await travel(undefined, other)).runs, [])
    await travel({ remove: saved.seq }, other, 404)
    for (const key of experience.factors) await travel({ weights: experience.adjust(weights, key, 100) })
    const page = await travel()
    assert.equal(page.more, true)
    assert.equal(page.runs.length, 5)
    const earlier = await travel(undefined, valid, 200, {}, '?before=' + page.runs.at(-1).seq)
    assert.deepEqual(earlier.runs.at(-1), saved)
    await travel({ remove: saved.seq })
    assert.deepEqual(await inquiry(), old)
    assert.deepEqual(await call(), {})
  })
  await t.test(
    'research revision checks, owner isolation, reopening, credibility and erasure',
    async () => {
      const { fixture } = await import('./research-fixture.mjs')
      const { draft, review } = fixture()
      const id = 'harvest'
      const research = (body, jwt = valid, status = 200, headers = {}) =>
        call(body && { id, ...body }, jwt, headers, status, '/api/research')
      const start = { op: 'draft', draft, revision: 0, reason: '' }
      await research(start, valid, 403, { Origin: 'https://foreign.invalid' })
      await research({ ...start, owner: 'fake' }, valid, 400)
      await research({ ...start, review }, valid, 400)
      await research({ ...start, oversize: 'a'.repeat(99000) }, valid, 413)
      const first = (await research(start)).record
      assert.equal(first.assessment.ready, false)
      assert.equal((await research({ op: 'read' }, other)).record.seq, 0)
      assert.deepEqual(await research(undefined, other), [])
      await research({ op: 'read', seq: first.seq }, other, 404)
      await research({ op: 'erase', revision: first.seq }, other, 409)
      await research(start, valid, 409)
      const accept = { op: 'review', review, revision: first.seq }
      await research({ ...accept, review: { ...review, confirmed: ['forged'] } }, valid, 400)
      const reviewed = (await research(accept)).record
      await research({ ...accept, revision: reviewed.seq }, valid, 409)
      await research({ ...start, revision: reviewed.seq }, valid, 400)
      assert.ok(reviewed.assessment.checksComplete)
      await research(accept, valid, 409)
      const reopened = (await research({ op: 'reopen', revision: reviewed.seq, reason: 'TEST-RECHECK' }))
        .record
      assert.equal(reopened.review, null)
      assert.ok(!reopened.assessment.ready)
      const next = (await research({ ...accept, revision: reopened.seq })).record
      const flag = { id, action: 'Not Credible', revision: 0 }
      const notebook = await call(flag)
      const blocked = (await research({ op: 'read' })).record
      assert.equal(blocked.action, 'flag')
      assert.ok(!blocked.assessment.ready)
      await research({ ...accept, revision: blocked.seq }, valid, 409)
      await call({ ...flag, revision: notebook[id].revision })
      assert.equal((await research({ op: 'read' })).record.review, null)
      await research({ ...accept, revision: next.seq }, valid, 409)
      const checked = (await research({ ...accept, revision: blocked.seq })).record
      draft.claims[0].label = 'disputed'
      const contested = (await research({ ...start, revision: checked.seq, reason: 'TEST-CONFLICT' }))
        .record
      assert.equal(contested.assessment.claims[0].state, 'disputed')
      assert.equal(contested.review, null)
      const prior = await research({ op: 'read', seq: reviewed.seq })
      assert.deepEqual(prior.record.review, review)
      assert.equal(prior.history[0].seq, contested.seq)
      assert.equal((await research())[0].lead, id)
      await research({ op: 'erase', revision: reviewed.seq }, valid, 409)
      assert.equal((await research({ op: 'erase', revision: contested.seq })).history.length, 0)
      assert.deepEqual(await research(), [])
      const existing = await call()
      await call({ id, action: 'clear', revision: existing[id].revision })
    },
  )
  await t.test('Private edge associations are directional, versioned and owner scoped', async () => {
    const { fixture } = await import('./research-fixture.mjs')
    const { draft, review } = fixture()
    const id = 'language'
    const send = (params, token = valid, status = 200) =>
      call({ id, ...params }, token, {}, status, '/api/research')
    const start = { op: 'draft', draft, revision: 0, reason: '' }
    Object.assign(draft.claims[0], {
      kind: 'relationship',
      from: 'TEST-A',
      to: 'TEST-B',
      targetId: 'harvest',
    })
    await send(start, valid, 400)
    draft.claims[0].targetId = 'migration'
    const first = (await send(start)).record
    assert.equal(first.draft.claims[0].targetId, 'migration')
    assert.equal((await send({ op: 'read' }, other)).record.draft.claims.length, 0)
    const checked = (await send({ op: 'review', revision: first.seq, review })).record
    assert.equal(checked.assessment.claims[0].state, 'verified')
    draft.claims[0].targetId = 'trees'
    const moved = (await send({ ...start, revision: checked.seq, reason: 'TEST' })).record
    assert.equal(moved.review, null)
    assert.equal(moved.assessment.claims[0].state, 'unverified')
    assert.equal(
      (await send({ op: 'read', seq: checked.seq })).record.draft.claims[0].targetId,
      'migration',
    )
    await send({ op: 'erase', revision: moved.seq })
  })
  const initial = { id: 'language', action: 'bookmark', revision: 0 }
  await t.test(
    'Editorial approvals bind the verified research, assignment, revision and brand',
    async () => {
      const { fixture } = await import('./research-fixture.mjs')
      const { story, decision } = await import('../src/editorial.ts')
      const { draft, review } = fixture()
      const id = 'language',
        a = 'connected-world',
        b = 'patourlogy'
      const lab = (params) => call({ id, ...params }, valid, {}, 200, '/api/research')
      const ed = (brand, params, status = 200, token = valid) =>
        call({ id, brand, ...params }, token, {}, status, '/api/editorial')
      const read = (brand) => ed(brand, { op: 'read' })
      const basis = ({ seq, assignment, research }) => ({ seq, assignment, research })
      const save = (brand, row, draft, status) => ed(brand, { op: 'save', ...basis(row), draft }, status)
      const accept = (brand, row, status) =>
        ed(brand, { op: 'approve', ...basis(row), decision: { ...decision, confirmed: true } }, status)
      await ed(a, { op: 'read' }, 403, await signed({ email: 'nobody@example.invalid' }))
      await ed('other', { op: 'read' }, 400)
      const start = await lab({ op: 'draft', revision: 0, draft, reason: '' })
      const checked = await lab({ op: 'review', revision: start.record.seq, review })
      const d = {
        ...story,
        real: true,
        title: 'TEST',
        angle: 'TEST-A',
        question: 'TEST',
        pillar: 'maps',
        purpose: 'TEST',
        proof: 'TEST',
        expires: '2099-01-01',
        sections: [{ text: 'TEST', claimIds: ['test'] }],
      }
      const unassigned = await save(a, await read(a), d)
      await accept(a, unassigned, 409)
      let revision = 0
      async function toggle(brand) {
        revision = (await call({ id, revision, action: 'brand:' + brand }))[id].revision
      }
      await toggle(a)
      await toggle(b)
      await save(a, unassigned, d, 409)
      const initial = await read(a)
      for (const invalid of [
        { snapshot: 'TEST' },
        { sections: [null] },
        { assets: [{}] },
        { sections: [{ text: 'TEST', claimIds: ['test', 'test'] }] },
      ])
        await save(a, initial, { ...d, ...invalid }, 400)
      const saved = await save(a, initial, d)
      assert.deepEqual(saved.issues, [])
      assert.deepEqual(saved.savedLeads, [id])
      assert.deepEqual((await read(b)).savedLeads, [])
      await ed(a, { op: 'approve', ...basis(saved), decision }, 409)
      const first = await accept(a, saved)
      await accept(a, saved, 409)
      assert.equal(first.status, 'approved')
      const pkg = JSON.parse(first.snapshot)
      assert.equal(pkg.sourceReferences.length, 2)
      assert.equal(pkg.verifiedClaims[0].revision, checked.record.seq)
      assert.equal(pkg.brandAssignment.brandId, a)
      assert.doesNotMatch(first.snapshot, /TEST-(NOTE|REVIEWER|REASON|RELEVANCE)/)
      assert.equal(first.snapshot, (await read(a)).snapshot)
      const { createHash } = await import('node:crypto')
      assert.equal(first.digest, createHash('sha256').update(first.snapshot).digest('hex'))
      assert.equal((await ed(a, { op: 'read' }, 200, other)).seq, 0)
      const second = await save(b, await read(b), { ...d, pillar: 'destinations' })
      await accept(b, second, 409)
      const ready = await save(b, second, { ...second.draft, angle: 'TEST-B' })
      const otherBrand = await accept(b, ready)
      const peer = JSON.parse(otherBrand.snapshot)
      assert.notEqual(pkg.storyId, peer.storyId)
      assert.notEqual(pkg.packageId, peer.packageId)
      assert.deepEqual(pkg.verifiedClaims, peer.verifiedClaims)
      const update = await save(a, first, { ...d, title: 'TEST-REVISION' })
      assert.equal(update.snapshot, null)
      const correction = await accept(a, update)
      const revised = JSON.parse(correction.snapshot)
      assert.equal(revised.storyId, pkg.storyId)
      assert.equal(revised.previousPackageId, pkg.packageId)
      assert.equal(revised.revision, pkg.revision + 1)
      await toggle(a)
      await toggle(a)
      assert.equal((await read(a)).status, 'suspended')
      assert.equal((await read(a)).snapshot, null)
      assert.equal((await read(b)).status, 'approved')
      const reopened = await lab({ op: 'reopen', revision: checked.record.seq, reason: 'TEST' })
      assert.equal((await read(b)).status, 'suspended')
      await ed(a, { op: 'erase', seq: first.seq }, 409)
      await ed(a, { op: 'erase', seq: correction.seq }, 409, other)
      assert.equal((await ed(a, { op: 'erase', seq: correction.seq })).seq, 0)
      assert.equal((await ed(b, { op: 'erase', seq: otherBrand.seq })).seq, 0)
      await lab({ op: 'erase', revision: reopened.record.seq })
      await call({ id, revision, action: 'clear' })
    },
  )
  await t.test('same-origin JSON, allowlisted fields, actions and known leads only', async () => {
    await call(initial, valid, { Origin: 'https://other.invalid' }, 403)
    await call(initial, valid, { 'Content-Type': 'text/plain' }, 415)
    for (const change of [
      { owner: 'id' },
      { action: 'approve' },
      { id: 'unknown' },
      { revision: '0' },
      { revision: -1 },
      { action: 'clear' },
    ])
      await call({ ...initial, ...change }, valid, {}, 400)
    await call({ ...initial, id: 'a'.repeat(1025) }, valid, {}, 413)
    assert.deepEqual(await call(), {})
  })
  await t.test('all ten choices reverse independently and keep the research bookmark', async () => {
    assert.equal(feedback.length, 10)
    let revision = 0
    for (const [action] of feedback) {
      const on = (await call({ ...initial, action, revision })).language
      assert.deepEqual(on.actions, [action])
      if (action === 'Save for Research') assert.equal(on.saved, true)
      const off = (await call({ ...initial, action, revision: on.revision })).language
      assert.deepEqual(off.actions, [])
      revision = off.revision
    }
    const history = { ...initial, revision, action: 'history', before: Number.MAX_SAFE_INTEGER }
    const { events } = await call(history)
    assert.equal(events.length, 20)
    assert.equal(events[0].active, 0)
    assert.equal(events[1].active, 1)
    assert.equal((await call()).language.saved, true)
    assert.deepEqual(await call(undefined, other), {})
    assert.deepEqual((await call(history, other)).events, [])
    await call({ ...initial, action: 'clear', revision }, other, {}, 409)
  })
  await t.test(
    'brand and research choices survive reload, stale writes and selective erasure',
    async () => {
      const a = 'brand:connected-world',
        b = 'brand:patourlogy'
      let { language } = await call()
      for (const action of [a, b, 'Save for Research', 'bookmark', a]) {
        language = (await call({ ...initial, action, revision: language.revision })).language
      }
      assert.deepEqual((await call()).language.actions, [b, 'Save for Research'])
      assert.equal(language.saved, false)
      await call(initial, valid, {}, 409)
      await call({ ...initial, action: 'clear', revision: language.revision - 1 }, valid, {}, 409)
      await call(initial, other)
      await call({ ...initial, id: 'trees' })
      const next = await call({ ...initial, action: 'clear', revision: language.revision })
      assert.deepEqual(Object.keys(next), ['trees'])
      assert.equal((await call(undefined, other)).language.saved, true)
      assert.deepEqual(
        (await call({ ...initial, action: 'history', before: Number.MAX_SAFE_INTEGER })).events,
        [],
      )
      assert.ok((await call(initial)).language.revision > language.revision)
      await call({ ...initial, action: 'clear', revision: language.revision }, valid, {}, 409)
    },
  )
})
