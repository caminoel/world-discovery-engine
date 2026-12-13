import { editorial } from '../worker/editorial.ts'
import { researchCases } from '../worker/research.ts'
import { curiosityRuns, experienceRuns } from '../worker/runs.ts'
// Synthetic data only. This entry point is never imported by the deployed Worker.
import { notebook } from '../worker/notebook.ts'
export default {
  async fetch(request: Request, env: { DB: D1Database; ASSETS: Fetcher }) {
    const url = new URL(request.url)
    if (url.origin !== 'http://127.0.0.1:8790') return new Response(null, { status: 403 })
    if (url.pathname === '/api/editorial')
      return editorial(request, env.DB, 'fixture', { 'Cache-Control': 'no-store' })
    if (url.pathname === '/api/research')
      return researchCases(request, env.DB, 'fixture', { 'Cache-Control': 'no-store' })
    if (url.pathname === '/api/experience')
      return experienceRuns(request, env.DB, 'fixture', { 'Cache-Control': 'no-store' })
    if (url.pathname === '/api/curiosity')
      return curiosityRuns(request, env.DB, 'fixture', { 'Cache-Control': 'no-store' })
    if (url.pathname === '/api/notebook')
      return notebook(request, env.DB, 'fixture', { 'Cache-Control': 'no-store' })
    if (url.pathname === '/') url.pathname = '/index.html'
    return env.ASSETS.fetch(url)
  },
}
