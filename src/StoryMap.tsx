import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Waves,
  Ship,
  Globe2,
  Utensils,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { anchors, journeys, layout, selection } from './journeys'
import { destination, type Destination } from './readingLinks'
import './storyMap.css'

type Props = { go: (route: string, initial?: { dailyAtlas: true }) => void; back: () => void }
const icons = [Waves, Ship, Globe2, Utensils]

function Locator({
  theme,
  index,
  select,
  zoom,
  toggle,
}: ReturnType<typeof selection> & {
  zoom: boolean
  toggle: () => void
  select: (id: Destination) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(560)
  const [failed, setFailed] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current!
    const measure = () => setWidth(Math.max(220, el.clientWidth))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const focus = zoom ? index : undefined
  const { dots, badges, scale, top, left, height } = useMemo(
    () => layout(theme.stops, width, focus),
    [theme, width, focus],
  )
  const gap = (zoom ? 10 : 30) * scale
  return (
    <div className="journeyMap" ref={ref}>
      {failed ? (
        <p role="alert">โหลดแผนที่ไม่ได้ เลือกสถานที่จากรายชื่อด้านล่างได้</p>
      ) : (
        <svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label="เลือกหมายเลขบนแผนที่โลก">
          <defs>
            <pattern id="seaGrid" width={gap} height={gap} x={left} y={top} patternUnits="userSpaceOnUse">
              <path d={`M0 ${gap}V0H${gap}`} fill="none" stroke="#bce7f6" strokeOpacity=".26" />
            </pattern>
          </defs>
          {(zoom ? [-1, 0, 1] : [0]).map((copy) => (
            <g key={copy}>
              {['land', 'lakes'].map((layer) => (
                <image
                  key={layer}
                  href={'/images/world-' + layer + '.svg'}
                  x={left + copy * scale * 360}
                  y={top}
                  width={360 * scale}
                  height={180 * scale}
                  onError={() => setFailed(true)}
                />
              ))}
            </g>
          ))}
          <rect width={width} height={height} fill="url(#seaGrid)" />
          <path
            stroke="#e1ffff"
            strokeOpacity=".45"
            strokeDasharray="3 6"
            d={`M0 ${top + 90 * scale}h${width}`}
          />
          {dots.map((d, i) => {
            const badge = badges[i]
            if (!badge) return null
            return (
              <g key={i}>
                <line x1={d.x} y1={d.y} x2={badge.x} y2={badge.y} stroke="#102d40" strokeWidth="4" />
                <line
                  x1={d.x}
                  y1={d.y}
                  x2={badge.x}
                  y2={badge.y}
                  stroke={i === index ? '#ffd28a' : 'white'}
                  strokeWidth="1.5"
                />
                {i === index && (
                  <circle cx={d.x} cy={d.y} r="12" fill="#ffb94c" fillOpacity=".33" stroke="#ffd384" />
                )}
                <circle
                  cx={d.x}
                  cy={d.y}
                  r={i === index ? 5 : 4}
                  fill={i === index ? '#ffbf51' : 'white'}
                  stroke="#0c2935"
                  strokeWidth="1.6"
                />
              </g>
            )
          })}
          {theme.stops.map(({ name, id }, i) => {
            const badge = badges[i]
            if (!badge) return null
            return (
              <g
                key={id}
                transform={`translate(${badge.x} ${badge.y})`}
                tabIndex={0}
                role="button"
                aria-label={'หมุด ' + (i + 1) + ' ' + name}
                aria-pressed={i === index}
                onClick={() => select(id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    select(id)
                  }
                }}
              >
                <circle r="22" fill="transparent" />
                <circle
                  className="journeyBadge"
                  r={i === index ? 18 : 15}
                  stroke="#0e283b"
                  strokeWidth="2"
                  fill={i === index ? '#ffcb75' : '#f6fbf8'}
                />
                <text textAnchor="middle" y="5" fontWeight="700" fontSize="16" fill="#112f43">
                  {i + 1}
                </text>
              </g>
            )
          })}
        </svg>
      )}
      {!failed && (
        <button className="mapFocus" onClick={toggle}>
          {zoom ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
          {zoom ? 'ดูทั้งโลก' : 'ขยายบริเวณนี้'}
        </button>
      )}
      <div className="journeyStops" role="group" aria-label="เลือกสถานที่จากรายชื่อ">
        {theme.stops.map(({ id, name }, i) => (
          <button key={id} aria-pressed={index === i} onClick={() => select(id)}>
            <b>{i + 1}</b>
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function StoryMap({ go, back }: Props) {
  const [{ theme, index }, setSelection] = useState(() => selection(history.state?.atlasStop))
  const [zoom, setZoom] = useState(history.state?.atlasZoom === true)
  const { id, hook, name } = theme.stops[index]
  const place = anchors[id]
  const story = destination(id)
  function select(stop: Destination) {
    setSelection(selection(stop))
  }
  function open() {
    history.replaceState({ ...history.state, atlasStop: id, atlasZoom: zoom }, '')
    go(story.route, { dailyAtlas: true })
  }
  return (
    <div className="daily journeys">
      <button className="link" onClick={() => (history.state?.internal ? back() : go('daily'))}>
        <ArrowLeft size={17} />
        กลับไปที่ Daily Discovery
      </button>
      <div className="journeyTitle">
        <h2>แผนที่เรื่องเล่า</h2>
        <small>
          {journeys.length} หัวข้อ · {Object.keys(anchors).length} เรื่อง · รอตรวจสอบ
        </small>
      </div>
      <div className="journeyThemes" role="group" aria-label="เลือกหัวข้อแผนที่">
        {journeys.map((trip, i) => {
          const Icon = icons[i]
          return (
            <button
              key={trip.name}
              aria-pressed={trip === theme}
              onClick={() => {
                setZoom(false)
                select(trip.stops[0].id)
              }}
            >
              <Icon size={17} />
              {trip.name}
            </button>
          )
        })}
      </div>
      <h3>{theme.heading}</h3>
      <div className="journeyBody">
        <Locator zoom={zoom} toggle={() => setZoom(!zoom)} theme={theme} index={index} select={select} />
        <section className="journeyPanel" aria-label="เรื่องที่เลือก">
          <div className="journeyStepper">
            <button
              aria-label="หมุดก่อนหน้า"
              disabled={index === 0}
              onClick={() => select(theme.stops[index - 1].id)}
            >
              <ChevronLeft />
            </button>
            <span>
              หมุด {index + 1} จาก {theme.stops.length}
            </span>
            <button
              aria-label="หมุดถัดไป"
              disabled={index === theme.stops.length - 1}
              onClick={() => select(theme.stops[index + 1].id)}
            >
              <ChevronRight />
            </button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div className="journeyPlace">
              <MapPin size={17} />
              {name}
            </div>
            <h4>{story.title}</h4>
            <p>{hook}</p>
          </div>
          <button className="journeyOpen" onClick={open}>
            เปิดเรื่องนี้ <ArrowRight size={17} />
          </button>
          <small>{place.meaning}</small>
        </section>
      </div>
      <details className="dailySources">
        <summary>วิธีอ่านแผนที่และที่มาของหมุด</summary>
        <p>
          แตะตัวเลขหรือชื่อสถานที่เพื่อเปิดคำถาม กดขยายเพื่อดูบริเวณรอบหมุดที่เลือก จุดเล็กแสดงตำแหน่งโดยประมาณ
          ตัวเลขเป็นลำดับที่แนะนำให้อ่าน แต่ละเรื่องเกิดต่างเวลา แผนที่ยืดพื้นที่ใกล้ขั้วโลก ใช้เพื่อการเรียนรู้เท่านั้น
        </p>
        {theme.stops.map(({ id, name }, i) => (
          <a key={id} href={anchors[id].url} target="_blank" rel="noopener noreferrer">
            {i + 1}. {name} · {anchors[id].source}
            <ExternalLink size={15} />
          </a>
        ))}
        <p>แผนที่ฐานจาก Natural Earth · สาธารณสมบัติ · ขอบน้ำแสดงภาพรวมและอาจต่างจากปีในเรื่อง</p>
      </details>
    </div>
  )
}
