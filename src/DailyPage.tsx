import { useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  Trees,
  Snowflake,
  CalendarDays,
  Map as MapIcon,
  BookOpen,
  MapPin,
} from 'lucide-react'
import { citation, issue, listPath, mapX, views, years, edition, type Entry } from './daily'
import OrbitReader from './OrbitReader'
import { getStory } from './orbit'
import { readings } from './dailyStories'
import DailyPaths from './DailyPaths'
import Nile from './Nile'
import { specials, isSpecial } from './readingLinks'
import SouthGeorgia from './SouthGeorgia'
import './daily.css'
import './nile.css'
import Samoa from './Samoa'
import './samoa.css'
import Midnight, { Dial } from './Midnight'
import './midnight.css'
import Locks, { Steamer } from './Locks'
import './locks.css'
import StoryMap from './StoryMap'
import DailyShelf from './DailyShelf'

type Ice = Extract<Entry, { kind: 'ice' }>
type Forest = Extract<Entry, { kind: 'forest' }>
type Props = {
  route: string
  go: (route: string, initial?: { dailyBranch: true } | { dailyAtlas: true }) => void
  back: () => void
}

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
      <h3>ภูเขาน้ำแข็งก้อนเดียวกันในสองวัน</h3>
      <div className="dailySwitch">
        <button aria-pressed={!pacific} onClick={() => setPacific(false)}>
          แผนที่โลกแบบเดิม
        </button>
        <button aria-pressed={pacific} onClick={() => setPacific(true)}>
          แปซิฟิกอยู่กลางแผนที่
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
      {failed && <p role="alert">โหลดแผนที่ไม่ได้ ดูพิกัดในส่วนแหล่งข้อมูลได้</p>}
      {entry.points.map((p, i) => (
        <div key={p.date} className="dailyPoint">
          <b>{i ? 'B' : 'A'}</b>
          <time dateTime={p.date}>
            {new Date(p.date).toLocaleDateString('th-TH-u-ca-gregory', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
            })}
          </time>
        </div>
      ))}
      <small>จุด A และ B แสดงตำแหน่งโดยประมาณ · แผนที่ Natural Earth</small>
      {entry.id === 'd33c' && <p>จุดทั้งสองแสดงภูเขาน้ำแข็งในปี 2024 เส้นทางเรือเอนดูแรนซ์ไม่ได้แสดงบนแผนที่นี้</p>}
      {entry.id === 'a85' && (
        <p>จุด B อยู่ห่างจากสถานีบนเกาะเซาท์จอร์เจียราว 500 กม. ไม่มีหลักฐานจากสองจุดนี้ว่าก้อนน้ำแข็งไปถึงเกาะ</p>
      )}
      {entry.id === 'a84' && (
        <p>
          สองจุดนี้บันทึกหลังน้ำแข็งแยกตัวแล้ว สองจุดห่างกันราว 620 กม. แต่ถ้าลากเส้นเชื่อมจุดที่บันทึกไว้ทั้ง 34 จุดทีละช่วง
          จะได้ระยะรวมราว 2,650 กม.
        </p>
      )}
      <p aria-live="polite">
        {entry.id === 'b22f' &&
          (pacific
            ? 'เมื่อย้ายขอบแผนที่ จุดทั้งสองจะอยู่ใกล้กัน ลองสลับกลับเพื่อเทียบ'
            : 'ลองกด “แปซิฟิกอยู่กลางแผนที่” แล้วดูว่าจุด A กับ B อยู่ตรงไหน')}
      </p>
    </section>
  )
}

function ForestChart({ entry }: { entry: Forest }) {
  const [selected, setSelected] = useState(2)
  const delta = entry.values[selected] - entry.values[0]
  return (
    <section className="dailyChart">
      <h3>ถ้าแบ่งที่ดินทั้งประเทศเป็น 100 ส่วน</h3>
      <p>มีป่าอยู่กี่ส่วน? แตะปีเพื่อเทียบกับปี 2000</p>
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
          ? 'ปี 2000 · ใช้เป็นปีเริ่มต้นในการเทียบ'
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

function Evidence({ entry }: { entry: Entry }) {
  const source = citation(entry)
  const reading = readings[entry.id]
  return (
    <details className="dailySources">
      <summary>แหล่งข้อมูลและวิธีตรวจสอบ{entry.kind === 'ice' ? ' · ดูรหัสภูเขาน้ำแข็ง' : ''}</summary>
      <h3>ที่มาของเรื่อง</h3>
      {reading.references.map(([label, url]) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer">
          {label} <ExternalLink size={15} />
        </a>
      ))}
      {entry.kind === 'ice' ? (
        <>
          <h3>รหัสภูเขาน้ำแข็ง {entry.subject}</h3>
          <p>
            ศูนย์น้ำแข็งแห่งชาติสหรัฐฯ ตั้งรหัสไว้ติดตามแต่ละก้อน ตัวแรกบอกเขตที่พบครั้งแรก ตัวเลขบอกลำดับการตั้งชื่อในเขตนั้น
            {entry.subject.length === 4
              ? ' ส่วน ' +
                entry.subject.slice(-1) +
                ' ท้ายรหัสใช้แยกชิ้นที่แตกออกจากก้อน ' +
                entry.subject.slice(0, -1)
              : ''}
          </p>
          <a
            href="https://usicecenter.gov/Resources/AntarcticIcebergs"
            target="_blank"
            rel="noopener noreferrer"
          >
            วิธีตั้งชื่อของศูนย์น้ำแข็งแห่งชาติสหรัฐฯ <ExternalLink size={15} />
          </a>
          <h3>ตำแหน่งที่บันทึกไว้</h3>
          <p>วันที่ตามเวลาสากล · ละติจูด, ลองจิจูด</p>
          {entry.points.map((p, i) => (
            <p key={p.date}>
              {i ? 'B' : 'A'} · {p.date} · {p.lat}°, {p.lon}°
            </p>
          ))}
          {entry.id === 'a85' && (
            <p>คำนวณระยะจาก B ถึงสถานีคิงเอ็ดเวิร์ดพอยต์ (−54.283333°, −36.5°) บนโลกทรงกลมได้ประมาณ 494 กม.</p>
          )}
          {'note' in entry && <p>{entry.note} ปัดระยะแต่ละช่วงทีละ 10 กม.</p>}
          <p>จุดสองจุดยังบอกเส้นทางจริงระหว่างวันไม่ได้ แผนที่ยืดพื้นที่ใกล้ขั้วโลก ห้ามใช้เพื่อการเดินเรือ</p>
        </>
      ) : (
        <>
          <h3>ตัวเลขทั้งประเทศ</h3>
          <p>
            กราฟแสดงสัดส่วนป่าต่อพื้นที่ดินของประเทศในสามปีที่เลือกมา จึงระบุตำแหน่ง ชนิดป่า หรือการเปลี่ยนแปลงของพื้นที่เฉพาะแห่งไม่ได้
          </p>
        </>
      )}
      <a href={source.url} target="_blank" rel="noopener noreferrer">
        {source.name} <ExternalLink size={15} />
      </a>
      <small>{source.locator} · เปิดในแท็บใหม่</small>
      {entry.kind === 'forest' && (
        <small>
          คัดเลือกและปัดค่าจากข้อมูลภายใต้{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY 4.0
          </a>
        </small>
      )}
      <h3>วิธีตรวจข้อมูลต่อ</h3>
      <p>{entry.check}</p>
    </details>
  )
}

function Reader({ entry, go }: { entry: Entry; go: Props['go'] }) {
  const reading = readings[entry.id]
  return (
    <article className="dailyRead">
      <div className="dailyKicker">
        <MapPin size={16} /> {reading.place} · รอตรวจสอบ
      </div>
      <h2>{reading.title}</h2>
      <div className="dailyColumns">
        <div className="dailyNotes">
          <p>{reading.account}</p>
          <p>{reading.observation}</p>
        </div>
        {entry.kind === 'ice' ? <IceChart entry={entry} /> : <ForestChart entry={entry} />}
      </div>
      <Evidence entry={entry} />
      <DailyPaths from={entry.id} go={go} />
    </article>
  )
}

export default function Daily({ route, go, back }: Props) {
  if (route === 'daily') return <DailyShelf go={go} />
  if (route === 'daily/atlas') return <StoryMap go={go} back={back} />
  const orbitPage = route.startsWith('daily/sky/')
  const fromAtlas = history.state?.dailyAtlas === true
  const story = getStory(route)
  const special = route.startsWith('daily/') && isSpecial(route.slice(6)) ? route.slice(6) : null
  const branched = history.state?.dailyBranch === true
  const parsed = issue(story || special ? 'daily' : route)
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
        {!fromAtlas && !current && !special && (
          <button className="historyJump mapJump" onClick={() => go('daily/atlas')}>
            <MapIcon size={16} />
            แผนที่เรื่องเล่า
          </button>
        )}
        {story && (
          <button className="historyJump" onClick={() => go('daily/history')}>
            <BookOpen size={15} /> อ่านเรื่องประวัติศาสตร์
          </button>
        )}
      </div>
      {(fromAtlas || branched || special || current || orbitPage || route === 'daily/all') && (
        <button
          className="link"
          onClick={() =>
            history.state?.internal ? back() : go(special ? 'daily/history' : listPath(view))
          }
        >
          <ArrowLeft size={17} />{' '}
          {fromAtlas ? 'กลับไปที่แผนที่เรื่องเล่า' : branched ? 'ย้อนกลับไปเรื่องก่อนหน้า' : 'กลับไปที่รายการ'}
        </button>
      )}
      {special === 'locks' ? (
        <Locks go={go} />
      ) : special === 'midnight' ? (
        <Midnight go={go} />
      ) : special === 'samoa' ? (
        <Samoa go={go} />
      ) : special === 'nile' ? (
        <Nile go={go} />
      ) : special === 'south' ? (
        <SouthGeorgia go={go} />
      ) : current ? (
        <Reader entry={current} go={go} key={current.id} />
      ) : (
        <>
          {(view === 'history' || route === 'daily/all') && (
            <div className="specialLeads">
              {Object.entries(specials).map(([id, item]) => (
                <button key={id} className={'islandLead ' + id + 'Lead'} onClick={() => go('daily/' + id)}>
                  {item.image ? (
                    <img width="120" height="80" src={'/images/' + item.image + '.jpg'} alt="" />
                  ) : id === 'locks' ? (
                    <span className="lockCover" aria-hidden="true">
                      <svg viewBox="-52 -45 104 62">
                        <Steamer />
                      </svg>
                    </span>
                  ) : id === 'midnight' ? (
                    <Dial />
                  ) : (
                    <span aria-hidden="true" className="dateCover">
                      <b>29</b>
                    </span>
                  )}
                  <span>
                    <small>เรื่องพิเศษ · {item.place}</small>
                    {item.title}
                  </span>
                  <ArrowRight size={20} />
                </button>
              ))}
            </div>
          )}
          {story && <OrbitReader key={story.id} story={story} go={go} />}
          <h2 className="issueHeading">เรื่องเล่าจากแผนที่ · {items.length} เรื่อง</h2>
          {!story && (
            <button className="link" onClick={() => go('daily/sky/gulf')}>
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
                {readings[first.id].place}
              </span>
              <strong>{readings[first.id].title}</strong>
              <span className="dailyIntro">{readings[first.id].teaser}</span>
              <span className="dailyAction">
                เปิดอ่านเรื่องนี้ <ArrowRight size={17} />
              </span>
            </span>
          </button>
          <div className="dailySection">
            <h2>เรื่องอื่นที่น่าสำรวจ</h2>
            <span>{others.length} เรื่อง · รอตรวจสอบ</span>
          </div>
          <div className="dailyGrid">
            {others.map((p) => {
              const Icon = p.kind === 'ice' ? Snowflake : Trees
              return (
                <button key={p.id} className={'dailyTile ' + p.kind} onClick={() => open(p)}>
                  <span className="dailyKicker">
                    <Icon size={19} />
                    {readings[p.id].place}
                  </span>
                  <strong>{readings[p.id].title}</strong>
                  <span className="dailyTeaser">{readings[p.id].teaser}</span>
                  <span className="dailyRef">
                    <span>
                      <BookOpen size={15} /> อ่านต่อ
                    </span>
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
