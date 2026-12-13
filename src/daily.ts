// Curated copy of docs/M11-PUBLIC-EXAMPLE.md. No live importer or notebook IDs.
export const edition = '2026-12-13'
export const years = [2000, 2012, 2024]
export const entries = [
  {
    lens: 'Curiosity',
    title: 'ทำไมตำแหน่งของภูเขาน้ำแข็ง B22F จึงดูเหมือนกระโดดข้ามแผนที่ ทั้งที่สองจุดห่างกันราว 60 กม.?',
    check: 'วางจุดเดิมบนแผนที่สองแบบที่ตัดขอบคนละแนว แล้วตรวจภาพดาวเทียมระหว่างวันทั้งสองก่อนสรุปเส้นทาง',
    kind: 'ice',
    id: 'b22f',
    subject: 'B22F',
    event: 'EONET_10212',
    points: [
      { date: '2026-03-26', lat: -67.09, lon: -179.86 },
      { date: '2026-04-10', lat: -67.58, lon: 179.79 },
    ],
  },
  {
    lens: 'Curiosity',
    title: 'สัดส่วนป่าที่เพิ่มขึ้นในเวียดนาม มาจากป่าฟื้นตัว พื้นที่ปลูกใหม่ หรือวิธีจัดประเภทที่เปลี่ยนไป?',
    check: 'เปิดนิยามของ FAO เทียบแผนที่ป่าปลูกกับป่าธรรมชาติและประวัติการสำรวจ ตรวจพื้นที่ฐานที่ใช้เป็นตัวหารด้วย',
    kind: 'forest',
    id: 'vnm',
    subject: 'เวียดนาม',
    iso2: 'VN',
    values: [37.88, 43.57, 47.12],
  },
  {
    lens: 'Experience',
    title: 'ถ้าทำภาพเคลื่อนไหวของภูเขาน้ำแข็ง D33C เราจะเล่าช่วงห่าง 238 วันอย่างไรโดยไม่วาดทางที่ยังไม่เห็น?',
    check: 'ค้นภาพวันกลางช่วงจากคลังดาวเทียมอีกแห่ง ทำเครื่องหมายวันที่ขาดภาพ แล้วเทียบกับเส้นตรงที่ใช้เชื่อมสองจุด',
    kind: 'ice',
    id: 'd33c',
    subject: 'D33C',
    event: 'EONET_6510',
    points: [
      { date: '2024-04-19', lat: -75.52, lon: -20.02 },
      { date: '2024-12-13', lat: -71.34, lon: -53.96 },
    ],
  },
  {
    lens: 'Experience',
    title: 'ถ้าเลือกจุดถ่ายภาพซ้ำในมาดากัสการ์ จุดไหนจะทำให้เราตีความแนวโน้มป่าทั้งประเทศผิดไปได้ง่ายที่สุด?',
    check: 'เทียบภาพมุมเดิมหลายภูมิภาคในฤดูเดียวกัน เลือกทั้งจุดใกล้ถนนและพื้นที่ตัวอย่างนอกแนวถนนจากภาพถ่ายทางอากาศ',
    kind: 'forest',
    id: 'mdg',
    subject: 'มาดากัสการ์',
    iso2: 'MG',
    values: [22.38, 19.98, 17.27],
  },
  {
    lens: 'Curiosity',
    title: 'ถ้าเหลือเพียงภาพแรกกับภาพสุดท้ายของ A84 เราจะพลาดช่วงที่ภูเขาน้ำแข็งเปลี่ยนทิศไปมากแค่ไหน?',
    check:
      'เทียบภาพหลายวันกับตำแหน่งที่บันทึก ตรวจความคลาดเคลื่อนและการแยกตัวของก้อนน้ำแข็ง ระยะรวมเป็นเพียงผลบวกของเส้นเชื่อมจุด',
    kind: 'ice',
    id: 'a84',
    subject: 'A84',
    event: 'EONET_12618',
    points: [
      { date: '2025-01-31', lat: -72.69, lon: -75.8 },
      { date: '2026-12-04', lat: -68.35, lon: -86.34 },
    ],
    note: '34 จุด · หัวถึงท้ายประมาณ 620 กม. รวมช่วงย่อยประมาณ 2650 กม.',
  },
  {
    lens: 'Curiosity',
    title: 'ทำไมภาพการเปลี่ยนแปลงป่าของโปรตุเกส จึงต่างออกไปเมื่อเพิ่มปี 2012 ระหว่างภาพต้นช่วงกับปลายช่วง?',
    check: 'เปิดอนุกรมรายปีเทียบกับปีที่มีการสำรวจจริง ตรวจช่วงประมาณค่าและการปรับนิยามก่อนระบุปีที่แนวโน้มเปลี่ยน',
    kind: 'forest',
    id: 'prt',
    subject: 'โปรตุเกส',
    iso2: 'PT',
    values: [36.6, 35.77, 36.65],
  },
  {
    lens: 'Experience',
    title: 'หากมองภูเขาน้ำแข็ง A85 จากดาวเทียม มุมเงาต่างกันเพราะละติจูด ฤดูกาล หรือเวลาที่ถ่าย?',
    check: 'เทียบภาพที่มีเวลาถ่ายและมุมดวงอาทิตย์กำกับ ลองคงวันเดียวกันในแบบจำลองเพื่อแยกผลของละติจูด',
    kind: 'ice',
    id: 'a85',
    subject: 'A85',
    event: 'EONET_12716',
    points: [
      { date: '2025-02-21', lat: -77.51, lon: -48.54 },
      { date: '2026-12-11', lat: -53.76, lon: -44.02 },
    ],
  },
  {
    lens: 'Experience',
    title: 'ถ้าสัดส่วนป่าของโมร็อกโก สองปีใกล้กันมาก คนที่กลับไปมองหุบเขาเดิมจะเห็นป่าอยู่ตรงเดิมหรือเปล่า?',
    check: 'ซ้อนขอบเขตป่าปี 2000 กับ 2024 บนพื้นที่เดียวกัน ค้นจุดที่มีภาพถ่ายซ้ำและตรวจว่าพื้นที่เพิ่มกับลดหักล้างกันหรือไม่',
    kind: 'forest',
    id: 'mar',
    subject: 'โมร็อกโก',
    iso2: 'MA',
    values: [12.77, 12.76, 12.76],
  },
] as const
export type Entry = (typeof entries)[number]

const historyPicks: Entry['id'][] = ['d33c', 'a85', 'prt', 'b22f']

export const views = [
  ['all', 'ทั้งหมด'],
  ['ice', 'ภูเขาน้ำแข็ง'],
  ['forest', 'ป่าไม้'],
  ['history', 'ประวัติศาสตร์'],
  ['curiosity', 'ไขปริศนา'],
  ['experience', 'มุมคนเดินทาง'],
] as const

export function listPath(view: string) {
  return view === 'all' ? 'daily' : 'daily/' + view
}
export function issue(route: string) {
  const [page, view = 'all', id, ...extra] = route.split('/')
  if (page !== 'daily' || extra.length || !views.some(([name]) => name === view)) return null
  const items =
    view === 'history'
      ? historyPicks.map((key) => entries.find((p) => p.id === key)!)
      : entries.filter((p) => view === 'all' || view === p.kind || view === p.lens.toLowerCase())
  const current = items.find((p) => p.id === id)
  if (id !== undefined && !current) return null
  return { items, view, current }
}
export function citation(p: Entry) {
  if (p.kind === 'ice')
    return {
      name: 'NASA EONET · NATICE',
      locator: p.event + ' · ' + p.subject,
      url: 'https://eonet.gsfc.nasa.gov/api/v3/events/' + p.event,
    }
  return {
    name: 'FAOSTAT ผ่าน World Bank WDI',
    locator: p.id.toUpperCase() + ' · AG.LND.FRST.ZS · รุ่น 2026-11-11',
    url: 'https://data.worldbank.org/indicator/AG.LND.FRST.ZS?locations=' + p.iso2,
  }
}
export function mapX(lon: number, pacific: boolean) {
  return ((lon + (pacific ? 360 : 180)) % 360) * 2
}
