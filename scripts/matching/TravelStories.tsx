import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { travelSequence } from './travel'
import { posterSizes, type PosterSize } from './formats'
import {
  islands,
  mountains,
  scenes,
  reel,
  secondsPerFrame,
  duration,
  sceneAt,
  type Album,
  type Scene,
} from './storyScenes'

const num = (i: number) => String(i).padStart(2, '0')
const source = (id: Scene) => '/photographs/stories/' + id + '.webp'
function Photo({ id }: { id: Scene }) {
  return <img className={'ts-photo ts-' + id} src={source(id)} alt={scenes[id].heading} />
}
function Mark() {
  return <img className="ts-mark" alt="Patourlogy" src="/brand/patourlogy-white.png" />
}

function Cover({ album }: { album: Album }) {
  return (
    <span className="ts-panorama">
      <Photo id={album.shots[0]} />
      <Mark />
      <span className="ts-lead">
        <span>{album.label}</span>
        <strong>{album.place}</strong>
        <b>
          {album.hook[0]}
          <br />
          {album.hook[1]}
        </b>
      </span>
      <span className="ts-locale">{album.location}</span>
    </span>
  )
}
function Tile({ album, index }: { album: Album; index: number }) {
  const id = album.shots[index - 1]
  return (
    <span className="ts-tile">
      <Photo id={id} />
      <Mark />
      <span className="ts-index">
        {num(index + 1)} / {num(album.shots.length + 1)}
      </span>
      <span className="ts-detail">
        <b>{scenes[id].heading}</b>
        {scenes[id].caption}
      </span>
    </span>
  )
}
type Design = 'strips' | 'full' | 'towers' | 'glacier'
type Slide = { album: Album; index: number } | { poster: Design } | { reel: number }
type Sizing = { size: PosterSize; resize: (size: PosterSize) => void }
function Sizes({ size, resize }: Sizing) {
  return (
    <div className="ts-sizes" role="group" aria-label="สัดส่วนโปสเตอร์">
      {posterSizes.map((value) => (
        <button key={value} aria-pressed={size === value} onClick={() => resize(value)}>
          {value}
        </button>
      ))}
    </div>
  )
}

function Spread({ album, no, open }: { album: Album; no: number; open: (slide: Slide) => void }) {
  const { frames, extra } = travelSequence(album.shots.length, true)
  const tile = (index: number) => (
    <button
      key={index}
      className="ts-art"
      aria-label={'ดูภาพที่ ' + (index + 1) + ' · ' + album.location}
      onClick={() => open({ album, index })}
    >
      <Tile index={index} album={album} />
      {index === 4 && extra > 0 && <span className="ts-plus">+{extra}</span>}
    </button>
  )
  return (
    <div>
      <div className="ts-pair">
        {[0, 1].map((index) => (
          <button
            key={index}
            aria-label={'ดูปก' + (index ? 'ขวา' : 'ซ้าย') + ' · ' + album.location}
            className="ts-art"
            onClick={() => open({ album, index })}
          >
            <Cover album={album} />
          </button>
        ))}
      </div>
      <div className="ts-three">{[2, 3, 4].map(tile)}</div>
      <div className="ts-under">
        <div className="ts-more">{frames.slice(5).map((_, i) => tile(i + 5))}</div>
        <h2>
          {num(no)}　{album.location}
          <span>ปกต่อกัน 2+3 · อัลบั้ม {frames.length} ภาพ</span>
        </h2>
      </div>
    </div>
  )
}

function Offer() {
  return (
    <span className="ts-offer">
      <span>13 วัน　 /　 8 พ.ค. 2570</span>
      <span>
        เริ่มต้น <strong>280,000</strong> บาท / คน
      </span>
      <b>ทักแชตขอโปรแกรม</b>
      <small>ข้อมูลตัวอย่างเท่านั้น</small>
    </span>
  )
}
function Poster({ design, demo }: { design: Design; demo: boolean }) {
  if (design === 'towers' || design === 'glacier') {
    const album = mountains[design === 'towers' ? 0 : 1]
    return (
      <span className="ts-poster ts-south">
        <Photo id={design} />
        <Mark />
        <span className="ts-copy">
          <span>{album.label}</span>
          <strong>{album.place}</strong>
          <b>
            {album.hook[0]}
            <br />
            {album.hook[1]}
          </b>
        </span>
        <span className="ts-end">
          {album.location}　/　{design === 'towers' ? 'Chile' : 'Argentina'}
        </span>
      </span>
    )
  }
  const strips = design === 'strips'
  return (
    <span className={'ts-poster ' + (strips ? 'ts-bands' : 'ts-solo')}>
      {strips ? (
        <span className="ts-film">
          {[reel[0], reel[2], reel[1], ...reel.slice(3)].map((id) => (
            <Photo id={id} key={id} />
          ))}
        </span>
      ) : (
        <Photo id="baobab" />
      )}
      <Mark />
      <span className="ts-copy">
        <span>{strips ? 'สองเกาะในมหาสมุทรอินเดีย' : 'Avenue of the Baobabs'}</span>
        <strong>Madagascar</strong>
        <b>
          {strips ? (
            <>
              เช้าตามหาลีเมอร์
              <br />
              อีกวันเหมือนอยู่ดาวอังคาร
            </>
          ) : (
            <>
              นัดเจอยักษ์
              <br />
              ตอนพระอาทิตย์ตก
            </>
          )}
        </b>
      </span>
      <span className="ts-end">
        Madagascar &amp; Réunion
        {demo ? <Offer /> : <span className="ts-rule">สองเกาะนี้ต่างกันแค่ไหน?</span>}
      </span>
    </span>
  )
}
function Frame({ index }: { index: number }) {
  const id = reel[index]
  return (
    <span className="ts-frame">
      <Photo id={id} />
      <Mark />
      <span className="ts-script">
        <span>
          {index < 3 ? 'Madagascar' : 'Réunion'}　{num(index + 1)} / 05
        </span>
        <b>{scenes[id].heading}</b>
        {scenes[id].caption}
      </span>
    </span>
  )
}

function Player({ start }: { start: number }) {
  const [playing, play] = useState(true)
  const [time, seek] = useState(start * secondsPerFrame)
  const offset = useRef(time)
  useEffect(() => {
    if (!playing) return
    const began = performance.now() - offset.current * 1000
    const timer = setInterval(() => {
      const t = Math.min(duration, (performance.now() - began) / 1000)
      offset.current = t
      seek(t)
      if (t === duration) play(false)
    }, 100)
    return () => clearInterval(timer)
  }, [playing])
  function jump(t: number) {
    play(false)
    offset.current = t
    seek(t)
  }
  return (
    <>
      <div className="ts-player">
        <Frame index={sceneAt(time)} />
      </div>
      <div className="ts-playbar">
        <button
          onClick={() => {
            if (time === duration) jump(0)
            play(!playing)
          }}
        >
          {playing ? 'หยุดชั่วคราว' : time === duration ? 'เล่นอีกครั้ง' : 'เล่น'}
        </button>
        <input
          aria-label="เลือกวินาที"
          type="range"
          max={duration}
          step={0.1}
          value={time}
          onChange={(e) => jump(Number(e.target.value))}
        />
        <span>0:{num(Math.floor(time))} / 0:15</span>
      </div>
    </>
  )
}

function Viewer({
  slide,
  demo,
  open,
  close,
  sizing,
}: {
  sizing: Sizing
  slide: Slide
  demo: boolean
  open: (s: Slide) => void
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  function go(n: number) {
    if ('album' in slide) {
      const length = slide.album.shots.length + 1
      open({ ...slide, index: (slide.index + n + length) % length })
    }
  }
  return (
    <dialog
      className="ts-viewer"
      ref={ref}
      onCancel={close}
      onKeyDown={(e) => {
        if ('album' in slide && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault()
          go(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
      aria-label="ดูตัวอย่างขนาดใหญ่"
    >
      <div className="ts-bar">
        <b>
          {'album' in slide
            ? slide.album.location
            : 'reel' in slide
              ? 'คลิปแนวตั้ง · 15 วินาที'
              : 'โปสเตอร์ตัวอย่าง · ' + sizing.size.slice(-3)}
        </b>
        <button onClick={close}>ปิด</button>
      </div>
      {'reel' in slide ? (
        <Player start={slide.reel} />
      ) : 'poster' in slide ? (
        <>
          <div className="ts-big">
            <Poster design={slide.poster} demo={demo} />
          </div>
          <Sizes {...sizing} />
        </>
      ) : (
        <>
          <div className={'ts-square ' + (slide.index === 1 ? 'ts-right' : '')}>
            {slide.index < 2 ? (
              <Cover album={slide.album} />
            ) : (
              <Tile album={slide.album} index={slide.index} />
            )}
          </div>
          <div className="ts-bar">
            <button onClick={() => go(-1)}>ก่อนหน้า</button>
            <span aria-live="polite">
              {slide.index + 1} / {slide.album.shots.length + 1}
            </span>
            <button onClick={() => go(1)}>ถัดไป</button>
          </div>
        </>
      )}
    </dialog>
  )
}
function Stories({ patagonia, back }: { patagonia: boolean; back: string }) {
  const [slide, open] = useState<Slide | null>(null)
  const [demo, toggle] = useState(true)
  const albums = patagonia ? mountains : [islands]
  const shots = [...new Set(albums.flatMap((a) => a.shots))]
  const [size, resize] = useState<PosterSize>(posterSizes[0])
  const poster = (type: Design, label: string, no: number) => (
    <div>
      <button className="ts-art" aria-label={'ขยาย' + label} onClick={() => open({ poster: type })}>
        <Poster design={type} demo={demo} />
      </button>
      <h2>
        {num(no)}　{label} · {size.slice(-3)}
      </h2>
    </div>
  )
  return (
    <section className="ts-desk" data-size={size}>
      <div className="ts-tools">
        <a href={'/#social' + back}>‹ กลับไป Social Media</a>
        <div>
          {[
            ['madagascar', 'มาดากัสการ์–เรอูนียง'],
            ['patagonia', 'ปาตาโกเนีย'],
          ].map(([id, name]) => (
            <a
              href={'/#social/travel/' + id + back}
              key={id}
              aria-current={(id === 'patagonia') === patagonia ? 'page' : undefined}
            >
              {name}
            </a>
          ))}
        </div>
      </div>
      <div className="ts-note">
        <Sizes size={size} resize={resize} />
        <span>ตัวอย่างส่วนตัว · แตะภาพเพื่อดูเต็มขนาด</span>
        {!patagonia && (
          <label>
            <input type="checkbox" checked={demo} onChange={(e) => toggle(e.target.checked)} />{' '}
            แสดงราคาและวันเดินทางสมมติ
          </label>
        )}
      </div>
      <div className="ts-board">
        <div className="ts-title">
          <h1>{patagonia ? 'Patagonia　/　Chile & Argentina' : 'Madagascar　/　Réunion'}</h1>
          <b>Patourlogy　/　Travel Stories</b>
        </div>
        <div className={'ts-row ' + (patagonia ? 'ts-equal' : '')}>
          {albums.map((album, i) => (
            <Spread key={album.location} album={album} no={i + 1} open={open} />
          ))}
          {!patagonia && poster('strips', 'โปสเตอร์ 5 แถบ', 2)}
        </div>
        {patagonia ? (
          <div className="ts-row ts-equal ts-posters">
            {poster('towers', 'โปสเตอร์ Base Las Torres', 3)}
            {poster('glacier', 'โปสเตอร์ Perito Moreno', 4)}
          </div>
        ) : (
          <div className="ts-bottom">
            {poster('full', 'โปสเตอร์ภาพเต็ม', 3)}
            <div>
              <div className="ts-reel">
                {[1, 2, 4].map((i) => (
                  <button
                    key={i}
                    className="ts-art"
                    aria-label={'ดูคลิปจากฉากที่ ' + (i + 1)}
                    onClick={() => open({ reel: i })}
                  >
                    <Frame index={i} />
                  </button>
                ))}
              </div>
              <div className="ts-bar">
                <h2>04　คลิปแนวตั้ง 15 วินาที</h2>
                <button onClick={() => open({ reel: 0 })}>ดูตั้งแต่ต้น ▶</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <details>
        <summary>ที่มาของภาพถ่ายและสิทธิ์ใช้งาน</summary>
        ภาพจาก Wikimedia Commons ย่อและจัดกรอบใหม่พร้อมข้อความ ภาพดัดแปลงใช้สัญญาอนุญาตตามภาพต้นฉบับ
        <ul>
          {shots.map((id) => {
            const s = scenes[id]
            return (
              <li key={id}>
                <a
                  href={'https://commons.wikimedia.org/wiki/File:' + s.file}
                  target="_blank"
                  rel="noreferrer"
                >
                  {s.heading}
                </a>{' '}
                · {s.author} ·{' '}
                <a
                  href={'https://creativecommons.org/licenses/' + s.license + '/'}
                  target="_blank"
                  rel="noreferrer"
                >
                  CC {s.license.toUpperCase().replace('/', ' ')}
                </a>
              </li>
            )
          })}
        </ul>
      </details>
      {slide && (
        <Viewer sizing={{ size, resize }} slide={slide} demo={demo} open={open} close={() => open(null)} />
      )}
    </section>
  )
}
export function renderStories(main: HTMLElement, place?: string, source?: string) {
  const root = createRoot(main)
  const back = source && /^[a-z0-9-]+$/.test(source) ? '/' + source : ''
  root.render(<Stories patagonia={place === 'patagonia'} back={back} />)
  return () => root.unmount()
}
