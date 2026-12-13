// Side view of the original locks. Units are drawn steps, not surveyed heights.
// The lakes stay level. A single chamber changes while the ship is stationary.
const basins = [
  'ทะเลแคริบเบียน',
  'กาตูน · ห้อง 1',
  'กาตูน · ห้อง 2',
  'กาตูน · ห้อง 3',
  'ทะเลสาบกาตูน',
  'เปโดร มิเกล',
  'ทะเลสาบมิราฟลอเรส',
  'มิราฟลอเรส · ห้อง 1',
  'มิราฟลอเรส · ห้อง 2',
  'มหาสมุทรแปซิฟิก',
]
const initial = [0, 0, 1, 2, 3, 3, 2, 2, 1, 0]
const actions = [
  'เข้าประตูน้ำกาตูน',
  'เติมน้ำยกเรือ',
  'เข้าห้องที่สอง',
  'เติมน้ำยกเรือ',
  'เข้าห้องสุดท้าย',
  'เติมน้ำยกเรือ',
  'ออกสู่ทะเลสาบ',
  'ผ่านช่องเขาไปเปโดร มิเกล',
  'ระบายน้ำลดเรือ',
  'ข้ามทะเลสาบเล็ก',
  'เข้ามิราฟลอเรส',
  'ระบายน้ำลดเรือ',
  'เข้าห้องสุดท้าย',
  'ระบายน้ำลดเรือ',
  'ออกสู่แปซิฟิก',
]

function passage() {
  const levels = [...initial]
  const frames: { position: number; place: string; levels: number[]; level: number; next?: string }[] = []
  for (let position = 0; position < basins.length; position++) {
    const stop = () =>
      frames.push({
        position,
        place: basins[position],
        levels: [...levels],
        level: levels[position],
        next: actions[frames.length],
      })
    stop()
    if ([1, 2, 3, 5, 7, 8].includes(position)) {
      levels[position] = levels[position + 1]
      stop()
    }
  }
  return frames
}
export const trip = passage()
export const chapters = [
  { index: 0, label: 'ออกเรือ' },
  { index: 7, label: 'บนทะเลสาบ' },
  { index: 8, label: 'ขาลง' },
  { index: 15, label: 'ถึงฝั่ง' },
]

export function readFrame(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < trip.length
    ? value
    : 0
}
