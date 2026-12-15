import { TravelArt, CoverPicker, TravelCredit, type CoverChoice } from './TravelArt'
import type { Treatment, Covers } from './travel'
import { useRef, useState, type ChangeEvent } from 'react'
import { createRoot } from 'react-dom/client'
import {
  excerpts,
  formats,
  posterSizes,
  previewLayout,
  type Channel,
  type Layout,
  type Layouts,
} from './formats'
import { facebookText, postFor, usePost } from './posts'
import { propose, revisionBook, type History, type Proposal, type Topic, type WritingDraft } from './transfer'

type Brand = Proposal['brand']
type Frame = { topic: Topic; item: Proposal; draft: WritingDraft; channel: Channel }
type Edit = (
  brand: Brand,
  channel: Channel,
  layout: Layout,
  photos: string[],
  cover: Treatment,
  trigger: HTMLButtonElement,
  replace: (history: History | null) => void,
) => Promise<void>

function Globe() {
  return (
    <svg className="sc-globe" width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.2">
        <circle cx="24" cy="24" r="18" />
        <ellipse cx="24" cy="24" rx="8.5" ry="18" transform="rotate(26 24 24)" />
        <path d="M7 18Q22 31 39 32M13 10Q25 21 42 22" />
      </g>
      <path stroke="var(--accent)" strokeWidth="3" d="M5 37Q22 39 43 11" />
      <g fill="var(--accent)">
        <circle cx="6" cy="37" r="4" />
        <circle cx="41" cy="13" r="4" />
      </g>
    </svg>
  )
}

function Mark({ pat, dark = false }: { pat: boolean; dark?: boolean }) {
  return pat ? (
    <img
      className="sc-word"
      src={dark ? '/brand/patourlogy-white.png' : '/brand/patourlogy.png'}
      alt="Patourlogy"
    />
  ) : (
    <span className="sc-word sc-doctor">
      <Globe />
      หมอๆ ตะลุยโลก
    </span>
  )
}

function FormatBar({ layout, choose }: { layout?: Layout; choose: (next: Layout) => void }) {
  return (
    <div className="sc-tabs sc-formats" role="group" aria-label="รูปแบบโพสต์">
      {formats.map((name) => (
        <button key={name} aria-pressed={layout === name} onClick={() => choose(name)}>
          <svg
            viewBox="0 0 24 24"
            width="21"
            height="21"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            {name === 'Single Post' ? (
              <>
                <rect x="4" y="2.5" width="16" height="19" rx="2" />
                <path d="M4 16l5-5 5 5 2-2 4 4" />
                <circle cx="15" cy="8" r="1.4" />
              </>
            ) : name === 'Carousel' ? (
              <>
                <rect x="2" y="4" width="13" height="16" rx="2" />
                <path d="M18.5 5v14M22 7v10" />
              </>
            ) : name === 'Poster 4:5' || name === 'Square 1:1' ? (
              <>
                <rect
                  x={name === 'Poster 4:5' ? 4 : 2}
                  y="2"
                  width={name === 'Poster 4:5' ? 16 : 20}
                  height="20"
                  rx="2"
                />
                <path d="M7 14h10M7 17h7" />
              </>
            ) : (
              <>
                <rect x="2" y="3" width="20" height="18" rx="2" />
                <path d="M2 14h20M9 14v7m6-7v7" />
              </>
            )}
          </svg>
          {name}
        </button>
      ))}
    </div>
  )
}

function Artwork({
  topic,
  item,
  draft,
  channel,
  layout,
  photos,
}: Frame & { layout: Layout; photos: string[] }) {
  const pat = item.brand === 'patourlogy'
  const value = channel === 'Facebook' ? facebookText(draft) : (draft.instagram ?? '')
  const quotes = excerpts(value)
  const [index, setIndex] = useState(0)
  const [expanded, expand] = useState(false)
  const start = useRef<number | null>(null)
  const album = layout === 'Album'
  const slide = layout === 'Carousel'
  const gallery = album && !expanded
  const src = topic.image && !topic.image.includes('/') ? '/' + topic.image : '/images/world-land.svg'
  const names = pat
    ? ['จุดหมาย', 'ระหว่างทาง', 'ลองสังเกต', 'มองอีกครั้ง']
    : ['คำถาม', 'จุดเริ่มต้น', 'ความเชื่อมโยง', 'ชวนคิดต่อ']
  const title = draft.title.trim() || topic.title
  const place = topic.place || topic.label || ''
  const picture = (n: number) => {
    const cover = n === 0
    const userImage = photos[n]
    const image = userImage || (n === 2 ? '/images/world-land.svg' : src)
    const detail = quotes[n - 1]
    return (
      <div className={'sc-art sc-shot-' + n + (userImage ? ' sc-local' : '')}>
        <img
          className="sc-photo"
          src={image}
          alt={
            userImage
              ? 'ภาพทดลองของคุณ'
              : n === 2 || image.includes('world-land')
                ? 'แผนที่โลก'
                : (topic.alt ?? '')
          }
        />
        <div className="sc-shade" />
        {(cover || !gallery) && <Mark pat={pat} dark />}
        <div className="sc-lines">
          <span className="sc-kicker">
            {cover ? (pat ? 'Destinations Beyond Ordinary' : 'Everything is Connected') : names[n]}
          </span>
          {cover ? (
            <>
              <strong className={title.length > 54 ? 'sc-long' : ''}>{title}</strong>
              <span className="sc-place">{place}</span>
            </>
          ) : (
            <span className="sc-excerpt">{detail || (userImage ? '' : 'รอภาพหรือข้อความ')}</span>
          )}
        </div>
      </div>
    )
  }
  const step = (delta: number) => setIndex((i) => Math.max(0, Math.min(3, i + delta)))
  return (
    <>
      {gallery ? (
        <div className="sc-grid">
          {[0, 1, 2, 3].map((n) => (
            <button
              key={n}
              aria-label={'เปิดภาพ ' + (n + 1) + ' · ' + (n === 0 ? title : names[n])}
              onClick={() => {
                setIndex(n)
                expand(true)
              }}
            >
              {picture(n)}
            </button>
          ))}
        </div>
      ) : (
        <div
          className="sc-swipe"
          onTouchStart={(e) => {
            start.current = e.touches[0].clientX
          }}
          onTouchEnd={(e) => {
            if (start.current === null) return
            const delta = e.changedTouches[0].clientX - start.current
            if (Math.abs(delta) > 48) step(delta < 0 ? 1 : -1)
            start.current = null
          }}
        >
          {picture(slide || expanded ? index : 0)}
        </div>
      )}
      {(slide || expanded) && (
        <div className="sc-pager">
          <button disabled={!index} onClick={() => step(-1)}>
            ก่อนหน้า
          </button>
          <span aria-live="polite">ภาพ {index + 1} / 4</span>
          <button disabled={index === 3} onClick={() => step(1)}>
            ถัดไป
          </button>
          {expanded && <button onClick={() => expand(false)}>ดูทั้งอัลบั้ม</button>}
        </div>
      )}
    </>
  )
}

function CardFormats({ layout, select }: { layout: Layout; select: (value: Layout) => void }) {
  const other = layout !== 'Square 1:1' && layout !== 'Poster 4:5'
  return (
    <div className="sc-local-formats" role="group" aria-label="รูปแบบเฉพาะแบรนด์นี้">
      {posterSizes.map((size, i) => (
        <button key={size} aria-pressed={layout === size} onClick={() => select(size)}>
          <span aria-hidden="true" />
          {i === 0 ? 'โปสเตอร์ 4:5' : 'จัตุรัส 1:1'}
        </button>
      ))}
      <select
        aria-label="รูปแบบอื่นของแบรนด์นี้"
        value={other ? layout : ''}
        onChange={(e) => select(e.target.value as Layout)}
      >
        <option value="" disabled>
          แบบอื่น
        </option>
        <option value="Album">อัลบั้ม</option>
        <option value="Carousel">Carousel</option>
        <option value="Single Post">Single Post</option>
      </select>
    </div>
  )
}

function Card(
  props: Frame &
    CoverChoice & { layout: Layout; photos: string[]; source?: string; select?: (value: Layout) => void },
) {
  const { topic, item, draft, channel, layout, source, photos } = props
  const value = channel === 'Facebook' ? facebookText(draft) : (draft.instagram ?? '')
  const [more, toggle] = useState(false)
  const pat = item.brand === 'patourlogy'
  const travel = pat && props.cover !== 'classic'
  return (
    <article
      className={
        'sc-card ' + (pat ? 'sc-pat' : 'sc-med') + (travel && channel === 'Facebook' ? ' pt-facebook' : '')
      }
      data-layout={layout}
      aria-label={item.name + ' · ' + channel}
    >
      <div className="sc-meta">
        {pat ? (
          <img className="sc-avatar" src="/brand/patourlogy-icon.png" alt="" />
        ) : (
          <span className="sc-avatar">
            <Globe />
          </span>
        )}
        <div>
          <Mark pat={pat} />
          <small>
            {channel} · {source || 'ตัวอย่างส่วนตัว'}
          </small>
        </div>
      </div>
      {props.select && <CardFormats layout={layout} select={props.select} />}
      {pat && <CoverPicker cover={props.cover} choose={props.choose} />}
      {travel ? (
        <TravelArt key={layout + channel + props.cover + photos.length} {...props} />
      ) : (
        <Artwork
          key={layout + channel}
          topic={topic}
          item={item}
          draft={draft}
          channel={channel}
          layout={layout}
          photos={photos}
        />
      )}
      <div className="sc-caption">
        <div className={more ? '' : 'sc-fold'}>{value.trim() || 'ยังไม่มีคำบรรยายสำหรับ ' + channel}</div>
        {value && (
          <button aria-expanded={more} onClick={() => toggle(!more)}>
            {more ? 'ย่อข้อความ' : 'อ่านคำบรรยายเต็ม'}
          </button>
        )}
      </div>
    </article>
  )
}

function Credit({ topic }: { topic: Topic }) {
  const c = topic.credit
  return (
    <div className="sc-credit">
      {c ? (
        <>
          ภาพจากบทอ่าน ·{' '}
          <a
            href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(c.file)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {c.author}
          </a>
          {' · '}
          <a
            href={'https://creativecommons.org/licenses/' + c.license + '/' + c.v + '/'}
            target="_blank"
            rel="noopener noreferrer"
          >
            CC {c.license.toUpperCase()} {c.v}
          </a>{' '}
          · ครอปและจัดข้อความเพื่อดูตัวอย่าง
        </>
      ) : topic.image?.endsWith('.svg') && !topic.image.includes('/') ? (
        'ภาพวาดประกอบบทอ่าน'
      ) : (
        'ใช้แผนที่โลกแทนภาพสถานที่'
      )}
      {' · แผนที่ Natural Earth · ตรวจสิทธิ์ภาพก่อนเผยแพร่'}
      {topic.id === 'water' && <TravelCredit />}
    </div>
  )
}

function Hint({ channel, layout }: { channel: Channel; layout: Layout }) {
  return (
    <div className="sc-hint">
      {layout === 'Album'
        ? 'แตะภาพเพื่อขยาย' +
          (channel === 'Instagram'
            ? ' · ลง Instagram เป็นชุดเลื่อนภาพ'
            : ' · Patourlogy ใช้ภาพปกต่อกัน 2 ช่อง หรือเลือกปกเดิมได้')
        : layout === 'Carousel'
          ? 'เลื่อนดู 4 ภาพ · ปกและข้อความจากคำบรรยาย'
          : layout === 'Single Post'
            ? 'ภาพปกเดียวแนวตั้ง 4:5 พร้อมคำบรรยาย'
            : layout === 'Poster 4:5'
              ? 'โปสเตอร์แนวตั้ง 4:5 · ตัวอย่างสำหรับภาพ 1080 × 1350 พิกเซล'
              : 'โปสเตอร์จัตุรัส 1:1 · ตัวอย่างสำหรับภาพ 1080 × 1080 พิกเซล'}
    </div>
  )
}

export function PostPreview(
  props: Frame & {
    photos: string[]
    edit: (change: Partial<WritingDraft>) => void
    initialLayout?: Layout
    initialCover?: Treatment
  },
) {
  const { draft, channel, edit, topic } = props
  const saved = draft.layouts?.[channel]
  const pat = props.item.brand === 'patourlogy'
  const current = draft.covers?.[channel] ?? (saved ? 'classic' : 'place')
  const [cover, choose] = useState<Treatment>(props.initialCover ?? current)
  const [layout, select] = useState<Layout>(props.initialLayout ?? previewLayout(channel, draft.layouts))
  return (
    <section className="channel-preview sc-inline" aria-label={'ตัวอย่าง ' + channel}>
      <FormatBar layout={layout} choose={select} />
      <Hint layout={layout} channel={channel} />
      <Card {...props} layout={layout} cover={cover} choose={choose} />
      {props.photos.length > 0 && <div className="sc-hint">ภาพทดลองจะไม่บันทึกไปกับร่าง</div>}
      <button
        className="sc-use"
        disabled={saved === layout && (!pat || cover === current)}
        onClick={() =>
          edit({
            layouts: { ...draft.layouts, [channel]: layout },
            ...(pat ? { covers: { ...draft.covers, [channel]: cover } } : {}),
          })
        }
      >
        {saved === layout && (!pat || cover === current)
          ? 'เลือก ' + layout + ' ในร่างนี้แล้ว'
          : 'ใช้ ' + layout + ' กับร่าง ' + channel}
      </button>
      <Credit topic={topic} />
    </section>
  )
}

function SocialDesk({
  topic,
  options,
  items,
  initial,
  open,
}: {
  topic: Topic
  options: [string, string][]
  items: Proposal[]
  initial: History
  open: Edit
}) {
  const [channel, setChannel] = useState<Channel>('Facebook')
  const [previews, setPreviews] = useState<Partial<Record<Brand, Layouts>>>({})
  const [history, replace] = useState(initial)
  const [photos, update] = useState<string[]>([])
  const [covers, change] = useState<Covers>({})
  const [message, tell] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const book = revisionBook(history)
  const cards = items.map((item) => {
    const last = book.history(topic.id, item.brand).at(-1)
    const seed = postFor(topic, item.brand)
    const draft: WritingDraft = last?.draft ?? (seed ? usePost(item, seed) : item.draft)
    return { item, last, draft, layout: previewLayout(channel, draft.layouts, previews[item.brand]) }
  })
  const shared = cards.every((card) => card.layout === cards[0]?.layout) ? cards[0]?.layout : undefined
  function selectFor(layout: Layout, brand?: Brand) {
    setPreviews((current) => {
      const next = { ...current }
      for (const { item } of cards) {
        if (!brand || item.brand === brand) next[item.brand] = { ...current[item.brand], [channel]: layout }
      }
      return next
    })
  }
  async function chooseFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return
    if (
      files.length > 4 ||
      files.some(
        (f) => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 6 * 1024 * 1024,
      )
    ) {
      tell('เลือก JPG, PNG หรือ WebP ได้ 1–4 ภาพ ภาพละไม่เกิน 6 MB')
      return
    }
    tell('')
    setBusy(true)
    try {
      const paths = await Promise.all(
        files.map(
          (f) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader()
              reader.onerror = reject
              reader.onload = () => {
                const img = new Image()
                img.onload = () => resolve(img.src)
                img.onerror = reject
                img.src = String(reader.result)
              }
              reader.readAsDataURL(f)
            }),
        ),
      )
      update(paths)
    } catch {
      tell('เปิดไฟล์ภาพไม่ได้ ลองเลือกไฟล์ใหม่')
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="sc-desk">
      <div className="sc-heading">
        <div>
          <h1>Social Media</h1>
          <span>เรื่องเดียว สองมุมเล่า</span>
        </div>
        <label>
          เลือกเรื่อง
          <select
            value={topic.id}
            onChange={(e) => {
              location.hash = 'social/' + e.target.value
            }}
          >
            {options.map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <a className="ts-entry" href={`/#social/travel/madagascar/${topic.id}`}>
        <b>Patourlogy · Travel Stories</b>
        <span>ดูอัลบั้มปกคู่ โปสเตอร์ 4:5 และ 1:1 และคลิป 15 วินาที ›</span>
      </a>
      <div className="sc-tools">
        <div className="sc-tabs" role="group" aria-label="ช่องทาง">
          {(['Facebook', 'Instagram'] as const).map((c) => (
            <button key={c} aria-pressed={channel === c} onClick={() => setChannel(c)}>
              {c}
            </button>
          ))}
        </div>
        <FormatBar layout={shared} choose={(value) => selectFor(value)} />
      </div>
      <div className="sc-scope">แถบด้านบนเปลี่ยนทั้งสองแบรนด์ · เลือกแยกได้ที่แต่ละการ์ด</div>
      {shared ? (
        <Hint layout={shared} channel={channel} />
      ) : (
        <div className="sc-hint">กำลังแสดงรูปแบบแยกตามแบรนด์</div>
      )}
      <div className="sc-comparison">
        {cards.map(({ item, last, draft, layout }) => {
          const chosen = draft.layouts?.[channel]
          const cover = covers[channel] ?? draft.covers?.[channel] ?? (chosen ? 'classic' : 'place')
          const source =
            (last ? 'ร่างรุ่น ' + last.revision : 'ข้อความตั้งต้น') + (chosen ? ' · เลือกไว้ ' + chosen : '')
          return (
            <section key={item.brand}>
              <Card
                key={channel + source}
                select={(value) => selectFor(value, item.brand)}
                cover={cover}
                choose={(choice) => change({ ...covers, [channel]: choice })}
                topic={topic}
                item={item}
                draft={draft}
                channel={channel}
                layout={layout}
                photos={photos}
                source={source}
              />
              <button
                className="sc-open"
                disabled={busy}
                aria-haspopup="dialog"
                onClick={async (e) => {
                  setBusy(true)
                  tell('')
                  try {
                    await open(item.brand, channel, layout, photos, cover, e.currentTarget, (result) => {
                      if (result) {
                        replace(result)
                        setPreviews((current) => ({ ...current, [item.brand]: undefined }))
                        if (item.brand === 'patourlogy') change({})
                      } else tell('บันทึกแล้ว กรุณาโหลดหน้าใหม่เพื่อดูร่างล่าสุด')
                    })
                  } catch {
                    tell('เปิดร่างไม่ได้ กรุณาลองใหม่')
                  } finally {
                    setBusy(false)
                  }
                }}
              >
                แก้ร่างและเลือกรูปแบบ · {item.name}
              </button>
            </section>
          )
        })}
      </div>
      <div role="status">{message}</div>
      <div className="sc-files">
        <input
          ref={fileRef}
          type="file"
          hidden
          multiple
          accept="image/png,image/jpeg,image/webp"
          onChange={chooseFiles}
        />
        <button disabled={busy} onClick={() => fileRef.current?.click()}>
          ลองใช้ภาพของฉัน
        </button>
        {photos.length > 0 && <button onClick={() => update([])}>คืนภาพเดิม</button>}
        <span>ภาพแรกเป็นปก · สูงสุด 4 ภาพ เฉพาะหน้านี้ เปลี่ยนเรื่องหรือรีโหลดแล้วภาพจะหาย</span>
      </div>
      <Credit topic={topic} />
      <details className="sc-guide">
        <summary>ดูสีและแนวทางของทั้งสองแบรนด์</summary>
        <div className="sc-comparison">
          <section className="sc-med">
            <Mark pat={false} />
            <div className="sc-colors">
              <span>#063C3C</span>
              <span>#D3F658</span>
            </div>
            <p>ชวนสงสัยจากเรื่องใกล้ตัว แล้วเชื่อมโยงไปยังแผนที่และประวัติศาสตร์ ใช้ลูกโลกกับเส้นเชื่อมเป็นสัญลักษณ์</p>
          </section>
          <section className="sc-pat">
            <Mark pat />
            <div className="sc-colors">
              <span>#021333</span>
              <span>#EF6500</span>
            </div>
            <p>ใช้ภาพจริงพาไปเห็นรายละเอียดของสถานที่ เปิดให้ผู้อ่านจินตนาการถึงการเดินทาง</p>
          </section>
        </div>
        <a href="/brand/plex-license.txt">IBM Plex Sans Thai</a> ·{' '}
        <a href="/brand/inter-license.txt">Inter Tight</a>
      </details>
    </section>
  )
}

export function renderSocial(
  main: HTMLElement,
  topic: Topic,
  options: [string, string][],
  pick: Parameters<typeof propose>[1],
  initial: History,
  open: Edit,
) {
  const root = createRoot(main)
  root.render(
    <SocialDesk topic={topic} options={options} items={propose(topic, pick)} initial={initial} open={open} />,
  )
  return () => root.unmount()
}
