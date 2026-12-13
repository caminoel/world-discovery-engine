import { entries, citation } from './daily.ts'
import { type Destination } from './readingLinks.ts'
import geography from './geography.json' with { type: 'json' }

type Location = {
  lon: number
  lat: number
  meaning: string
  source: string
  url: string
}

function natural(
  layer: keyof typeof geography.sources,
  id: number,
  lon: number,
  lat: number,
  meaning: string,
): Location {
  const { version, url } = geography.sources[layer]
  return { lon, lat, meaning, source: 'Natural Earth ' + version + ' · NE ' + id, url }
}

function observation(id: 'a85' | 'b22f', index: 0 | 1, meaning: string): Location {
  const entry = entries.find((e) => e.id === id)!
  if (entry.kind !== 'ice') throw new Error('Missing ice observation')
  const { lon, lat, date } = entry.points[index]
  return { lon, lat, meaning, source: 'NASA EONET · ' + date, url: citation(entry).url }
}

// The region and sea anchors represent areas. Only observation pins refer to dated measurements.
export const anchors: Record<Destination, Location> = {
  prt: natural('regions', 1159102857, -16.96, 32.76, 'ตำแหน่งบนเกาะมาเดรา ใช้ดูภาพรวมของเกาะ'),
  nile: natural('lakes', 1159125095, 32.58, 22.8, 'จุดในทะเลสาบนัสเซอร์ ใช้ดูบริเวณรอบวิหาร'),
  aral: natural('lakes', 1159126555, 58.53, 45.21, 'บริเวณทะเลอารัลใต้ ขอบน้ำเปลี่ยนตามปี'),
  mekong: natural('cities', 1159119305, 100.41, 20.28, 'เมืองห้วยทราย ฝั่งลาว ใกล้ช่วงแม่น้ำในเรื่อง'),
  vnm: natural('regions', 1730073913, 106.73, 16.12, 'บริเวณเทือกเขาอันนัม ใช้ดูภาพรวมของแนวเขา'),
  mdg: natural(
    'regions',
    geography.points.Madagascar.id,
    geography.points.Madagascar.lon,
    geography.points.Madagascar.lat,
    'จุดอ้างอิงภายในเกาะมาดากัสการ์ ป่าที่เล่าอยู่ทางตะวันออก',
  ),
  samoa: natural('cities', 1159151197, -171.77, -13.84, 'กรุงอาปีอา บนเกาะอูโปลูในซามัว'),
  midnight: natural('cities', 1159150429, -170.71, -14.28, 'เมืองปาโกปาโกในอเมริกันซามัว'),
  islands: {
    lon: -168.922577,
    lat: 65.753924,
    meaning: 'เมืองไดโอมีดบนเกาะฝั่งอะแลสกา',
    source: 'U.S. Census Bureau · Alaska 2024 · 0219060',
    url: 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_gaz_place_02.txt',
  },
  b22f: observation('b22f', 0, 'จุดที่พบภูเขาน้ำแข็งเมื่อ 26 มี.ค. 2026'),
  locks: natural('lakes', 1159123579, -79.87, 9.17, 'จุดในทะเลสาบกาตูน ใช้ดูบริเวณที่เรือข้าม'),
  panama: natural('rivers', 1159114297, -79.67, 9.09, 'จุดอ้างอิงช่วงหนึ่งของคลองปานามา'),
  d33c: natural('marine', 1159115579, -54.81, -77.3, 'จุดอ้างอิงในทะเลเวดเดลล์ เส้นทางเรือไม่ได้แสดงในภาพ'),
  south: {
    lat: -54.283333,
    lon: -36.5,
    meaning: 'สถานีคิงเอ็ดเวิร์ดพอยต์ ใช้บอกตำแหน่งเกาะโดยรวม',
    source: 'British Antarctic Survey · King Edward Point',
    url: 'https://www.bas.ac.uk/polar-operations/sites-and-facilities/facility/king-edward-point/',
  },
  a85: observation('a85', 1, 'ภูเขาน้ำแข็งเมื่อ 11 ธ.ค. 2026 ห่างจากสถานีบนเกาะราว 500 กม.'),
  mar: {
    lat: 30.34,
    lon: -9.18,
    meaning: 'พื้นที่สงวนชีวมณฑลอาร์กาเนอเรในโมร็อกโก',
    source: 'UNESCO · Arganeraie',
    url: 'https://www.unesco.org/en/mab/arganeraie',
  },
  gulf: natural('marine', 1159116123, 102.06, 9.84, 'จุดอ้างอิงในอ่าวไทย ใช้ดูบริเวณโดยรวม'),
  a84: natural('marine', 1159116169, -82.1, -71.4, 'จุดอ้างอิงในทะเลเบลลิงส์เฮาเซน ตำแหน่งดำน้ำไม่ได้แสดงในภาพ'),
}

type Stop = { id: Destination; name: string; hook: string }
type Journey = { name: string; heading: string; stops: readonly Stop[] }
export const journeys: readonly Journey[] = [
  {
    name: 'คนกับสายน้ำ',
    heading: 'เมื่อคนเปลี่ยนทางน้ำ ใครอยู่ปลายทาง?',
    stops: [
      {
        id: 'prt',
        name: 'มาเดรา',
        hook: 'เริ่มบนหน้าผาของเกาะกลางแอตแลนติก ลองตามรางน้ำแคบ ๆ จากป่าบนเขาไปจนถึงไร่นาและเมืองริมฝั่ง',
      },
      {
        id: 'nile',
        name: 'ลุ่มไนล์',
        hook: 'ที่มาเดรา คนขุดรางพาน้ำผ่านหน้าผา ส่วนที่ริมไนล์ น้ำกำลังจะท่วมหน้าผาที่มีวิหารอยู่ทั้งหลัง',
      },
      {
        id: 'aral',
        name: 'ทะเลอารัล',
        hook: 'ที่อียิปต์ น้ำหลังเขื่อนกลายเป็นทะเลสาบ ที่เอเชียกลาง การผันน้ำไปเลี้ยงพืชกลับทำให้ทะเลสาบหดลง',
      },
      {
        id: 'mekong',
        name: 'แม่น้ำโขง',
        hook: 'คราวนี้มองใกล้บ้าน ลองเทียบแม่น้ำโขงสองปีที่ห้วยทราย ถ้าน้ำยังอยู่แต่สีเปลี่ยนไป มีอะไรหายไปพร้อมสีน้ำตาลบ้าง?',
      },
    ],
  },
  {
    name: 'เรื่องของเรือ',
    heading: 'ปี 1914 เรือกลุ่มหนึ่งได้ทางลัด อีกลำจะไปติดน้ำแข็ง',
    stops: [
      {
        id: 'panama',
        name: 'คลองปานามา',
        hook: 'ปี 1914 คลองปานามาเปิดทางลัดให้เรือข้ามมหาสมุทร ในปีเดียวกัน แช็กเคิลตันออกจากอังกฤษเพื่อข้ามแอนตาร์กติกา',
      },
      {
        id: 'locks',
        name: 'ทะเลสาบกาตูน',
        hook: 'เรือที่เคยขนปูนมาสร้างคลองได้เดินทางผ่านคลองในวันเปิด ลองพาเรือข้ามสันปันน้ำตามเส้นทางเดิม',
      },
      {
        id: 'd33c',
        name: 'ทะเลเวดเดลล์',
        hook: 'เรือของแช็กเคิลตันติดน้ำแข็ง ลูกเรือบังคับทิศทางไม่ได้ แต่เมื่อเวลาผ่านไป พวกเขากลับอยู่ไกลจากจุดเดิม',
      },
      {
        id: 'south',
        name: 'เซาท์จอร์เจีย',
        hook: 'หลังเสียเรือลำใหญ่ ชายหกคนเดินทางด้วยเรือเล็กราว 1,300 กม. เพื่อขอความช่วยเหลือ พอขึ้นเกาะยังมีภูเขาขวางอยู่',
      },
      {
        id: 'a85',
        name: 'นอกฝั่งเกาะ',
        hook: 'หมุดนี้คือภูเขาน้ำแข็งในยุคของเรา มองกลับไปยังเกาะที่กัปตันคุกสำรวจในปี 1775 เขาได้ยินเสียงอะไรในอ่าวนั้น?',
      },
    ],
  },
  {
    name: 'เส้นแบ่งโลก',
    heading: 'อะไรทำให้สองฝั่งกลายเป็นคนละโลก?',
    stops: [
      {
        id: 'b22f',
        name: 'แปซิฟิกใต้',
        hook: 'เริ่มจากเส้นที่คนวาดแผนที่เลือกเอง ลองย้ายขอบแผนที่ แล้วดูจุดสองจุดที่เคยอยู่ไกลกันสุดสายตา',
      },
      {
        id: 'islands',
        name: 'ไดโอมีด',
        hook: 'ไกลขึ้นไปทางเหนือ มีเกาะสองเกาะที่อยู่ห่างกันเพียง 3.8 กม. แต่ถ้าข้ามไปอีกฝั่ง วันที่บนนาฬิกาก็เปลี่ยนได้',
      },
      {
        id: 'samoa',
        name: 'ซามัว',
        hook: 'ที่ซามัว คุณนั่งอยู่ที่เดิมก็ข้ามเส้นแบ่งวันได้ ลองหมุนนาฬิกาไปข้างหน้าแค่วินาทีเดียว',
      },
      {
        id: 'midnight',
        name: 'อเมริกันซามัว',
        hook: 'หมุดนี้แทบซ้อนกับซามัว ลองโทรหาสองเมืองพร้อมกันในวันสิ้นปี แล้วดูว่าปลายสายแต่ละฝั่งอยู่วันที่เท่าไร',
      },
      {
        id: 'vnm',
        name: 'เวียดนาม–ลาว',
        hook: 'คราวนี้เดินข้ามพรมแดนบนบก ลองมองด้วยสายตาของสัตว์ที่อาศัยในผืนป่าซึ่งทอดผ่านสองประเทศ',
      },
      {
        id: 'mdg',
        name: 'มาดากัสการ์',
        hook: 'ถ้าสิ่งที่กั้นคือมหาสมุทร สัตว์บนเกาะอาจแตกต่างไปจนบางชนิดพบได้ที่นี่เพียงแห่งเดียว',
      },
    ],
  },
  {
    name: 'ตามรอยอาหาร',
    heading: 'อาหารมาจากไหน เมื่ออยู่ในป่า กลางอ่าว หรือใต้ผืนน้ำแข็ง?',
    stops: [
      {
        id: 'mar',
        name: 'โมร็อกโก',
        hook: 'เริ่มจากน้ำมันขวดหนึ่งในครัว ไล่ย้อนกลับไปถึงต้นอาร์แกนและครอบครัวที่ทำมาหากินอยู่ริมป่า',
      },
      {
        id: 'gulf',
        name: 'อ่าวไทย',
        hook: 'ถ้าเปลี่ยนจากน้ำมันมาเป็นหมึก สิ่งที่เห็นจากอวกาศตอนกลางคืนอาจบอกเราได้ว่า คนหาหมึกใช้แสงทำอะไร',
      },
      {
        id: 'a84',
        name: 'เบลลิงส์เฮาเซน',
        hook: 'ในอ่าวไทย แสงช่วยดึงเหยื่อของหมึกขึ้นมา แล้วสัตว์ใต้ผืนน้ำแข็งที่แสงส่องผ่านยากได้อาหารมาจากไหน?',
      },
    ],
  },
]

export function selection(value?: unknown) {
  for (const theme of journeys) {
    const index = theme.stops.findIndex((stop) => stop.id === value)
    if (index >= 0) return { theme, index }
  }
  return { theme: journeys[0], index: 0 }
}

type XY = { x: number; y: number }

// Place touch targets close to their anchors without moving the geographic dots.
function label(dot: XY, dots: XY[], badges: XY[], width: number, height: number) {
  // When two anchors nearly coincide, put their number labels on opposite sides.
  const neighbour = dots.find((d) => d !== dot && Math.hypot(d.x - dot.x, d.y - dot.y) < 21)
  const offset = neighbour ? Math.sign(dot.x - neighbour.x) * 38 : 0
  let best: XY | undefined
  let score = Infinity
  for (let y = Math.max(24, Math.round(dot.y) - 96); y <= Math.min(height - 24, dot.y + 96); y += 4) {
    for (let x = Math.max(24, Math.round(dot.x) - 96); x <= Math.min(width - 24, dot.x + 96); x += 4) {
      const cost = (x - dot.x - offset) ** 2 + (y - dot.y + (neighbour ? 6 : 30)) ** 2
      if (cost >= score) continue
      if (badges.some((b) => Math.abs(x - b.x) < 46 && Math.abs(y - b.y) < 46)) continue
      if (dots.some((d) => (x - d.x) ** 2 + (y - d.y) ** 2 < 30 ** 2)) continue
      best = { x, y }
      score = cost
    }
  }
  return best
}

export function layout(stops: readonly Stop[], width: number, focus?: number) {
  const height = Math.max(220, Math.round(width / 2) + 32)
  const center = focus === undefined ? null : anchors[stops[focus].id]
  const scale = center ? width / 104 : (width - 48) / 360
  // Wrap east and west around the selected point and keep polar views within the map.
  const worldWidth = 360 * scale
  const left = center ? width / 2 - (center.lon + 180) * scale : 24
  const top = center
    ? Math.max(height - worldWidth / 2, Math.min(0, height / 2 - (90 - center.lat) * scale))
    : (height - worldWidth / 2) / 2
  const dots = stops.map(({ id }) => {
    const { lat, lon } = anchors[id]
    return { x: left + (lon + 180) * scale, y: top + (90 - lat) * scale }
  })
  const placed: XY[] = []
  const badges = dots.map((point, i) => {
    if (center && i !== focus) return null
    const badge = label(point, center ? [point] : dots, placed, width, height)
    if (badge) placed.push(badge)
    return badge ?? null
  })
  return { height, top, left, scale, dots, badges }
}
