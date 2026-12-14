import readerFiles from '../config/reader-assets.json' with { type: 'json' }
import { editorial } from './editorial.ts'
import { researchCases } from './research.ts'
import { curiosityRuns, experienceRuns } from './runs.ts'
import { notebook } from './notebook.ts'
import { createRemoteJWKSet, jwtVerify } from 'jose'

interface Env {
  DB: D1Database
  ASSETS: Pick<Fetcher, 'fetch'>
  ACCESS_TEAM: string
  ACCESS_AUD: string
  OWNER_EMAIL: string
  APP_HOST: string
}

const securityHeaders = {
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; '),
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Robots-Tag': 'noindex, nofollow',
}

function reject(status: number) {
  return new Response(null, { status, headers: securityHeaders })
}

// A Static Assets router may not forward ctx.access. Verify the Access assertion
// independently. Only the configured Cloudflare team can supply the signing keys.
let keyCache: { issuer: string; keys: ReturnType<typeof createRemoteJWKSet> } | undefined
async function authorized(request: Request, env: Env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion')
  if (!token || !env.ACCESS_TEAM || !env.ACCESS_AUD || !env.OWNER_EMAIL) return false
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(env.ACCESS_TEAM)) return false
  const issuer = 'https://' + env.ACCESS_TEAM + '.cloudflareaccess.com'
  if (keyCache?.issuer !== issuer) {
    keyCache = {
      issuer,
      keys: createRemoteJWKSet(new URL(issuer + '/cdn-cgi/access/certs'), { timeoutDuration: 3000 }),
    }
  }
  const { payload } = await jwtVerify(token, keyCache.keys, {
    algorithms: ['RS256'],
    issuer,
    audience: env.ACCESS_AUD,
    requiredClaims: ['exp', 'sub', 'email'],
  })
  return (
    payload.type === 'app' &&
    typeof payload.sub === 'string' &&
    payload.sub.length > 0 &&
    typeof payload.email === 'string' &&
    payload.email.toLowerCase() === env.OWNER_EMAIL.toLowerCase() &&
    payload.sub
  )
}

const readerPaths = new Set(readerFiles.map((name) => '/deep/' + name))
const apiRoutes = new Map([
  ['/api/curiosity', curiosityRuns],
  ['/api/experience', experienceRuns],
  ['/api/notebook', notebook],
  ['/api/research', researchCases],
  ['/api/editorial', editorial],
])

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (!env.APP_HOST || url.origin !== 'https://' + env.APP_HOST) return reject(403)
    let owner
    try {
      owner = await authorized(request, env)
      if (!owner) return reject(403)
    } catch {
      // Invalid token, unavailable keys or missing bindings must never fall back to assets.
      return reject(403)
    }

    const handler = apiRoutes.get(url.pathname)
    if (handler) {
      try {
        return await handler(request, env.DB, owner, securityHeaders)
      } catch {
        return reject(503)
      }
    }
    const { method } = request
    if (method !== 'GET' && method !== 'HEAD') return reject(405)

    const path =
      url.pathname === '/' || url.pathname === '/deep/' ? url.pathname + 'index.html' : url.pathname
    const reader = readerPaths.has(path)
    if (
      !reader &&
      !['/images/world-land.svg', '/images/world-lakes.svg', '/images/samoa-islands.svg'].includes(path) &&
      !/^\/(index\.html|mark\.svg|third-party\.txt|(assets|images)\/[a-zA-Z0-9_-]+\.(js|css|woff2|webp|jpg))$/.test(
        path,
      )
    ) {
      return reject(404)
    }

    try {
      // Do not forward authorization headers, query parameters or cookies to the asset binding.
      const result = await env.ASSETS.fetch(new Request(url.origin + path, { method }))
      if (result.status !== 200) return reject(result.status === 404 ? 404 : 503)
      const headers = new Headers(securityHeaders)
      if (reader) {
        headers.set(
          'Content-Security-Policy',
          securityHeaders['Content-Security-Policy'].replace("connect-src 'self'", "connect-src 'none'"),
        )
      }
      const type =
        reader && path.endsWith('.mjs')
          ? 'text/javascript; charset=utf-8'
          : result.headers.get('Content-Type')
      headers.set('Content-Type', type || 'application/octet-stream')
      return new Response(method === 'HEAD' ? null : result.body, { headers })
    } catch {
      return reject(503)
    }
  },
} satisfies ExportedHandler<Env>
