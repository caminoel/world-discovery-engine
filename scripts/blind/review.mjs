import { randomInt } from 'node:crypto'
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { briefs } from './briefs.mjs'
import { methods, usage, validQuestion } from './pilot.mjs'

// Authored practice only. No overlap with the three evaluation briefs.
const examples = [
  {
    place: 'ซามัว',
    source: 'https://webspace.science.uu.nl/~gent0113/idl/idl_alaska_samoa.htm',
    locator: 'The Samoa Adjustment of 1892',
    facts: 'ในปี 1892 ซามัวเปลี่ยนการนับวันที่ ทำให้มีวันจันทร์ที่ 4 กรกฎาคมสองครั้งติดต่อกัน มีจดหมายเล่าถึงเหตุการณ์นี้',
    options: [
      'ถ้าคุณเขียนจดหมายจากซามัวในวันจันทร์ที่ 4 กรกฎาคม จะบอกคนรับอย่างไรว่าเป็นวันจันทร์ครั้งไหน?',
      'ทำไมอยู่เกาะเดิมในซามัว แต่ตื่นขึ้นมาแล้วเจอวันจันทร์เดิมอีกครั้ง?',
      'วันที่ 4 กรกฎาคม ปี 1892 ยาวนานแค่ไหนสำหรับคนในซามัว?',
    ],
  },
  {
    place: 'อาบูซิมเบล · อียิปต์',
    source: 'https://www.britannica.com/place/Abu-Simbel',
    locator: 'โครงการย้ายวิหารและการสร้างเนิน',
    facts:
      'เมื่ออ่างเก็บน้ำของเขื่อนอัสวานคุกคามวิหารที่สกัดในหน้าผา ทีมงานแยกวิหารเป็นชิ้น ย้ายขึ้นไปสูงกว่าเดิมกว่า 60 เมตร แล้วสร้างเนินขึ้นมาครอบ',
    options: [
      'ถ้าต้องย้ายวิหารที่แกะจากหน้าผา คุณจะเริ่มตัดตรงไหน?',
      'เนินเขาที่ครอบวิหารโบราณของอาบูซิมเบลอยู่ทุกวันนี้มาจากไหน?',
      'ทำไมวิหารอายุหลายพันปีที่อาบูซิมเบลจึงเก่าแก่กว่าเนินเขาที่ห่อหุ้มมัน?',
    ],
  },
  {
    place: 'คลองปานามา',
    source: 'https://pancanal.com/en/history-of-the-panama-canal/',
    locator: 'How it Works',
    facts:
      'เรือที่ผ่านคลองปานามาเส้นทางดั้งเดิมต้องขึ้นสู่ทะเลสาบกาตุน สูงกว่าระดับทะเลประมาณ 26 เมตร แล้วลงอีกด้าน น้ำไหลผ่านประตูน้ำด้วยแรงโน้มถ่วง',
    options: [
      'ถ้าคุณยืนบนดาดฟ้าเรือกลางคลองปานามา จะรู้ได้อย่างไรว่ากำลังขึ้นที่สูง?',
      'ทำไมเรือข้ามจากมหาสมุทรหนึ่งไปอีกมหาสมุทรหนึ่งถึงต้องไต่ขึ้นไปบนทะเลสาบ?',
      'ระหว่างที่เรือหยุดอยู่ในช่องประตูน้ำ อะไรทำให้เรือทั้งลำค่อย ๆ ลอยสูงขึ้น?',
    ],
  },
]
function shuffle() {
  const a = [0, 1, 2]
  for (let i = 2; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function packet(rows) {
  const demo = rows === null
  const columns = shuffle()
  const order = shuffle().map((shift) => columns.map((_, i) => columns[(i + shift) % 3]))
  if (
    !demo &&
    (!Array.isArray(rows) || rows.length !== 3 || rows.some((r) => !Array.isArray(r) || r.length !== 3))
  )
    throw Error('Incomplete')
  const sources = demo ? examples : briefs
  const scores = demo
    ? ['คนในเหตุการณ์', 'ความลับของสถานที่', 'ช่วงเวลาที่เปลี่ยนไป'].map((name) => ({ name }))
    : methods.map((m, j) => {
        let microUSD = 0
        let skipped = 0
        let invalid = 0
        for (const row of rows) {
          const item = row[j]
          if (usage(m, item).microUSD !== item.microUSD) throw Error()
          microUSD += item.microUSD
          if (item.status === 'skip') skipped++
          else if (item.status === 'invalid') invalid++
          else if (item.status !== 'ok' || !validQuestion(item.question)) throw Error()
        }
        return { name: m.name, microUSD, skipped, invalid }
      })
  const rounds = sources.map(({ place, source, locator, facts }, i) => ({
    place,
    source,
    locator,
    facts,
    options: order[i].map((j) =>
      demo ? sources[i].options[j] : rows[i][j].status === 'ok' ? rows[i][j].question : null,
    ),
  }))
  return { survey: { demo, rounds }, reveal: { order, scores } }
}

export function exportReview(rows) {
  const dir = join('.m11-trial', rows === null ? 'demo' : 'review')
  writeReview(dir, packet(rows), rows === null)
}
export function writeReview(dir, data, demo = false) {
  mkdirSync(dir, { mode: 0o700, recursive: demo })
  for (const file of ['index.html', 'style.css', 'app.js'])
    copyFileSync(join('scripts/blind/ui', file), join(dir, file))
  for (const k of ['survey', 'reveal'])
    writeFileSync(join(dir, k + '.json'), JSON.stringify(data[k]), { mode: 0o600 })
  copyFileSync(
    'node_modules/@fontsource-variable/noto-sans-thai/files/noto-sans-thai-thai-wght-normal.woff2',
    join(dir, 'thai.woff2'),
  )
  console.log('Review ready at ' + dir)
}
