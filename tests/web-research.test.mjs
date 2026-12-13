import { digest } from '../scripts/research/web-trial.mjs'
import { webProof } from '../scripts/research/web-proof.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { webPlan, screenWeb, runWebOnce } from '../scripts/research/web-trial.mjs'

function mock() {
  const url = 'https://example.org/first'
  return {
    status: 'completed',
    model: 'gpt-6.3-astra',
    usage: { input_tokens: 20000, output_tokens: 4000 },
    output: [
      {
        type: 'web_search_call',
        status: 'completed',
        action: { type: 'search', sources: [{ type: 'url', url }] },
      },
      { type: 'web_search_call', status: 'completed', action: { type: 'open_page', url } },
      {
        type: 'message',
        role: 'assistant',
        content: [
          {
            type: 'output_text',
            text: 'sample [1]',
            annotations: [{ type: 'url_citation', url, title: 'Test', start_index: 7, end_index: 10 }],
          },
        ],
      },
    ],
  }
}
test('A fixed public question requires search, contains no supplied answers and fits the reviewed estimate', () => {
  const { body, plan } = webPlan()
  assert.equal(plan.requests, 1)
  assert.equal(plan.reserveMicroUSD, 2128000)
  assert.deepEqual(body.tools, [{ type: 'web_search', search_context_size: 'medium' }])
  assert.equal(body.tool_choice, 'required')
  assert.equal(body.max_tool_calls, 8)
  assert.equal(body.store, false)
  assert.ok(!body.previous_response_id)
  assert.doesNotMatch(body.input, /https?:|@|1569|14 เท่า|เมอร์เคเตอร์|Mercator|Ilulissat|2166086|30365000/iu)
})
test('The search trace distinguishes search and open actions and retains no approval', () => {
  const { record, candidate } = screenWeb(mock())
  assert.equal(record.searches, 1)
  assert.equal(record.tools, 2)
  assert.equal(record.estimateMicroUSD, 330000)
  assert.equal(record.allCallsMicroUSD, 340000)
  assert.equal(record.ready, false)
  assert.deepEqual(candidate.sources, ['https://example.org/first'])
  assert.equal(candidate.cited[0].title, 'Test')
  for (const change of [
    (r) => r.output.shift(),
    (r) => (r.status = 'incomplete'),
    (r) => (r.output[0].status = 'failed'),
    (r) => (r.output[2].content[0].text = 'HOLD'),
    (r) => (r.usage.input_tokens = 200000),
    (r) => (r.usage.output_tokens = 16500),
    (r) => r.output.push(...Array(7).fill(r.output[0])),
  ]) {
    const r = mock()
    change(r)
    assert.equal(screenWeb(r).candidate, undefined)
  }
  assert.throws(() => screenWeb({ ...mock(), model: 'different' }))
})
test('Private reservation survives a dropped connection and excludes simultaneous submissions', async (t) => {
  const parent = mkdtempSync(join(tmpdir(), 'web-reading-'))
  t.after(() => rmSync(parent, { recursive: true, force: true }))
  let attempts = 0
  const send = async (body) => {
    attempts++
    assert.deepEqual(body, webPlan().body)
    await assert.rejects(runWebOnce(parent, send), { code: 'EEXIST' })
    throw Error('dropped')
  }
  await assert.rejects(runWebOnce(parent, send), /dropped/)
  await assert.rejects(runWebOnce(parent, send), { code: 'EEXIST' })
  assert.equal(attempts, 1)
  assert.deepEqual(JSON.parse(readFileSync(join(parent, 'atlas-web-01', 'reserved.json'))), webPlan().plan)
})

function fixture() {
  let text = 'เปิดเรื่อง (Introduction)\n\n'
  const cited = [],
    checked = []
  for (let i = 1; i <= 4; i++) {
    const url = 'https://example' + i + '.org/document'
    checked.push({ url, title: 'Source ' + i })
    text += '## ตอนที่ ' + i + '\n\nย่อหน้าแรก\n\nย่อหน้าที่สอง '
    const marker = '[Source ' + i + '](' + url + ')'
    cited.push({ url, start_index: text.length, end_index: text.length + marker.length })
    text += marker + '\n\n'
  }
  return { candidate: { text, cited, sources: checked.map((r) => r.url) }, checked }
}
test('Static four-chapter proof requires pinned editorial review and displays clickable sources in context', () => {
  const { candidate, checked } = fixture()
  const html = webProof(candidate, digest(candidate), checked)
  assert.equal((html.match(/class="ref"/g) ?? []).length, 4)
  assert.equal((html.match(/class="chapter"/g) ?? []).length, 4)
  assert.match(html, /target="_blank" rel="noopener noreferrer"/u)
  assert.match(html, /lang="en">Introduction/)
  assert.throws(() => webProof(candidate, 'stale', checked))
  assert.throws(() => webProof(candidate, digest(candidate), checked.slice(1)))
  for (const edit of [
    (c) => (c.cited[0].url = 'javascript:alert(1)'),
    (c) => (c.cited[0].end_index += 10),
    (c) => (c.cited[0].start_index = 0),
    (c) => (c.cited[0].url = 'https://user:pwd@example.org/'),
    (c) => (c.text += '<script>'),
    (c) => (c.text += '## อีกบท'),
    (c) => (c.text += 'https://example.com'),
  ]) {
    const c = structuredClone(candidate)
    edit(c)
    assert.throws(() => webProof(c, digest(c), checked))
  }
})
