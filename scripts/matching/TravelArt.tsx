import { useRef, useState } from 'react'
import { coverCopy, millPhotos, travelSequence, treatments, type Treatment } from './travel'
import { excerpts, type Channel, type Layout } from './formats'
import { facebookText } from './posts'
import type { Topic, WritingDraft } from './transfer'

export type CoverChoice = { cover: Treatment; choose: (value: Treatment) => void }

export function CoverPicker({ cover, choose }: CoverChoice) {
  return (
    <div className="pt-choices" role="group" aria-label="ปก Patourlogy">
      {Object.entries(treatments).map(([key, name]) => (
        <button key={key} aria-pressed={cover === key} onClick={() => choose(key as Treatment)}>
          {name}
        </button>
      ))}
    </div>
  )
}

type Props = {
  topic: Topic
  draft: WritingDraft
  photos: string[]
  layout: Layout
  channel: Channel
  cover: Treatment
}

export function TravelArt({ topic, draft, photos, layout, channel, cover }: Props) {
  const [index, setIndex] = useState(0)
  const [open, expand] = useState(false)
  const touch = useRef<number | null>(null)
  const album = layout === 'Album'
  const split = album && channel === 'Facebook'
  const multiple = album || layout === 'Carousel'
  const poster = layout === 'Poster 4:5' || layout === 'Square 1:1'
  const grid = album && !open
  const sample = topic.id === 'water' && !photos.length
  const count = sample && album ? millPhotos.length + 1 : 4
  const { frames, tiles, extra } = travelSequence(count, split)
  const title = draft.title.trim() || topic.title
  const copy = coverCopy(topic, title)
  const quotes = excerpts(channel === 'Facebook' ? facebookText(draft) : draft.instagram || '')
  const src = topic.image && !topic.image.includes('/') ? '/' + topic.image : '/images/world-land.svg'
  const step = (delta: number) => setIndex((i) => Math.max(0, Math.min(i + delta, frames.length - 1)))
  function frame(slot: number) {
    const n = frames[slot]
    const first = n === 0
    const paired = first && split
    const right = paired && slot === 1
    const shot = sample ? millPhotos[n - 1] : undefined
    const local = photos[n]
    const image =
      local ||
      (shot ? '/photographs/kinderdijk-' + shot.name + '.jpg' : n === 2 ? '/images/world-land.svg' : src)
    const alt = local
      ? 'ภาพทดลองของคุณ'
      : (shot?.alt ?? (image.includes('world-land') ? 'แผนที่โลก' : (topic.alt ?? '')))
    const placeFirst = cover === 'place' && copy.name
    const headline = placeFirst ? copy.name : copy.hook
    const small = placeFirst ? copy.lead : copy.name
    const lower = placeFirst ? copy.hook : copy.region
    const extended = headline.length > (placeFirst ? 14 : 30)
    const last = grid && slot === tiles.length - 1 && extra > 0
    const label = shot?.label || ['', 'เปิดเรื่อง', 'ระหว่างทาง', 'มองอีกครั้ง'][n]
    const detail = shot?.caption || quotes[n - 1] || ''
    return (
      <div
        className={[
          'pt-frame',
          first ? 'pt-cover' : 'pt-detail',
          paired ? (right ? 'pt-right' : 'pt-left') : '',
          local ? 'sc-local' : '',
          placeFirst ? 'pt-name' : 'pt-question',
          extended ? 'pt-long' : '',
        ].join(' ')}
      >
        <img className="pt-image" src={image} alt={alt} />
        <div className="pt-veil" />
        {(!grid || first) && (!right || !grid) && (
          <img src="/brand/patourlogy-white.png" alt="Patourlogy" className="pt-logo" />
        )}
        {first ? (
          <>
            {!right && (
              <div className="pt-head">
                {small && <span>{small}</span>}
                <strong>{headline}</strong>
                {lower && lower !== headline && <span>{lower}</span>}
              </div>
            )}
            {(!paired || right) && (
              <div className="pt-foot">
                {!poster && <span>{paired ? copy.detail || title : title}</span>}
                <b>{placeFirst || poster ? copy.region : copy.name}</b>
              </div>
            )}
          </>
        ) : last ? (
          <span className="pt-more">+{extra}</span>
        ) : (
          <div className="pt-foot">
            <b>{label}</b>
            <span>{detail || (!local ? 'รอข้อความ' : '')}</span>
          </div>
        )}
      </div>
    )
  }
  return (
    <div className="pt-art">
      {grid ? (
        <div className={split ? 'pt-album pt-split' : 'pt-album'}>
          {tiles.map((n, i) => (
            <button
              key={i}
              onClick={() => {
                setIndex(i)
                expand(true)
              }}
              aria-label={
                'เปิดภาพ ' +
                (i + 1) +
                (n === 0 && split ? (i ? ' · ปกฝั่งขวา' : ' · ปกฝั่งซ้าย') : '') +
                (extra && i === tiles.length - 1 ? ' และอีก ' + extra + ' ภาพ' : '')
              }
            >
              {frame(i)}
            </button>
          ))}
        </div>
      ) : (
        <div
          className="pt-slide"
          onTouchStart={(e) => {
            touch.current = e.touches[0].clientX
          }}
          onTouchEnd={(e) => {
            if (touch.current === null || !multiple) return
            const delta = e.changedTouches[0].clientX - touch.current
            if (Math.abs(delta) > 48) step(delta < 0 ? 1 : -1)
            touch.current = null
          }}
        >
          {frame(index)}
        </div>
      )}
      {!grid && multiple && (
        <div className="sc-pager">
          <button disabled={!index} onClick={() => step(-1)}>
            ก่อนหน้า
          </button>
          <span aria-live="polite">
            ภาพ {index + 1} / {frames.length}
          </span>
          <button disabled={index === frames.length - 1} onClick={() => step(1)}>
            ถัดไป
          </button>
          {open && <button onClick={() => expand(false)}>ดูทั้งอัลบั้ม</button>}
        </div>
      )}
    </div>
  )
}

export function TravelCredit() {
  return (
    <details className="pt-credit">
      <summary>ภาพเพิ่มเติมจากคินเดอร์ไดก์ (Kinderdijk)</summary>
      <p>ภาพจาก Wikimedia Commons ปรับกรอบและวางข้อความเพื่อดูตัวอย่าง ภาพดัดแปลงแต่ละใบใช้สัญญาอนุญาตเดียวกับต้นฉบับ</p>
      {millPhotos.map((shot) => (
        <div key={shot.name}>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(shot.file)}
          >
            {shot.label} · {shot.author}
          </a>
          {' · '}
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={'https://creativecommons.org/licenses/' + shot.license + '/'}
          >
            CC {shot.license.replace('/', ' ').toUpperCase()}
          </a>
        </div>
      ))}
    </details>
  )
}
