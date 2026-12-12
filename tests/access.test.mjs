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
    '/images/peaks.jpg',
    '/assets/main.js',
    '/api/private',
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
  for (const path of ['/api/anything', '/.env', '/not-found', '/assets/app.js.map']) {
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
