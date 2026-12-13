import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent as ReactPointer,
} from 'react'
import {
  ArrowDown,
  Compass,
  Grid2X2,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Waves,
  X,
} from 'lucide-react'
import { places, leads, type Place, type Lead } from './catalog'
import {
  bound,
  clusters,
  focus,
  initial,
  keys,
  maxZoom,
  move,
  notes,
  pins,
  project,
  reference,
  scale,
  type Camera,
  type Pixel,
  type View,
} from './geo'
import data from './geography.json'
import cities from './cities.json'
import './world.css'

const degrees = (value: number, positive: string, negative: string) =>
  Math.abs(value).toFixed(2) + '°' + (value < 0 ? negative : positive)
export const coords = (p: Place) => degrees(pins[p].lat, 'N', 'S') + ' · ' + degrees(pins[p].lon, 'E', 'W')
const center = { x: 0, y: 0 }
function readView(): View {
  const v = history.state?.atlas
  if (
    !v ||
    !(v.place === null || keys.includes(v.place)) ||
    typeof v.towns !== 'boolean' ||
    typeof v.water !== 'boolean' ||
    typeof v.grid !== 'boolean' ||
    ![v.camera?.lat, v.camera?.lon, v.camera?.zoom].every(Number.isFinite)
  )
    return initial
  return v
}

export function Sources() {
  return (
    <details className="geoSource">
      <summary>ที่มาและความละเอียด</summary>
      <p>
        แผนที่โลกแบบทรงกระบอกระยะเท่ากัน · WGS 84 · แผ่นดิน 1:50 ล้าน ทะเลสาบและจุดอ้างอิง Natural Earth 1:10 ล้าน
        ย่อรายละเอียดเพื่อแสดงผล พื้นที่ใกล้ขั้วโลกดูใหญ่เกินจริง เกาะหรือทะเลสาบขนาดเล็กอาจไม่ปรากฏ
      </p>
      <p>
        พิกัดแสดงทศนิยมสองตำแหน่งเพื่ออ่านประกอบเท่านั้น จุดอ้างอิงของพื้นที่และแนวเส้นคำนวณจากรูปทรงในชุดข้อมูล
        ไม่ใช้สำหรับนำทางหรือยืนยันข้อเท็จจริงในเรื่อง
      </p>
      <p>ตรวจแหล่งข้อมูล 13 ธ.ค. 2569 · ข้อมูลคงที่ ไม่มีการติดตามตำแหน่ง</p>
      <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">
        Natural Earth · Public domain
      </a>{' '}
      ·{' '}
      <a href="https://volcano.si.edu/gvp_termsofuse.cfm" target="_blank" rel="noreferrer">
        Smithsonian GVP · CC0 เฉพาะพิกัดตัมโบรา
      </a>
      <p>
        ไฟล์ต้นทาง (ZIP) ·{' '}
        <a href={data.sources.land50.url} rel="noreferrer" target="_blank">
          แผ่นดิน {data.sources.land50.version}
        </a>{' '}
        ·{' '}
        <a href={data.sources.lakes.url} rel="noreferrer" target="_blank">
          ทะเลสาบ {data.sources.lakes.version}
        </a>{' '}
        ·{' '}
        <a href={data.sources.cities.url} rel="noreferrer" target="_blank">
          ชื่อเมือง {data.sources.cities.version}
        </a>
      </p>
    </details>
  )
}

function mid(points: Pixel[]) {
  const [a, b] = points
  return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : a
}
function span([a, b]: Pixel[]) {
  return b ? Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) : 1
}

export function World({
  cards,
  compare,
}: {
  compare: (lead: Lead | undefined) => void
  cards: (l: Lead[]) => ReactNode
}) {
  const [view, setView] = useState(readView)
  const [size, resize] = useState({ width: 960, height: 480 })
  const [attempt, retry] = useState(0)
  const [land, setLand] = useState<'waiting' | 'ready' | 'failed'>('waiting')
  const [failedWater, setFailedWater] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const result = useRef<HTMLHeadingElement>(null)
  const fingers = useRef(new Map<number, Pixel>())
  const gesturing = useRef(false)
  const [moving, setMoving] = useState(false)
  const { towns, water, grid, place } = view
  const cam = bound(view.camera, size)
  const k = scale(size, cam.zoom)
  const { width, height } = size
  const groups = clusters(cam, size)
  const labels: { name: string; x: number; y: number; id: number; w: number }[] = []
  if (towns && cam.zoom >= 1.6) {
    for (const [, id, name, lon, lat] of cities as [number, number, string, number, number][]) {
      const { x, y } = project({ lon, lat }, cam, size)
      const w = String(name).length * 7 + 16
      if (x < 34 || x + w > width - 6 || y < 16 || y > height - 16 || (x + w > width - 60 && y < 140))
        continue
      if (groups.some((g) => g.x > x - 64 && g.x < x + w + 64 && Math.abs(g.y - y) < 50)) continue
      if (labels.some((p) => p.x + p.w + 24 > x && x + w + 24 > p.x && Math.abs(p.y - y) < 35)) continue
      labels.push({ name, x, y, id, w })
      if (labels.length >= Math.round((width * height) / 13500)) break
    }
  }
  const selected = useMemo(() => (place ? leads.filter((l) => l.place === place) : leads), [place])
  const results = useMemo(() => cards(selected), [cards, selected])
  const origin = project({ lon: -180, lat: 90 }, cam, size)
  const point = place && reference(place)
  const setCamera = (camera: Camera) => setView((v) => ({ ...v, camera: bound(camera, size) }))
  function choose(key: Place | null) {
    setView((v) => ({ ...v, place: key, camera: key ? focus([key], size, cam.zoom) : initial.camera }))
  }
  function show(key: Place) {
    choose(key)
    frame.current?.scrollIntoView({ block: 'nearest' })
  }
  function reload() {
    if (land === 'failed') setLand('waiting')
    setFailedWater(false)
    retry((i) => i + 1)
  }
  useLayoutEffect(() => {
    const node = frame.current!
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = node
      if (width && height) resize({ width, height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  // Each history entry owns its own camera, even across a reload.
  useLayoutEffect(() => {
    if (!moving && location.hash === '#earth') history.replaceState({ ...history.state, atlas: view }, '')
  }, [view, moving])
  useLayoutEffect(() => {
    const node = frame.current!
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.metaKey || !e.shiftKey || land !== 'ready') return
      e.preventDefault()
      const rect = node.getBoundingClientRect()
      const at = { x: e.clientX - rect.left, y: e.clientY - rect.top }
      setView((v) => ({
        ...v,
        camera: move(bound(v.camera, size), size, at, at, (e.deltaY || e.deltaX) > 0 ? 0.8 : 1.25),
      }))
    }
    node.addEventListener('wheel', wheel, { passive: false })
    return () => node.removeEventListener('wheel', wheel)
  }, [size, land])
  function remember(e: ReactPointer<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    fingers.current.set(e.pointerId, { x: e.clientX - rect.left, y: e.clientY - rect.top })
  }
  function drag(e: ReactPointer<HTMLDivElement>) {
    if (!fingers.current.has(e.pointerId)) return
    const old = [...fingers.current.values()]
    remember(e)
    const current = [...fingers.current.values()]
    if (!gesturing.current && span([mid(current), mid(old)]) < 3) {
      // Keep the initial contact until even a slow drag clears the tap threshold.
      fingers.current.set(e.pointerId, old[0])
      return
    }
    gesturing.current = true
    for (const id of fingers.current.keys())
      if (!e.currentTarget.hasPointerCapture(id)) e.currentTarget.setPointerCapture(id)
    setView((v) => ({
      ...v,
      camera: move(bound(v.camera, size), size, mid(old), mid(current), span(current) / span(old)),
    }))
  }
  function finish(e: ReactPointer<HTMLDivElement>) {
    fingers.current.delete(e.pointerId)
    if (!fingers.current.size) setMoving(false)
  }
  const arrows: Record<string, Pixel> = {
    ArrowRight: { x: -65, y: 0 },
    ArrowLeft: { x: 65, y: 0 },
    ArrowUp: { x: 0, y: 65 },
    ArrowDown: { x: 0, y: -65 },
  }
  const ready = land === 'ready'
  const step = cam.zoom > 12 ? 2 : cam.zoom > 5 ? 5 : cam.zoom > 2 ? 10 : 30
  const spacing = k * step
  const gridStart = project({ lat: 0, lon: 0 }, cam, size)
  return (
    <div className="world">
      <section className="atlasMap" aria-label="แผนที่โลก">
        <div className="mapBar">
          <span>
            <Compass size={18} /> WORLD ATLAS
          </span>
          <div>
            <button
              aria-pressed={towns}
              onClick={() => setView({ ...view, towns: !towns })}
              title="แสดงชื่อเมืองเมื่อซูมอย่างน้อย 1.6 เท่า"
            >
              ชื่อเมือง
            </button>
            <button aria-pressed={grid} onClick={() => setView({ ...view, grid: !grid })}>
              <Grid2X2 size={15} />
              เส้นพิกัด
            </button>
            <button aria-pressed={water} onClick={() => setView({ ...view, water: !water })}>
              <Waves size={17} />
              ทะเลสาบ
            </button>
          </div>
        </div>
        <div
          className="mapSurface"
          ref={frame}
          role="group"
          tabIndex={0}
          aria-label="เลื่อนแผนที่ด้วยปุ่มลูกศร ซูมด้วยบวกหรือลบ กด Home เพื่อดูทั้งโลก"
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget || !ready) return
            if (Object.hasOwn(arrows, e.key)) setCamera(move(cam, size, center, arrows[e.key]))
            else if (e.key === '+' || e.key === '=') setCamera({ ...cam, zoom: cam.zoom * 1.5 })
            else if (e.key === '-') setCamera({ ...cam, zoom: cam.zoom / 1.5 })
            else if (e.key === 'Home') setCamera(initial.camera)
            else return
            e.preventDefault()
          }}
          onClickCapture={(e) => {
            if (e.detail && gesturing.current && (e.target as Element).closest('.earthPin'))
              e.stopPropagation()
          }}
          onPointerDown={(e) => {
            if (
              !ready ||
              e.button !== 0 ||
              fingers.current.size >= 2 ||
              (e.target as Element).closest('.earthZoom')
            )
              return
            gesturing.current = fingers.current.size > 0
            const target = (e.target as Element).closest('.earthPin') ?? e.currentTarget
            target.setPointerCapture(e.pointerId)
            remember(e)
            setMoving(true)
          }}
          onPointerMove={drag}
          onLostPointerCapture={(e) => {
            if (e.target === e.currentTarget) finish(e)
          }}
          onPointerCancel={finish}
          onPointerUp={finish}
        >
          <div
            className="worldLayers"
            style={{ left: origin.x, top: origin.y, width: 360 * k, height: 180 * k }}
            aria-hidden="true"
          >
            <img
              key={'land' + attempt}
              draggable={false}
              alt=""
              src="/images/world-land.svg"
              onLoad={() => setLand('ready')}
              onError={() => setLand('failed')}
            />
            {water && !failedWater && ready && (
              <img
                key={'water' + attempt}
                alt=""
                draggable={false}
                src="/images/world-lakes.svg"
                onError={() => setFailedWater(true)}
              />
            )}
          </div>
          {ready && (
            <>
              {grid && (
                <svg width="100%" height="100%" className="worldGrid" aria-hidden="true">
                  <defs>
                    <pattern
                      id="earthGrid"
                      x={gridStart.x % spacing}
                      y={gridStart.y % spacing}
                      width={spacing}
                      height={spacing}
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d={`M0 ${spacing}V0H${spacing}`}
                        fill="none"
                        stroke="#eef5df"
                        opacity=".21"
                        strokeWidth="1.3"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#earthGrid)" />
                  <path
                    d={`M0 ${gridStart.y}H${width}`}
                    stroke="#f8e8c5"
                    strokeDasharray="6 6"
                    opacity=".52"
                  />
                  {Array.from({ length: Math.ceil(height / spacing) + 1 }, (_, i) => {
                    const n = (Math.floor(gridStart.y / spacing) - i) * step
                    const y = gridStart.y - n * k
                    return y > 15 && y < height - 8 ? (
                      <text key={n} x={9} y={y + 4}>
                        {Math.abs(n)}°{n === 0 ? '' : n > 0 ? 'N' : 'S'}
                      </text>
                    ) : null
                  })}
                </svg>
              )}
              {labels.map((l) => (
                <span key={l.id} className="cityName" aria-hidden="true" style={{ left: l.x, top: l.y }}>
                  {l.name}
                </span>
              ))}
              {width > 650 &&
                data.ocean.map((o) => {
                  const { x, y } = project(o, cam, size)
                  if (
                    x < 115 ||
                    x > width - 100 ||
                    labels.some((l) => Math.abs(l.y - y) < 24 && Math.abs(l.x - x) < 155) ||
                    groups.some((g) => Math.abs(g.x - x) < 105 && Math.abs(g.y - y) < 50)
                  )
                    return null
                  return (
                    <span key={o.id} className="ocean" style={{ left: x, top: y }} aria-hidden="true">
                      {o.name.toLowerCase()}
                    </span>
                  )
                })}
              {groups.map(({ x, y, members }) => {
                const [first] = members
                const group = members.length > 1
                const active = !!place && members.includes(place)
                const label = members.map((p) => places[p]).join(' · ')
                const near = groups.some(
                  (g) => g.members !== members && Math.abs(g.x - x) < 112 && g.y < y && y - g.y < 59,
                )
                return (
                  <button
                    key={members.join('/')}
                    className={'earthPin' + (group ? ' multi' : '') + (active ? ' chosen' : '')}
                    style={{ left: x, top: y }}
                    title={label}
                    aria-label={(group ? 'ขยายกลุ่ม ' : 'เลือก ') + label}
                    aria-pressed={active}
                    onClick={() => {
                      if (group) {
                        setCamera(focus(members, size, cam.zoom))
                        frame.current?.focus({ preventScroll: true })
                      } else {
                        choose(first)
                      }
                    }}
                  >
                    <span>{group ? members.length : ''}</span>
                    {!group && (
                      <b
                        className={
                          (near || y < 45 ? 'below ' : '') +
                          (active || width > 675 || cam.zoom >= 1.6 ? 'always' : '')
                        }
                      >
                        {places[first]}
                      </b>
                    )}
                  </button>
                )
              })}
              <div className="earthZoom">
                <button
                  aria-label="ขยายแผนที่"
                  disabled={cam.zoom >= maxZoom}
                  onClick={() => setCamera({ ...cam, zoom: cam.zoom * 1.6 })}
                >
                  <Plus size={18} />
                </button>
                <button
                  aria-label="ย่อแผนที่"
                  disabled={cam.zoom <= 1}
                  onClick={() => setCamera({ ...cam, zoom: cam.zoom / 1.6 })}
                >
                  <Minus size={18} />
                </button>
                <button aria-label="กลับมุมมองเริ่มต้น" onClick={() => setCamera(initial.camera)}>
                  <RotateCcw size={16} />
                </button>
              </div>
              <output aria-label="ระดับการขยาย" className="mapScale">
                {Number(cam.zoom.toFixed(1))}×
              </output>
            </>
          )}
          {!ready && (
            <div className="mapWaiting" role="status">
              {land === 'failed' ? (
                <>
                  เปิดแผนที่ไม่ได้ เลือกจากรายชื่อด้านล่างได้เลย<button onClick={reload}>ลองอีกครั้ง</button>
                </>
              ) : (
                'กำลังเปิดแผนที่…'
              )}
            </div>
          )}
        </div>
        <div className="mapFoot">
          <span>
            <i /> จุดอ้างอิง <b>2</b> กลุ่มสถานที่
          </span>
          <small>Natural Earth · GVP</small>
        </div>
      </section>
      {water && failedWater && (
        <p role="alert" className="syncError">
          โหลดชั้นทะเลสาบไม่ได้ แผนที่ฐานและรายชื่อยังใช้ได้{' '}
          <button className="link" onClick={reload}>
            ลองอีกครั้ง
          </button>
        </p>
      )}
      <div className="worldHints">
        <span>ลากเพื่อเลื่อน · กดตัวเลขเพื่อแยกหมุด · ซูม 1.6× ขึ้นไปเพื่อดูชื่อเมืองบางแห่ง</span>
        <button className="chip" onClick={() => compare(place ? selected[0] : undefined)}>
          เทียบพื้นที่และเวลา
        </button>
        <Sources />
      </div>
      <div className="picked" aria-live="polite">
        {place && point && (
          <>
            <div>
              <h2>
                <MapPin size={20} />
                {places[place]} <small>{place}</small>
              </h2>
              <p>{notes[place]}</p>
              <small>
                {coords(place)} ·{' '}
                <a href={point.url} rel="noreferrer" target="_blank">
                  {point.label}
                  {place !== 'Tambora' ? ' (ZIP)' : ''}
                </a>
              </small>
            </div>
            <div className="earthActions">
              <button
                className="primary"
                onClick={() => {
                  result.current?.focus({ preventScroll: true })
                  result.current?.scrollIntoView()
                }}
              >
                ดู {selected.length} คำถาม
                <ArrowDown size={16} />
              </button>
              <button className="chip" onClick={() => show(place)} aria-label="จัดแผนที่ตรงหมุด">
                <LocateFixed size={17} />
              </button>
              <button className="chip" onClick={() => choose(null)} aria-label="ยกเลิกการเลือก">
                <X size={17} />
              </button>
            </div>
          </>
        )}
      </div>
      <section aria-label="เลือกสถานที่จากรายชื่อ" className="placeIndex">
        <div>
          <h2>สำรวจตามสถานที่</h2>
          <button aria-pressed={!place} onClick={() => choose(null)}>
            ทุกสถานที่
          </button>
        </div>
        <div className="placeButtons">
          {keys.map((p) => (
            <button key={p} aria-pressed={p === place} onClick={() => show(p)}>
              <span>
                {places[p]}
                <small>{p}</small>
              </span>
              <b>{leads.filter((l) => l.place === p).length}</b>
            </button>
          ))}
        </div>
      </section>
      <h2 tabIndex={-1} ref={result} className="earthResults">
        {place ? places[place] : 'ทุกสถานที่'} · {selected.length} คำถามสาธิต
      </h2>
      {results}
    </div>
  )
}
