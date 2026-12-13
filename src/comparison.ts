import { findLead, type Lead, type Place } from './catalog.ts'
import { bound, pins, project, type Point } from './geo.ts'

export const months = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
]
export const solarSource = 'https://gml.noaa.gov/grad/solcalc/solareqns.PDF'
const radians = Math.PI / 180
// Midday on the 15th of each month, non-leap year. NOAA General Solar Position
// Calculations pp. 1–2. The two hour angles differ by 2H, at four minutes per degree.
export function daylight(lat: number, month: number) {
  if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isInteger(month) || month < 1 || month > 12)
    throw new RangeError('Invalid latitude or month')
  const day = [15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349][month - 1]
  const g = (2 * Math.PI * (day - 1)) / 365
  const d =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g)
  const phi = lat * radians
  const cosH = (Math.cos(90.833 * radians) - Math.sin(phi) * Math.sin(d)) / (Math.cos(phi) * Math.cos(d))
  return Math.round((8 * Math.acos(Math.min(1, Math.max(-1, cosH)))) / radians)
}

export function separation(a: Point, b: Point) {
  const h =
    Math.sin(((b.lat - a.lat) * radians) / 2) ** 2 +
    Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin(((b.lon - a.lon) * radians) / 2) ** 2
  // Report only tens of kilometres between representative pins.
  return Math.round((2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)))) / 10) * 10
}

export function pairFor(route: string): [Lead, Lead] | null {
  const parts = route.split('/')
  if (parts.length !== 4 || parts[0] !== 'earth' || parts[1] !== 'compare') return null
  const a = findLead(parts[2]),
    b = findLead(parts[3])
  return a && b && a !== b ? [a, b] : null
}

export const frame = { width: 720, height: 360 }
export function pinView(left: Place, right: Place, overview: boolean) {
  const a = pins[left],
    b = pins[right]
  // At two pixels per degree, leave 84 px horizontally and 64 px vertically for labels.
  const zoom = overview
    ? 1
    : left === right
      ? 4
      : Math.min(24, 276 / Math.abs(a.lon - b.lon), 116 / Math.abs(a.lat - b.lat))
  const camera = bound({ lon: (a.lon + b.lon) / 2, lat: (a.lat + b.lat) / 2, zoom }, frame)
  const first = project(a, camera, frame)
  const second = project(b, camera, frame)
  const corner = project({ lon: -180, lat: 90 }, camera, frame)
  return {
    first,
    second,
    corner,
    zoom: camera.zoom,
    group: Math.hypot(first.x - second.x, first.y - second.y) < 66,
  }
}

// Proposed research scope for each question. No historical date is inferred from the map.
export const scope: Record<string, [string, string]> = {
  language: ['ชุมชนผู้พูดข้ามเกาะ', 'เทียบหลักฐานคำจากหลายช่วงเวลา แยกยุคที่บันทึกออกจากยุคที่สันนิษฐานว่ามีการย้ายถิ่น'],
  migration: ['เส้นทางข้ามมหาสมุทร', 'จัดลำดับอายุหลักฐานการตั้งถิ่นฐานและเอกสารภาษา ตรวจช่วงที่อาจทับซ้อนกัน'],
  trees: ['แนวต้นไม้ที่สังเกต', 'บันทึกซ้ำทุกช่วงก่อนและหลังดวงอาทิตย์ตกจากจุดเดิม'],
  eruption: ['ภูเขาไฟและพื้นที่ปลายทาง', 'หาอุณหภูมิหลายปีก่อนและหลังการปะทุ โดยแยกฤดูของแต่ละซีกโลก'],
  harvest: ['แหล่งเพาะปลูกและตลาดที่ต้องระบุเพิ่ม', 'เทียบปีเพาะปลูกกับปีเก็บเกี่ยวและช่วงสงคราม หมุดภูเขาไฟแทนตลาดไม่ได้'],
  ridge: ['แนวสันเขาและจุดสังเกตที่ต้องตรวจ', 'ตรวจวันที่ของข้อมูลสภาพเส้นทางและข้อจำกัดการเข้าถึงทุกครั้ง'],
  light: ['ยอดเขาและขอบฟ้าจากจุดถ่าย', 'เทียบภาพแสงแรกเวลาใกล้กันหลายเดือนโดยควบคุมจุดถ่าย'],
  lake: ['ผิวน้ำและบริเวณรับน้ำ', 'เทียบสภาพแสงในวันเดียวกันก่อนติดตามสีข้ามฤดู'],
  seasons: ['จุดถ่ายภาพบนภูเขา', 'นับวันที่มีและไม่มีภาพแยกตามเดือนหลายปี'],
  silver: ['เหมือง โรงกษาปณ์ และตลาด', 'ตรวจช่วงเวลาของบัญชีการผลิตกับรุ่นเหรียญและหลักฐานการหลอม'],
  mint: ['ผิวเหรียญแต่ละชิ้น', 'แยกช่วงผลิตออกจากช่วงที่เหรียญถูกใช้และสึกหรอ'],
  species: ['หลายเกาะและพื้นที่เก็บตัวอย่าง', 'แยกปีและฤดูที่สำรวจแต่ละกลุ่มสัตว์ก่อนเทียบขอบเขต'],
  birdsong: ['จุดฟังเสียงบนเกาะที่ต้องระบุเพิ่ม', 'จับคู่ช่วงเวลาหลังฟ้าสางและฤดูสำรวจด้วยระยะเวลาฟังเท่ากัน'],
  shore: ['แนวขอบน้ำในแต่ละภาพ', 'เทียบภาพเดือนเดียวกันหลายปีก่อนสรุปแนวโน้มระยะยาว'],
  waterline: ['จุดถ่ายภาพและขอบน้ำที่เห็น', 'ตรวจวันและฤดูของภาพเก่าก่อนเทียบกับภาพจากจุดเดิม'],
  ports: ['เครือข่ายเมืองท่า', 'เทียบปริมาณเรือและบทบาทเมืองในช่วงปีที่มีข้อมูลตรงกัน'],
  harbour: ['แนวฝั่งที่มองเห็นเรือ', 'นับเรือเป็นรายชั่วโมงและทำซ้ำหลายวัน'],
  motif: ['แหล่งผลิตและที่พบลวดลาย', 'เทียบอายุชิ้นงานกับช่วงที่ช่างอาจเดินทาง แยกร่องรอยซ่อมภายหลัง'],
  tile: ['ผิวกระเบื้องและผนังทั้งผืน', 'เทียบหลายระยะในช่วงแสงเดียวกัน แล้วตรวจประวัติการบูรณะ'],
  detour: ['เส้นทางระหว่างท่าเรือ', 'จับคู่เที่ยวเรือก่อนและหลังการเปิดคลองในฤดูใกล้กัน'],
  crossing: ['สองฝั่งและมุมมองจากกลางน้ำ', 'เทียบภาพที่ระบุเวลา ตำแหน่ง และทิศทางในช่วงใกล้กัน'],
  passes: ['เส้นทางผ่านช่องเขา', 'จับคู่บันทึกเวลาเดินทางในฤดูเดียวกันและรวมเวลาหยุด'],
  window: ['แนวทิวทัศน์ตามเส้นทาง', 'เทียบภาพต่อเนื่องที่มีทั้งเวลา ทิศทาง และความเร็วของรถ'],
}
