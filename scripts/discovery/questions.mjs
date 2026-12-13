import { separation } from '../../src/comparison.ts'
import { leads } from '../../src/catalog.ts'
import { countries } from './sources.mjs'

const norm = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\p{Cf}\s]/gu, '')
const date = (p) => p.at.slice(0, 10)
const point = (p) => date(p) + ' (' + p.lat + '°, ' + p.lon + '°)'
const pct = (x) => x.toFixed(2) + '%'
const iceBase = 'https://eonet.gsfc.nasa.gov/api/v3/events/'
const forestBase = 'https://data.worldbank.org/indicator/AG.LND.FRST.ZS?locations='
// WDI's human-facing data page uses ISO alpha-2 codes.
const iso2 = {
  VNM: 'VN',
  CHL: 'CL',
  CRI: 'CR',
  BTN: 'BT',
  ISL: 'IS',
  NPL: 'NP',
  LKA: 'LK',
  JPN: 'JP',
  MAR: 'MA',
  PRT: 'PT',
  GEO: 'GE',
  IDN: 'ID',
  ETH: 'ET',
  THA: 'TH',
  MNG: 'MN',
  MDG: 'MG',
  KAZ: 'KZ',
  FIN: 'FI',
  IRL: 'IE',
  NZL: 'NZ',
}

function iceOptions(tracks) {
  const options = []
  for (const { id, name, points } of tracks) {
    const pairs = points.slice(1).map((b, i) => {
      const a = points[i]
      return {
        a,
        b,
        days: Math.floor((Date.parse(b.at) - Date.parse(a.at)) / 86400000),
        span: Math.abs(a.lon - b.lon),
        km: separation(a, b),
      }
    })
    const start = points[0],
      end = points.at(-1)
    const add = (angle, lens, strength, a, b, title, check, extra = '') =>
      options.push({
        angle,
        lens,
        strength,
        id,
        entity: name,
        title,
        check,
        observation: point(a) + ' → ' + point(b) + extra,
        locator: id + ' · ' + name,
        url: iceBase + id,
      })
    for (const { a, b, span, days, km } of pairs) {
      if (span > 180 && km >= 10)
        add(
          'seam',
          'Curiosity',
          span,
          a,
          b,
          'ภูเขาน้ำแข็งก้อนเดียวกันอยู่คนละขอบแผนที่ได้อย่างไร ทั้งที่สองจุดห่างกันราว ' + km + ' กม.?',
          'วางจุดเดิมบนแผนที่สองแบบที่ตัดขอบคนละแนว แล้วตรวจภาพดาวเทียมระหว่างวันทั้งสองก่อนสรุปเส้นทาง',
        )
      if (days >= 28 && km >= 10)
        add(
          'gap',
          'Experience',
          days,
          a,
          b,
          'ระหว่างสองจุดที่บันทึกห่างกัน ' + days + ' วัน ภูเขาน้ำแข็งอาจอ้อมไปไกลแค่ไหน?',
          'ค้นภาพวันกลางช่วงจากคลังดาวเทียมอีกแห่ง ทำเครื่องหมายวันที่ขาดภาพ แล้วเทียบกับเส้นตรงที่ใช้เชื่อมสองจุด',
        )
    }
    const direct = separation(start, end)
    const length = pairs.reduce((sum, p) => sum + p.km, 0)
    if (pairs.length >= 4 && direct >= 100 && length > 1.5 * direct)
      add(
        'path',
        'Curiosity',
        length / direct,
        start,
        end,
        'ถ้าลากเส้นตรงจากจุดแรกไปจุดสุดท้าย เราจะพลาดโค้งไหนของภูเขาน้ำแข็งก้อนนี้?',
        'เทียบภาพหลายวันกับตำแหน่งที่บันทึก ตรวจความคลาดเคลื่อนและการแยกตัวของก้อนน้ำแข็ง ระยะรวมเป็นเพียงผลบวกของเส้นเชื่อมจุด',
        ' · ' + points.length + ' จุด · หัวถึงท้ายประมาณ ' + direct + ' กม. รวมช่วงย่อยประมาณ ' + length + ' กม.',
      )
    const latitudes = points.toSorted((a, b) => a.lat - b.lat)
    const low = latitudes[0],
      high = latitudes.at(-1)
    if (high.lat - low.lat >= 3) {
      const [a, b] = [low, high].sort((x, y) => x.at.localeCompare(y.at))
      add(
        'latitude',
        'Experience',
        high.lat - low.lat,
        a,
        b,
        'ถ้ายืนบนภูเขาน้ำแข็งก้อนเดิมตอนเที่ยงสองวันต่างที่กัน เงาของเราจะยาวเท่าเดิมไหม?',
        'เทียบภาพที่มีเวลาถ่ายและมุมดวงอาทิตย์กำกับ ลองคงวันเดียวกันในแบบจำลองเพื่อแยกผลของละติจูด',
      )
    }
  }
  return options
}

function forestOptions(records) {
  const options = []
  for (const { code, a, b, c, updated } of records) {
    const place = countries[code]
    const add = (angle, lens, strength, title, check) =>
      options.push({
        angle,
        lens,
        strength,
        title,
        check,
        id: code,
        entity: code,
        observation: 'ปี 2000 · ' + pct(a) + ' / 2012 · ' + pct(b) + ' / 2024 · ' + pct(c),
        locator: code + ' · AG.LND.FRST.ZS · รุ่น ' + updated,
        url: forestBase + iso2[code],
      })
    if (c - a >= 2)
      add(
        'gain',
        'Curiosity',
        c - a,
        'เมื่อสัดส่วนป่าของ' + place + ' เพิ่มขึ้น เราจะแยกป่าที่ฟื้นเองจากป่าที่คนปลูกได้อย่างไร?',
        'เปิดนิยามของ FAO เทียบแผนที่ป่าปลูกกับป่าธรรมชาติและประวัติการสำรวจ ตรวจพื้นที่ฐานที่ใช้เป็นตัวหารด้วย',
      )
    if (a - c >= 2)
      add(
        'loss',
        'Experience',
        a - c,
        'แม้สัดส่วนป่าของ' + place + ' ลดลง คนที่กลับไปถ่ายรูปตรงจุดเดิมอาจเห็นต้นไม้มากขึ้นได้ไหม?',
        'เทียบภาพมุมเดิมหลายภูมิภาคในฤดูเดียวกัน เลือกทั้งจุดใกล้ถนนและพื้นที่ตัวอย่างนอกแนวถนนจากภาพถ่ายทางอากาศ',
      )
    if ((b - a) * (c - b) < 0 && Math.min(Math.abs(b - a), Math.abs(c - b)) >= 0.25)
      add(
        'turn',
        'Curiosity',
        Math.min(Math.abs(b - a), Math.abs(c - b)),
        'ถ้าดูป่าของ' + place + ' แค่ปี 2000 กับ 2024 เราจะพลาดอะไรที่เห็นในปี 2012?',
        'เปิดอนุกรมรายปีเทียบกับปีที่มีการสำรวจจริง ตรวจช่วงประมาณค่าและการปรับนิยามก่อนระบุปีที่แนวโน้มเปลี่ยน',
      )
    if (Math.abs(a - c) <= 0.5)
      add(
        'stable',
        'Experience',
        1 - Math.abs(a - c),
        'ถ้าสัดส่วนป่าของ' + place + ' สองปีใกล้กันมาก คนที่กลับไปมองหุบเขาเดิมจะเห็นป่าอยู่ตรงเดิมหรือเปล่า?',
        'ซ้อนขอบเขตป่าปี 2000 กับ 2024 บนพื้นที่เดียวกัน ค้นจุดที่มีภาพถ่ายซ้ำและตรวจว่าพื้นที่เพิ่มกับลดหักล้างกันหรือไม่',
      )
  }
  return options
}

// Pick at most one subject per angle and one angle per subject. Hold recurring
// winners instead of cycling through weaker examples on identical refreshes.
export function propose(ice, forest, seen = []) {
  const options = [...iceOptions(ice), ...forestOptions(forest)]
  const ranked = options.sort((a, b) => b.strength - a.strength || a.id.localeCompare(b.id))
  const selected = []
  const angles = ['seam', 'gain', 'gap', 'loss', 'path', 'turn', 'latitude', 'stable']
  for (const angle of angles) {
    const next = ranked.find((p) => p.angle === angle && !selected.some((s) => s.entity === p.entity))
    if (next) selected.push(next)
  }
  const titles = new Set(leads.map((l) => norm(l.title)))
  const fresh = selected.filter(
    (p) =>
      !titles.has(norm(p.title)) &&
      !seen.some((s) => s.id === p.id || s.entity === p.entity || norm(s.title) === norm(p.title)),
  )
  return fresh.map(({ strength, ...p }) => ({ ...p, score: null, gate: 'research_only' }))
}
