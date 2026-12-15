import type { Channel } from './formats.ts'
import type { Topic } from './transfer.ts'

export const treatments = { place: 'ชื่อสถานที่', question: 'ชวนสงสัย', classic: 'ปกเดิม' }
export type Treatment = keyof typeof treatments
export type Covers = Partial<Record<Channel, Treatment>>

export function checkedCovers(
  value: unknown,
  brand: string,
  layouts?: Partial<Record<Channel, string>>,
): Covers | undefined {
  if (value === undefined) return
  if (brand !== 'patourlogy' || !value || typeof value !== 'object' || Array.isArray(value))
    throw Error('ตรวจปก Patourlogy')
  const entries = Object.entries(value)
  for (const [channel, key] of entries) {
    if (
      !layouts ||
      !Object.hasOwn(layouts, channel) ||
      typeof key !== 'string' ||
      !Object.hasOwn(treatments, key)
    )
      throw Error('ตรวจรูปแบบปกและช่องทาง')
  }
  return entries.length ? Object.fromEntries(entries) : undefined
}

// One wide photograph can supply the two adjacent square panels on Facebook.
export function travelSequence(count: number, split: boolean) {
  const frames = Array.from({ length: count }, (_, i) => i)
  if (split) frames.unshift(0)
  const visible = split ? 5 : 4
  return { frames, tiles: frames.slice(0, visible), extra: Math.max(0, frames.length - visible) }
}

export const millPhotos = [
  {
    name: 'row',
    alt: 'กังหันลมหลายหลังเรียงตามแนวน้ำที่คินเดอร์ไดก์',
    author: 'Willard84',
    file: 'KinderdijkWindmills.jpg',
    license: 'by/3.0',
    label: 'มองไกล',
    caption: 'มองจากหลังแรกไปถึงหลังสุดท้าย แนวกังหันตรงหรือเยื้องกัน?',
  },
  {
    name: 'archive',
    alt: 'ภาพถ่ายเมื่อปี 1996 จากกังหันหมายเลข 7 มองไปทางกังหันหมายเลข 6',
    author: 'A. J. van der Wal · Rijksdienst voor het Cultureel Erfgoed',
    file: 'Overzicht_met_molen_No._6_van_de_Nederwaard_op_de_voorgrond,_gezien_vanuit_de_kap_van_molen_No.7_van_de_Nederwaard_-_Kinderdijk_-_20370474_-_RCE.jpg',
    license: 'by-sa/4.0',
    label: 'ย้อนดูปี 1996',
    caption: 'มุมมองจากกังหันหลังที่ 7 ไปยังหลังที่ 6 ของเนเดอร์วาร์ด (Nederwaard)',
  },
  {
    name: 'path',
    alt: 'ทางเดินเลียบคลองข้างกังหันลมคินเดอร์ไดก์',
    author: 'M.M.Minderhoud',
    file: 'Kinderdijk_windmill.jpg',
    license: 'by-sa/3.0',
    label: 'มองที่ฐาน',
    caption: 'ลองลดกล้องจากใบพัดลงมาถึงทางเดิน แล้วดูว่าเหลือที่ว่างข้างกังหันแค่ไหน',
  },
  {
    name: 'canal',
    alt: 'เงากังหันสะท้อนในคลองที่คินเดอร์ไดก์',
    author: 'Lucas Hirschegger · crop by Francisco M. Marzoa',
    file: 'KinderdijkMolens02.jpg',
    license: 'by-sa/3.0',
    label: 'เก็บภาพกว้าง',
    caption: 'ลองเก็บคันดินและผิวน้ำไว้ในภาพเดียวกัน แล้วเปรียบเทียบกับอีกฝั่งของคลอง',
  },
]

const featured: Record<string, [string, string, string, string, string]> = {
  water: [
    'Kinderdijk',
    'Netherlands',
    'กังหันแปดหลังเท่ากัน',
    'ทำไมเรียงคนละแบบ?',
    'ลองลดกล้องลงอีกนิด ให้คันดินติดเข้ามาในภาพ',
  ],
  dejima: ['Dejima', 'Nagasaki, Japan', 'เกาะที่เดินไปถึงได้', 'แล้วทะเลหายไปไหน?', 'ลองเดินตามแนวชายฝั่งบนแผนที่เก่า'],
  atlas: [
    'Greenland',
    'Ilulissat Icefjord',
    'ถ้าไม่มีเรือในภาพ',
    'คุณจะกะความสูงของน้ำแข็งได้ไหม?',
    'มองหาสิ่งที่คุ้นตาไว้เทียบขนาด',
  ],
  chilli: ['Thai Curry', 'พริกแกงไทย', 'ในครกใบเดียวกัน', 'เผ็ดได้กี่แบบ?', 'ลองแยกกลิ่นพริกไทยออกจากรสของพริกสด'],
  dust: ['Sahara', 'Sahara · Amazon', 'ฝุ่นที่ลอยข้ามทะเล', 'ไปถึงป่าฝนได้อย่างไร?', 'ลองตามลมจากทะเลทรายถึงป่าแอมะซอน'],
}

export function coverCopy(topic: Topic, title: string) {
  const place = topic.place || topic.label || ''
  const [name, region, lead, hook, detail] = featured[topic.id] ?? [
    place.match(/\(([A-Za-z][^)]*)\)/)?.[1] || place,
    topic.label || '',
    '',
    topic.title,
    topic.encounter || '',
  ]
  return { name, region, lead, hook, detail, title }
}
