import { useRef, useState } from 'react'
import { ArrowRight, ExternalLink, MapPin, RotateCcw } from 'lucide-react'
import DailyPaths, { type Follow } from './DailyPaths'
import { specials } from './readingLinks'
import { midnights } from './samoaDates'

const accounts = {
  2011: {
    before: [
      'ลองนัดคนที่ซามัววันศุกร์นี้',
      'ที่กรุงเทพฯ เป็นบ่ายวันศุกร์ที่ 30 ธันวาคมแล้ว แต่ที่ซามัวยังเป็นคืนวันพฤหัสบดี เหลืออีกวินาทีเดียวก็เที่ยงคืน คุณจะนัดเจอกันตอนเช้าวันศุกร์ได้ไหม?',
    ],
    after: [
      'นัดนี้ไม่มีวันมาถึง',
      'ซามัวข้ามวันศุกร์ที่ 30 ธันวาคมไปทั้งวัน ขณะที่กรุงเทพฯ เพิ่งห้าโมงเย็นวันศุกร์ ริโก ตูไป นักข่าวในซามัว เล่าว่ารถแล่นวนรอบนาฬิกากลางเมืองพร้อมเสียงแตรฉลอง',
      'ก่อนหน้านั้น พอถึงวันศุกร์ที่ซามัว ฝั่งนิวซีแลนด์ก็หยุดสุดสัปดาห์แล้ว ซามัวจึงข้ามเส้นแบ่งวันไปอยู่ฝั่งเดียวกับนิวซีแลนด์และออสเตรเลีย เพื่อให้มีวันทำงานตรงกันมากขึ้น',
    ],
  },
  1892: {
    before: [
      'ถ้าเขียนจดหมายคืนนี้ จะลงวันที่อะไร?',
      'ย้อนกลับไป 119 ปี เรือจากซานฟรานซิสโกแวะมาที่ซามัวกันมากขึ้น กษัตริย์ซามัวประกาศให้ชาวซามัวหันไปนับวันตามฝั่งอเมริกา ลองรอจนพ้นเที่ยงคืนแล้วค่อยลงวันที่ในจดหมาย',
    ],
    after: [
      'วันจันทร์ที่ 4 กรกฎาคม อีกครั้ง',
      'มาร์กาเร็ต สตีเวนสัน เขียนจดหมายเล่าว่า ในที่สุดเธอก็ได้วันหนึ่งเพิ่มมาสมใจ สัปดาห์นั้นทุกคนต้องใช้ชีวิตในวันจันทร์ถึงสองหน',
      'สมัยที่ติดต่อกับออสเตรเลียเป็นหลัก ซามัวเคยนับวันตามออสเตรเลีย พอเรือจากอเมริกามากขึ้น ปฏิทินก็เปลี่ยนตาม คนบนเกาะข้ามเส้นแบ่งวันได้ทั้งที่อยู่ที่เดิม',
    ],
  },
}

const sources = [
  [
    'จดหมายของมาร์กาเร็ต สตีเวนสันและข่าวปี 1892 · R. H. van Gent',
    'https://webspace.science.uu.nl/~gent0113/idl/idl_alaska_samoa.htm',
  ],
  ['เสียงฉลองและเหตุผลที่ซามัวข้ามวันศุกร์ · BBC', 'https://www.bbc.com/news/world-asia-16351377'],
  ['ประวัติการเปลี่ยนเวลาของซามัว · IANA', 'https://data.iana.org/time-zones/tzdb/australasia'],
  ['เวลาในกรุงเทพฯ · IANA', 'https://data.iana.org/time-zones/tzdb/asia'],
]

function savedView() {
  const v = history.state?.samoa
  return { year: v?.year === 1892 ? (1892 as const) : (2011 as const), after: v?.after === true }
}

export default function Samoa({ go }: { go: Follow }) {
  const [view, setView] = useState(savedView)
  const { year, after } = view
  const desk = useRef<HTMLDivElement>(null)
  function switchYear() {
    setView({ year: year === 2011 ? 1892 : 2011, after: false })
    requestAnimationFrame(() => {
      desk.current
        ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
        ?.focus({ preventScroll: true })
      if (desk.current && desk.current.getBoundingClientRect().top < 80)
        desk.current.scrollIntoView({ block: 'start' })
    })
  }
  const date = midnights[year][after ? 1 : 0]
  const [heading, ...paragraphs] = accounts[year][after ? 'after' : 'before']
  return (
    <article className="dailyRead samoa">
      <div className="dailyKicker">
        <MapPin size={16} />
        {specials.samoa.place} · รอตรวจสอบ
      </div>
      <h2>{year === 2011 ? specials.samoa.title : 'วันจันทร์จะยาวถึง 48 ชั่วโมงได้ไหม?'}</h2>
      <div className="islandScene">
        <div className="islandText clockDesk" ref={desk}>
          <div role="group" aria-label="เลือกปีในซามัว">
            {([2011, 1892] as const).map((y) => (
              <button key={y} aria-pressed={year === y} onClick={() => setView({ year: y, after: false })}>
                ค.ศ. {y}
              </button>
            ))}
          </div>
          <div className="samoaClock" aria-live="polite" aria-atomic="true">
            <div className="tearOff" key={year + '-' + after}>
              <b>วัน{date.weekday}</b>
              <strong>{date.day}</strong>
              {year === 2011 ? 'ธันวาคม' : 'กรกฎาคม'} {year}
            </div>
            <div className="localTime">
              ซามัว <b>{date.time}</b>
            </div>
            {'bangkok' in date ? (
              <div>กรุงเทพฯ · ศุกร์ 30 ธ.ค. · {date.bangkok}</div>
            ) : (
              <div>{after ? 'วันจันทร์รอบที่สอง' : 'ก่อนเปลี่ยนวัน'}</div>
            )}
          </div>
          <button className="islandNext" onClick={() => setView({ year, after: !after })}>
            {after ? (
              <>
                <RotateCcw size={17} /> ย้อนกลับ 1 วินาที
              </>
            ) : (
              <>
                เดินหน้า 1 วินาที <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
        <div className="islandText" aria-live="polite">
          <h3>{heading}</h3>
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {after && (
            <button className="otherYear" onClick={switchYear}>
              {year === 2011 ? 'ย้อน 119 ปีไปดูวันที่ซ้ำกัน' : 'กลับไปดูวันศุกร์ที่หายไป'} <ArrowRight size={17} />
            </button>
          )}
        </div>
      </div>
      <details className="dailySources">
        <summary>อ่านจดหมายเก่าและที่มาของเวลา</summary>
        <p>
          ปฏิทินจำลองวินาทีก่อนและหลังการเปลี่ยนวันที่ตามฐานข้อมูลเขตเวลา ปี 1892 ใช้เวลาท้องถิ่นของอาปีอาที่คำนวณย้อนหลัง
          เวลาบนนาฬิกาแต่ละเรือนในยุคนั้นอาจต่างกัน
        </p>
        <p>เรื่องวันจันทร์สองครั้งเรียบเรียงจากจดหมายที่ยกมาในหัวข้อ Samoa ส่วนเสียงฉลองมาจากรายงานข่าวปี 2011</p>
        {sources.map(([name, url]) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {name} <ExternalLink size={14} />
          </a>
        ))}
      </details>
      <DailyPaths
        from="samoa"
        go={(to, initial) => {
          history.replaceState({ ...history.state, samoa: view }, '')
          go(to, initial)
        }}
      />
    </article>
  )
}
