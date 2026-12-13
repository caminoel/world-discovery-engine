import type { Entry } from './daily'
import { stories, type Story } from './orbit.ts'
import { readings } from './dailyStories.ts'

type MapId = Entry['id']
type PhotoId = Story['id']
export const specials = {
  locks: { title: 'จากทะเลไปทะเล ทำไมเรือต้องไต่ขึ้นไปสูง 26 เมตร?', place: 'ทะเลสาบกาตูน · ปานามา', image: null },
  midnight: { title: 'โทรจากกรุงเทพฯ ไปหาเมื่อวานกับพรุ่งนี้พร้อมกันได้ไหม?', place: 'สองฝั่งเส้นแบ่งวัน', image: null },
  samoa: { title: 'ถ้าวันนี้เป็นวันพฤหัสบดี พรุ่งนี้เป็นวันเสาร์ได้ไหม?', place: 'ซามัว · แปซิฟิกใต้', image: null },
  nile: { title: 'ถ้าวิหารแกะอยู่ในภูเขา จะย้ายหนีน้ำได้อย่างไร?', place: 'อาบูซิมเบล · อียิปต์', image: 'nile-lift' },
  south: { title: 'เสียงอะไรบนเกาะทำให้แช็กเคิลตันรู้ว่าความช่วยเหลืออยู่ใกล้แล้ว?', place: 'เกาะเซาท์จอร์เจีย', image: 'south-ridge' },
} as const
type Special = keyof typeof specials
export type Destination = MapId | PhotoId | Special
export function isSpecial(id: string): id is Special {
  return Object.hasOwn(specials, id)
}
type Turn = readonly [Destination, string]

// Each question invites a comparison. It makes no claim of a common cause.
export const paths = {
  locks: [
    ['d33c', 'ปีที่คลองเปิด เรืออีกลำกำลังมุ่งหน้าไปติดน้ำแข็งที่ไหน?'],
    ['nile', 'ถ้าสร้างทะเลสาบแล้วน้ำกำลังจะท่วมวิหารทั้งหลัง จะย้ายภูเขาหนีน้ำได้ไหม?'],
  ],
  midnight: [
    ['samoa', 'ย้อนกลับไปปี 2011 ทำไมซามัวถึงข้ามวันศุกร์ไปทั้งวัน?'],
    ['panama', 'ถ้าเรือข้ามมหาสมุทรได้โดยไม่ต้องอ้อมทวีป หัวเรือจะหันไปทางไหน?'],
  ],
  samoa: [
    ['b22f', 'ถ้าขยับขอบแผนที่โลกแทนเส้นแบ่งวัน อะไรที่เคยอยู่ไกลกันจะกลับมาอยู่ใกล้กัน?'],
    ['midnight', 'พอซามัวขึ้นปีใหม่ ทำไมเกาะใกล้ ๆ ยังอยู่วันที่ 30 ธันวาคม?'],
  ],
  nile: [
    ['aral', 'ถ้าผันน้ำไปเลี้ยงไร่ฝ้ายแทนที่จะปล่อยให้ไหลลงทะเลสาบ จะเกิดอะไรขึ้น?'],
    ['panama', 'จากเขื่อนที่เปลี่ยนแม่น้ำ ไปดูคลองที่เปลี่ยนเส้นทางเดินเรือข้ามโลก'],
  ],
  south: [
    ['d33c', 'ก่อนลงเรือเล็ก ทั้งคณะติดอยู่กลางทะเลน้ำแข็งได้อย่างไร?'],
    ['prt', 'อีกเกาะหนึ่งในแอตแลนติก คนที่นั่นพาน้ำเลาะหน้าผาไปเลี้ยงเมืองได้อย่างไร?'],
  ],
  d33c: [
    ['south', 'เรือพังไปแล้ว เสียงอะไรบนเกาะไกลออกไปจึงทำให้มีหวัง?'],
    ['panama', 'ปีเดียวกับที่แช็กเคิลตันออกเรือ เส้นทางลัดข้ามสองมหาสมุทรเปิดที่ไหน?'],
  ],
  a85: [
    ['south', 'อีก 141 ปีต่อมา ทำไมชายสามคนบนเกาะเดียวกันจึงเฝ้ารอให้ถึงเจ็ดโมงเช้า?'],
    ['a84', 'เมื่อน้ำแข็งแยกตัวออกไป มีอะไรซ่อนอยู่ที่พื้นทะเล?'],
  ],
  b22f: [
    ['islands', 'คนบนเกาะสองฝั่งช่องแคบมองเห็นกัน แต่อยู่คนละวันได้อย่างไร?'],
    ['a85', 'กัปตันคุกได้ยินเสียงอะไรระหว่างสำรวจชายฝั่งเพื่อทำแผนที่เกาะ?'],
  ],
  a84: [
    ['gulf', 'อะไรดึงดูดหมึกให้ขึ้นมาหาอาหารใต้แสงสีเขียว?'],
    ['mdg', 'ถ้าแยกจากโลกภายนอกด้วยทะเลแทนน้ำแข็ง สัตว์บนเกาะจะต่างออกไปแค่ไหน?'],
  ],
  vnm: [
    ['mekong', 'มองจากเหนือชายแดนไทย–ลาว ทำไมแม่น้ำสายเดิมถึงเปลี่ยนสี?'],
    ['b22f', 'ถ้าย้ายขอบแผนที่ จุดที่อยู่ไกลกันจะกลับมาอยู่ใกล้กันได้ไหม?'],
  ],
  mdg: [
    ['south', 'ถ้าขึ้นเกาะแล้วมีภูเขาหิมะกั้นอยู่ จะรู้ได้อย่างไรว่าอีกฝั่งมีคน?'],
    ['mar', 'ถ้าป่าหายไป คนที่พึ่งต้นอาร์แกนจะเสียอะไรไปด้วย?'],
  ],
  prt: [
    ['nile', 'ถ้าหน้าผาที่มีวิหารแกะอยู่กำลังจะจมน้ำ จะย้ายมันได้ไหม?'],
    ['vnm', 'ถ้าตามสายน้ำเข้าไปใต้ภูเขาหินปูน เราจะเจออะไรที่ชายแดนลาว?'],
  ],
  mar: [
    ['prt', 'ถ้าทั้งเมืองพึ่งน้ำจากป่าบนเขา จะพาน้ำลงมาได้อย่างไร?'],
    ['gulf', 'มื้ออาหารของคนริมทะเลทิ้งร่องรอยอะไรไว้ให้เห็นจากอวกาศ?'],
  ],
} as const satisfies Record<MapId | Special, readonly [Turn, Turn]>

// The existing five-photo sequence already supplies the other choice.
export const detours = {
  gulf: ['mar', 'ตามของในครัวไปถึงป่าอาร์แกน'],
  mekong: ['vnm', 'ตามแนวป่าข้ามพรมแดนเวียดนาม–ลาว'],
  aral: ['prt', 'ตามทางน้ำเลาะหน้าผาบนเกาะมาเดรา'],
  islands: ['samoa', 'ถ้าอยู่บนเกาะเดิม จะข้ามวันศุกร์ไปทั้งวันได้ไหม?'],
  panama: ['locks', 'ลองพาเรือขึ้นบันไดน้ำ แล้วดูว่าคลองนี้ต้องพึ่งฝนอย่างไร'],
} as const satisfies Record<PhotoId, Turn>

export function isPhoto(key: Destination): key is PhotoId {
  return Object.hasOwn(detours, key)
}

export function destination(id: Destination) {
  if (isSpecial(id)) return { ...specials[id], route: 'daily/' + id }
  if (isPhoto(id)) {
    const { place, title, cover } = stories.find((s) => s.id === id)!
    return { place, title, image: 'orbit-' + cover, route: 'daily/sky/' + id }
  }
  const { place, title } = readings[id]
  return { place, title, image: null, route: 'daily/all/' + id }
}
