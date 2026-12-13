import { useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  Trees,
  Snowflake,
  CalendarDays,
  ScanSearch,
  MapPin,
} from 'lucide-react'
import { citation, issue, listPath, mapX, views, years, edition, type Entry } from './daily'
import OrbitReader from './OrbitReader'
import { getStory } from './orbit'
import './daily.css'

type Ice = Extract<Entry, { kind: 'ice' }>
type Forest = Extract<Entry, { kind: 'forest' }>
type Props = { route: string; go: (to: string) => void; back: () => void }

function Cover({ forest }: { forest: boolean }) {
  return (
    <svg className="issueArt" viewBox="0 0 600 320" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="dawn" x2="0" y2="1">
          <stop stopColor={forest ? '#44716b' : '#225273'} />
          <stop offset=".45" stopColor={forest ? '#ffcf87' : '#f5bc98'} />
          <stop offset=".7" stopColor={forest ? '#d78e54' : '#ec937c'} />
        </linearGradient>
        <linearGradient id="water" x2="0" y2="1">
          <stop stopColor="#477f92" />
          <stop offset="1" stopColor="#0a304d" />
        </linearGradient>
        <pattern id="pines" width="38" height="112" patternUnits="userSpaceOnUse">
          <path
            d="M0 112 10 68H6L12 44H9L16 12 24 50H21L31 91 25 87 32 112Z M20 112 30 78H27L32 51 41 99V112Z"
            fill="#0e3835"
          />
        </pattern>
      </defs>
      <path fill="url(#dawn)" d="M0 0H600V320H0Z" />
      <circle cx="410" cy="101" r="50" fill="#ffe7a6" />
      <path
        fill="#ffecce"
        opacity=".55"
        d="m456 86 44-3 14-6 39-1 23 5 24 1v4zM197 111l78-5 15-7 18 1 9 4 35 2 33 5zM316 61l25-4 65 4z"
      />
      <path
        fill={forest ? '#739080' : '#668297'}
        d="M0 186 92 101 137 129 204 104 287 161 343 133 417 163 459 138 479 145 540 108 600 132V320H0Z"
      />
      {forest ? (
        <>
          <path fill="#406c59" d="M0 142Q114 75 262 163T518 178L600 124V320H0Z" />
          <path fill="#1d5249" d="M0 192Q134 131 309 230Q404 270 600 170V320H0Z" />
          <path fill="#e1bc70" d="M380 223Q510 236 397 256T475 320H321Q265 273 381 254T380 223" />
          <path fill="url(#pines)" d="M0 112H238L337 278V320H0ZM438 238H600V320H439Z" />
          <path fill="#0e3835" d="M0 217 340 293 360 320H0ZM431 302 600 248V320H424Z" />
        </>
      ) : (
        <>
          <path fill="url(#water)" d="M0 184H600V320H0Z" />
          <path fill="#92c6d4" opacity=".5" d="M162 215 492 209 509 228 428 231 451 244 337 264 216 233Z" />
          <path fill="#3985a0" d="m176 210 36-48 62-8 32-55 28-8 48 19 42 56 35-9 48 53-32 8-184 5z" />
          <path
            fill="#d6f1f0"
            d="m176 210 36-48 62-8 32-55 28-8 48 19 42 56 35-9 48 53-46-33-26 15-46-15-45-54-52 32-17 38-40-11z"
          />
          <path fill="#fff9e7" d="m306 99 28-8 48 19-30 5-66 30zM389 177l35-11 35-9-24 24z" />
          <path fill="#9cdfdf" d="m344 123-17 88-50 10 15-66zM389 177l46 15-35 25z" />
          <path fill="#266587" d="m344 123 45 54 11 40-59 4zM461 177l46 33-58 7zM216 193l53 24-93-7z" />
          <path
            fill="#cde6ed"
            d="M120 226 216 223 372 226 203 228ZM301 241l96-3 42 3zM471 220l75-4 54 5zM413 275l62-4 78 4zM241 286l139-4-48 6zM485 189l82-4 33 5z"
          />
          <path fill="#8cc8d6" d="m460 292 53-17 87 9v36H483ZM0 286l76-37 130 25 85 46H0Z" />
          <path fill="#ecf7f1" d="m460 292 53-17 87 9-99 7zM0 286l76-37 130 25-99-4z" />
        </>
      )}
    </svg>
  )
}

function IceChart({ entry }: { entry: Ice }) {
  const [pacific, setPacific] = useState(false)
  const [failed, setFailed] = useState(false)
  return (
    <section className="dailyChart">
      <h3>เทียบตำแหน่งสองวัน</h3>
      <div className="dailySwitch">
        <button aria-pressed={!pacific} onClick={() => setPacific(false)}>
          กึ่งกลางที่ 0°
        </button>
        <button aria-pressed={pacific} onClick={() => setPacific(true)}>
          กึ่งกลางที่ 180°
        </button>
      </div>
      <svg
        viewBox="0 0 720 360"
        role="img"
        aria-label={'แผนที่ตำแหน่งโดยประมาณ กึ่งกลางที่ ' + (pacific ? '180' : '0') + ' องศา'}
      >
        <rect width="720" height="360" fill="#143951" />
        {!failed &&
          (pacific ? [-360, 360] : [0]).map((x) => (
            <image
              key={x}
              href="/images/world-land.svg"
              x={x}
              y="0"
              width="720"
              height="360"
              onError={() => setFailed(true)}
            />
          ))}
        <path
          d="M0 60H720M0 120H720M0 180H720M0 240H720M0 300H720M120 0V360M240 0V360M360 0V360M480 0V360M600 0V360"
          stroke="#ffffff3b"
          strokeDasharray="4 5"
        />
        {entry.points.map((p, i) => {
          const x = mapX(p.lon, pacific),
            y = 180 - 2 * p.lat
          // Keep labels on opposite sides even when the two observations nearly coincide.
          const left = x < mapX(entry.points[1 - i].lon, pacific)
          const labelX = Math.max(24, Math.min(696, x + (left ? -30 : 30)))
          const labelY = y - 36
          const color = i ? '#ffcd77' : '#f1fbff'
          return (
            <g key={p.date}>
              <path d={'M' + x + ' ' + y + 'L' + labelX + ' ' + labelY} stroke={color} strokeWidth="2" />
              <circle cx={x} cy={y} r={i ? 4 : 7} fill={color} stroke="#173049" strokeWidth="2" />
              <circle cx={labelX} cy={labelY} r="20" fill={color} />
              <text
                x={labelX}
                y={labelY + 8}
                textAnchor="middle"
                fontSize="24"
                fontWeight="700"
                fill="#0b2939"
              >
                {i ? 'B' : 'A'}
              </text>
            </g>
          )
        })}
      </svg>
      {failed && <p role="alert">โหลดแผ่นดินไม่ได้ ดูพิกัดด้านล่างได้</p>}
      {entry.points.map((p, i) => (
        <div key={p.date} className="dailyPoint">
          <b>{i ? 'B' : 'A'}</b>
          <time>{p.date}</time>{' '}
          <span>
            {p.lat}°, {p.lon}°
          </span>
        </div>
      ))}
      <small>วันที่ UTC · ละติจูด, ลองจิจูด · แผนที่ Natural Earth</small>
      {'note' in entry && <p>{entry.note} ระยะย่อยปัดทีละ 10 กม.</p>}
      <p aria-live="polite">
        {entry.id === 'b22f' &&
          (pacific
            ? 'เมื่อย้ายขอบแผนที่ จุดทั้งสองจะอยู่ใกล้กัน ลองสลับกลับเพื่อเทียบ'
            : 'ลองย้ายเส้น 180° มาไว้กลางแผนที่ แล้วดูว่าจุด A กับ B อยู่ตรงไหน')}
      </p>
    </section>
  )
}

function ForestChart({ entry }: { entry: Forest }) {
  const [selected, setSelected] = useState(2)
  const delta = entry.values[selected] - entry.values[0]
  return (
    <section className="dailyChart">
      <h3>สัดส่วนพื้นที่ป่าต่อพื้นที่ดิน</h3>
      <p>เลือกปีเพื่อเทียบกับปี 2000</p>
      {entry.values.map((v, i) => (
        <button key={i} className="forestRow" aria-pressed={i === selected} onClick={() => setSelected(i)}>
          <b>{years[i]}</b>
          <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
            <rect width="100" height="8" rx="2" fill="#dbe6e0" />
            <rect width={v} height="8" rx="2" fill="#297564" />
          </svg>
          <strong>{v.toFixed(2)}%</strong>
        </button>
      ))}
      <div className="dailyDelta" role="status">
        {selected === 0
          ? 'ปี 2000 · ปีฐาน'
          : 'ปี ' +
            years[selected] +
            ' เทียบปี 2000 · ' +
            (delta < 0 ? 'ลดลง ' : delta > 0 ? 'เพิ่มขึ้น ' : 'เท่ากัน ') +
            Math.abs(delta).toFixed(2) +
            ' จุดเปอร์เซ็นต์'}
      </div>
      <small>ช่วงแกน 0–100% · คำนวณจากค่าที่ปัดเป็นทศนิยมสองตำแหน่ง</small>
    </section>
  )
}

function Reader({ entry, close }: { entry: Entry; close: () => void }) {
  const source = citation(entry)
  const ice = entry.kind === 'ice'
  return (
    <article className="dailyRead">
      <button className="link" onClick={close}>
        <ArrowLeft size={17} /> กลับไปที่รายการ
      </button>
      <div className="dailyKicker">
        {entry.lens} · {ice ? 'ภูเขาน้ำแข็ง ' : ''}
        {entry.subject} · รอตรวจสอบ
      </div>
      <h2>{entry.title}</h2>
      <div className="dailyColumns">
        {ice ? <IceChart entry={entry} /> : <ForestChart entry={entry} />}
        <div className="dailyNotes">
          <h3>
            <ScanSearch /> วิธีตรวจต่อ
          </h3>
          <p>{entry.check}</p>
          <h3>ข้อจำกัด</h3>
          <p>
            {ice
              ? 'ตำแหน่งเป็นค่าประมาณจาก NASA EONET ยังบอกเส้นทางจริงระหว่างจุดไม่ได้ แผนที่ยืดพื้นที่ใกล้ขั้วโลก ห้ามใช้เพื่อการเดินเรือ'
              : 'ข้อมูลระดับประเทศสามปีบอกไม่ได้ว่าป่าอยู่ตรงไหน เป็นป่าชนิดใด หรือเกิดการเปลี่ยนแปลงในปีใด'}
          </p>
          <h3>ข้อมูลต้นทาง</h3>
          <a href={source.url} target="_blank" rel="noopener noreferrer">
            {source.name} <ExternalLink size={15} />
          </a>
          <small>{source.locator} · เปิดในแท็บใหม่</small>
          {!ice && (
            <small>
              คัดเลือกและปัดค่าจากข้อมูลภายใต้{' '}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY 4.0
              </a>
            </small>
          )}
        </div>
      </div>
    </article>
  )
}

export default function Daily({ route, go, back }: Props) {
  const story = getStory(route)
  const parsed = issue(story ? 'daily' : route)
  if (!parsed)
    return (
      <div className="panel">
        <p>ไม่พบคำถามในฉบับนี้</p>
        <button className="link" onClick={() => go('daily')}>
          เปิดรายการทั้งหมด
        </button>
      </div>
    )
  const { current, items, view } = parsed
  const [first, ...others] = items
  const open = (p: Entry) => go('daily/' + view + '/' + p.id)
  return (
    <div className="daily">
      <div className="dailyDate">
        <CalendarDays size={16} />
        <time dateTime={edition}>13 ธันวาคม 2026</time>
        <span>ฉบับคัดพิเศษ · ยังไม่อัปเดตอัตโนมัติ</span>
      </div>
      {current ? (
        <Reader
          entry={current}
          key={current.id}
          close={() => (history.state?.internal ? back() : go(listPath(view)))}
        />
      ) : (
        <>
          {story && <OrbitReader key={story.id} story={story} go={go} />}
          <h2 className="issueHeading">สำรวจจากชุดข้อมูล · 8 เรื่อง</h2>
          {!story && (
            <button className="link" onClick={() => go('daily')}>
              กลับไปดูโลกจากวงโคจร
            </button>
          )}
          <div className="dailyFilters" role="group" aria-label="เลือกหัวข้อหรือมุมมอง">
            {views.map(([id, name]) => (
              <button key={id} aria-pressed={id === view} onClick={() => id !== view && go(listPath(id))}>
                {name}
              </button>
            ))}
          </div>
          <button className={'dailyFeature ' + first.kind} onClick={() => open(first)}>
            <Cover forest={first.kind === 'forest'} />
            <span className="issueCaption">ภาพประกอบ</span>
            <span className="dailyCopy">
              <span className="dailyKicker">
                <MapPin size={15} />
                {first.subject} · {first.lens}
              </span>
              <strong>{first.title}</strong>
              <span className="dailyAction">
                เปิดดูข้อมูล <ArrowRight size={17} />
              </span>
            </span>
          </button>
          <div className="dailySection">
            <h2>คำถามอื่นในฉบับ</h2>
            <span>{others.length} เรื่อง · รอตรวจสอบ</span>
          </div>
          <div className="dailyGrid">
            {others.map((p) => {
              const Icon = p.kind === 'ice' ? Snowflake : Trees
              return (
                <button key={p.id} className={'dailyTile ' + p.kind} onClick={() => open(p)}>
                  <span className="dailyKicker">
                    <Icon size={19} />
                    {p.subject} · {p.lens}
                  </span>
                  <strong>{p.title}</strong>
                  <span className="dailyRef">
                    {citation(p).name}
                    <ArrowRight size={18} />
                  </span>
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
