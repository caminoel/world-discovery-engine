import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { brief, draft } from '../scripts/research/desk/dust.mjs'
import { writingBrief, readingSignals, prepare } from '../scripts/research/desk/desk.mjs'
import { render } from '../scripts/research/desk/reader.mjs'

test('The writer receives selected notes and instructions only', () => {
  const packet = structuredClone(brief)
  packet.owner = 'private-canary'
  packet.notes[0].editor = 'private-canary'
  const plan = writingBrief(packet)
  const input = JSON.parse(plan.input)
  assert.deepEqual(input.required, brief.required)
  assert.equal(input.format.chapters.length, 4)
  assert.equal(input.notes.length, brief.notes.length)
  assert.doesNotMatch(plan.input, /private-canary|https?:|22,000 ตันต่อปี ตัวเลขชุดนี้/)
  assert.ok(!plan.input.includes(draft.lead.text))
  assert.match(plan.instructions, /ชื่ออังกฤษ/)
})
test('An offline reading proof preserves English names, visible limitations and grouped links', () => {
  const { key, content, signals, trace, ready } = prepare(brief, draft)
  const html = render(brief, draft, key)
  assert.equal(ready, false)
  assert.equal(content.sections.length, 4)
  assert.equal(signals.figures, 1)
  assert.equal(trace.filter((r) => r.kind === 'scope').length, 2)
  assert.equal((html.match(/Sahara Desert/g) ?? []).length, 1)
  assert.equal((html.match(/class="chapter-links"/g) ?? []).length, 4)
  assert.equal((html.match(/class="aside-note"/g) ?? []).length, 1)
  const narrative = html.replace(/<details[^>]*>.*?<\/details>/gs, '')
  assert.match(narrative, /เราจึงยังบอกไม่ได้/)
  assert.doesNotMatch(narrative, /22,000/)
  assert.match(html, /22,000/)
  assert.doesNotMatch(html, /api.openai|dust.html|innerHTML|draft.json/)
})
test('Stale drafts, evidence changes and unsafe content are held', () => {
  const { key } = prepare(brief, draft)
  for (const change of [
    (b, d) => (d.lead.text += 'อีกครั้ง'),
    (b) => (b.notes[0].summary += 'ข้อมูลใหม่'),
    (b) => (b.sources.log.locator = 'ตำแหน่งใหม่'),
    (b) => (b.details[0].body += 'เพิ่มเติม'),
    (b) => (b.names['ป่าแอมะซอน'] = 'Amazon'),
  ]) {
    const [b, d] = structuredClone([brief, draft])
    change(b, d)
    assert.throws(() => render(b, d, key), /Recheck/)
  }
  for (const change of [
    (b, d) => (d.lead.text += ' 1839'),
    (b, d) => (d.lead.text += '\n## แทรก'),
    (b, d) => (d.lead.text += '<script>'),
    (b, d) => (d.lead.facts = []),
    (b, d) => (d.lead.facts = ['unknown']),
    (b) => (b.sources.log.url = 'javascript:alert(1)'),
    (b) => b.notes.push(b.notes[0]),
    (b) => (b.details[0].body += ' 999'),
    (b) => b.required.push('missing'),
    (b, d) => d.chapters.pop(),
  ]) {
    const [b, d] = structuredClone([brief, draft])
    change(b, d)
    assert.throws(() => prepare(b, d))
  }
  assert.throws(() => prepare(brief, 'HOLD'))
})
test('Numerical density is a suggestion and excludes references', () => {
  const lines = '## กรกฎาคม 2000\nปี 1833 เหลือ 100 ตัน [2][4]\nเรื่องเล่า [7]'
  assert.deepEqual(
    readingSignals(lines).flags.map((r) => r.figures),
    [2],
  )
  const d = structuredClone(draft)
  d.chapters[2].paragraphs[3].text += ' ช่วงปี 2007 ถึง 2013'
  assert.equal(prepare(brief, d).signals.flags.length, 1)
})
test('CLI handles arbitrary packets without files, API access or error echoes', () => {
  const run = (mode, input) =>
    spawnSync(
      process.execPath,
      [
        '--permission',
        '--allow-fs-read=./scripts/research',
        '--allow-fs-read=./scripts/deep',
        'scripts/research/desk/cli.mjs',
        mode,
        '--stdin',
      ],
      { input, encoding: 'utf8' },
    )
  const packet = { brief: { ...brief, question: 'ตัวอย่างที่สอง' }, draft }
  const result = run('check', JSON.stringify(packet))
  assert.equal(result.status, 0, result.stderr)
  packet.reviewedKey = JSON.parse(result.stdout).key
  const output = run('proof', JSON.stringify(packet))
  assert.match(output.stdout, /<h1>ตัวอย่างที่สอง<\/h1>/)
  assert.doesNotMatch(output.stdout, /class="wind"/)
  const err = run('check', 'private-canary')
  assert.notEqual(err.status, 0)
  assert.doesNotMatch(err.stderr, /private-canary/)
})
