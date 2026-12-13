import { createHash } from 'node:crypto'
import { extract } from './fieldwork.mjs'
import { compile } from './compile.mjs'
import { atlas } from '../deep/atlas.mjs'

// A proposed one-call experiment. No token, transport, model output or reader data.
const limit = 8192
const names = [
  'กรีนแลนด์ (Greenland)',
  'แอฟริกา (Africa)',
  'เมอร์เคเตอร์ (Mercator projection)',
  'เกราร์ดุส เมอร์เคเตอร์ (Gerardus Mercator)',
  'อิลูลิสแซตไอซ์ฟยอร์ด (Ilulissat Icefjord)',
  'เซอร์เมก คูยัลเลก (Sermeq Kujalleq)',
]
const references = [[1, 2, 3], [3, 4, 5], [8]]
function requireMatch(ok, reason) {
  if (!ok) throw Error('Hold draft: ' + reason)
}
function ledger() {
  const { batch, ratio } = extract()
  const { report } = compile(batch, atlas)
  requireMatch(
    report.rows.every(
      (r) => ['single', 'compare'].includes(r.result) && r.comparisons.every((c) => c.fromSection),
    ),
    'inspect sources',
  )
  return { batch, ratio }
}

export function proposal() {
  const { batch, ratio } = ledger()
  const notes = batch.notes.map((n) => [n.source, n.locator, n.summary, n.value])
  notes.push([
    3,
    'Distortion',
    'การฉายแบบเมอร์เคเตอร์ขยายพื้นที่มากขึ้นเมื่อเข้าใกล้ขั้วโลก กรีนแลนด์อยู่ไกลเส้นศูนย์สูตรกว่าแอฟริกา',
  ])
  const input = [
    'ใช้บันทึกสาธารณะต่อไปนี้เท่านั้น ตัวเลขหน้าแต่ละบันทึกคือรหัสเอกสาร',
    JSON.stringify(notes),
    'เขียนสารคดีสั้นภาษาไทยสามย่อหน้าสำหรับคนชอบภูมิศาสตร์และประวัติศาสตร์ ให้เปิดด้วยสิ่งใกล้ตัว เล่าให้เห็นภาพ ส่งคำถามจากย่อหน้าหนึ่งไปอีกย่อหน้า ปิดด้วยภาพจำ ห้ามแต่งเหตุการณ์หรืออ้างประสบการณ์ส่วนตัว',
    'เรื่อง ' + atlas.title,
    '1. ชวนทายขนาดบนกระดาษ อธิบายการขยายใกล้ขั้วโลกและเปรียบเทียบพื้นที่จริง ใช้คำว่า “ประมาณ ' +
      Math.round(ratio) +
      ' เท่า”',
    '2. พาย้อนถึงคนทำแผนที่และปีที่เสนอ อธิบายการเดินเรือทิศคงที่ ระวังเรื่องเส้นทางสั้นที่สุด',
    '3. กลับไปหาเกาะ เจาะถึงฟยอร์ดและชื่อธารน้ำแข็ง',
    'ใช้ชื่อเหล่านี้ครบ ใส่วงเล็บอังกฤษครั้งแรกในเนื้อเรื่องเท่านั้น ' + names.join(' / '),
    'ใช้ตัวเลขในเรื่องเฉพาะอัตราส่วนและปี ห้ามแทรกเชิงอรรถ รหัส หรือลิงก์ในเนื้อเรื่อง',
    'ส่ง JSON เท่านั้น {"facts":{"greenlandKm2":จำนวนเต็ม,"africaKm2":จำนวนเต็ม,"year":ปี ค.ศ.,"glacier":"ชื่ออังกฤษ"},"paragraphs":[{"text":"ย่อหน้า","sources":[รหัสเอกสาร]}]}',
    'จับคู่แหล่งข้อมูลเรียงตามย่อหน้า ' + JSON.stringify(references) + ' ถ้าข้อมูลขัดกันหรือไม่พอให้ส่ง {}',
  ].join('\n')
  requireMatch(Buffer.byteLength(input) + 1024 <= limit, 'input budget')
  const body = {
    model: 'gpt-6.3-astra',
    reasoning: { effort: 'high' },
    input,
    max_output_tokens: limit,
    stream: false,
    store: false,
    service_tier: 'default',
    text: { format: { type: 'json_object' } },
  }
  return {
    body,
    plan: {
      calls: 1,
      inputBytes: Buffer.byteLength(input),
      standardMicroUSD: limit * (8 + 40),
      reserveMicroUSD: limit * (20 + 40),
      fingerprint: createHash('sha256').update(JSON.stringify(body)).digest('hex'),
    },
  }
}

const exact = (obj, keys) =>
  obj && Object.keys(obj).length === keys.length && keys.every((k) => Object.hasOwn(obj, k))
// Structural and numerical screening only. Never imports a draft into the reader.
export function inspect(candidate) {
  const { batch, ratio } = ledger()
  requireMatch(exact(candidate, ['facts', 'paragraphs']), 'shape')
  const { facts, paragraphs } = candidate
  const value = (topic) => batch.notes.find((n) => n.topic === topic).value
  requireMatch(
    exact(facts, ['greenlandKm2', 'africaKm2', 'year', 'glacier']) &&
      facts.greenlandKm2 === parseInt(value('island'), 10) &&
      facts.africaKm2 === parseInt(value('africa'), 10) &&
      facts.year === Number(value('year')) &&
      facts.glacier === value('glacier'),
    'extraction',
  )
  requireMatch(Array.isArray(paragraphs) && paragraphs.length === 3, 'paragraphs')
  const amounts = [[String(Math.round(ratio))], [value('year')], []]
  for (const [i, p] of paragraphs.entries()) {
    requireMatch(
      exact(p, ['text', 'sources']) && JSON.stringify(p.sources) === JSON.stringify(references[i]),
      'sources',
    )
    requireMatch(
      typeof p.text === 'string' &&
        p.text.length >= 70 &&
        p.text.length <= 1200 &&
        /[ก-ฮ]/u.test(p.text) &&
        !/[<>\p{C}]|https?:/iu.test(p.text),
      'prose',
    )
    requireMatch(
      JSON.stringify(p.text.match(/\p{N}+(?:[.,]\p{N}+)*/gu) ?? []) === JSON.stringify(amounts[i]),
      'numbers',
    )
  }
  requireMatch(paragraphs[0].text.includes('ประมาณ ' + Math.round(ratio) + ' เท่า'), 'ratio')
  const text = paragraphs.map((p) => p.text).join('\n')
  for (const pair of names) {
    const [thai, english] = pair.split(' (')
    requireMatch(
      text.includes(pair) &&
        text.indexOf(thai) === text.indexOf(pair) &&
        text.split('(' + english).length === 2,
      'names',
    )
  }
  return { status: 'needs-editor', ready: false }
}
