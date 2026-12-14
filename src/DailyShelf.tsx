import { useState } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Map,
  BookOpen,
  Globe2,
  Waves,
  Ship,
  Utensils,
  MapPin,
} from 'lucide-react'
import { edition } from './daily'
import { stories } from './orbit'
import { photos } from './nileStory'
import { anchors, journeys } from './journeys'
import { destination, type Destination } from './readingLinks'
import { leads, shelf, spreads, index } from './dailyShelf'
import './dailyShelf.css'

const icons = [Waves, Ship, Globe2, Utensils]
type MainId = keyof typeof leads

function Cover({ id }: { id: MainId }) {
  const [failed, setFailed] = useState(false)
  const photo = destination(id)
  const credit =
    id === 'nile'
      ? photos.lift.credit
      : id === 'south'
        ? 'แบบจำลองภูมิประเทศ · NASA / Joshua Stevens / USGS / SRTM'
        : stories.find((s) => s.id === id)?.credit
  return (
    <>
      {!failed && <img alt="" src={'/images/' + photo.image + '.jpg'} onError={() => setFailed(true)} />}
      <span className="shelfShade" />
      <span className="shelfCredit">{failed ? 'โหลดภาพไม่ได้ · ยังเปิดอ่านได้' : credit}</span>
      <span className="shelfCopy">
        <span className="shelfPlace">
          <MapPin size={15} />
          {photo.place}
        </span>
        <strong>{photo.title}</strong>
        <span className="shelfHint">{leads[id]}</span>
        <span className="shelfRead">
          เปิดเรื่อง <ArrowRight size={17} />
        </span>
      </span>
    </>
  )
}

// Regional context only. Use the same reference points as the story atlas.
// Wrap across the date line and keep polar windows inside the world layer.
function Inset({ id }: { id: Destination }) {
  const { lat, lon } = anchors[id]
  const [failed, setFailed] = useState(false)
  if (failed) return <Globe2 size={56} aria-hidden="true" />
  const y = Math.max(34, Math.min(146, 90 - lat))
  return (
    <svg className="shelfInset" viewBox="0 0 84 68" aria-hidden="true">
      {[-360, 0, 360].map((d) => (
        <image
          key={d}
          href="/images/world-land.svg"
          x={42 - 180 - lon + d}
          y={34 - y}
          width="360"
          height="180"
          onError={() => setFailed(true)}
        />
      ))}
      <path
        d="M0 17H84M0 34H84M0 51H84M21 0V68M42 0V68M63 0V68"
        stroke="#fff"
        strokeOpacity=".21"
        strokeWidth=".6"
        fill="none"
      />
      <circle cx={42} cy={34 + 90 - lat - y} r="8" fill="#f6ae32" opacity=".4" />
      <circle cx={42} cy={34 + 90 - lat - y} r="4" fill="#ffb332" stroke="#fff" strokeWidth="1.4" />
    </svg>
  )
}

export default function DailyShelf({ go }: { go: (route: string) => void }) {
  const [view, setView] = useState(() => shelf(history.state?.spread, history.state?.shelfTheme))
  const { number, theme, rest } = view
  function choose(page: number, filter: number) {
    const next = shelf((page + spreads.length) % spreads.length, filter)
    history.replaceState({ ...history.state, spread: next.number, shelfTheme: next.theme }, '')
    setView(next)
  }
  const [first, ...others] = spreads[number]
  return (
    <div className="daily shelf">
      <div className="shelfTop">
        <span>
          <CalendarDays size={16} />
          <time dateTime={edition}>ฉบับ 13 ธันวาคม 2026</time> · {index.length} เรื่องคัดสรร
        </span>
        <a className="shelfArchive" href="/deep/">
          <BookOpen size={17} />
          คลังเรื่องฉบับเต็ม
        </a>
        <a className="shelfArchive" href="/deep/angles.html">
          โต๊ะบรรณาธิการ
        </a>
        <button onClick={() => go('daily/atlas')}>
          <Map size={17} />
          แผนที่เรื่องเล่า
        </button>
      </div>
      <div className="shelfThemes" role="group" aria-label="เลือกเรื่องตามความสนใจ">
        <button aria-pressed={theme === -1} onClick={() => choose(number, -1)}>
          ทั้งหมด
        </button>
        {journeys.map(({ name }, i) => {
          const Icon = icons[i]
          return (
            <button key={name} aria-pressed={theme === i} onClick={() => choose(number, i)}>
              <Icon size={16} />
              {name}
            </button>
          )
        })}
      </div>
      {theme === -1 && (
        <>
          <div className="shelfHead">
            <h2>วันนี้อยากรู้เรื่องไหน?</h2>
            <div className="shelfSwitch">
              <button aria-label="ชุดก่อนหน้า" onClick={() => choose(number - 1, -1)}>
                <ChevronLeft size={18} />
              </button>
              <span role="status" aria-atomic="true">
                ชุด {number + 1} / {spreads.length}
              </span>
              <button aria-label="ชุดถัดไป" onClick={() => choose(number + 1, -1)}>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <section className="shelfStories" aria-label="สามเรื่องต่างมุม">
            <button className="shelfHero" onClick={() => go(destination(first).route)}>
              <Cover key={first} id={first} />
            </button>
            {others.map((id) => {
              const story = destination(id)
              return (
                <button className="shelfSide" key={id} onClick={() => go(story.route)}>
                  <Inset id={id} />
                  <span>
                    <span className="shelfPlace">{story.place}</span>
                    <strong>{story.title}</strong>
                  </span>
                  <ArrowRight size={19} />
                </button>
              )
            })}
          </section>
        </>
      )}
      <div className="shelfHead">
        <h2>
          {theme === -1 ? 'สำรวจต่อ' : journeys[theme].name} <small>· {rest.length} เรื่อง</small>
        </h2>
        <button className="shelfArchive" onClick={() => go('daily/all')}>
          <BookOpen size={16} />
          เปิดฉบับเต็ม
        </button>
      </div>
      <div className="shelfList">
        {rest.map(({ id, title, place, theme: topic, route }) => {
          const Icon = icons[topic]
          return (
            <button key={id} onClick={() => go(route)}>
              <Icon size={21} />
              <span>
                <span className="shelfPlace">{place}</span>
                <strong>{title}</strong>
              </span>
              <ArrowRight size={17} />
            </button>
          )
        })}
      </div>
      <p className="shelfNote">ฉบับคัดพิเศษ · สลับชุดจากเรื่องเดิม ไม่มีการอัปเดตอัตโนมัติ · ข้อมูลยังรอตรวจสอบ</p>
    </div>
  )
}
