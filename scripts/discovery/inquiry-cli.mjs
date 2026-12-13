import { createInterface } from 'node:readline'
import { discover } from './inquiry.mjs'
import { rehearsal } from './rehearsal.mjs'

// Optional JSON-lines bridge for offline review. Nothing on this path can
// supply credentials, choose an endpoint, fetch a URL or write into the reader.
export async function inquiry(action, query, stopped) {
  if (stopped()) throw Error('Trial stopped')
  if (action === 'focus' || action === 'focus-prompts') {
    const { relevant, nominate, compose } = await import('./relevance/pipeline.mjs')
    const { pairs, held } = relevant(query || '', [])
    if (action === 'focus-prompts')
      return JSON.stringify(pairs.length ? [nominate(pairs), ...pairs.map((p) => compose(p, []))] : [])
    return JSON.stringify({ mode: 'editorial', ranked: pairs.map((p) => p.item), held })
  }
  if (action === 'draft' || action === 'focus-draft') {
    const lines = createInterface({ input: process.stdin, terminal: false })
    const stream = lines[Symbol.asyncIterator]()
    try {
      const result = await discover({
        focus: action === 'focus-draft',
        query,
        stopped,
        respond: async (stage, input) => {
          console.log(JSON.stringify({ stage, input }))
          const line = await stream.next()
          if (line.done) throw Error('Missing reply')
          return line.value
        },
      })
      return JSON.stringify({ stage: 'review', ...result })
    } finally {
      lines.close()
    }
  }
  const { cards, held, prompts, mode } = await rehearsal(query, stopped)
  if (action === 'preview') return (await import('./preview.mjs')).preview(cards)
  if (action === 'prompts') return JSON.stringify({ mode, prompts })
  if (action === 'sample') return JSON.stringify({ mode, cards, held })
  return [
    'ตัวอย่างจำลองจากแหล่งสาธารณะ · ไม่เรียกโมเดล · รอตรวจหลักฐาน',
    ...cards.flatMap((c) => [
      '',
      c.place,
      c.title,
      c.clue,
      c.reveal,
      'ตรวจต่อ · ' + c.check,
      ...c.refs.map((r) => r.publisher + ' · ' + r.locator + ' · ' + r.url),
    ]),
    ...(cards.length ? [] : ['ไม่มีคู่หลักฐานใหม่สำหรับคำค้นนี้']),
    'พักไว้ ' + held.length + ' เรื่อง',
  ].join('\n')
}
