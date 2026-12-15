import { workspace } from './workspace.mjs'
import { transfer } from './transfer.mjs'
import { api } from './service.mjs'

// The builder supplies an explicit asset allowlist and public topic metadata.
export function reader(files, library, articles) {
  return {
    async fetch(req, env) {
      const path = new URL(req.url).pathname
      if (path.startsWith('/api/')) {
        if (typeof __COPY_WINDOW__ !== 'undefined' && __COPY_WINDOW__) {
          if (path === '/api/initial-copy') return transfer(req, env)
          if (
            [
              '/api/notebook',
              '/api/research',
              '/api/curiosity',
              '/api/experience',
              '/api/editorial',
              '/api/collection',
            ].includes(path)
          )
            return new Response(null, { status: 503 })
        }
        return (await workspace(req, env, path)) ?? api(req, env.DB, library, new Date(), articles)
      }
      if (path === '/deep/' || path === '/deep/angles.html')
        return Response.redirect(new URL(path === '/deep/' ? '/library.html' : '/angles.html', req.url), 302)
      const route = path === '/' ? '/index.html' : path
      if (!['HEAD', 'GET'].includes(req.method) || !Object.hasOwn(files, route))
        return new Response('Not found', { status: 404 })
      const [type, bytes] = files[route]
      return new Response(req.method === 'HEAD' ? null : decode(bytes), {
        headers: {
          'Content-Type': type,
          'Referrer-Policy': 'no-referrer',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'private, no-store',
          'X-Robots-Tag': 'noindex, nofollow',
          'Content-Security-Policy':
            "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        },
      })
    },
  }
}

function decode(bytes) {
  const data = atob(bytes)
  const output = new Uint8Array(data.length)
  for (let i = 0; i < data.length; i++) output[i] = data.charCodeAt(i)
  return output
}
