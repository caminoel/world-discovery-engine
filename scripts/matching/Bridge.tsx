import type { Treatment } from './travel'
import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { EditorialWriting } from '../../src/EditorialWriting'
import { pillars, type Story } from '../../src/editorial'
import {
  revisionBook,
  propose,
  type Topic,
  type Proposal,
  stageDrafts,
  type DraftChange,
  type History,
  type WritingDraft,
} from './transfer'
import '../../src/editorial.css'
import './bridge.css'
import { paragraphs, postFor, usePost } from './posts'
import type { Channel, Layout } from './formats'
export { renderIdentity } from './ConnectedIdentity'
export { renderStories } from './TravelStories'
export { renderSocial } from './Social'
import { PostEditor } from './PostEditor'

type Suggestions = Record<Proposal['brand'], { facebook: string; instagram: string }>

type Shelf = {
  load(id: string): Promise<History>
  save(id: string, changes: DraftChange[]): Promise<History>
}
const shelf = (globalThis as typeof globalThis & { readerShelf?: Shelf }).readerShelf
let book = revisionBook()
let initial: History = []
const differs = (a: Story, b: Story) => JSON.stringify(a) !== JSON.stringify(b)
function start(topic: Topic, p: Proposal, posts: boolean) {
  const rows = book.history(topic.id, p.brand)
  const post = posts && postFor(topic, p.brand)
  const draft: WritingDraft = rows.at(-1)?.draft ?? (post ? usePost(p, post) : p.draft)
  return { rows, draft, baseline: draft, step: posts || shelf ? 3 : 0, changed: false }
}
function Workbench({
  topic,
  items,
  dialog,
  posts,
  fromStory,
  onSave,
  suggestions,
  view,
}: {
  view?: { channel: Channel; layout: Layout; photos: string[]; cover?: Treatment }
  suggestions?: Suggestions
  onSave: () => void
  fromStory: boolean
  posts: boolean
  topic: Topic
  items: Proposal[]
  dialog: HTMLDialogElement
}) {
  const simple = posts || !!shelf
  const [channel, switchTo] = useState<Channel>(view?.channel ?? 'Facebook')
  const [preview, setPreview] = useState(!!suggestions || !!view)
  const [notice, tell] = useState({ error: false, text: '' })
  const [busy, setBusy] = useState(false)
  const [active, activate] = useState(0)
  const [copies, setCopies] = useState(() =>
    items.map((p) => {
      const copy = start(topic, p, posts)
      const post = suggestions?.[p.brand]
      // Daily plan opens the owner's latest saved version. The comparison still offers both AI originals.
      if (!post || (items.length === 1 && copy.rows.length)) return { ...copy, opened: copy.draft }
      const draft = { ...copy.draft, sections: paragraphs(post.facebook), instagram: post.instagram }
      return { ...copy, draft, opened: draft, changed: differs(draft, copy.baseline) }
    }),
  )
  const item = items[active]
  const { brand, warning } = item
  const { rows, draft, step, changed } = copies[active]
  const previous = rows.at(-1)
  const baseline = previous?.draft ?? copies[active].baseline
  const editing = copies.some((c) => c.changed && differs(c.draft, c.opened))
  function update(patch: Partial<ReturnType<typeof start>>) {
    setCopies((all) => all.map((current, i) => (i === active ? { ...current, ...patch } : current)))
  }
  function edit(change: Partial<WritingDraft>) {
    const next = { ...draft, ...change }
    tell({ error: false, text: '' })
    update({ draft: next, changed: differs(next, baseline) })
  }
  const pending = items.flatMap((item, i) => {
    const c = copies[i]
    if ((!simple && i !== active) || (c.rows.length && !c.changed)) return []
    const value =
      c.step === 3 ? { ...c.draft, sections: c.draft.sections.filter((s) => s.text.trim()) } : c.draft
    return [{ brand: item.brand, draft: value }]
  })
  const savingBoth = pending.length === 2
  const pendingName = items.find((p) => p.brand === pending[0]?.brand)?.name
  async function save() {
    if (busy || !pending.length) return
    setBusy(true)
    try {
      const candidate = stageDrafts(topic.id, initial, pending)
      initial = shelf ? await shelf.save(topic.id, pending) : candidate
      book = revisionBook(initial)
      onSave()
      setCopies((all) =>
        all.map((c, i) => {
          if (!pending.some((p) => p.brand === items[i].brand)) return c
          const records = book.history(topic.id, items[i].brand)
          const saved = records.at(-1)!.draft
          return { ...c, rows: records, draft: saved, opened: saved, changed: false }
        }),
      )
      tell({
        error: false,
        text: 'บันทึก' + (savingBoth ? 'ทั้ง 2 แบรนด์' : pendingName) + (shelf ? 'แล้ว' : 'ในหน้านี้แล้ว'),
      })
    } catch (e) {
      tell({ error: true, text: e instanceof Error ? e.message : 'บันทึกไม่ได้' })
    } finally {
      setBusy(false)
    }
  }
  const back = fromStory
    ? location.hash.startsWith('#social')
      ? 'กลับไป Social Media'
      : location.hash === '#studio'
        ? 'กลับไปงานเขียน'
        : 'กลับไปอ่าน'
    : 'กลับไปเลือกมุมเล่า'
  function close() {
    if (busy) return
    if (!editing || confirm('ทิ้งการแก้ไขที่ยังไม่บันทึกและ' + back + '?')) dialog.close()
  }
  useEffect(() => {
    const cancel = (e: Event) => {
      e.preventDefault()
      close()
    }
    const leave = (e: BeforeUnloadEvent) => {
      if (editing || busy) e.preventDefault()
    }
    dialog.addEventListener('cancel', cancel)
    window.addEventListener('beforeunload', leave)
    return () => {
      dialog.removeEventListener('cancel', cancel)
      window.removeEventListener('beforeunload', leave)
    }
  }, [editing, busy])
  const switches = ['ดูตัวอย่าง', 'มุมเล่า', 'ต้นฉบับ', 'โพสต์']
  return (
    <div className="ed">
      <div className="topline">
        <strong id="bridge-name">{draft.title || topic.title}</strong>
        <button onClick={close} aria-label={back}>
          {back} ×
        </button>
      </div>
      <div className="inside" inert={busy}>
        <p className="note">{shelf ? 'ร่างส่วนตัว · ยังไม่เผยแพร่' : 'ร่างทดลองในหน้านี้ · รีโหลดแล้วร่างจะหาย'}</p>
        {suggestions && (
          <p className="note">
            {items.length === 1
              ? previous
                ? 'ร่างที่บันทึกล่าสุด · แผนส่วนตัว ยังไม่มีการเผยแพร่'
                : 'ข้อเสนอจาก AI · เลือกอ่านฉบับ Facebook หรือ Instagram และตรวจที่มาก่อนใช้'
              : 'ข้อเสนอจาก AI · สลับแบรนด์และช่องทางเพื่ออ่านทั้ง 4 โพสต์ ตรวจที่มาก่อนใช้'}
            {pending.length > 0 && ' การบันทึกจะเพิ่มรุ่นใหม่ เก็บรุ่นเดิมไว้ในประวัติ'}
          </p>
        )}
        <div className="brand-row">
          {items.map((p, i) => (
            <button
              key={p.brand}
              aria-pressed={i === active}
              onClick={() => {
                activate(i)
                tell({ error: false, text: '' })
              }}
            >
              {p.name}
              <span>
                {copies[i].changed
                  ? suggestions && !differs(copies[i].draft, copies[i].opened)
                    ? 'ร่างจาก AI'
                    : 'แก้ไขค้างอยู่'
                  : copies[i].rows.length
                    ? 'รุ่น ' + copies[i].rows.length
                    : 'ร่างใหม่'}
              </span>
            </button>
          ))}
        </div>
        {!simple && (
          <div className="edSteps">
            {switches.map((name, i) => (
              <button key={name} aria-pressed={step === i} onClick={() => update({ step: i })}>
                {name}
              </button>
            ))}
          </div>
        )}
        {warning && <p className="warning">{warning}</p>}
        {!posts && previous && item.draft.sections[0].text !== draft.sections[0].text && (
          <details key={brand + '-incoming'} className="incoming">
            <summary>ประโยคเปิดที่เลือกต่างจากร่างนี้</summary>
            <p>{item.draft.sections[0].text}</p>
            <button
              className="link"
              onClick={() => edit({ sections: [item.draft.sections[0], ...draft.sections.slice(1)] })}
            >
              เปลี่ยนเฉพาะย่อหน้าแรกในร่างที่แก้ไข
            </button>
          </details>
        )}
        {step === 3 ? (
          <PostEditor
            key={brand}
            photos={view?.photos}
            initialCover={view?.channel === channel ? view.cover : undefined}
            initialLayout={view?.channel === channel ? view.layout : undefined}
            topic={topic}
            item={item}
            draft={draft}
            edit={edit}
            channel={channel}
            switchTo={switchTo}
            preview={preview}
            setPreview={setPreview}
          />
        ) : step === 0 ? (
          <div className="paper">
            <div className="category">
              {pillars[brand].find((p) => p.id === draft.pillar)?.name ?? 'ยังไม่เลือกหมวด'}
            </div>
            <h2>{draft.title || 'ยังไม่มีชื่อเรื่อง'}</h2>
            {draft.sections.map((s, i) => (
              <p key={i}>{s.text}</p>
            ))}
            {draft.instagram && (
              <details>
                <summary>Instagram</summary>
                <p>{draft.instagram}</p>
              </details>
            )}
            <details key={brand}>
              <summary>คำถามและมุมเล่า</summary>
              <p>{draft.question}</p>
              <p>{draft.angle}</p>
            </details>
          </div>
        ) : (
          <EditorialWriting draft={draft} brand={brand} edit={edit} step={step - 1} />
        )}
        {simple && (
          <details key={brand + '-meta'}>
            <summary>แก้ชื่อเรื่องและมุมเล่า</summary>
            <EditorialWriting draft={draft} brand={brand} edit={edit} step={0} />
          </details>
        )}
        <details key={brand + '-sources'}>
          <summary>ที่มาจากเรื่องเดิม · ยังรอตรวจทาน</summary>
          {topic.references.map((r) => (
            <p key={r.title}>
              {r.url ? (
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  {r.title}
                </a>
              ) : (
                r.title
              )}
              <br />
              {r.locator}
            </p>
          ))}
        </details>
        {previous && (
          <details key={brand + '-history'}>
            <summary>รุ่นที่บันทึกไว้ · {rows.length}</summary>
            {rows
              .slice()
              .reverse()
              .map((r) => (
                <div key={r.revision} className="history-row">
                  <b>
                    รุ่น {r.revision} · {r.draft.title}
                  </b>
                  {r.draft.sections.map((s, i) => (
                    <p key={i}>{s.text}</p>
                  ))}
                  {r.draft.instagram && (
                    <>
                      <b>Instagram</b>
                      <p className="ig-history">{r.draft.instagram}</p>
                    </>
                  )}
                  <button
                    className="link"
                    disabled={!differs(draft, r.draft)}
                    onClick={() => {
                      if (changed && !confirm('ทิ้งการแก้ไขของแบรนด์นี้แล้วใช้รุ่นที่เลือก?')) return
                      edit({
                        ...r.draft,
                        instagram: r.draft.instagram,
                        layouts: r.draft.layouts,
                        covers: r.draft.covers,
                      })
                      setPreview(false)
                      update({ step: posts || shelf ? 3 : 0 })
                      dialog.scrollTop = 0
                    }}
                  >
                    นำรุ่นนี้กลับมาแก้ไข
                  </button>
                </div>
              ))}
          </details>
        )}
      </div>
      <div className="save-row">
        <span role={notice.error ? 'alert' : 'status'}>
          {busy
            ? 'กำลังบันทึก…'
            : notice.text || (pending.length ? 'ยังไม่ได้บันทึก ' + pending.length + ' แบรนด์' : 'บันทึกแล้ว')}
        </span>
        <button className="save" disabled={busy || !pending.length} onClick={save}>
          {savingBoth
            ? 'บันทึกทั้ง 2 แบรนด์'
            : pending.length && items.length > 1
              ? 'บันทึก ' + pendingName
              : 'บันทึกร่าง'}
        </button>
      </div>
    </div>
  )
}
export function savedLabels(topic: Topic) {
  return topic.angles.flatMap((a) => {
    const count = book.history(topic.id, a.id).length
    return count ? [a.name + ' รุ่น ' + count] : []
  })
}
export async function openBridge(
  topic: Topic,
  pick: Parameters<typeof propose>[1],
  onClose: (saved: boolean) => void,
  posts = false,
  trigger?: HTMLButtonElement,
  suggestions?: Suggestions,
  view?: { channel: Channel; layout: Layout; photos: string[]; cover?: Treatment },
) {
  const items = propose(topic, pick)
  if (!items.length) return
  if (shelf) {
    initial = await shelf.load(topic.id)
    book = revisionBook(initial)
  }
  if (trigger && !trigger.isConnected) return
  const dialog = document.createElement('dialog')
  dialog.id = 'bridge'
  dialog.setAttribute('aria-labelledby', 'bridge-name')
  document.body.append(dialog)
  const root = createRoot(dialog)
  let saved = false
  dialog.addEventListener(
    'close',
    () => {
      root.unmount()
      dialog.remove()
      onClose(saved)
    },
    { once: true },
  )
  root.render(
    <Workbench
      topic={topic}
      items={items}
      dialog={dialog}
      posts={posts}
      suggestions={suggestions}
      view={view}
      fromStory={!!trigger}
      onSave={() => {
        saved = true
      }}
    />,
  )
  dialog.showModal()
}
