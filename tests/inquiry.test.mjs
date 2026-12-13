import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { retrieve, searchPrompt, discover, assess } from '../scripts/discovery/inquiry.mjs'
import { rehearsal } from '../scripts/discovery/rehearsal.mjs'
import { preview } from '../scripts/discovery/preview.mjs'
import { sources } from '../scripts/discovery/evidence.mjs'

const byId = (id) => retrieve().pairs.find((p) => p.detail.id === id)
const search = (ids) => JSON.stringify({ choose: ids })
const write = (question, evidence = ['island', 'shore']) => JSON.stringify({ question, evidence })
const q = 'เกาะเดจิมะหายไปไหน ทั้งที่เรายังเดินไปถึงที่เดิมได้?'

test('Search matches Thai notes locally, separates publishers, excludes prior topics and private input', async () => {
  const result = retrieve('เกาะ เดจิมะ')
  assert.deepEqual(
    result.pairs.map((p) => p.detail.id),
    ['shore'],
  )
  assert.equal(retrieve('อยุธยา').held[0].reason, 'covered')
  assert.equal(retrieve('เดินป่าบนดวงจันทร์').pairs.length, 0)
  const history = [{ topic: 'dejima-shore', title: 'TEST-PRIVATE' }]
  const prior = retrieve('', history)
  assert.ok(prior.held.some((p) => p.topic === 'dejima-shore'))
  assert.doesNotMatch(searchPrompt(prior.pairs), /TEST-PRIVATE|https?:|อัมสเตอร์ดัม/)
  for (const { seed, detail } of prior.pairs) {
    assert.equal(seed.topic, detail.topic)
    assert.notEqual(sources[seed.source][0], sources[detail.source][0])
  }
  assert.equal(sources.city[0], sources.move[0])
  const plans = retrieve('การฟื้นฟู')
  assert.equal(plans.held[0].reason, 'missing_evidence')
  assert.equal(plans.pairs.length, 0)
  assert.deepEqual(
    retrieve('แท่นบูชา').pairs.map((p) => p.detail.id),
    ['altar'],
  )
  assert.ok(
    Object.values(sources).every(
      ([origin, label, url, where]) => origin && label && new URL(url).protocol === 'https:' && where,
    ),
  )
  assert.deepEqual((await discover({ query: 'เพตรา', respond: () => assert.fail() })).cards, [])
})
test('Rehearsal runs both stages, withholds the answers and stays research-only', async () => {
  const { cards, held, prompts } = await rehearsal()
  assert.deepEqual(
    held.map((p) => p.reason),
    ['missing_evidence', ...Array(3).fill('covered')],
  )
  assert.equal(new Set(cards.map((c) => c.angle)).size, 3)
  assert.equal(prompts.length, 4)
  for (const card of cards) {
    assert.ok(card.gate === 'research_only' && card.score === null && card.refs.length === 2 && card.check)
    assert.equal(
      prompts.some((p) => p.input.includes(card.title)),
      false,
    )
    assert.ok(card.title.length <= 100)
  }
  assert.equal((await discover({ history: cards, respond: () => assert.fail() })).cards.length, 0)
})
test('Model can select a different angle. Unrelated facts and unsupported signals never reach the writer', async () => {
  let calls = 0
  const report = await discover({
    respond(stage, input) {
      calls++
      if (stage === 'search') return search(['center', 'altar', 'arrival'])
      assert.match(input, /คิรูนา/)
      assert.doesNotMatch(input, /นางาซากิ|สะพานลอนดอน|https:/)
      return write('ตอนย้ายโบสถ์คิรูนา เมืองมีศูนย์กลางใหม่แล้วหรือยัง?', ['church', 'center'])
    },
  })
  assert.equal(calls, 2)
  assert.equal(report.cards.length, 1)
  assert.equal(report.held.filter((h) => h.reason === 'repeat_angle').length, 2)
})
test('No forged IDs, retries or continuation after stop', async () => {
  for (const ids of [
    ['__proto__'],
    ['shore', 'shore'],
    ['altar', 'center', 'arrival', 'shore'],
    ['pool'],
    ['https://example.org'],
  ]) {
    let n = 0
    await assert.rejects(
      discover({
        respond: () => {
          n++
          return search(ids)
        },
      }),
      /Invalid search/,
    )
    assert.equal(n, 1)
  }
  let calls = 0
  await assert.rejects(
    discover({
      stopped: () => calls > 0,
      respond: () => {
        calls++
        return search(['shore'])
      },
    }),
    /stopped/,
  )
  assert.equal(calls, 1)
  const rejected = await discover({ respond: (stage) => (stage === 'search' ? search(['shore']) : 'SKIP') })
  assert.equal(rejected.cards.length, 0)
  assert.equal(rejected.held.at(-1).reason, 'skipped')
})
test('Question guard rejects generic, code-heavy, spoiled, wrong-source and recycled output', () => {
  const pair = byId('shore')
  for (const [text, reason] of [
    [write(q, ['shore', 'island']), 'citation'],
    [write(q, ['island', 'arrival']), 'citation'],
    [write('ใครจะคิดว่าเดจิมะเคยเป็นเกาะ?'), 'generic'],
    [write('เกาะเดจิมะถูกถมทะเลเมื่อไหร่?'), 'spoiler'],
    [write('เกาะเดจิมะ A84 หายไปไหน?'), 'format'],
    [write(q + q), 'format'],
    [write('ชีวิตผู้คนในอดีตเป็นอย่างไร?'), 'missing_clue'],
    [write('เกาะเดจิมะปี ๑๘๐๐ หน้าตาแบบไหน?'), 'format'],
    ['<script>alert(1)</script>', 'format'],
    [JSON.stringify({ question: q, evidence: ['island', 'shore'], gate: 'verified' }), 'format'],
  ])
    assert.equal(assess(pair, text).reason, reason)
  assert.equal(assess(pair, write(q), [{ title: 'เกาะเดจิมะในอดีตมีอะไร?' }]).reason, 'repeat')
  assert.equal(assess(pair, write(q)).card.title, q)
})
test('JSON lines accept an offline search choice and a new question without a provider key', (t) => {
  const cli = fileURLToPath(new URL('../scripts/discovery/cli.mjs', import.meta.url))
  const cwd = mkdtempSync(join(tmpdir(), 'discovery-review-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const r = spawnSync(process.execPath, [cli, 'draft', 'นางาซากิ'], {
    cwd,
    env: {},
    encoding: 'utf8',
    input: [search(['shore']), write(q)].join('\n') + '\n',
  })
  assert.equal(r.status, 0, r.stderr)
  const lines = r.stdout
    .trim()
    .split('\n')
    .map((s) => JSON.parse(s))
  assert.deepEqual(
    lines.map((l) => l.stage),
    ['search', 'write', 'review'],
  )
  assert.equal(lines[2].cards[0].title, q)
  const stop = spawnSync(process.execPath, [cli, 'stop'], { cwd, env: {} })
  assert.equal(stop.status, 0)
  const blocked = spawnSync(process.execPath, [cli, 'prompts'], { cwd, env: {}, encoding: 'utf8' })
  assert.equal(blocked.status, 1)
  assert.equal(blocked.stdout, '')
  assert.match(blocked.stderr, /Trial stopped/)
})

test('Preview has distinct clues, locators and no active content or raw prompts', async () => {
  const { cards } = await rehearsal()
  const html = preview(cards)
  assert.equal(html.match(/<article>/g).length, 3)
  assert.equal(html.match(/<details>/g).length, 9)
  assert.equal(html.match(/rel="noreferrer noopener"/g).length, 6)
  assert.doesNotMatch(html, /<script|<iframe|<form|SKIP|TEST-PRIVATE|<img|[a-z]+:javascript/i)
  assert.match(preview([]), /ยังไม่มีเรื่องใหม่/)
})
