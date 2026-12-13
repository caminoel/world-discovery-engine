import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { holdout } from '../scripts/blind/holdout.mjs'
import { methods } from '../scripts/blind/pilot.mjs'
import { briefs, promptFor } from '../scripts/blind/briefs.mjs'
import { retrieve, questionPrompt, searchPrompt } from '../scripts/discovery/inquiry.mjs'
import { compare, estimate, privateStore, shortlist } from '../scripts/blind/round-two.mjs'
import { pairedReview } from '../scripts/blind/paired-review.mjs'

function memory() {
  return { stopped: () => false, reserve() {}, record() {} }
}
const ids = holdout.map((p) => p.detail.id)
function reply(body, text) {
  return {
    model: body.model,
    status: 'completed',
    usage: { input_tokens: 500, output_tokens: 500 },
    output: [
      { type: 'reasoning', text: 'sensitive' },
      { type: 'message', role: 'assistant', content: [{ type: 'output_text', text }] },
    ],
  }
}
function mock(body) {
  const { input } = body
  if (input === searchPrompt(holdout)) return reply(body, JSON.stringify({ choose: ids.slice(0, 3) }))
  for (const p of holdout) {
    if (input === questionPrompt(p)) {
      const question = p.seed.anchor + 'กับ' + p.detail.focus[0] + 'เกี่ยวข้องกันแบบไหน?'
      return reply(body, JSON.stringify({ question, evidence: [p.seed.id, p.detail.id] }))
    }
  }
  return reply(body, 'คำถามสำหรับตรวจรูปแบบในชุดจำลองใช้ได้ไหม?')
}
test('Held out pairs have separate publishers and do not reuse the earlier briefs or rehearsal', () => {
  const places = [...briefs, ...retrieve().pairs.map((p) => p.seed)].map((p) => p.place)
  assert.equal(new Set(holdout.map((p) => p.seed.place)).size, 4)
  for (const { seed, detail } of holdout) {
    assert.ok(!places.includes(seed.place))
    assert.notEqual(new URL(seed.source).hostname, new URL(detail.source).hostname)
    for (const x of [seed, detail]) assert.ok(x.locator && x.source.startsWith('https://'))
  }
  assert.deepEqual(shortlist([[], [], []]), [])
  assert.deepEqual(shortlist([[ids[0], ids[1]], [ids[1]], []]), [holdout[1], holdout[0]])
})
test('Three common ballots and three matched old/new briefs per model, capped before sending', async () => {
  const plan = estimate()
  assert.equal(plan.reservedMicroUSD, 2285776)
  assert.deepEqual(
    plan.costs.map((c) => c.reservedMicroUSD),
    [32976, 450560, 1802240],
  )
  let reserved = false
  const calls = []
  const store = {
    ...memory(),
    reserve(p) {
      assert.deepEqual(p, plan)
      reserved = true
    },
  }
  const run = await compare({
    store,
    respond(body) {
      if (!reserved) throw Error()
      calls.push(body)
      return mock(body)
    },
  })
  assert.equal(calls.length, 21)
  for (const m of methods) {
    const set = calls.filter((c) => c.model === m.id)
    assert.equal(set.length, 7)
    assert.equal(set[0].input, searchPrompt(holdout))
    for (const pair of run.selected) {
      const { seed, detail } = pair
      assert.ok(
        set.some((s) => s.input === promptFor({ place: seed.place, facts: seed.fact + ' ' + detail.fact })),
      )
      assert.ok(set.some((s) => s.input === questionPrompt(pair)))
    }
    for (const c of set) {
      assert.equal(c.store, m === methods[0] ? undefined : false)
      assert.equal(c.reasoning.effort, 'high')
      assert.equal(c.max_output_tokens, 4096)
      assert.doesNotMatch(c.input, /https:|sensitive|ตรวจรูปแบบในชุดจำลอง/)
      assert.ok(!c.tools)
    }
  }
  const { survey, reveal } = pairedReview(run)
  assert.doesNotMatch(JSON.stringify(survey), /gpt|sol\b|astra|model|score|reasoning|sensitive/i)
  assert.equal(reveal.scores.length, 6)
  assert.equal(reveal.selection.length, 3)
  for (const row of reveal.order) assert.equal(new Set(row).size, 6)
  for (let i = 0; i < 6; i++) assert.equal(new Set(reveal.order.map((row) => row.indexOf(i))).size, 3)
  assert.ok(survey.rounds.every((r) => r.options.filter(Boolean).length === 6 && r.refs.length === 2))
  assert.throws(() => pairedReview({ ...run, rows: run.rows.slice(0, -1) }))
})
test('Abstentions, invalid selection and incomplete replies never invent candidates or fill slots', async () => {
  let n = 0
  const run = await compare({
    store: memory(),
    respond(body) {
      const text = ['{"choose":[]}', '{"choose":["bad"]}', '{"choose":["g1","g1"]}'][n++]
      return reply(body, text)
    },
  })
  assert.equal(n, 3)
  assert.deepEqual(
    run.rows.map((r) => r.reason),
    ['skipped', 'selection', 'selection'],
  )
  assert.throws(() => pairedReview(run))
  n = 0
  const single = await compare({
    store: memory(),
    respond(body) {
      if (++n <= 3) return reply(body, '{"choose":["e1"]}')
      if (n === 4) return { ...reply(body, 'secret'), status: 'incomplete' }
      return reply(body, n === 5 ? 'SKIP' : 'secret')
    },
  })
  assert.equal(n, 9)
  assert.equal(single.rows[3].reason, 'incomplete')
  assert.equal(single.rows[4].reason, 'skipped')
  assert.ok(!JSON.stringify(single).includes('secret'))
  assert.deepEqual(pairedReview(single).survey.rounds[0].options, Array(6).fill(null))
})
test('Missing usage, excess usage, wrong model, transport errors and stop do not retry', async () => {
  for (const override of [
    { usage: null },
    { usage: { input_tokens: 8193, output_tokens: 1 } },
    { usage: { input_tokens: 1, output_tokens: 4097 } },
    { model: 'unknown' },
    null,
  ]) {
    let n = 0
    await assert.rejects(
      compare({
        store: memory(),
        respond(body) {
          n++
          if (!override) throw Error('sensitive')
          return { ...mock(body), ...override }
        },
      }),
      /request 1 without retry/,
    )
    assert.equal(n, 1)
  }
  let n = 0
  await assert.rejects(
    compare({
      store: { ...memory(), stopped: () => n > 0 },
      respond(body) {
        n++
        return mock(body)
      },
    }),
    /Stopped/,
  )
  assert.equal(n, 1)
})
test('Exclusive reservation survives failure, cannot replay even across instances', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'round-two-'))
  const db = new DatabaseSync(join(dir, 'rehearsal.sqlite'))
  db.exec('CREATE TABLE control (id,stopped); INSERT INTO control VALUES(1,0)')
  db.close()
  t.after(() => rmSync(dir, { recursive: true }))
  let n = 0
  for (let i = 0; i < 2; i++) {
    await assert.rejects(
      compare({
        store: privateStore(dir),
        respond() {
          n++
          throw Error()
        },
      }),
    )
  }
  assert.equal(n, 1)
  assert.deepEqual(JSON.parse(readFileSync(join(dir, estimate().version, 'plan.json'))), estimate())
})
test('The CLI has no live path and completes with filesystem read access only', () => {
  const run = (action) =>
    spawnSync(
      process.execPath,
      [
        '--permission',
        ...['scripts/blind', 'scripts/discovery', 'src', 'config'].map((d) => '--allow-fs-read=./' + d),
        'scripts/blind/round-cli.mjs',
        action,
      ],
      { encoding: 'utf8' },
    )
  assert.notEqual(run('live').status, 0)
  assert.deepEqual(JSON.parse(run('rehearse').stdout), {
    offline: true,
    simulated: 21,
    rounds: 3,
    requestsSent: 0,
    charged: 0,
  })
})
