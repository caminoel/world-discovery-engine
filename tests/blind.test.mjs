import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { briefs, promptFor } from '../scripts/blind/briefs.mjs'
import { runOnce, plan, methods, parse } from '../scripts/blind/pilot.mjs'
import { packet } from '../scripts/blind/review.mjs'
import { trialStore } from '../scripts/blind/store.mjs'
const keys = { account: 'a'.repeat(32), openai: 'sk-' + 'x'.repeat(30), cloudflare: 'y'.repeat(30) }
const question = 'ทำไมเกาะกลางแม่น้ำถึงเป็นเมืองท่าที่ติดต่อกับต่างแดนได้?'
function fake(method, text = question) {
  return {
    model: method.id,
    usage: { input_tokens: 4096, output_tokens: 4096 },
    status: 'completed',
    output: [
      { type: 'reasoning', text: 'discard' },
      { type: 'message', role: 'assistant', content: [{ type: 'output_text', text }] },
    ],
  }
}
function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'blind-'))
  const db = new DatabaseSync(join(dir, 'rehearsal.sqlite'))
  db.exec('CREATE TABLE control (id,stopped); INSERT INTO control VALUES(1,0)')
  t.after(() => {
    db.close()
    rmSync(dir, { recursive: true })
  })
  return { db, store: trialStore(dir), dir }
}
test('Only 9 bounded public Responses calls in one reserved batch, no secrets or reasoning in review', async (t) => {
  const { store, dir } = setup(t)
  let n = 0
  const request = async (url, options) => {
    const j = n % 3,
      i = Math.floor(n / 3)
    const body = JSON.parse(options.body)
    assert.equal(readFileSync(join(dir, plan.version, 'plan.json'), 'utf8'), JSON.stringify(plan))
    assert.equal(options.headers.authorization, 'Bearer ' + (j ? keys.openai : keys.cloudflare))
    assert.equal(
      url,
      j
        ? 'https://api.openai.com/v1/responses'
        : 'https://api.cloudflare.com/client/v4/accounts/' + keys.account + '/ai/v1/responses',
    )
    assert.equal(options.redirect, 'error')
    assert.equal(options.method, 'POST')
    assert.deepEqual(body, {
      model: methods[j].id,
      input: promptFor(briefs[i]),
      max_output_tokens: 4096,
      reasoning: { effort: 'high' },
      stream: false,
      ...(j ? { store: false } : {}),
    })
    n++
    return Response.json(fake(methods[j], i === 1 ? 'SKIP' : i === 2 ? '<script>' : question))
  }
  await runOnce({ ...keys, store, request })
  assert.equal(plan.reservedMicroUSD, 935118)
  assert.equal(n, 9)
  const rows = store.results()
  assert.doesNotMatch(JSON.stringify(rows), /discard|script|xxx|yyy/)
  const { survey, reveal } = packet(rows)
  assert.equal(survey.demo, false)
  assert.doesNotMatch(JSON.stringify(survey), /model|gpt|microUSD|order|Sol|Astra/i)
  assert.ok(reveal.scores.every((v) => v.invalid === 1 && v.skipped === 1))
  assert.deepEqual(survey.rounds[1].options, [null, null, null])
  for (let j = 0; j < 3; j++) {
    assert.equal(new Set(reveal.order[j]).size, 3)
    assert.equal(new Set(reveal.order.map((row) => row[j])).size, 3)
  }
  await assert.rejects(runOnce({ ...keys, store: trialStore(dir), request }))
  assert.equal(n, 9)
  rows[0][1].question = '<b>test</b>'
  assert.throws(() => packet(rows))
})
test('No partial results, fallback, retry, missing credentials or stopped calls', async (t) => {
  const { db, store, dir } = setup(t)
  let n = 0
  const request = async () => {
    n++
    return Response.json({ error: keys.openai }, { status: 403 })
  }
  for (const args of [{ openai: null }, { account: 'x/y' }, { cloudflare: '' }]) {
    await assert.rejects(runOnce({ ...keys, ...args, store, request }))
  }
  db.exec('UPDATE control SET stopped=1')
  await assert.rejects(runOnce({ ...keys, store, request }))
  assert.equal(n, 0)
  db.exec('UPDATE control SET stopped=0')
  await assert.rejects(
    runOnce({ ...keys, store, request }),
    /^Error: Stopped on provider or usage error at request 1; no retry$/,
  )
  await assert.rejects(runOnce({ ...keys, store: trialStore(dir), request }))
  assert.equal(n, 1)
  assert.throws(() => store.results())
  assert.throws(() => packet([]))
  assert.equal(packet(null).survey.demo, true)
})
test('Rechecks stop between requests', async (t) => {
  const { db, store } = setup(t)
  let n = 0
  await assert.rejects(
    runOnce({
      ...keys,
      store,
      request: async () => {
        db.exec('UPDATE control SET stopped=1')
        n++
        return Response.json(fake(methods[0]))
      },
    }),
    /stopped/,
  )
  assert.equal(n, 1)
})
test('Missing usage, oversized charges, wrong model and unsafe questions fail closed', () => {
  const [m] = methods
  for (const change of [
    { usage: null },
    { usage: { input_tokens: 12, output_tokens: 4097 } },
    { model: 'other' },
  ])
    assert.throws(() => parse(m, { ...fake(m), ...change }))
  for (const q of [
    'A84 ' + question,
    question + '\n' + question,
    'ก'.repeat(150) + '?',
    question + ' javascript:',
    'https://example.org/',
    'แอสตรา' + question,
  ])
    assert.equal(parse(m, fake(m, q)).status, 'invalid')
  assert.equal(parse(m, fake(m)).question, question)
})

test('Run with the CLI permission flags and an in-memory provider', async (t) => {
  const { spawnSync } = await import('node:child_process')
  const { dir } = setup(t)
  const child = spawnSync(
    process.execPath,
    [
      '--use-env-proxy',
      '--permission',
      '--allow-fs-read=./scripts/blind',
      '--allow-fs-read=' + dir,
      '--allow-fs-write=' + dir,
      '--input-type=module',
      '-e',
      `
 import {runOnce} from './scripts/blind/pilot.mjs'
 import {trialStore} from './scripts/blind/store.mjs'
 import {packet} from './scripts/blind/review.mjs'
 const store=trialStore(process.argv[1])
 await runOnce({...JSON.parse(process.argv[2]),store,request:async(url,opts)=>Response.json({...JSON.parse(process.argv[3]),model:JSON.parse(opts.body).model})})
 if(packet(store.results()).survey.rounds.flatMap(r=>r.options).filter(Boolean).length!==9)throw Error()
 `,
      dir,
      JSON.stringify(keys),
      JSON.stringify(fake(methods[0])),
    ],
    { encoding: 'utf8' },
  )
  assert.equal(child.status, 0, child.stderr)
})

test('No default network transport or paid CLI entry point after the trial', async (t) => {
  const { store } = setup(t)
  await assert.rejects(runOnce({ ...keys, store }), /Transport not configured/)
  const { spawnSync } = await import('node:child_process')
  const res = spawnSync(process.execPath, ['scripts/blind/cli.mjs', 'run-once'], {
    encoding: 'utf8',
    env: {},
  })
  assert.equal(res.status, 1)
  assert.match(res.stderr, /Review unavailable/)
})
