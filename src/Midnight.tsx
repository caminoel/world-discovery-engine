import { useRef, useState } from 'react'
import { ArrowRight, ExternalLink, MapPin, PhoneCall, Clock3 } from 'lucide-react'
import DailyPaths, { type Follow } from './DailyPaths'
import { specials } from './readingLinks'
import { anchors } from './journeys'
import { callAt, type Eve } from './callTime'

const sources = [
  ['เหตุใดเส้นแบ่งวันจึงคดเคี้ยว · NOAA', 'https://oceanservice.noaa.gov/facts/international-date-line.html'],
  ['อเมริกันซามัวอยู่ฝั่งเดิม · timeanddate', 'https://www.timeanddate.com/news/time/samoa-dateline.html'],
  ['ซามัวเลิกปรับเวลาในปี 2021 · timeanddate', 'https://www.timeanddate.com/news/time/samoa-removes-dst.html'],
  ['เวลาของอาปีอาและปาโกปาโก · IANA', 'https://data.iana.org/time-zones/tzdb/australasia'],
  ['เวลาของกรุงเทพฯ · IANA', 'https://data.iana.org/time-zones/tzdb/asia'],
  ['เมืองอาปีอา · Britannica', 'https://www.britannica.com/place/Apia'],
  ['เมืองปาโกปาโก · Britannica', 'https://www.britannica.com/place/Pago-Pago'],
  [
    'ชายฝั่งและที่มาของแผนที่ · Natural Earth',
    'https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/',
  ],
  ['ตำแหน่งเมือง · Natural Earth', anchors.midnight.url],
]

export function Dial() {
  return (
    <span className="dialCover" aria-hidden="true">
      <Clock3 size={48} strokeWidth={1.5} />
    </span>
  )
}

function Islands() {
  const [missing, setMissing] = useState(false)
  if (missing)
    return <p role="alert">โหลดแผนที่ไม่ได้ อาปีอาอยู่ฝั่งตะวันตกของเส้นแบ่งวัน ปาโกปาโกอยู่ฝั่งตะวันออก นาฬิกาด้านล่างยังใช้ได้</p>
  return (
    <svg
      className="islandPair"
      viewBox="0 0 594 294"
      role="img"
      aria-label="อาปีอาในซามัวอยู่ทางตะวันตกของเส้นแบ่งวัน ปาโกปาโกในอเมริกันซามัวอยู่ทางตะวันออก"
    >
      <defs>
        <pattern id="seaGrid" width="55" height="56.5" patternUnits="userSpaceOnUse">
          <path d="M0 0H55 M0 0V56.5" stroke="#537684" fill="none" />
        </pattern>
      </defs>
      <path fill="url(#seaGrid)" opacity=".55" d="M0 0H594V294H0Z" />
      <image href="/images/samoa-islands.svg" width="594" height="294" onError={() => setMissing(true)} />
      <path d="M379 0V294" stroke="#ffce81" strokeWidth="3" strokeDasharray="9 9" />
      {(['samoa', 'midnight'] as const).map((id) => {
        const { lon, lat } = anchors[id]
        const x = (lon + 173) * 220,
          y = (-13.3 - lat) * 226
        const west = id === 'samoa'
        return (
          <g key={id}>
            <path d={'M' + x + ' ' + y + 'v' + (west ? -35 : -55)} stroke="white" strokeWidth="2" />
            <circle cx={x} cy={y} r="15" fill="#f99a57" opacity=".45" />
            <circle cx={x} cy={y} r="8" fill="#f88c45" stroke="#102e3c" strokeWidth="3" />
            <text x={x} y={west ? 43 : 119} textAnchor="middle" fill="white" fontSize="31" fontWeight="700">
              {west ? 'อาปีอา' : 'ปาโกปาโก'}
            </text>
            <text x={x} y={west ? 76 : 151} textAnchor="middle" fill="#bde9ec" fontSize="25">
              {west ? 'ซามัว' : 'อเมริกันซามัว'}
            </text>
          </g>
        )
      })}
      <text x="357" y="260" textAnchor="end" fill="#ffda93" fontSize="26">
        เส้นแบ่งวันโดยสังเขป
      </text>
    </svg>
  )
}

function Clock({ name, city }: { name: string; city: ReturnType<typeof callAt>['apia'] }) {
  return (
    <div>
      <b>{name}</b>
      <time dateTime={city.date + 'T' + city.time}>
        <strong>{city.time}</strong>
        {city.label} <span>{city.year}</span>
      </time>
    </div>
  )
}

function savedCall(): { year: Eve; minute: number } {
  const view = history.state?.call
  return {
    year: view?.year === 2025 ? 2025 : 2011,
    minute: Number.isInteger(view?.minute) && view.minute >= 0 && view.minute <= 180 ? view.minute : 59,
  }
}

export default function Midnight({ go }: { go: Follow }) {
  const [view, setView] = useState(savedCall)
  const { year, minute } = view
  const { apia, pago, bangkok, threeDays } = callAt(year, minute)
  const clocks = useRef<HTMLDivElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  function compare() {
    if (threeDays) setView({ year: 2025, minute })
    else setView({ year: 2011, minute: 90 })
    requestAnimationFrame(() => {
      slider.current?.focus({ preventScroll: true })
      if (clocks.current && clocks.current.getBoundingClientRect().top < 90)
        clocks.current.scrollIntoView({ block: 'start' })
    })
  }
  const heading =
    year === 2025
      ? 'ชั่วโมงพิเศษหายไปไหน?'
      : threeDays
        ? 'สายเดียว สามวัน สองปี'
        : minute < 60
          ? 'ใครจะได้ฉลองปีใหม่ก่อน?'
          : 'ปาโกปาโกตามมาถึงวันสิ้นปีแล้ว'
  const story =
    year === 2025
      ? 'ซามัวเลิกปรับนาฬิกาในฤดูร้อนเมื่อปี 2021 สิ้นปี 2025 สองเมืองนี้จึงห่างกันพอดี 24 ชั่วโมง ตอนหกโมงเย็นที่ไทย ปาโกปาโกเริ่มวันสิ้นปีพร้อมกับที่อาปีอาขึ้นปีใหม่'
      : threeDays
        ? 'ลองพูดว่า “สวัสดีปีใหม่” คนที่อาปีอาเพิ่งเข้าปี 2012 ที่กรุงเทพฯ ยังเป็นวันสิ้นปี ส่วนเพื่อนที่ปาโกปาโกต้องรอให้ถึงวันสิ้นปีเสียก่อน'
        : minute < 60
          ? 'สมมติว่าเพื่อนสองคนรับสายจากคนละเกาะ ทั้งคู่อยู่ห่างกันแค่ราว 125 กม. ลองเลื่อนเวลาที่กรุงเทพฯ ให้ทั้งสามคนเห็นวันที่ต่างกัน'
          : 'ตอนหกโมงเย็นที่กรุงเทพฯ ฝั่งปาโกปาโกเพิ่งเริ่มวันที่ 31 ธันวาคม ขณะที่อาปีอาขึ้นปีใหม่มาแล้วหนึ่งชั่วโมง ลองเลื่อนกลับไปดูตอนห้าโมงเย็น'
  return (
    <article className="dailyRead midnight">
      <div className="dailyKicker">
        <MapPin size={16} />
        {specials.midnight.place} · รอตรวจสอบ
      </div>
      <h2>{specials.midnight.title}</h2>
      <div className="callBoard">
        <div className="callScene">
          <Islands />
          <div className="callClocks" ref={clocks}>
            <Clock name="อาปีอา" city={apia} />
            <Clock name="กรุงเทพฯ" city={bangkok} />
            <Clock name="ปาโกปาโก" city={pago} />
          </div>
        </div>
        <div className="callDesk">
          <div className="callYears" role="group" aria-label="เลือกวันสิ้นปีที่กรุงเทพฯ">
            {([2011, 2025] as const).map((y) => (
              <button key={y} aria-pressed={year === y} onClick={() => setView({ ...view, year: y })}>
                สิ้นปี {y}
              </button>
            ))}
          </div>
          <label htmlFor="call-minute">
            <PhoneCall size={17} /> เวลาโทรจากกรุงเทพฯ <b>{bangkok.time}</b>
          </label>
          <input
            type="range"
            id="call-minute"
            ref={slider}
            min="0"
            max="180"
            value={minute}
            aria-valuetext={
              bangkok.time +
              ' น. กรุงเทพฯ อาปีอา ' +
              apia.label +
              ' ' +
              apia.time +
              ' ปาโกปาโก ' +
              pago.label +
              ' ' +
              pago.time
            }
            onChange={(e) => setView({ ...view, minute: e.target.valueAsNumber })}
          />
          <div className="callPresets">
            {[59, 60, 120].map((n) => (
              <button key={n} aria-pressed={minute === n} onClick={() => setView({ ...view, minute: n })}>
                {callAt(year, n).bangkok.time}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h3>{heading}</h3>
            <p>{story}</p>
            {threeDays && (
              <p>
                ช่วงนี้มีแค่หนึ่งชั่วโมง ตั้งแต่ 17:00 ถึงก่อน 18:00 น. ของไทย สองเกาะอยู่คนละฝั่งเส้นแบ่งวัน
                และซามัวเร่งนาฬิกาช่วงฤดูร้อนอีกหนึ่งชั่วโมง จึงต่างกันถึง 25 ชั่วโมง
              </p>
            )}
          </div>
          <button className="callJump" onClick={compare}>
            {year === 2025
              ? 'กลับไปห้าโมงครึ่งปี 2011'
              : threeDays
                ? 'ลองโทรเวลาเดิมในปี 2025'
                : 'ลองโทรตอนห้าโมงครึ่ง'}{' '}
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
      <details className="dailySources">
        <summary>ทำไมนาฬิกาต่างกันเกินหนึ่งวัน?</summary>
        <p>
          ซามัวเปลี่ยนฝั่งเส้นแบ่งวันปลายปี 2011 แต่อเมริกันซามัวยังอยู่ฝั่งเดิม ความต่างของเวลามาตรฐานคือ 24 ชั่วโมง
          ส่วนอีกหนึ่งชั่วโมงขึ้นอยู่กับการปรับเวลาในฤดูร้อนของซามัว
        </p>
        <p>
          การโทรเป็นสถานการณ์สมมติ ใช้เวลาไทยวันที่ 31 ธันวาคม เฉพาะสองปีที่เลือก แผนที่แสดงเกาะหลักบางส่วน
          เส้นประเป็นเพียงภาพอธิบาย ระยะทางวัดตรงระหว่างจุดเมืองโดยประมาณจาก Natural Earth
        </p>
        {sources.map(([name, url]) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {name} <ExternalLink size={14} />
          </a>
        ))}
      </details>
      <DailyPaths
        from="midnight"
        go={(to, initial) => {
          history.replaceState({ ...history.state, call: view }, '')
          go(to, initial)
        }}
      />
    </article>
  )
}
