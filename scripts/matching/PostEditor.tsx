import type { Treatment } from './travel'
import { PostPreview } from './Social'
import type { Layout } from './formats'
import { useState } from 'react'
import { facebookText, internalCopy, paragraphs, postFor, usePost } from './posts'
import type { Proposal, Topic, WritingDraft } from './transfer'

export function PostEditor({
  photos = [],
  initialCover,
  initialLayout,
  topic,
  item,
  draft,
  edit,
  channel,
  switchTo,
  preview,
  setPreview,
}: {
  photos?: string[]
  initialCover?: Treatment
  initialLayout?: Layout
  channel: 'Facebook' | 'Instagram'
  switchTo: (channel: 'Facebook' | 'Instagram') => void
  preview: boolean
  setPreview: (on: boolean) => void
  topic: Topic
  item: Proposal
  draft: WritingDraft
  edit: (change: Partial<WritingDraft>) => void
}) {
  const [receipt, setReceipt] = useState<{ copy: string; ok: boolean }>()
  const fb = channel === 'Facebook'
  const post = postFor(topic, item.brand)
  const value = fb ? facebookText(draft) : (draft.instagram ?? '')
  const copy = internalCopy(item.name, channel, draft)
  const message = receipt?.copy === copy ? receipt : undefined
  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(copy)
      setReceipt({ copy, ok: true })
    } catch {
      setReceipt({ copy, ok: false })
    }
  }
  return (
    <section className="post-editor">
      <div className="post-tools">
        <div className="channels">
          {(['Facebook', 'Instagram'] as const).map((c) => (
            <button
              key={c}
              aria-pressed={channel === c}
              onClick={() => {
                switchTo(c)
                setReceipt(undefined)
              }}
            >
              {c}
            </button>
          ))}
        </div>
        <button className="toggle-preview" aria-pressed={preview} onClick={() => setPreview(!preview)}>
          {preview ? 'แก้ข้อความ' : 'ดูตัวอย่าง'}
        </button>
      </div>
      {preview && document.documentElement.hasAttribute('data-brand-kit') ? (
        <PostPreview
          key={channel}
          topic={topic}
          item={item}
          draft={draft}
          channel={channel}
          edit={edit}
          photos={photos}
          initialCover={initialCover}
          initialLayout={initialLayout}
        />
      ) : preview ? (
        <section className="paper channel-preview" aria-label={'ตัวอย่าง ' + channel}>
          <b>
            {item.name} · {channel}
          </b>
          <p>{value.trim() || 'ยังไม่มีข้อความสำหรับ ' + channel}</p>
        </section>
      ) : (
        <>
          <p className="note">
            {fb
              ? 'แก้ข้อความนี้แล้วต้นฉบับจะเปลี่ยนตาม เว้นบรรทัดว่างเพื่อขึ้นย่อหน้าใหม่'
              : 'เขียนคำบรรยายแยกจาก Facebook ทั้งสองช่องบันทึกพร้อมกันในแบรนด์นี้'}
          </p>
          <textarea
            aria-label={channel + ' · ' + item.name}
            key={channel}
            rows={fb ? 11 : 7}
            maxLength={fb ? undefined : 2200}
            placeholder="เริ่มจากรายละเอียดเล็ก ๆ ในภาพที่อยากให้คนหยุดดู"
            value={value}
            onChange={(e) => {
              setReceipt(undefined)
              edit(fb ? { sections: paragraphs(e.target.value) } : { instagram: e.target.value })
            }}
          />
        </>
      )}
      <div className="copy-row">
        <small>
          {item.name} · {channel} · {value.length.toLocaleString('th-TH')}
          {fb ? '' : ' / 2,200'} ตัวอักษร
        </small>
        <button className="chip" disabled={!copy} onClick={copyDraft}>
          คัดลอกร่างไว้แก้ต่อ
        </button>
      </div>
      {message && (
        <p role="status">
          {message.ok ? 'คัดลอกพร้อมป้ายร่างภายในแล้ว' : 'คัดลอกอัตโนมัติไม่ได้ เลือกข้อความด้านล่างแล้วคัดลอกเอง'}
        </p>
      )}
      {message && !message.ok && (
        <textarea
          readOnly
          aria-label="ร่างสำหรับคัดลอก"
          value={copy}
          rows={4}
          onFocus={(e) => e.target.select()}
        />
      )}
      {post && (
        <>
          <details>
            <summary>แนวภาพ 3 เฟรม · ตรวจสิทธิ์ก่อนใช้</summary>
            <ol>
              {post.frames.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ol>
          </details>
          {(facebookText(draft) !== post.facebook.join('\n\n') || draft.instagram !== post.instagram) && (
            <details>
              <summary>เปิดดูร่างตั้งต้นของ {item.name}</summary>
              <div className="paper">{fb ? post.facebook.join('\n\n') : post.instagram}</div>
              <button
                className="link"
                onClick={() => {
                  if (
                    !confirm('ใช้ร่างตั้งต้นแทนข้อความ ' + channel + ' ที่กำลังแก้ของ ' + item.name + '? ยังไม่บันทึกลงสมุด')
                  )
                    return
                  const original = usePost(item, post)
                  edit(fb ? { sections: original.sections } : { instagram: original.instagram })
                  setReceipt(undefined)
                }}
              >
                ใช้ข้อความนี้เฉพาะ {channel}
              </button>
            </details>
          )}
        </>
      )}
    </section>
  )
}
