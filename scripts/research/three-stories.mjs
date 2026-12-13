import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { digest, webPlan, screenWeb } from './web-trial.mjs'

export const stories = Object.freeze({
  crossing: 'ทำไมขับรถข้ามสะพานจากหนองคายไปเวียงจันทน์ ถึงต้องสลับจากชิดซ้ายเป็นชิดขวา?',
  ice: 'ก่อนมีตู้เย็น เขาขนน้ำแข็งจากอเมริกาไปขายถึงอินเดียได้อย่างไรโดยไม่ละลายหมด?',
  dust: 'ฝุ่นจากทะเลทรายซาฮาราข้ามมหาสมุทรไปเลี้ยงป่าแอมะซอนได้จริงแค่ไหน?',
})

export function seriesPlan() {
  const requests = Object.entries(stories).map(([id, question]) => ({ id, ...webPlan(question) }))
  return {
    requests,
    fingerprint: digest(requests),
    reserveMicroUSD: requests.reduce((sum, r) => sum + r.plan.reserveMicroUSD, 0),
  }
}

const reviewed = 'cab266507c0e9dd40eb167700edde257b57feb1e0ef8ae6177bff173a4092d53'

// Transport is supplied separately. A partial batch permanently consumes this reservation.
export async function runSeriesOnce(parent, respond) {
  const { requests, fingerprint, reserveMicroUSD } = seriesPlan()
  if (fingerprint !== reviewed || reserveMicroUSD > 6400000) throw Error('Review changed experiment')
  const dir = join(parent, 'series-01')
  mkdirSync(dir, { mode: 0o700 })
  const save = (name, data) =>
    writeFileSync(join(dir, name + '.json'), JSON.stringify(data), { mode: 0o600, flag: 'wx' })
  save('reserved', { fingerprint, reserveMicroUSD })
  let spent = 0
  const results = []
  for (const { id, body, plan } of requests) {
    if (spent + plan.reserveMicroUSD > 6400000) break
    save(id + '-started', plan)
    const { record, candidate } = screenWeb(await respond(body))
    save(id + '-usage', record)
    spent += record.allCallsMicroUSD
    const entry = { id, ...record, state: 'held' }
    results.push(entry)
    if (
      record.input > plan.inputAllowance ||
      record.generated > body.max_output_tokens ||
      record.tools > body.max_tool_calls ||
      record.allCallsMicroUSD > plan.reserveMicroUSD
    )
      break
    if (!candidate) continue
    if (/sk-[a-z0-9_-]{12,}/i.test(JSON.stringify(candidate))) break
    save(id + '-quarantine', candidate)
    entry.state = 'needs-review'
    entry.citations = candidate.cited.length
  }
  return results
}
