import { readFileSync } from 'node:fs'
import { prepare, writingBrief } from './desk.mjs'
import { render } from './reader.mjs'
import { brief as dust, draft as example } from './dust.mjs'

const reviewed = 'f31d938f380c902952f73197d612cc38e39871b33c9a5a31ad4a4e0f35d6b2fa'
const [mode = 'check', ...args] = process.argv.slice(2)
function main() {
  if (mode === 'preview' || mode === 'compare')
    return render(dust, example, reviewed, { dust: true, compare: mode === 'compare' })
  const packet =
    args[0] === '--stdin'
      ? JSON.parse(readFileSync(0, 'utf8'))
      : { brief: dust, draft: example, reviewedKey: reviewed }
  const { brief, draft, reviewedKey } = packet
  if (mode === 'brief') return writingBrief(brief)
  if (mode === 'check') {
    const { key, trace, signals, ready } = prepare(brief, draft)
    return { key, trace, signals, ready }
  }
  if (mode === 'proof' && args[0] === '--stdin') return render(brief, draft, reviewedKey)
  throw Error('Unknown mode')
}
try {
  const output = main()
  process.stdout.write(typeof output === 'string' ? output : JSON.stringify(output, null, 2) + '\n')
} catch (error) {
  // Never echo the supplied packet, even on JSON parsing errors.
  console.error(
    error.message.startsWith('Hold for editing · ') || error.message === 'Recheck changed draft or evidence'
      ? error.message
      : 'Hold for editing · invalid input',
  )
  process.exitCode = 1
}
