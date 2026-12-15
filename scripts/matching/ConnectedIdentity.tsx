import { createRoot } from 'react-dom/client'

const palette = [
  ['Petrol', '#063C3C', 'พื้นหลักและตัวอักษร'],
  ['Lime', '#D3F658', 'เน้นคำถาม'],
  ['Mint', '#6CD6BF', 'เส้นและภาพประกอบ'],
  ['Ivory', '#FAF7EB', 'พื้นอ่านยาว'],
]
function Identity({ back }: { back: string }) {
  return (
    <section className="cw-book">
      <div className="cw-row">
        <a href={'/#social' + back}>‹ กลับไป Social Media</a>
        <span>แบบเสนอ · 01</span>
      </div>
      <div className="cw-hero">
        <h1>
          <img src="/connected/reverse.svg" alt="หมอๆ ตะลุยโลก" />
        </h1>
        <p lang="en">Everything is Connected.</p>
        เริ่มจากเรื่องใกล้ตัว แล้วค่อยเห็นว่าโลกเชื่อมกันอย่างไร
        <div className="cw-download">
          <a href="/connected/identity.zip" download="connected-world.zip">
            ดาวน์โหลดชุดโลโก้และปก
          </a>
          <a href="/connected/guide.pdf" target="_blank" rel="noreferrer">
            เปิดคู่มือ PDF · 5 หน้า
          </a>
        </div>
      </div>
      <h2>เริ่มต้นด้วยคำถาม</h2>
      <p>ถ้าเดินผ่านกังหันลม เราอาจเงยหน้ามองใบพัดก่อน ลองก้มลงดูระดับน้ำในคลอง แล้วคำถามอีกแบบจะตามมา</p>
      <div className="cw-posts">
        <figure>
          <a download href="/connected/kinderdijk.svg">
            <img src="/connected/kinderdijk.svg" alt="ถ้าคลองสูงกว่าทุ่ง ระบายน้ำยังไง?" />
          </a>
          <figcaption>ภูมิศาสตร์ · โปสเตอร์ 4:5</figcaption>
        </figure>
        <figure>
          <a download href="/connected/ice.svg">
            <img src="/connected/ice.svg" alt="ก่อนมีตู้เย็น น้ำแข็งข้ามทะเลได้ยังไง?" />
          </a>
          <figcaption>ประวัติศาสตร์ · จัตุรัส 1:1</figcaption>
        </figure>
      </div>
      <p>แตะภาพประกอบเพื่อดาวน์โหลดปก SVG</p>
      <h2>เครื่องหมายคำถามบนลูกโลก</h2>
      <p>ใช้สัญลักษณ์เดี่ยวเป็นรูปโปรไฟล์ ส่วนปกบทความใช้โลโก้เต็ม เว้นที่ว่างรอบโลโก้ครึ่งหนึ่งของความกว้างลูกโลก</p>
      <div className="cw-logos">
        {['logo', 'reverse', 'profile'].map((id, i) => (
          <a key={id} href={'/connected/' + id + '.svg'} download>
            <img src={'/connected/' + id + '.svg'} alt="" />
            <span>{['บนพื้นสว่าง', 'บนพื้นเข้ม', 'รูปโปรไฟล์'][i]} · SVG</span>
          </a>
        ))}
      </div>
      <p>ไฟล์ ZIP มีโลโก้พื้นโปร่งใสทั้งสองสี รูปโปรไฟล์ 1080 × 1080 พิกเซล และภาพประกอบต้นฉบับทั้งสองเรื่อง</p>
      <h2>สีและตัวอักษร</h2>
      <div className="cw-palette">
        {palette.map(([label, code, use]) => (
          <div key={code}>
            <b>{label}</b>
            <strong>{code}</strong>
            {use}
          </div>
        ))}
      </div>
      <p>
        ใช้ IBM Plex Sans Thai สำหรับหัวเรื่องและเนื้อหาไทย ใช้ Inter Tight สำหรับชื่อภาษาอังกฤษและตัวเลข
        ทั้งสองแบรนด์ใช้ฟอนต์ร่วมกัน
      </p>
      <h2>เรื่องเดียว เล่าได้สองมุม</h2>
      <div className="cw-voices">
        <div>
          <b>หมอๆ ตะลุยโลก</b>
          <p>ถ้าคลองอยู่สูงกว่าทุ่ง น้ำจะไหลออกไปทางไหน?</p>
        </div>
        <div>
          <b>Patourlogy</b>
          <p>ลองยืนบนคันดินที่คินเดอร์ไดก์ (Kinderdijk) แล้วมองกังหันทั้งสองแถวจากระดับสายตา</p>
        </div>
      </div>
      <a className="cw-try" href="/#social/water">
        ดูโพสต์คินเดอร์ไดก์ของทั้งสองแบรนด์ ›
      </a>
    </section>
  )
}
export function renderIdentity(main: HTMLElement, source?: string) {
  const root = createRoot(main)
  const back = source && /^[a-z0-9-]+$/.test(source) ? '/' + source : ''
  root.render(<Identity back={back} />)
  return () => root.unmount()
}
