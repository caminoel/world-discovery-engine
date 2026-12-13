import { CompareDraft } from './CompareDraft'
import { useState, useEffect } from 'react'
import { BookOpenCheck, ShieldCheck, Feather, Globe, Mountain, ArrowRight, LockKeyhole } from 'lucide-react'
import { brands, leads, places, findLead } from './catalog'
import { curiosity } from './ranker'
import { experience } from './experience'
import { query } from './session'
import {
  asset,
  mapBrief,
  section,
  decision,
  pillars,
  story,
  type Story,
  type Desk,
  type Brand,
} from './editorial'
import './editorial.css'

const steps = ['มุมเล่า', 'ต้นฉบับ', 'ภาพและแผนที่', 'ตรวจชุดงาน']
const states = { draft: 'ฉบับร่าง', approved: 'อนุมัติแล้ว', suspended: 'ระงับชุดงาน' }
function field(label: string, value: string, change: (s: string) => void, type = 'text', hint = '') {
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
function check(label: string, on: boolean, toggle: () => void) {
  return (
    <label className="edCheck">
      <input type="checkbox" checked={on} onChange={toggle} />
      {label}
    </label>
  )
}
export function Editorial({ route, go }: { route: string; go: (path: string) => void }) {
  const [, slug, selected] = route.split('/')
  const lead = findLead(slug) ?? leads[0]
  const id = lead.id
  const brand = (selected === 'patourlogy' ? selected : 'connected-world') as Brand
  const travel = brand === 'patourlogy'
  const [desk, setDesk] = useState<Desk>()
  const [draft, setDraft] = useState(story)
  const [sign, setSign] = useState(decision)
  const [step, setStep] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [latest, setLatest] = useState<Desk>()
  const [expired, setExpired] = useState(false)
  const api = (input: object) => query<Desk>({ id, brand, ...input }, '/api/editorial')
  function show(value: Desk) {
    setLatest(undefined)
    setDesk(value)
    setDraft(value.draft)
    setSign(decision)
    setDirty(false)
    setError('')
    setExpired(false)
  }
  useEffect(() => {
    let ignore = false
    api({ op: 'read' })
      .then((v) => {
        if (!ignore) {
          show(v)
          if (v.status !== 'draft') setStep(3)
        }
      })
      .catch(() => {
        if (!ignore) setError('เปิดโต๊ะเขียนไม่ได้ โปรดโหลดหน้าใหม่')
      })
    return () => {
      ignore = true
    }
  }, [])
  useEffect(() => {
    function leave(e: Event) {
      if (busy || ((dirty || sign !== decision) && !confirm('ออกจากหน้านี้และทิ้งการแก้ไขที่ยังไม่บันทึก?')))
        e.preventDefault()
    }
    function unload(e: BeforeUnloadEvent) {
      if (dirty || busy || sign !== decision) e.preventDefault()
    }
    window.addEventListener('leave-research', leave)
    window.addEventListener('beforeunload', unload)
    return () => {
      window.removeEventListener('leave-research', leave)
      window.removeEventListener('beforeunload', unload)
    }
  }, [dirty, busy, sign])
  useEffect(() => {
    if (!desk?.snapshot) return
    function invalidate() {
      setExpired(true)
    }
    const timer = setTimeout(
      invalidate,
      Math.min(60000, Math.max(0, Date.parse(draft.expires) - Date.now())),
    )
    document.addEventListener('visibilitychange', invalidate)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', invalidate)
    }
  }, [desk, draft.expires])
  function edit(change: Partial<Story>) {
    setLatest(undefined)
    setDraft({ ...draft, ...change })
    setDirty(true)
    setMessage('')
    setSign(decision)
  }
  async function send(op: string) {
    if (!desk || busy) return
    if (
      op === 'erase' &&
      !confirm(
        'ลบฉบับร่างและชุดงานทุกรุ่นของแบรนด์นี้สำหรับเรื่องนี้ถาวร? แฟ้มวิจัยและอีกแบรนด์จะยังอยู่ สำเนากู้คืนอาจอยู่ได้ถึง 30 วัน',
      )
    )
      return
    if (op === 'save' && desk.status === 'approved' && !confirm('บันทึกรุ่นใหม่และหยุดใช้ชุดงานที่อนุมัติไว้?')) return
    if (op === 'read' && (dirty || sign !== decision) && !confirm('โหลดใหม่และทิ้งการแก้ไขที่ยังไม่บันทึก?')) return
    setLatest(undefined)
    setBusy(true)
    setMessage('')
    setError('')
    try {
      const basis = { seq: desk.seq, research: desk.research, assignment: desk.assignment }
      const next = await api({
        op,
        ...(op === 'save'
          ? { ...basis, draft }
          : op === 'approve'
            ? { ...basis, decision: sign }
            : op === 'erase'
              ? { seq: desk.seq }
              : {}),
      })
      show(next)
      if (op === 'erase') setStep(0)
      setMessage(
        op === 'save'
          ? 'บันทึกร่างรุ่น ' + next.revision + ' แล้ว'
          : op === 'erase'
            ? 'ลบชุดงานแล้ว'
            : op === 'approve'
              ? 'ตรวจสถานะชุดงานด้านล่าง'
              : 'โหลดข้อมูลล่าสุดแล้ว',
      )
    } catch (e) {
      setExpired(true)
      if (op === 'save' && e instanceof Error && e.message === '409') {
        try {
          const current = await api({ op: 'read' })
          if (current.seq || !desk.seq) {
            setLatest(current)
            setError('ข้อมูลเปลี่ยนไป ร่างในแท็บนี้ยังอยู่ เลือกส่วนที่จะเก็บด้านล่าง')
          } else setError('ไม่พบร่างเดิมแล้ว ตรวจการลบก่อนโหลดใหม่ ข้อความในแท็บนี้ยังอยู่')
        } catch {
          setError('เทียบรุ่นไม่ได้ ร่างในแท็บนี้ยังอยู่ ลองบันทึกอีกครั้ง')
        }
        return
      }
      setError(
        e instanceof Error && e.message === '409'
          ? 'ข้อมูลเปลี่ยนหรือการรับรองไม่ครบ ตรวจวันที่และโหลดข้อมูลล่าสุด'
          : e instanceof Error && e.message === '413'
            ? 'เนื้อหายาวเกินกำหนด กรุณาย่อข้อความ'
            : 'ยืนยันผลไม่ได้ โปรดโหลดใหม่เพื่อตรวจสอบ',
      )
    } finally {
      setBusy(false)
    }
  }
  if (!desk) return <p role="status">{error || 'กำลังเปิดโต๊ะเขียน…'}</p>
  const status = dirty ? 'ยังไม่บันทึก' : expired ? 'ต้องตรวจใหม่' : states[desk.status]
  function cite(ids: string[], onChange: (ids: string[]) => void) {
    const available = desk!.claims.filter((c) => c.verified)
    return (
      <div className="edCite">
        <b>หลักฐานที่ใช้</b>
        {!available.length && <p>ยังไม่มีข้อยืนยันที่ผ่านการตรวจในแฟ้มนี้</p>}
        {available.map((c) => (
          <div key={c.id}>
            {check(c.text + ' · ' + c.scope, ids.includes(c.id), () =>
              onChange(ids.includes(c.id) ? ids.filter((x) => x !== c.id) : [...ids, c.id]),
            )}
          </div>
        ))}
        {ids
          .filter((x) => !available.some((c) => c.id === x))
          .map((x) => (
            <button className="chip" key={x} onClick={() => onChange(ids.filter((y) => y !== x))}>
              ถอดข้อที่ใช้ไม่ได้ · {x}
            </button>
          ))}
      </div>
    )
  }
  const a = draft.assets[0],
    m = draft.maps[0]
  function changeAsset(change: Partial<typeof asset>) {
    edit({ assets: [{ ...a, ...change }] })
  }
  function changeMap(change: Partial<typeof mapBrief>) {
    edit({ maps: [{ ...m, ...change }] })
  }
  function media(item: typeof asset | typeof mapBrief, change: (v: Partial<typeof item>) => void) {
    return (
      <>
        {field('ต้นฉบับหรือรหัสชุดข้อมูล', item.reference, (reference) => change({ reference }))}
        {field('ผู้สร้างและผู้ให้บริการ', item.creator, (creator) => change({ creator }))}
        {field('วันที่และรุ่นต้นฉบับ', item.edition, (edition) => change({ edition }))}
        {field('ใบอนุญาตและรุ่น', item.license, (license) => change({ license }))}
        {field(
          'สิทธิ์ใช้ ช่องทาง พื้นที่ ระยะเวลา และการดัดแปลง',
          item.restrictions,
          (restrictions) => change({ restrictions }),
          'area',
        )}
        {field('เครดิตที่ต้องแสดง', item.credit, (credit) => change({ credit }))}
        {cite(item.claimIds, (claimIds) => change({ claimIds }))}
      </>
    )
  }
  const score = (travel ? experience : curiosity).baseline.results.find(
    (r) => r.seed.topic === lead.place,
  )?.score
  const view = !dirty && !expired && (desk.snapshot || desk.preview)
  return (
    <fieldset disabled={busy} className="ed">
      <section className="edTop">
        <label>
          คำถามตั้งต้น
          <select value={id} onChange={(e) => go('editorial/' + e.target.value + '/' + brand)}>
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {desk.savedLeads.includes(l.id) ? '✓ ' : ''}
                {places[l.place]} · {l.title}
              </option>
            ))}
          </select>
        </label>
        <div className="edBrands">
          {brands.map((b, i) => (
            <button
              key={b.id}
              aria-pressed={b.id === brand}
              onClick={() => {
                if (b.id !== brand) go('editorial/' + id + '/' + b.id)
              }}
            >
              {i ? <Mountain /> : <Globe />}
              <span>
                {b.name}
                <small>{b.lens}</small>
              </span>
            </button>
          ))}
        </div>
      </section>
      <div className="edGrid">
        <div>
          <div className="edSteps">
            {steps.map((s, i) => (
              <button key={s} aria-pressed={step === i} onClick={() => setStep(i)}>
                {i + 1} · {s}
              </button>
            ))}
          </div>
          <section className="panel">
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
                <p>เขียนทีละประเด็น เลือกข้อยืนยันที่รองรับทุกประโยค แยกข้อจำกัดออกจากข้อเท็จจริง</p>
                {draft.sections.map((s, i) => {
                  const change = (patch: Partial<typeof section>) =>
                    edit({ sections: draft.sections.map((v, j) => (j === i ? { ...v, ...patch } : v)) })
                  return (
                    <div key={i}>
                      {field('ย่อหน้า ' + (i + 1), s.text, (text) => change({ text }), 'area')}
                      {cite(s.claimIds, (claimIds) => change({ claimIds }))}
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
            {step === 2 && (
              <>
                <h2>ภาพและแผนที่</h2>
                <p>บันทึกเฉพาะข้อมูลอ้างอิง ห้ามใส่ไฟล์ ลิงก์ลับ หรือข้อมูลส่วนตัว</p>
                {field(
                  'จุดประสงค์ของภาพ หรือเหตุผลที่ไม่ใช้ภาพ',
                  draft.purpose,
                  (purpose) => edit({ purpose }),
                  'area',
                )}
                {check('ใช้ภาพประกอบ', !!a, () => edit({ assets: a ? [] : [asset] }))}
                {a && (
                  <>
                    <label className="edField">
                      ประเภทภาพ
                      <select
                        value={a.kind}
                        onChange={(e) =>
                          changeAsset({ kind: e.target.value, authentic: false, aiLabel: '' })
                        }
                      >
                        <option value="photo">ภาพถ่ายจริง</option>
                        <option value="illustration">ภาพอธิบาย</option>
                        <option value="ai">ภาพประกอบ AI</option>
                      </select>
                    </label>
                    {a.kind === 'photo' &&
                      check('ตรวจสถานที่จริง ที่มา และหนังสือยินยอมแล้ว', a.authentic, () =>
                        changeAsset({ authentic: !a.authentic }),
                      )}
                    {a.kind === 'ai' &&
                      field('คำกำกับภาพประกอบ AI', a.aiLabel, (aiLabel) => changeAsset({ aiLabel }))}
                    {media(a, changeAsset)}
                  </>
                )}
                {check('ใช้แผนที่', !!m, () => edit({ maps: m ? [] : [mapBrief] }))}
                {m && (
                  <>
                    {field('คำถามเชิงพื้นที่', m.question, (question) => changeMap({ question }))}
                    {field('ขอบเขต', m.extent, (extent) => changeMap({ extent }))}
                    {field('ชั้นข้อมูล', m.layers, (layers) => changeMap({ layers }))}
                    {field('ช่วงเวลา', m.time, (time) => changeMap({ time }))}
                    {field(
                      'ความแม่นยำ มาตราส่วน หน่วย ระบบฉาย และข้อโต้แย้ง',
                      m.precision,
                      (precision) => changeMap({ precision }),
                      'area',
                    )}
                    {check('ตรวจข้อมูลภูมิศาสตร์จริงและเครดิตแผนที่แล้ว', m.realData, () =>
                      changeMap({ realData: !m.realData }),
                    )}
                    {media(m, changeMap)}
                  </>
                )}
                <h3>สิทธิ์ของทั้งชุด</h3>
                {field(
                  'รหัสหลักฐานสิทธิ์และขอบเขตที่อนุญาตของทุกแหล่ง',
                  draft.proof,
                  (proof) => edit({ proof }),
                  'area',
                )}
                {field('วันหยุดใช้ที่เร็วที่สุด (UTC)', draft.expires, (expires) => edit({ expires }), 'date')}
                <p>ใช้วันที่ทบทวนครั้งถัดไปหากสิทธิ์ไม่หมดอายุ ถ้าสิทธิ์ยังไม่ชัดเจน ให้เว้นว่างไว้</p>
              </>
            )}
            {step === 3 && (
              <>
                <h2>
                  <ShieldCheck />
                  ตรวจชุดงาน
                </h2>
                {check('เป็นงานจริงที่ตรวจแหล่งข้อมูลแล้ว', draft.real, () => edit({ real: !draft.real }))}
                {dirty ? (
                  <p>บันทึกร่างเพื่อประเมินฉบับที่แก้ไข</p>
                ) : expired ? (
                  <p>โหลดข้อมูลล่าสุดเพื่อตรวจอีกครั้ง</p>
                ) : (
                  <>
                    {desk.issues.length > 0 && (
                      <ul>
                        {desk.issues.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    )}
                    {view && (
                      <>
                        <h3>{desk.snapshot ? 'ชุดงานที่อนุมัติแล้ว' : 'ตัวอย่างก่อนอนุมัติ'}</h3>
                        {desk.digest && (
                          <p>
                            {desk.approvedAt}
                            <br />
                            SHA-256 · {desk.digest}
                          </p>
                        )}
                        <article className="edArticle">
                          <h3>{draft.title}</h3>
                          <p>{draft.question}</p>
                          {draft.sections.map((s, i) => (
                            <p key={i}>{s.text}</p>
                          ))}
                        </article>
                        <h3>รายละเอียดและหลักฐานในชุดงาน</h3>
                        <pre>{JSON.stringify(JSON.parse(view), null, 2)}</pre>
                        {!desk.snapshot && (
                          <>
                            {desk.expertRequired && (
                              <>
                                <h3>การทบทวนรุ่นนี้โดยผู้เชี่ยวชาญ</h3>
                                {field('รหัสผู้เชี่ยวชาญ', sign.expert, (expert) =>
                                  setSign({ ...sign, expert }),
                                )}
                                {field('คุณสมบัติ', sign.qualification, (qualification) =>
                                  setSign({ ...sign, qualification }),
                                )}
                                {field('ขอบเขตที่ตรวจ', sign.scope, (scope) => setSign({ ...sign, scope }))}
                                {field(
                                  'วันที่ตรวจรุ่นนี้ (UTC)',
                                  sign.date,
                                  (date) => setSign({ ...sign, date }),
                                  'date',
                                )}
                                {check('ผู้เชี่ยวชาญเห็นชอบรุ่นนี้แล้ว', sign.approved, () =>
                                  setSign({ ...sign, approved: !sign.approved }),
                                )}
                              </>
                            )}
                            {check(
                              'ฉันตรวจทุกข้อความ ภาพ สิทธิ์ เครดิต และข้อมูลส่วนตัวของรุ่นนี้แล้ว',
                              sign.confirmed,
                              () => setSign({ ...sign, confirmed: !sign.confirmed }),
                            )}
                            <button
                              className="primary"
                              disabled={
                                !sign.confirmed ||
                                (desk.expertRequired &&
                                  !(
                                    sign.approved &&
                                    sign.expert &&
                                    sign.qualification &&
                                    sign.scope &&
                                    sign.date
                                  ))
                              }
                              onClick={() => send('approve')}
                            >
                              อนุมัติชุดงานรุ่นนี้
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </>
                )}
              </>
            )}
            <div className="edActions">
              <button
                className="primary"
                disabled={!dirty && (!desk.seq || desk.status === 'approved')}
                onClick={() => send('save')}
              >
                บันทึกร่าง
              </button>
              {step < 3 && (
                <button className="link" onClick={() => setStep(step + 1)}>
                  {steps[step + 1]} <ArrowRight size={16} />
                </button>
              )}
            </div>
            <div role="status">{busy ? 'กำลังตรวจข้อมูล…' : message}</div>
            {error && <p role="alert">{error}</p>}
            {latest && (
              <CompareDraft
                mine={draft}
                latest={latest}
                apply={(merged) => {
                  show(latest)
                  setDraft(merged)
                  setDirty(true)
                  setMessage('รวมร่างแล้ว ยังไม่ได้บันทึก')
                }}
              />
            )}
          </section>
        </div>
        <div>
          <section className="panel edStatus">
            <small>STORY · {String(desk.revision).padStart(2, '0')}</small>
            <h2>{status}</h2>
            <p>{desk.assigned ? 'เลือกแบรนด์ใน Story Bank แล้ว' : 'ยังไม่ได้เลือกแบรนด์ใน Story Bank'}</p>
            <button className="chip" onClick={() => go('topic/' + id)}>
              จัดการแบรนด์
            </button>
            <hr />
            <h2>
              <BookOpenCheck size={20} />
              แฟ้มวิจัยร่วม
            </h2>
            <p>
              {desk.research
                ? 'รุ่น ' +
                  desk.research +
                  ' · ผ่านการตรวจ ' +
                  desk.claims.filter((c) => c.verified).length +
                  ' จาก ' +
                  desk.claims.length +
                  ' ข้อ'
                : 'ยังไม่มีแฟ้ม เริ่มร่างก่อนได้'}
            </p>
            <button className="chip" onClick={() => go('case/' + id + '/' + brand)}>
              เปิด Research Lab
            </button>
            {score != null && (
              <p>
                คะแนนสาธิต {travel ? 'Experience' : 'Curiosity'} · {score.toFixed(1)}
                <br />
                ใช้จัดลำดับความสนใจเท่านั้น
              </p>
            )}
            {desk.savedLeads.length > 0 && <p>✓ ในรายการคำถาม คือเรื่องที่บันทึกร่างของแบรนด์นี้ไว้แล้ว</p>}
            <div className="locked">
              <LockKeyhole size={16} />
              ตรวจในพื้นที่ส่วนตัวเท่านั้น
            </div>
            <button className="link" onClick={() => send('read')}>
              โหลดชุดงานล่าสุด
            </button>
            {desk.seq > 0 && (
              <button className="link erase" onClick={() => send('erase')}>
                ลบชุดงานแบรนด์นี้
              </button>
            )}
          </section>
        </div>
      </div>
    </fieldset>
  )
}
