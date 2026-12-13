import { useState } from 'react'
import type { Desk, Story } from './editorial'

const names: Record<keyof Story, string> = {
  title: 'ชื่อเรื่อง',
  pillar: 'เสาหลัก',
  question: 'คำถาม',
  angle: 'มุมเล่า',
  sections: 'ต้นฉบับและข้ออ้างอิง',
  purpose: 'จุดประสงค์',
  assets: 'ภาพและสิทธิ์',
  maps: 'แผนที่และสิทธิ์',
  proof: 'หลักฐานการตรวจ',
  expires: 'วันหมดอายุ',
  real: 'ฉบับจริง',
}
type Key = keyof Story
function display(value: Story[Key]) {
  if (typeof value === 'boolean') return value ? 'ใช่' : 'ไม่'
  return typeof value === 'string' ? value || 'ว่าง' : JSON.stringify(value, null, 2)
}
export function CompareDraft({
  mine,
  latest,
  apply,
}: {
  mine: Story
  latest: Desk
  apply: (merged: Story) => void
}) {
  const [choices, setChoices] = useState<Partial<Record<Key, boolean>>>({})
  const keys = (Object.keys(names) as Key[]).filter(
    (key) => JSON.stringify(mine[key]) !== JSON.stringify(latest.draft[key]),
  )
  function merge() {
    const kept = keys.filter((k) => choices[k]).map((k) => [k, mine[k]])
    apply({ ...latest.draft, ...Object.fromEntries(kept) })
  }
  return (
    <section className="compareDraft">
      <h3>เทียบกับรุ่นล่าสุด · รุ่น {latest.revision}</h3>
      <p>เลือกข้อความทีละส่วน ภาพ แผนที่ และต้นฉบับเลือกทั้งชุด ตรวจหลักฐานอีกครั้งก่อนบันทึก</p>
      {!keys.length && <p>ข้อความตรงกัน ข้อมูลประกอบอาจเปลี่ยนไป</p>}
      {keys.map((key) => (
        <fieldset key={key}>
          <legend>{names[key]}</legend>
          {[true, false].map((local) => (
            <label key={String(local)}>
              <input
                type="radio"
                name={'merge-' + key}
                checked={choices[key] === local}
                onChange={() => setChoices({ ...choices, [key]: local })}
              />
              {local ? 'ใช้จากแท็บนี้' : 'ใช้รุ่นล่าสุด'}
              <pre>{display((local ? mine : latest.draft)[key])}</pre>
            </label>
          ))}
        </fieldset>
      ))}
      <button className="chip" disabled={keys.some((k) => choices[k] === undefined)} onClick={merge}>
        รวมเป็นร่างเพื่อตรวจอีกครั้ง
      </button>
    </section>
  )
}
