import benchmark from '../config/benchmark.json' with { type: 'json' }
import scoring from '../config/discovery-scoring.json' with { type: 'json' }
import rules from '../config/editorial-rules.json' with { type: 'json' }
import { findLead } from './catalog.ts'

export const defaults = scoring.engines.curiosity.weights
export type Weights = typeof defaults
export type Factor = keyof Weights
// The manual rating tuple has a fixed order, independent of the JSON key order.
export const factors: Factor[] = [
  'curiosity',
  'connection',
  'surprise',
  'educationalValue',
  'visualPotential',
  'sourceReliability',
]
export const labels: Record<Factor, string> = {
  curiosity: 'ความน่าค้นหา',
  connection: 'การเชื่อมโยง',
  surprise: 'ความเหนือคาด',
  educationalValue: 'สิ่งที่จะได้เรียนรู้',
  visualPotential: 'การเล่าด้วยภาพ',
  sourceReliability: 'ความน่าเชื่อถือของหลักฐาน',
}

type Mark = [number, string]
type Review = [string, Mark, Mark, Mark, Mark, Mark]
// Editorial estimates for the research exercise, never founder reactions or evidence.
const reviews: Record<string, Review> = {
  madagascar: [
    'language',
    [5, 'ปริศนาภาษาชวนให้ย้อนรอยผู้คน'],
    [5, 'โยงเสียงในคำกับเส้นทางข้ามทะเล'],
    [5, 'เริ่มจากคำใกล้ตัวแล้วข้ามมหาสมุทร'],
    [5, 'ฝึกแยกคำยืมจากแบบแผนเสียง'],
    [5, 'เทียบตารางคำกับตำแหน่งบนแผนที่ได้'],
  ],
  tambora: [
    'eruption',
    [5, 'ตามหาผลไกลจากปากปล่อง'],
    [5, 'โยงธรณีวิทยากับอากาศและคำถามเรื่องผลผลิต'],
    [4, 'จุดเริ่มเล็กบนแผนที่อาจมีผลไกล'],
    [5, 'ฝึกตรวจลำดับเวลาก่อนสรุปเหตุ'],
    [4, 'ต้องประสานกราฟหลายช่วงเวลากับภาพปากปล่อง'],
  ],
  potosi: [
    'silver',
    [4, 'อยากรู้ว่าโลหะยังบอกที่มาได้ไหม'],
    [5, 'เชื่อมการหลอมกับบัญชีการค้าข้ามเมือง'],
    [5, 'การหลอมอาจทำให้เส้นทางขาดตอน'],
    [4, 'ฝึกตามรอยสินค้าข้ามทะเบียน'],
    [3, 'เอกสารหลายชุดอ่านพร้อมกันยาก'],
  ],
  'wallace-line': [
    'species',
    [5, 'ชวนลองวาดขอบเขตเอง'],
    [4, 'เทียบชีวภูมิศาสตร์กับวิธีสำรวจ'],
    [5, 'เส้นเดียวอาจเปลี่ยนตามกลุ่มสัตว์'],
    [5, 'ชวนตรวจอคติจากพื้นที่เก็บข้อมูล'],
    [5, 'ซ้อนแผนที่รายกลุ่มเพื่อเห็นข้อยกเว้นได้'],
  ],
  'aral-sea': [
    'shore',
    [4, 'ตั้งคำถามกับภาพก่อนและหลัง'],
    [4, 'เชื่อมฤดูกาลกับบัญชีน้ำ'],
    [3, 'ความต่างของเดือนเป็นข้อสังเกตตรงไปตรงมา'],
    [5, 'ฝึกเลือกช่วงเวลาเปรียบเทียบ'],
    [5, 'เรียงภาพเดือนเดียวกันหลายปีได้'],
  ],
  singapore: [
    'ports',
    [4, 'ลองท้าทายคำอธิบายเรื่องทำเล'],
    [5, 'จับคู่ภูมิศาสตร์กับนโยบายและต้นทุน'],
    [3, 'มีปัจจัยทางการค้าอื่นที่พอคาดได้'],
    [5, 'ใช้เมืองคู่เทียบเพื่อทดสอบคำอธิบาย'],
    [3, 'ต้องอ่านตารางต้นทุนควบคู่แผนที่'],
  ],
  samarkand: [
    'motif',
    [5, 'เริ่มจากปริศนาในลวดลาย'],
    [4, 'เทียบเรขาคณิตกับการเดินทางของช่าง'],
    [5, 'ลายซ้ำอาจเกิดขึ้นแยกกันได้'],
    [4, 'ฝึกทดสอบสมมติฐานด้วยรอยเครื่องมือ'],
    [5, 'แสดงขั้นตอนสร้างลายเคียงกันได้'],
  ],
  'suez-canal': [
    'detour',
    [4, 'ชวนหาเรือคู่เปรียบเทียบ'],
    [5, 'ผูกเส้นทางกับเทคโนโลยีเรือและเวลา'],
    [4, 'เรือที่ไม่ผ่านคลองอาจช่วยตอบคำถาม'],
    [5, 'ฝึกใช้กลุ่มเปรียบเทียบ'],
    [4, 'วาดเส้นทางและช่วงหยุดรอแยกกันได้'],
  ],
  andes: [
    'passes',
    [4, 'ชวนเลือกทางก่อนเห็นระดับความสูง'],
    [3, 'โยงระยะทางกับความชันโดยตรง'],
    [4, 'ทางไกลกว่าอาจเร็วกว่า'],
    [4, 'ฝึกอ่านหน้าตัดภูมิประเทศ'],
    [5, 'เทียบความชันสองเส้นทางในกราฟเดียวได้'],
  ],
  patagonia: [
    'seasons',
    [4, 'ถามหาวันที่ไม่มีภาพ'],
    [4, 'โยงข้อมูลเมฆกับการเข้าถึงจุดชมวิว'],
    [5, 'จำนวนภาพอาจเล่าถึงคนมากกว่าท้องฟ้า'],
    [5, 'ฝึกเลือกตัวหารและตรวจอคติ'],
    [4, 'ซ้อนปฏิทินภาพและวันเปิดทางได้'],
  ],
}
export function validWeights(value: unknown): value is Weights {
  if (!value || typeof value !== 'object' || Object.keys(value).length !== factors.length) return false
  const w = value as Weights
  return (
    factors.every((f) => Number.isInteger(w[f]) && w[f] >= 0 && w[f] <= 100) &&
    factors.reduce((sum, f) => sum + w[f], 0) === 100
  )
}
export function score(weights: Weights, ratings: Partial<Weights>) {
  if (!validWeights(weights)) throw new RangeError('Invalid weights')
  let sum = 0
  for (const k of factors) {
    const n = ratings[k]
    if (n === undefined || n === null) return null
    if (!Number.isFinite(n) || n < 0 || n > 5) throw new RangeError('Invalid rating')
    sum += weights[k] * n
  }
  return sum / 5
}
// Redistribute the remaining percentage proportionally using largest remainders.
export function adjust(weights: Weights, key: Factor, n: number): Weights {
  if (!Number.isInteger(n) || n < 0 || n > 100) throw new RangeError('Invalid percentage')
  const base = weights[key] === 100 ? defaults : weights
  const out = { ...weights, [key]: n }
  const remaining = 100 - n,
    total = 100 - base[key]
  const rest = factors.filter((k) => k !== key)
  let left = remaining
  for (const k of rest) {
    out[k] = Math.floor((remaining * base[k]) / total)
    left -= out[k]
  }
  const fraction = (k: Factor) => (remaining * base[k]) % total
  for (const k of rest.sort((a, b) => fraction(b) - fraction(a)).slice(0, left)) out[k]++
  return out
}
export function candidates() {
  return benchmark.seeds.map((seed) => {
    const [id, ...marks] = reviews[seed.id]
    const lead = findLead(id)
    if (!lead || lead.lens !== 'Curiosity' || seed.topic !== lead.place)
      throw new Error('Missing Curiosity lead')
    marks.push([0, 'ยังไม่มีแหล่งข้อมูลที่ผ่านการตรวจสอบ'])
    const ratings = {} as Weights,
      reasons = {} as Record<Factor, string>
    factors.forEach((k, i) => {
      ;[ratings[k], reasons[k]] = marks[i]
    })
    return {
      seed,
      id,
      title: lead.title,
      check: lead.check,
      observation: lead.observation,
      ratings,
      reasons,
    }
  })
}
const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\p{P}]/gu, '')
export function rank(weights: Weights, inputs = candidates()) {
  if (!validWeights(weights)) throw new RangeError('Invalid weights')
  const ids = new Set<string>(),
    titles = new Set<string>()
  const checks = inputs.map(({ id, seed, title }) => {
    const key = normalize(title)
    const duplicate = ids.has(id) || titles.has(key)
    if (!duplicate) {
      ids.add(id)
      titles.add(key)
    }
    return { id, seed: seed.id, key, duplicate }
  })
  const results = inputs
    .filter((_, i) => !checks[i].duplicate)
    .map((input) => ({
      ...input,
      score: score(weights, input.ratings),
      gate: rules.evidenceGate.onFailure,
      blocks: ['คำถามสาธิต', 'ยังไม่มีข้อเท็จจริงที่ยืนยันแล้ว', 'ยังไม่มีการตรวจอิสระจากสองแหล่ง'],
    }))
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return {
    method: 'manual-v1',
    corpusDate: '2026-12-13',
    scoringVersion: scoring.version,
    benchmarkVersion: benchmark.version,
    gateVersion: rules.version,
    weights: { ...weights },
    checks,
    results,
  }
}
export type Run = ReturnType<typeof rank>
export const baseline = rank(defaults)
export type SavedRun = { seq: number; created: string; run: Run }
