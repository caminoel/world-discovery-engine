import { leads, places } from '../../src/catalog.ts'
import { anchors } from '../../src/journeys.ts'
import { paths, detours } from '../../src/readingLinks.ts'
import { index } from '../../src/dailyShelf.ts'
import geo from '../../src/geography.json' with { type: 'json' }
import { themes } from './paths.mjs'

// The first edition predates the geographic envelope. These are representative
// locations, never inferred routes, boundaries or the location of an exact event.
const first = {
  'day-20261214-1': [
    'sea',
    'ช่องแคบมะละกา (Strait of Malacca)',
    5.667,
    95.433,
    'Strait_of_Malacca',
    'ครึ่งแรกของปี 2025 · ลองเทียบทางผ่านของน้ำมันกับยุคที่เรือแล่นผ่านคลองสุเอซได้เป็นครั้งแรก',
    ['lead-ports', 'lead-detour', 'special-panama', 'dejima'],
  ],
  'day-20261214-2': [
    'food',
    'ไอร์แลนด์ (Ireland)',
    53.44944,
    -7.50306,
    'Ireland',
    'ปี 1845 · เมื่อมันฝรั่งเสียหาย ครอบครัวที่ปลูกอาหารกินเองต้องหันไปพึ่งตลาด',
    ['lead-harvest', 'chilli', 'lead-migration'],
  ],
  'day-20261214-3': [
    'water',
    'นครวัด (Angkor Wat)',
    13.4125,
    103.86667,
    'Angkor',
    'สมัยเมืองพระนคร · ลองมองเลยคูปราสาทไปถึงระบบทางน้ำของเมืองหลายยุค',
    ['water', 'special-nile', 'day-20261214-4'],
  ],
  'day-20261214-4': [
    'water',
    'เพตรา (Petra)',
    30.32861,
    35.44194,
    'Petra',
    'สมัยชาวนาบาเทีย · เก็บฝนที่ตกในฤดูหนาวไว้ใช้ช่วงแล้งได้อย่างไร',
    ['special-prt', 'day-20261214-3', 'lead-motif'],
  ],
  'day-20261214-5': [
    'heritage',
    'สะพานลอนดอนในรัฐแอริโซนา (London Bridge)',
    34.47168,
    -114.34718,
    'London_Bridge_(Lake_Havasu_City)',
    'ปี 1968 ถึง 1971 · หินจากสะพานเดิมข้ามมหาสมุทรมาประกอบบนโครงสร้างใหม่',
    ['special-nile', 'lead-tile', 'dejima'],
  ],
  water: [
    'water',
    'คินเดอร์ไดก์ (Kinderdijk)',
    51.8861,
    4.631,
    'Kinderdijk',
    'จากกังหันลมสู่เครื่องสูบน้ำ · เมื่อชุมชนอยู่ต่ำกว่าคลอง ใครพาน้ำออกจากทุ่ง',
    ['day-20261214-3', 'special-locks', 'lead-waterline'],
  ],
  dejima: [
    'sea',
    'เดจิมะ (Dejima)',
    32.74352,
    129.87302,
    'Dejima',
    'สมัยเอโดะ (Edo period) · เมืองท่าที่กำหนดว่าใครรับข่าวจากต่างแดนได้',
    ['lead-ports', 'day-20261214-1', 'chilli'],
  ],
  chilli: [
    'food',
    'กรุงเทพฯ (Bangkok) · ตัวอย่างปลายทาง',
    13.7525,
    100.49417,
    'Bangkok',
    'ก่อนและหลังพริกจากทวีปอเมริกาข้ามทะเล · รสเผ็ดจากเครื่องเทศเปลี่ยนไปอย่างไร',
    ['day-20261214-2', 'dejima', 'special-mar'],
  ],
  atlas: [
    'maps',
    'กรีนแลนด์ (Greenland)',
    72,
    -40,
    'Greenland',
    'จากแผนที่เดินเรือสู่หน้าจอ · ทำไมการรักษามุมจึงแลกมาด้วยพื้นที่ที่ผิดสัดส่วน',
    ['special-b22f', 'special-midnight', 'lead-shore'],
  ],
  dust: [
    'nature',
    'ซาฮารา (Sahara) · ฝั่งต้นทาง',
    23,
    13,
    'Sahara',
    'ปี 2015 · งานวิจัยที่ใช้ข้อมูลดาวเทียมช่วยตามรอยฝุ่นข้ามมหาสมุทร',
    ['lead-eruption', 'special-mdg', 'lead-harvest'],
  ],
  border: [
    'borders',
    'อมฤตสาร์ (Amritsar)',
    31.64,
    74.86,
    'Amritsar',
    'ปี 1947 · เมื่อวันประกาศเอกราชกับวันที่รู้แนวพรมแดนมาถึงคนละวัน',
    ['special-samoa', 'special-islands', 'lead-migration'],
  ],
}
export function enrich(s) {
  const data = first[s.id]
  if (!data || s.geoUrl) return s
  const [theme, pin, lat, lon, slug, era, links] = data
  return { ...s, theme, pin, lat, lon, geoUrl: 'https://en.wikipedia.org/wiki/' + slug, era, links }
}
const families = {
  sea: ['ports', 'harbour', 'detour', 'crossing', 'panama', 'locks', 'gulf'],
  food: ['harvest', 'mar'],
  journeys: ['language', 'migration', 'passes', 'window', 'd33c', 'south'],
  water: ['waterline', 'shore', 'lake', 'prt', 'nile', 'aral', 'mekong'],
  heritage: ['motif', 'tile', 'silver', 'mint'],
  borders: ['midnight', 'samoa', 'islands', 'vnm'],
  maps: ['light', 'seasons', 'b22f'],
  nature: ['mdg', 'a85', 'a84', 'trees', 'eruption', 'ridge', 'species', 'birdsong'],
}
function family(id) {
  const theme = Object.keys(families).find((k) => families[k].includes(id))
  if (!themes[theme]) throw Error('Missing topic ' + id)
  return theme
}
const periods = {
  Madagascar: ['Madagascar', 'ย้อนถึงผู้คนรุ่นแรกที่ข้ามทะเลมาตั้งถิ่นฐานบนเกาะ ลองตามรอยการเดินทางจากภาษาที่ลูกหลานยังพูดอยู่'],
  Tambora: [
    'Mount_Tambora',
    'ปี 1815 · ภูเขาไฟตัมโบรา (Mount Tambora) ระเบิด ลองตามดูว่าโลกอีกซีกหนึ่งเจออะไรในฤดูร้อนถัดมา',
  ],
  Patagonia: [
    'Patagonia',
    'ปี 1520 · เมื่อเรือสำรวจจากยุโรปมาถึงปาตาโกเนีย (Patagonia) ผู้คนที่นี่มีชีวิตอยู่กับฤดูกาลแบบไหนอยู่แล้ว?',
  ],
  Potosí: ['Potos%C3%AD', 'ปี 1545 · เมืองเหมืองเงินโปโตซี (Potosí) ก่อตัวขึ้นบนที่สูง เงินจากภูเขาลูกนี้เดินทางไปไกลแค่ไหน?'],
  'Wallace Line': [
    'Wallace_Line',
    'ปี 1859 · อัลเฟรด รัสเซล วอลเลซ (Alfred Russel Wallace) อธิบายความแตกต่างของสัตว์บนเกาะที่อยู่ใกล้กัน',
  ],
  'Aral Sea': ['Aral_Sea', 'ลองย้อนกลับไปปี 1960 ตอนที่ทะเลอารัล (Aral Sea) ยังเป็นผืนน้ำเดียว แล้วเทียบกับชายฝั่งในปัจจุบัน'],
  Singapore: ['Singapore', 'ปี 1819 · อังกฤษตั้งสถานีการค้าที่สิงคโปร์ (Singapore) ทำเลริมช่องแคบสำคัญกับเรือสินค้าอย่างไร?'],
  Samarkand: ['Samarkand', 'ปี 1370 ถึง 1405 · สมัยติมูร์ (Timur) ลองมองหาเรื่องของช่างฝีมือในลวดลายบนอาคาร'],
  'Suez Canal': [
    'Suez_Canal',
    'ปี 1869 · เมื่อคลองสุเอซ (Suez Canal) เปิดให้เรือผ่าน การอ้อมทวีปแอฟริกาก็กลายเป็นทางเลือก',
  ],
  Andes: ['Andes', 'สมัยจักรวรรดิอินคา (Inca Empire) · การปกครองดินแดนสองฝั่งภูเขาสูงต้องอาศัยเส้นทางแบบไหน?'],
}
const histories = {
  prt: 'สมัยตั้งถิ่นฐานบนเกาะ ชุมชนขุดรางเลวาดา (Levada) ส่งน้ำจากภูเขาไปยังพื้นที่เพาะปลูก',
  nile: 'ปี 1968 · วิหารอาบูซิมเบล (Abu Simbel) ขึ้นไปอยู่บนที่สูง ก่อนน้ำท่วมที่ตั้งเดิม',
  aral: periods['Aral Sea'][1],
  mekong:
    'ปี 1995 · ไทย ลาว กัมพูชา และเวียดนามร่วมตั้งคณะกรรมาธิการแม่น้ำโขง (Mekong River Commission) เพราะน้ำสายเดียวผ่านหลายประเทศ',
  panama: 'ปี 1914 · เมื่อคลองปานามา (Panama Canal) เปิดใช้ เรือข้ามสองมหาสมุทรได้โดยไม่ต้องอ้อมทวีปอเมริกาใต้',
  locks: 'ปี 1914 · เรือที่ผ่านคลองปานามา (Panama Canal) ต้องเปลี่ยนระดับขึ้นไปข้ามทะเลสาบกลางแผ่นดิน',
  d33c: 'ปี 1914 · แช็กเคิลตัน (Shackleton) ออกเดินทางโดยหวังจะข้ามแอนตาร์กติกา แต่ทะเลที่กลายเป็นน้ำแข็งเปลี่ยนแผนของเขา',
  south: 'ปี 1916 · หลังเรืออับปาง แช็กเคิลตัน (Shackleton) ต้องข้ามเกาะเพื่อไปขอความช่วยเหลือ',
  a85: 'ปี 1775 · เจมส์ คุก (James Cook) บันทึกเสียงที่ได้ยินขณะสำรวจชายฝั่งเกาะ ลองเทียบกับสิ่งที่เราเห็นจากอวกาศในปัจจุบัน',
  b22f: 'มีนาคม 2026 · เมื่อดูบันทึกตำแหน่งภูเขาน้ำแข็งข้ามวัน ลองแยกการเคลื่อนที่จริงออกจากรอยต่อบนแผนที่',
  islands: 'สมัยสงครามเย็น (Cold War) · ช่องน้ำแคบระหว่างสองเกาะเป็นพรมแดนของสหรัฐฯ กับสหภาพโซเวียต',
  samoa: 'ธันวาคม 2011 · ซามัว (Samoa) เปลี่ยนฝั่งเส้นแบ่งวัน ทำให้วันศุกร์ที่ 30 หายไปจากปฏิทิน',
  midnight: 'ปลายปี 2011 · ซามัว (Samoa) เปลี่ยนวัน แต่อเมริกันซามัว (American Samoa) ยังนับวันแบบเดิม',
  vnm: 'จากอุทยานในเวียดนามสู่มรดกโลกข้ามพรมแดนกับลาว ลองมองแนวป่าในเทือกเขาอันนัม (Annamite Range) ก่อนลากเส้นแบ่งประเทศ',
  mdg: 'กว่า 60 ล้านปีที่มาดากัสการ์ (Madagascar) แยกจากแผ่นดินอื่น ทะเลทำให้สัตว์บนเกาะมีเส้นทางวิวัฒนาการของตัวเอง',
  mar: 'ปี 2014 · ยูเนสโก (UNESCO) ขึ้นทะเบียนความรู้และวิธีทำผลิตภัณฑ์จากต้นอาร์แกน (Argan) เป็นมรดกวัฒนธรรมที่จับต้องไม่ได้',
  gulf: 'ลองเทียบการหาฝูงปลาในยุคก่อนมีภาพดาวเทียมกับวันนี้ เมื่อแสงไฟจากเรือประมงมองเห็นได้จากอวกาศ',
  a84: 'มกราคม 2025 · เมื่อน้ำแข็งแยกออกจากหิ้ง นักวิจัยมีโอกาสเห็นชีวิตใต้ทะเลที่เคยถูกปิดทับ',
}
const background = {
  nile: 'Abu_Simbel',
  aral: 'Aral_Sea',
  mekong: 'Mekong',
  panama: 'Panama_Canal',
  locks: 'Panama_Canal',
  islands: 'Diomede_Islands',
  samoa: 'Samoa',
  midnight: 'Samoa',
  mar: 'Argan_oil',
}
function historySource(slug) {
  return {
    title: 'อ่านภูมิหลัง · ' + decodeURIComponent(slug).replaceAll('_', ' '),
    url: 'https://en.wikipedia.org/wiki/' + slug,
  }
}

export function fixedStories(library) {
  const items = Object.entries(library).map(([id, s]) => enrich({ ...s, id }))
  for (const l of leads) {
    const p = geo.points[l.place]
    items.push({
      id: 'lead-' + l.id,
      title: l.title,
      theme: family(l.id),
      pin: places[l.place] + ' (' + l.place + ')',
      lon: p.lon,
      lat: p.lat,
      geoUrl: geo.sources[p.source]?.url || 'https://volcano.si.edu/volcano.cfm?vn=264040',
      era: periods[l.place][1],
      href: '/explore#topic/' + l.id,
      reasons: Object.fromEntries(l.related.map(([id, reason]) => ['lead-' + id, reason])),
      links: l.related.map(([id]) => 'lead-' + id),
      question: l.check,
      encounter: l.lens === 'Experience' ? l.observation : '',
      sources: [historySource(periods[l.place][0])],
    })
  }
  for (const row of index) {
    const p = anchors[row.id]
    const turns = paths[row.id] || [detours[row.id]]
    items.push({
      id: 'special-' + row.id,
      title: row.title,
      theme: family(row.id),
      pin: row.place,
      lat: p.lat,
      lon: p.lon,
      geoUrl: p.url,
      era: histories[row.id],
      anchor: p.meaning,
      href: '/explore#' + row.route,
      links: turns.map(([id]) => 'special-' + id),
      reasons: Object.fromEntries(turns.map(([id, reason]) => ['special-' + id, reason])),
      sources: [
        { title: p.source, url: p.url, locator: p.meaning },
        ...(background[row.id] ? [historySource(background[row.id])] : []),
      ],
    })
  }
  return items
}
export function compact(s) {
  const {
    id,
    title,
    pin,
    theme,
    lat,
    lon,
    geoUrl,
    era,
    links,
    question,
    encounter,
    invitation,
    limit,
    lens,
    references,
    parent,
  } = enrich(s)
  return {
    id,
    title,
    pin,
    theme,
    lat,
    lon,
    geoUrl,
    era,
    links,
    question,
    encounter,
    invitation,
    limit,
    lens,
    parent,
    sources: references,
    href: '/#' + id,
  }
}
