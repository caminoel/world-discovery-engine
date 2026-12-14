import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import app from '../../dist/personal/dist/server/index.js'
const origin = 'https://owner.test'
const file = readFileSync('dist/personal/dist/server/index.js', 'utf8')
assert(!file.includes('DISCOVERY_TRANSFER_KEY'))
const paths = Object.keys(
  JSON.parse('[' + file.split('export default reader(')[1].trim().slice(0, -1) + ']')[0],
)
for (const path of paths) {
  const resp = await app.fetch(new Request(origin + path), {})
  assert.equal(resp.status, 200, path)
  const content = await resp.text()
  if (path.endsWith('.mjs') || path.endsWith('.js')) {
    const syntax = spawnSync('node', ['--check', '--input-type=module'], { input: content })
    assert.equal(syntax.status, 0, syntax.stderr.toString())
  }
  if (path.endsWith('.html') || path === '/explore') {
    for (const [, url] of content.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const { origin: host, pathname } = new URL(url, origin + path)
      if (host === origin && pathname !== '/') assert(paths.includes(pathname), path + ':' + pathname)
    }
    if (path === '/explore') assert(content.includes('data-unified'))
    else assert(content.includes('/menu.mjs'))
  }
}
console.log(paths.length, 'verified, scripts and HTML links OK')
