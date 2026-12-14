import type { ReactNode } from 'react'
import { Feather } from 'lucide-react'
import { pillars, section, type Brand, type Story } from './editorial'

export function field(label: string, value: string, change: (s: string) => void, type = 'text', hint = '') {
  const props = {
    value,
    onChange: (e: { target: { value: string } }) => change(e.target.value),
    maxLength: 3000,
    placeholder: hint,
  }
  return (
    <label className="edField">
      {label}
      {type === 'area' ? <textarea rows={3} {...props} /> : <input type={type} {...props} />}
    </label>
  )
}

export function EditorialWriting({
  draft,
  brand,
  edit,
  step,
  cite,
}: {
  draft: Story
  brand: Brand
  edit: (patch: Partial<Story>) => void
  step: number
  cite?: (ids: string[], change: (ids: string[]) => void) => ReactNode
}) {
  const travel = brand === 'patourlogy'
  return (
    <>
      {step === 0 && (
        <>
          <h2>
            <Feather size={20} />
            เล่าเรื่องนี้อย่างไร
          </h2>
          <p>
            {travel
              ? 'เริ่มจากประสบการณ์เฉพาะถิ่น ระบุฤดูกาลและข้อจำกัด เลี่ยงการขายและการรับประกันสิ่งที่จะพบ'
              : 'เริ่มด้วยสิ่งที่ชวนสงสัย อธิบายความเชื่อมโยงด้วยภาษาง่าย ระบุช่วงเวลาและสิ่งที่ยังไม่รู้'}
          </p>
          {field('ชื่อเรื่อง', draft.title, (title) => edit({ title }), 'text', 'ตั้งชื่อฉบับของแบรนด์นี้')}
          <label className="edField">
            หมวดเนื้อหา
            <select value={draft.pillar} onChange={(e) => edit({ pillar: e.target.value })}>
              <option value="">เลือกหมวด</option>
              {pillars[brand].map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · FB {p.facebook}% / IG {p.instagram}%
                </option>
              ))}
            </select>
          </label>
          {field('คำถามของผู้อ่าน', draft.question, (question) => edit({ question }))}
          {field(
            'มุมเล่า',
            draft.angle,
            (angle) => edit({ angle }),
            'area',
            travel ? 'อะไรทำให้ประสบการณ์นี้พิเศษ และมีเงื่อนไขอะไรบ้าง' : 'สิ่งใดเชื่อมโยงกัน และเรารู้ได้อย่างไร',
          )}
        </>
      )}
      {step === 1 && (
        <>
          <h2>ต้นฉบับภาษาไทย</h2>
          <p>
            {cite
              ? 'เขียนทีละประเด็น เลือกข้อยืนยันที่รองรับทุกประโยค แยกข้อจำกัดออกจากข้อเท็จจริง'
              : 'เขียนทีละประเด็น เปิดดูที่มาท้ายร่างได้ ข้อมูลยังไม่ผ่านการรับรอง'}
          </p>
          {draft.sections.map((s, i) => {
            const change = (patch: Partial<typeof section>) =>
              edit({ sections: draft.sections.map((v, j) => (j === i ? { ...v, ...patch } : v)) })
            return (
              <div key={i}>
                {field('ย่อหน้า ' + (i + 1), s.text, (text) => change({ text }), 'area')}
                {cite?.(s.claimIds, (claimIds) => change({ claimIds }))}
                {draft.sections.length > 1 && (
                  <button
                    className="link"
                    onClick={() => edit({ sections: draft.sections.filter((_, j) => j !== i) })}
                  >
                    ลบย่อหน้า
                  </button>
                )}
              </div>
            )
          })}
          <button
            className="chip"
            disabled={draft.sections.length >= 30}
            onClick={() => edit({ sections: [...draft.sections, section] })}
          >
            + เพิ่มย่อหน้า
          </button>
        </>
      )}
    </>
  )
}
