import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { EditorialWriting } from '../../src/EditorialWriting'
import { pillars, type Story } from '../../src/editorial'
import { revisionBook, propose, type Topic, type Proposal, type Revision } from './transfer'
import '../../src/editorial.css'
import './bridge.css'

type History = [string, Revision[]][]
type Shelf = {
  load(id: string): Promise<History>
  save(id: string, brand: string, draft: Story): Promise<History>
}
const shelf = (globalThis as typeof globalThis & { readerShelf?: Shelf }).readerShelf
let book = revisionBook()
let initial: History = []
const differs = (a: Story, b: Story) => JSON.stringify(a) !== JSON.stringify(b)
function start(topic: Topic, p: Proposal) {
  const rows = book.history(topic.id, p.brand)
  const draft = rows.at(-1)?.draft ?? p.draft
  return { rows, draft, step: 0, message: '', error: '', changed: false }
}
function Workbench({ topic, items, dialog }: { topic: Topic; items: Proposal[]; dialog: HTMLDialogElement }) {
  const [busy, setBusy] = useState(false)
  const [active, activate] = useState(0)
  const [copies, setCopies] = useState(() => items.map((p) => start(topic, p)))
  const item = items[active]
  const { brand, warning } = item
  const { rows, draft, step, message, error, changed } = copies[active]
  const previous = rows.at(-1)
  const baseline = previous?.draft ?? item.draft
  const editing = copies.some((c) => c.changed)
  function update(patch: Partial<ReturnType<typeof start>>) {
    setCopies((all) => all.map((current, i) => (i === active ? { ...current, ...patch } : current)))
  }
  function edit(change: Partial<Story>) {
    const next = { ...draft, ...change }
    update({ draft: next, message: '', error: '', changed: differs(next, baseline) })
  }
  async function save() {
    setBusy(true)
    try {
      const candidate = shelf ? revisionBook(initial) : book
      let records = candidate.save(topic.id, brand, rows.length, draft)
      if (shelf) {
        initial = await shelf.save(topic.id, brand, records.at(-1)!.draft)
        book = revisionBook(initial)
        records = book.history(topic.id, brand)
      }
      update({
        rows: records,
        error: '',
        changed: false,
        message: 'บันทึกร่างรุ่น ' + records.length + (shelf ? ' ในสมุดแล้ว' : ' ในหน้านี้แล้ว'),
      })
    } catch (e) {
      update({ error: e instanceof Error ? e.message : 'บันทึกไม่ได้', message: '' })
    } finally {
      setBusy(false)
    }
  }
  function close() {
    if (busy) return
    if (!editing || confirm('ทิ้งการแก้ไขที่ยังไม่บันทึกและกลับไปเลือกมุมเล่า?')) dialog.close()
  }
  useEffect(() => {
    const cancel = (e: Event) => {
      e.preventDefault()
      close()
    }
    const leave = (e: BeforeUnloadEvent) => {
      if (editing) e.preventDefault()
    }
    dialog.addEventListener('cancel', cancel)
    window.addEventListener('beforeunload', leave)
    return () => {
      dialog.removeEventListener('cancel', cancel)
      window.removeEventListener('beforeunload', leave)
    }
  }, [editing, busy])
  const switches = ['ดูตัวอย่าง', 'มุมเล่า', 'ต้นฉบับ']
  return (
    <div className="ed">
      <div className="topline">
        <strong id="bridge-name" lang="en">
          Editorial Bridge
        </strong>
        <button onClick={close} aria-label="กลับไปเลือกมุมเล่า">
          กลับไปเลือกมุมเล่า ×
        </button>
      </div>
      <div className="inside" inert={busy}>
        <p className="note">
          {shelf
            ? 'ร่างส่วนตัว · บันทึกแยกตามแบรนด์ ยังไม่เผยแพร่'
            : 'ร่างทดลอง · บันทึกแยกทีละแบรนด์ในหน้านี้ รีโหลดแล้วร่างจะหาย'}
        </p>
        <div className="brand-row">
          {items.map((p, i) => (
            <button key={p.brand} aria-pressed={i === active} onClick={() => activate(i)}>
              {p.name}
              <span>
                {copies[i].changed
                  ? 'แก้ไขค้างอยู่'
                  : copies[i].rows.length
                    ? 'รุ่น ' + copies[i].rows.length
                    : 'ร่างใหม่'}
              </span>
            </button>
          ))}
        </div>
        <div className="edSteps">
          {switches.map((name, i) => (
            <button key={name} aria-pressed={step === i} onClick={() => update({ step: i })}>
              {name}
            </button>
          ))}
        </div>
        {warning && <p className="warning">{warning}</p>}
        {previous && item.draft.sections[0].text !== draft.sections[0].text && (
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
        {step === 0 ? (
          <div className="paper">
            <div className="category">
              {pillars[brand].find((p) => p.id === draft.pillar)?.name ?? 'ยังไม่เลือกหมวด'}
            </div>
            <h2>{draft.title || 'ยังไม่มีชื่อเรื่อง'}</h2>
            {draft.sections.map((s, i) => (
              <p key={i}>{s.text}</p>
            ))}
            <details key={brand}>
              <summary>คำถามและมุมเล่า</summary>
              <p>{draft.question}</p>
              <p>{draft.angle}</p>
            </details>
          </div>
        ) : (
          <EditorialWriting draft={draft} brand={brand} edit={edit} step={step - 1} />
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
                  <button
                    className="link"
                    disabled={!differs(draft, r.draft)}
                    onClick={() => {
                      if (changed && !confirm('ทิ้งการแก้ไขของแบรนด์นี้แล้วใช้รุ่นที่เลือก?')) return
                      edit(r.draft)
                      update({ step: 0 })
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
        <button className="save" disabled={busy || (!!previous && !changed)} onClick={save}>
          บันทึกร่าง
        </button>
        {error ? (
          <span role="alert">{error}</span>
        ) : (
          <span role="status">
            {message ||
              (changed ? 'ยังไม่ได้บันทึก' : previous ? 'รุ่น ' + previous.revision + ' · บันทึกแล้ว' : 'ยังไม่บันทึก')}
          </span>
        )}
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
export async function openBridge(topic: Topic, pick: Parameters<typeof propose>[1], onClose: () => void) {
  const items = propose(topic, pick)
  if (!items.length) return
  if (shelf) {
    initial = await shelf.load(topic.id)
    book = revisionBook(initial)
  }
  const dialog = document.createElement('dialog')
  dialog.id = 'bridge'
  dialog.setAttribute('aria-labelledby', 'bridge-name')
  document.body.append(dialog)
  const root = createRoot(dialog)
  dialog.addEventListener(
    'close',
    () => {
      root.unmount()
      dialog.remove()
      onClose()
    },
    { once: true },
  )
  root.render(<Workbench topic={topic} items={items} dialog={dialog} />)
  dialog.showModal()
}
