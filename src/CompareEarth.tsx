import { useState } from 'react'
import { ArrowLeft, ArrowLeftRight, ArrowRight, Earth, Sun, Network } from 'lucide-react'
import { leads, places, type Lead } from './catalog'
import { compareRoute, notes, pins, reference } from './geo'
import { branches } from './connections'
import { daylight, frame, months, pairFor, pinView, scope, separation, solarSource } from './comparison'
import { Sources, coords } from './World'
import './comparison.css'

type Pair = [Lead, Lead]
type Settings = { overview: boolean; month: number }
type Go = (route: string, initial?: { comparison: Settings }) => void
const letters = ['A', 'B']
const shortMonths = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
]
const duration = (minutes: number) =>
  Math.floor(minutes / 60) + ' ชม. ' + String(minutes % 60).padStart(2, '0') + ' นาที'

function PairMap({ pair, overview, toggle }: { pair: Pair; overview: boolean; toggle: () => void }) {
  const [a, b] = pair.map((l) => l.place)
  const { first, second, group, corner, zoom } = pinView(a, b, overview)
  const [base, setBase] = useState<'loading' | 'ready' | 'error'>('loading')
  const [lakeError, setLakeError] = useState(false)
  const [attempt, retry] = useState(0)
  const distance = separation(pins[a], pins[b])
  const points = group ? [{ x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 }] : [first, second]
  const equator = corner.y + (frame.height / 2) * zoom
  const gridStep = zoom > 12 ? 2 : zoom > 4 ? 5 : zoom > 2 ? 10 : 30
  return (
    <section className="pairMap">
      <div className="pairLegend">
        <span>
          <Earth size={17} /> เทียบตำแหน่ง
        </span>
        <button aria-pressed={overview} onClick={toggle}>
          {overview ? 'ขยายดูคู่ที่เลือก' : 'ดูทั้งโลก'}
        </button>
      </div>
      <div
        className="pairSurface"
        role="img"
        aria-label={places[a] + ' กับ ' + places[b] + (base !== 'ready' ? ' · แผนที่ยังไม่พร้อม' : '')}
      >
        <div
          key={attempt}
          className="pairLayers"
          style={{
            left: (100 * corner.x) / frame.width + '%',
            top: (100 * corner.y) / frame.height + '%',
            width: 100 * zoom + '%',
            height: 100 * zoom + '%',
          }}
        >
          <img
            src="/images/world-land.svg"
            alt=""
            onLoad={() => setBase('ready')}
            onError={() => setBase('error')}
          />
          {!lakeError && base === 'ready' && (
            <img src="/images/world-lakes.svg" alt="" onError={() => setLakeError(true)} />
          )}
        </div>
        {base === 'ready' && (
          <svg viewBox="0 0 720 360" aria-hidden="true">
            {Array.from({ length: 180 / gridStep - 1 }, (_, i) => {
              const lat = 90 - (i + 1) * gridStep
              const y = equator - lat * 2 * zoom
              if (!lat || y < 14 || y > frame.height - 6) return null
              return (
                <g key={lat}>
                  <path d={`M0 ${y}H720`} stroke="#d7f8f2" opacity=".21" />
                  <text x="8" y={y - 5} fill="#eff6ee" fontSize="16" stroke="#223c42" paintOrder="stroke">
                    {Math.abs(lat)}°{lat > 0 ? 'N' : 'S'}
                  </text>
                </g>
              )
            })}
            {equator > 0 && equator < 360 && (
              <g>
                <path d={`M0 ${equator}H720`} stroke="#ffefbc" opacity=".7" strokeDasharray="6 6" />
                <text x="10" y={equator - 7} fill="#fff5cc" fontSize="18">
                  0°
                </text>
              </g>
            )}
            {points.map(({ x, y }, i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <circle r="32" fill={i ? '#67dfd3' : '#ffcb73'} opacity=".22" />
                <circle r="22" fill={i ? '#82eadb' : '#ffd182'} stroke="#fff" />
                <text textAnchor="middle" y="7" fontSize={group ? 18 : 21} fill="#0b2c3e" fontWeight="700">
                  {group ? 'A+B' : letters[i]}
                </text>
              </g>
            ))}
          </svg>
        )}
        {base !== 'ready' && <span>{base === 'loading' ? 'กำลังเปิดแผนที่…' : 'เปิดแผนที่ไม่ได้'}</span>}
      </div>
      {(base === 'error' || lakeError) && (
        <p role="alert">
          {lakeError ? 'ชั้นทะเลสาบไม่พร้อม' : 'ใช้ข้อมูลพิกัดด้านล่างได้'}{' '}
          <button
            onClick={() => {
              setLakeError(false)
              setBase('loading')
              retry((n) => n + 1)
            }}
          >
            ลองอีกครั้ง
          </button>
        </p>
      )}
      <div className="pairCaption">
        <strong>
          {a === b ? 'หมุดอ้างอิงเดียวกัน' : 'ห่างกันประมาณ ' + distance.toLocaleString('en-US') + ' กม.'}
        </strong>
        <span>{a === b ? 'จุดศึกษาอาจต่างกัน' : group ? 'หมุดอยู่ใกล้กันในมาตราส่วนนี้' : 'ระหว่างหมุดบนทรงกลม'}</span>
      </div>
    </section>
  )
}

function SunChart({ pair, month, change }: { pair: Pair; month: number; change: (m: number) => void }) {
  const series = months.map((_, i) => pair.map((l) => daylight(pins[l.place].lat, i + 1)))
  const [a, b] = series[month - 1]
  const delta = Math.abs(a - b)
  return (
    <section className="panel sunChart">
      <h2>
        <Sun size={20} /> ความยาวกลางวัน <small>15 {months[month - 1]}</small>
      </h2>
      <div className="sunValues" aria-live="polite">
        {pair.map((l, i) => (
          <div key={l.id}>
            <span>
              <b>{letters[i]}</b>
              {places[l.place]}
            </span>
            <strong>{duration(series[month - 1][i])}</strong>
          </div>
        ))}
      </div>
      <div className="monthBars" aria-label="เลือกเดือนเพื่อเทียบแสงกลางวัน">
        {series.map((values, i) => (
          <button
            key={i}
            aria-pressed={month === i + 1}
            aria-label={months[i] + ' · A ' + duration(values[0]) + ' · B ' + duration(values[1])}
            onClick={() => change(i + 1)}
          >
            <span>
              {values.map((v, j) => (
                <i key={j} style={{ height: (100 * v) / (24 * 60) + '%' }} />
              ))}
            </span>
            <small>{shortMonths[i]}</small>
          </button>
        ))}
      </div>
      <input
        type="range"
        min="1"
        max="12"
        value={month}
        aria-label="เดือนที่เปรียบเทียบ"
        aria-valuetext={months[month - 1]}
        onChange={(e) => change(Number(e.target.value))}
      />
      <p>
        {delta
          ? letters[a > b ? 0 : 1] + ' มีกลางวันยาวกว่าอีกหมุดประมาณ ' + duration(delta)
          : 'ทั้งสองหมุดมีช่วงกลางวันเท่ากันเมื่อปัดเป็นนาที'}
      </p>
      <small>ค่าประมาณที่หมุด · แตะแท่งหรือเลื่อนเดือน · เส้นประคือ 12 ชั่วโมง</small>
    </section>
  )
}

function Compare({ pair, go, back }: { pair: Pair; go: Go; back: () => void }) {
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = history.state?.comparison
    return {
      month: Number.isInteger(saved?.month) && saved.month >= 1 && saved.month <= 12 ? saved.month : 6,
      overview: saved?.overview === true,
    }
  })
  function update(change: Partial<Settings>) {
    const comparison = { ...settings, ...change }
    history.replaceState({ ...history.state, comparison }, '')
    setSettings(comparison)
  }
  const [a, b] = pair
  const edge = branches(a).find((item) => item.target === b)
  const select = (left: string, right: string) => go(compareRoute(left, right), { comparison: settings })
  const opposed = pins[a.place].lat * pins[b.place].lat < 0
  return (
    <div className="comparison">
      <div className="compareNav">
        <button onClick={back}>
          <ArrowLeft size={16} /> ย้อนกลับ
        </button>
        <button onClick={() => go('earth')}>
          แผนที่สำรวจ <Earth size={16} />
        </button>
      </div>
      <div className="pairChoices">
        {pair.map((l, i) => (
          <label key={letters[i]}>
            <b>{letters[i]}</b>
            <select
              value={l.id}
              aria-label={'คำถาม ' + letters[i]}
              onChange={(e) => (i ? select(a.id, e.target.value) : select(e.target.value, b.id))}
            >
              {leads.map((o) => (
                <option key={o.id} value={o.id} disabled={pair[1 - i] === o}>
                  {places[o.place]} · {o.topic}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button onClick={() => select(b.id, a.id)} aria-label="สลับสองคำถาม">
          <ArrowLeftRight size={18} />
        </button>
      </div>
      <div className="compareGrid">
        <PairMap
          pair={pair}
          overview={settings.overview}
          toggle={() => update({ overview: !settings.overview })}
        />
        <SunChart pair={pair} month={settings.month} change={(month) => update({ month })} />
      </div>
      <div className="comparePrompt">
        <h2>
          {a.place === b.place
            ? 'หมุดเดียวกัน แต่กำลังศึกษาเรื่องเดียวกันหรือเปล่า?'
            : opposed
              ? 'เดือนเดียวกันในคนละซีกโลก มีเวลารับแสงต่างกันแค่ไหน?'
              : 'ละติจูดต่างกันแค่ไหน จึงจะเห็นความต่างของกลางวัน?'}
        </h2>
        <p>
          {a.place === b.place
            ? 'ลองเทียบขนาดพื้นที่และช่วงเวลาที่แต่ละคำถามต้องใช้'
            : 'ลองสลับเดือนมิถุนายนกับธันวาคม แล้วดูว่าความต่างระหว่าง A และ B เปลี่ยนอย่างไร'}
        </p>
        <small>แบบจำลองที่หมุดอ้างอิง ไม่บอกสภาพอากาศ แสงบนยอดเขา หรือสภาพจริงในอดีต</small>
      </div>
      <div className="compareGrid">
        {pair.map(({ id, place, title }, i) => {
          const source = reference(place)
          const [area, period] = scope[id]
          return (
            <article key={id} className="panel placeBrief">
              <h2>
                <b>{letters[i]}</b>
                {places[place]} <small>{coords(place)}</small>
              </h2>
              <h3>{title}</h3>
              <dl>
                <dt>พื้นที่ที่ควรตรวจ</dt>
                <dd>{area}</dd>
                <dt>ช่วงเวลาที่ควรเทียบ</dt>
                <dd>{period}</dd>
                <dt>ข้อจำกัดของหมุด</dt>
                <dd>{notes[place]}</dd>
              </dl>
              <a target="_blank" rel="noreferrer" href={source.url}>
                {source.label}
                {place === 'Tambora' ? '' : ' (ZIP)'}
              </a>
              <button className="link" onClick={() => go('topic/' + id)}>
                เปิดเรื่อง {letters[i]} <ArrowRight size={15} />
              </button>
            </article>
          )
        })}
      </div>
      <section className="panel compareLink">
        <h2>
          <Network size={19} />
          {edge ? 'คำถามที่เชื่อมจาก A ไป B' : 'คู่เปรียบเทียบที่เลือกเอง'}
        </h2>
        <p>{edge?.why ?? 'ยังไม่มีเส้นแนะนำจาก A ไป B การวางสองเรื่องเทียบกันไม่ได้สร้างความสัมพันธ์ใน Connections'}</p>
        {edge?.check && <p>{edge.check}</p>}
        <small>ข้อเสนอเพื่อค้นคว้า · ตำแหน่งและช่วงเวลาเพียงอย่างเดียวยืนยันเหตุและผลไม่ได้</small>
        {edge && (
          <button className="link" onClick={() => go('connections/' + a.id + '/' + b.id)}>
            ดูเส้นนี้ใน Connections <ArrowRight size={15} />
          </button>
        )}
      </section>
      <details className="compareMethods">
        <summary>วิธีคำนวณและข้อจำกัด</summary>
        <p>
          ใช้ละติจูดของหมุดประมาณเวลาระหว่างดวงอาทิตย์ขึ้นกับตกวันที่ 15 ของแต่ละเดือนในปี 365 วัน ตามสูตร NOAA ที่มุมเซนิท
          90.833° คำนวณมุมเดคลิเนชันตอนเที่ยงและปัดผลเป็นนาที สมมติขอบฟ้าราบ ไม่รวมภูมิประเทศและเมฆ
        </p>
        <a href={solarSource} rel="noreferrer" target="_blank">
          NOAA · General Solar Position Calculations (PDF) หน้า 1–2
        </a>
        <p>
          ระยะตามส่วนโค้งสั้นบนทรงกลมสมมติรัศมี 6,371 กม. ปัดเป็นหลักสิบกิโลเมตร ใช้เทียบจุดอ้างอิงเท่านั้น
          ไม่ใช้วางเส้นทางเดินทางหรือระบุระยะของเหตุการณ์
        </p>
      </details>
      <Sources />
    </div>
  )
}
export default function CompareEarth({ route, go, back }: { route: string; go: Go; back: () => void }) {
  const pair = pairFor(route)
  if (!pair)
    return (
      <section className="panel">
        <p role="alert">เลือกคำถามที่มีอยู่สองข้อที่ต่างกัน</p>
        <button className="link" onClick={() => go('earth')}>
          กลับแผนที่สำรวจ
        </button>
      </section>
    )
  return <Compare key={route} pair={pair} go={go} back={back} />
}
