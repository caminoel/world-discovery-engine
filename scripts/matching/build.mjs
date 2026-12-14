// Compile a browser-only adapter for the private development reader, outside the Worker build.
import { build } from 'vite'
const result = await build({
  configFile: false,
  envFile: false,
  logLevel: 'error',
  publicDir: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { write: false, lib: { entry: 'scripts/matching/Bridge.tsx', formats: ['es'], fileName: 'bridge' } },
})
const files = {}
for (const item of [result].flat().flatMap((part) => part.output)) {
  if (item.type === 'chunk' && item.isEntry) files.js = item.code
  else if (item.type === 'asset' && item.fileName.endsWith('.css')) files.css = item.source
  else throw Error('Unexpected bridge asset')
}
if (!files.js || !files.css) throw Error('Incomplete editor')
process.stdout.write(JSON.stringify(files))
