import { api } from './service.mjs'

// The builder supplies an explicit asset allowlist and public topic metadata.
export function reader(files, library) {
  return {
    async fetch(req, env) {
      const path = new URL(req.url).pathname
      if (path.startsWith('/api/')) return api(req, env.DB, library)
      const route = path === '/' ? '/index.html' : path
      if (!['HEAD', 'GET'].includes(req.method) || !Object.hasOwn(files, route))
        return new Response('Not found', { status: 404 })
      const [type, bytes] = files[route]
      return new Response(
        req.method === 'HEAD' ? null : Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0)),
        {
          headers: {
            'Content-Type': type,
            'Referrer-Policy': 'no-referrer',
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'private, no-store',
            'X-Robots-Tag': 'noindex, nofollow',
            'Content-Security-Policy':
              "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
          },
        },
      )
    },
  }
}
