export async function request(path, data) {
  const response = await fetch(
    '/api/' + path,
    data
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
      : {},
  )
  if (!response.ok)
    throw Error(
      response.status === 409
        ? 'ร่างเปลี่ยนจากอีกหน้าหนึ่งแล้ว โปรดคัดลอกส่วนที่แก้ไว้แล้วเปิดใหม่'
        : response.status === 413
          ? 'ข้อมูลเกินพื้นที่ของร่างนี้ กรุณาลดขนาด'
          : 'ติดต่อสมุดไม่ได้ กรุณาลองใหม่',
    )
  return response.json()
}
export const dateOf = (id) => [id.slice(4, 8), id.slice(8, 10), id.slice(10, 12)].join('-')
let version
globalThis.readerShelf = {
  favorite: (topic) => request('favorite', { topic, on: true }),
  async load(topic) {
    const data = await request('book?topic=' + encodeURIComponent(topic))
    version = data.version
    return data.history
  },
  async save(topic, brand, draft) {
    const data = await request('book', { topic, brand, version, draft })
    version = data.version
    return data.history
  },
  async topic() {
    const id = location.hash.slice(1)
    if (!/^day-\d{8}-[1-5]$/.test(id)) return
    try {
      const s = (await request('daily?day=' + dateOf(id))).stories.find((x) => x.id === id)
      if (!s) throw Error()
      return {
        ...s,
        image: 'images/world-land.svg',
        alt: 'แผนที่โลก · Natural Earth',
        href: '/#' + id,
        care: 'ต้นฉบับจาก AI · ตรวจทานก่อนเผยแพร่',
      }
    } catch {
      document.querySelector('main').textContent = 'เปิดเรื่องประจำวันไม่ได้ กรุณาโหลดอีกครั้ง'
      throw Error('Missing issue')
    }
  },
}
