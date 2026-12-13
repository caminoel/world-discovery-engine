// Selected public facts only. Values are extracted locally, separately from the
// narrative's expectations. A changed document needs fresh editorial selection.
const register = [
  [1, 'nordic', 'https://www.norden.org/en/information/facts-about-greenland'],
  [2, 'britannica', 'https://www.britannica.com/place/Africa'],
  [3, 'esri', 'https://doc.esri.com/en/arcgis-pro/latest/help/mapping/properties/mercator.html'],
  [4, 'britannica', 'https://www.britannica.com/science/Mercator-projection'],
  [5, 'proj', 'https://proj.org/en/stable/operations/projections/merc.html'],
  [8, 'unesco', 'https://whc.unesco.org/en/list/1149/'],
]
export const fragments = Object.freeze({
  island: 'Total area: 2,166,086 km2',
  africa: 'Africa’s total land area is approximately 11,724,000 square miles (30,365,000 square km)',
  arc: 'presented by Gerardus Mercator in 1569',
  merc: 'introduced in 1569 by Gerardus Mercator',
  course:
    'These true direction lines are rhumb lines and generally do not describe the shortest distance between points.',
  bearing: 'any straight line on a Mercator projection map is a line of constant true bearing',
  straight: 'a rhumb line, a course of constant heading, projects to a straight line.',
  gl: 'Ilulissat Icefjord is the sea mouth of Sermeq Kujalleq',
})

const questions = [
  [
    'island',
    'กรีนแลนด์มีพื้นที่ประมาณ 2.17',
    'นับรวมพื้นที่ใต้แผ่นน้ำแข็งไหม?',
    'พื้นที่รวมกรีนแลนด์',
    '2166086 km²',
    'เทียบกับนิยามพื้นที่ทั้งหมดของแหล่งที่สอง',
  ],
  [
    'africa',
    'แอฟริกามีราว 30.37',
    'ตัวเลขของแอฟริกาเป็นหน่วยอะไร?',
    'พื้นที่แอฟริกาตามสารานุกรม',
    '30365000 km²',
    'ตรวจขอบเขตเกาะและแหล่งน้ำก่อนเปรียบเทียบละเอียด',
  ],
  [
    'year',
    'ในปี ค.ศ. 1569',
    'แผนที่ของเมอร์เคเตอร์ออกมาเมื่อไร?',
    'ปีที่เสนอแผนที่เมอร์เคเตอร์',
    '1569',
    'เทียบปีบนแผนที่ฉบับประวัติศาสตร์',
  ],
  [
    'bearing',
    'ทำมุมคงที่กับทิศเหนือจริง',
    'ทำไมใช้ไม้บรรทัดวางเส้นทางได้?',
    'เส้นตรงบนแผนที่เมอร์เคเตอร์ปกติ',
    'ทิศคงที่',
    'แยกวิธีฉายแบบดั้งเดิมออกจากแบบเว็บ',
  ],
  [
    'glacier',
    'ธารน้ำแข็งเซอร์เมก คูยัลเลก',
    'ธารน้ำแข็งไหนไหลมาถึงฟยอร์ดนี้?',
    'ธารน้ำแข็งที่อิลูลิสแซตไอซ์ฟยอร์ด',
    'Sermeq Kujalleq',
    'เทียบชื่อในทะเบียนท้องถิ่นและการสะกดปัจจุบัน',
  ],
].map(([id, anchor, prompt, scope, value, next]) => ({ id, anchor, prompt, topic: id, scope, value, next }))

export function extract(input = fragments) {
  const notes = []
  function read(key, pattern) {
    const match = pattern.exec(input[key])
    if (!match || match[0] !== input[key]) throw new Error('Recheck source fragment: ' + key)
    return match[1]
  }
  function add(topic, source, locator, value, summary) {
    notes.push({ topic, source, locator, scope: questions.find((q) => q.id === topic).scope, value, summary })
  }
  const km = (s) => Number(s.replaceAll(',', ''))
  const greenland = km(read('island', /^Total area: ([1-9],\d{3},\d{3}) km2$/u))
  const africa = km(
    read(
      'africa',
      /^Africa’s total land area is approximately [1-9]\d,\d{3},\d{3} square miles \(([1-9]\d,\d{3},\d{3}) square km\)$/u,
    ),
  )
  add('island', 1, 'Total area', greenland + ' km²', 'ใช้ตัวเลขพื้นที่รวมของเกาะ รวมส่วนที่มีน้ำแข็งปกคลุม')
  add('africa', 2, 'Introduction / total land area', africa + ' km²', 'เลือกค่าประมาณในวงเล็บซึ่งเป็นตารางกิโลเมตร')
  add(
    'year',
    3,
    'Description',
    read('arc', /^presented by Gerardus Mercator in (\d{4})$/u),
    'ปีที่เกราร์ดุส เมอร์เคเตอร์นำเสนอแผนที่',
  )
  add(
    'year',
    4,
    'Opening sentence',
    read('merc', /^introduced in (\d{4}) by Gerardus Mercator$/u),
    'ปีที่นำเสนอวิธีฉายแผนที่',
  )
  for (const [key, id, locator, summary] of [
    ['course', 3, 'Distortion', 'เส้นที่รักษาทิศมักไม่ใช่ทางสั้นที่สุด'],
    ['bearing', 4, 'Navigation', 'เส้นตรงทำมุมคงที่กับทิศเหนือจริง'],
    ['straight', 5, 'Introduction', 'เส้นทางที่คงทิศปรากฏเป็นเส้นตรงบนแผนที่'],
  ]) {
    if (input[key] !== fragments[key]) throw new Error('Recheck bearing interpretation')
    add('bearing', id, locator, 'ทิศคงที่', summary)
  }
  add(
    'glacier',
    8,
    'Brief description',
    read('gl', /^Ilulissat Icefjord is the sea mouth of ([A-Za-z]+ [A-Za-z]+)$/u),
    'ชื่อธารน้ำแข็งที่ไหลออกสู่ฟยอร์ด',
  )
  return {
    ratio: africa / greenland,
    batch: {
      id: 'atlas',
      domain: 'scientific',
      scope: 'เปรียบเทียบขนาดดินแดนและการใช้แผนที่เมอร์เคเตอร์แบบดั้งเดิม',
      sources: register.map(([number, origin, reference]) => ({ number, origin, reference, issued: '' })),
      questions,
      notes,
    },
  }
}
