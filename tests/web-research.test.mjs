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

import { seriesPlan, runSeriesOnce, stories } from '../scripts/research/three-stories.mjs'
test('Three unrelated public prompts have isolated histories and one fixed total reserve', async (t) => {
  const parent = mkdtempSync(join(tmpdir(), 'series-'))
  t.after(() => rmSync(parent, { recursive: true, force: true }))
  const { requests, reserveMicroUSD } = seriesPlan()
  assert.equal(reserveMicroUSD, 6384000)
  assert.equal(requests.length, 3)
  const sent = []
  const results = await runSeriesOnce(parent, async (body) => {
    const r = requests[sent.length]
    assert.deepEqual(body, webPlan(stories[r.id]).body)
    assert.equal(Object.values(stories).filter((q) => body.input.includes(q)).length, 1)
    assert.doesNotMatch(body.input, /https?:|@|sample/iu)
    sent.push(r.id)
    const response = mock()
    if (sent.length === 2) response.output[2].content[0].text = 'HOLD'
    return response
  })
  assert.deepEqual(sent, ['crossing', 'ice', 'dust'])
  assert.deepEqual(
    results.map((r) => r.state),
    ['needs-review', 'held', 'needs-review'],
  )
  assert.ok(results.every((r) => r.ready === false))
  await assert.rejects(
    runSeriesOnce(parent, async () => mock()),
    { code: 'EEXIST' },
  )
})
test('Stop on uncertain transport, unknown usage or excess cost and never replay', async (t) => {
  for (const change of [
    () => {
      throw Error('timeout')
    },
    (r) => delete r.usage,
    (r) => (r.usage.input_tokens = 300000),
    (r) => r.output.push(...Array(9).fill(r.output[0])),
  ]) {
    const parent = mkdtempSync(join(tmpdir(), 'series-'))
    t.after(() => rmSync(parent, { recursive: true, force: true }))
    let count = 0
    const run = () =>
      runSeriesOnce(parent, async () => {
        count++
        const r = mock()
        change(r)
        return r
      })
    await run().catch((e) => assert.match(e.message, /timeout|Unknown model/))
    await assert.rejects(run(), { code: 'EEXIST' })
    assert.equal(count, 1)
  }
})

import { compileSeries } from '../scripts/research/series-proof.mjs'
test('Reading collection keeps reviews separate and never embeds raw search results', () => {
  const packet = {}
  for (const story of Object.keys(stories)) {
    const { candidate, checked } = fixture()
    candidate.sources.push('https://example.org/not-for-reader')
    packet[story] = { story, candidate, reviewedDigest: digest(candidate), checked, note: '<editor>' }
  }
  const pages = compileSeries(packet)
  assert.equal(Object.keys(pages).length, 4)
  for (const [i, id] of Object.keys(stories).entries()) {
    const article = pages[id + '.html']
    assert.ok(pages['series.html'].includes('href="' + id + '.html"'))
    assert.ok(article.includes(stories[id]))
    assert.ok(article.includes('href="' + Object.keys(stories)[(i + 1) % 3] + '.html"'))
    assert.doesNotMatch(article, /not-for-reader|<editor>|quarantine|api\.openai/)
    assert.match(article, /&lt;editor&gt;/)
  }
  assert.throws(() => compileSeries({ ...packet, ice: packet.dust }))
  packet.ice.candidate.text += 'changed'
  assert.throws(() => compileSeries(packet), /draft changed/)
})
