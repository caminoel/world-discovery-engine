import { branches } from './connections'
import { useEffect, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  FlaskConical,
  FolderOpen,
  LockKeyhole,
  Plus,
  History,
} from 'lucide-react'
import { findLead, places, type Lead } from './catalog'
import { query } from './session'
import {
  emptyReview,
  sourceTemplate,
  claimTemplate,
  evidenceTemplate,
  kinds,
  domains,
  states,
  ratings,
  stances,
  decisions,
  provenance,
  evaluate,
  minOrigins,
  type Draft,
  type Source,
  type Claim,
  type Evidence,
  type Review,
  type CaseResult,
  type CaseItem,
  type Assessment,
  type Revision,
} from './research'
import './research.css'

const api = '/api/research'
const actions: Record<string, string> = {
  draft: 'บันทึกแฟ้ม',
  review: 'บันทึกผลตรวจ',
  reopen: 'เปิดทบทวนใหม่',
  flag: 'มีธงไม่น่าเชื่อถือ',
}
const when = (value: string) =>
  new Date(value).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })
const tabs = ['ขอบเขต', 'แหล่งข้อมูล', 'ข้อกล่าวอ้าง', 'ทบทวน', 'ประวัติ']
const today = () => new Date().toISOString().slice(0, 10)
function removeAt<T>(list: T[], index: number) {
  return list.filter((_, i) => index !== i)
}
function replaceAt<T>(list: T[], index: number, value: T) {
  return list.map((item, i) => (i === index ? value : item))
}

export function CaseList({ go }: { go: (route: string) => void }) {
  const [list, setList] = useState<CaseItem[]>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    query<CaseItem[]>(undefined, api)
      .then(setList)
      .catch(() => setFailed(true))
  }, [])
  if (failed) return <p role="alert">โหลดรายชื่อแฟ้มไม่ได้ กรุณารีโหลดหน้า</p>
  if (!list) return <p role="status">กำลังเปิดแฟ้มส่วนตัว…</p>
  return (
    <section className="panel caseList">
      <h2>
        <FolderOpen /> แฟ้มวิจัยส่วนตัว ({list.length})
      </h2>
      {list.length === 0 ? (
        <p>เลือกคำถามด้านล่างเพื่อเปิดแฟ้ม บันทึกข้อกล่าวอ้างแล้วเชื่อมไปยังต้นฉบับและตำแหน่งที่ตรวจสอบได้</p>
      ) : (
        list.map((r) => (
          <button key={r.lead} onClick={() => go('case/' + r.lead)}>
            <span>
              <small>
                {findLead(r.lead)?.place} · {actions[r.action]} · {when(r.created)}
              </small>
              {r.question}
            </span>
            <ArrowRight size={17} />
          </button>
        ))
      )}
    </section>
  )
}

function fields<T extends object>(value: T, change: (next: T) => void) {
  const update = (k: keyof T, v: unknown) => change({ ...value, [k]: v })
  function text(k: keyof T, label: string, hint = '', type: 'line' | 'long' | 'date' = 'line') {
    const common = { value: String(value[k]), maxLength: 3000, placeholder: hint }
    return (
      <label>
        {label}
        {type === 'long' ? (
          <textarea {...common} rows={3} onChange={(e) => update(k, e.target.value)} />
        ) : (
          <input
            type={type === 'date' ? 'date' : 'text'}
            {...common}
            onChange={(e) => update(k, e.target.value)}
          />
        )}
      </label>
    )
  }
  function select(k: keyof T, label: string, options: Record<string, string>) {
    return (
      <label>
        {label}
        <select value={String(value[k])} onChange={(e) => update(k, e.target.value)}>
          {Object.entries(options).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
    )
  }
  function check(k: keyof T, label: string) {
    return (
      <label className="tick">
        <input type="checkbox" checked={Boolean(value[k])} onChange={(e) => update(k, e.target.checked)} />
        {label}
      </label>
    )
  }
  return { text, select, check }
}

function Scope({ draft, edit }: { draft: Draft; edit: (d: Draft) => void }) {
  const { text, select, check } = fields(draft, edit)
  return (
    <>
      <h2>กำหนดคำถามวิจัย</h2>
      <p>แยกข้อสังเกตออกจากสิ่งที่ต้องพิสูจน์ ข้อมูลในแฟ้มเป็นส่วนตัวและแยกจากคำถามสาธิต</p>
      {text('question', 'คำถามวิจัย', 'คุณต้องการหาคำตอบเรื่องอะไร?', 'long')}
      {text('scope', 'ขอบเขต', 'สถานที่ ช่วงเวลา และความหมายของคำสำคัญ')}
      {select('domain', 'สาขาที่ต้องตรวจ', domains)}
      {check('timeSensitive', 'ข้อมูลเปลี่ยนตามเวลา เช่น การเข้าถึง ฤดูกาล หรือความปลอดภัย')}
      {text('hypothesis', 'สมมติฐานและวิธีหักล้าง', '', 'long')}
      {text('alternative', 'คำอธิบายอื่นที่เป็นไปได้', '', 'long')}
      {text('summary', 'สรุปผลตามหลักฐาน', 'แยกสิ่งที่ทราบ ข้อโต้แย้ง และสิ่งที่ยังไม่ทราบ', 'long')}
      {text('next', 'สิ่งที่ต้องตรวจต่อ')}
      {check('real', 'ฉันกำลังทำวิจัยจริงในแฟ้มนี้และจะแยกข้อมูลสาธิตออกจากหลักฐาน')}
    </>
  )
}

function SourceEditor({
  source,
  sources,
  edit,
  remove,
  linked,
}: {
  source: Source
  sources: Source[]
  edit: (s: Source) => void
  remove: () => void
  linked: boolean
}) {
  const { text, select } = fields(source, edit)
  return (
    <>
      {text('title', 'ชื่อเอกสารหรือชุดข้อมูล')}
      {select('kind', 'ประเภทแหล่ง', provenance)}
      {source.kind === 'copy' &&
        select('derivedFrom', 'อ้างต่อจาก', {
          '': 'เลือกต้นทาง',
          ...Object.fromEntries(sources.filter((s) => s.id !== source.id).map((s) => [s.id, s.title])),
        })}
      {text('reference', 'URL หรือรหัสจดหมายเหตุ', 'เก็บเป็นข้อความ ไม่มีการเปิดลิงก์อัตโนมัติ')}
      {text('origin', 'รหัสต้นทางร่วม', 'ใช้ DOI หรือรหัสเดียวกันทุกครั้งที่อ้างงานต้นทางเดียวกัน')}
      <div className="fieldPair">
        {text('author', 'ผู้เขียนหรือสถาบัน')}
        {text('publisher', 'ผู้เผยแพร่')}
        {text('issued', 'วันที่เผยแพร่หรือรุ่นเอกสาร')}
        {text('language', 'ภาษา')}
        {text('accessed', 'วันที่เข้าถึง', '', 'date')}
        {text('recheck', 'ครบกำหนดตรวจใหม่', '', 'date')}
      </div>
      {text('rights', 'สิทธิ์และหลักฐานการอนุญาต', 'ขอบเขตการใช้ เงื่อนไข และที่เก็บหลักฐาน')}
      {text('credit', 'ข้อความให้เครดิต')}
      {linked ? (
        <p>ต้องปลดการอ้างอิงก่อนลบแหล่งนี้</p>
      ) : (
        <button className="link erase" onClick={remove}>
          ลบแหล่งนี้จากฉบับร่าง
        </button>
      )}
    </>
  )
}

function EvidenceEditor({
  link,
  sources,
  edit,
  result,
  remove,
}: {
  link: Evidence
  sources: Source[]
  edit: (e: Evidence) => void
  result: string
  remove: () => void
}) {
  const { text, select } = fields(link, edit)
  return (
    <div className="sourceLink">
      {select('source', 'แหล่งที่อ้าง', {
        '': 'เลือกแหล่งข้อมูล',
        ...Object.fromEntries(sources.map((s, i) => [s.id, i + 1 + ' · ' + s.title])),
      })}
      {text('locator', 'ตำแหน่งในต้นฉบับ', 'เลขหน้า หัวข้อ เวลา หรือรหัสแถว')}
      {text('note', 'สาระจากต้นฉบับ', 'ถอดความสั้น ๆ ด้วยคำของคุณเอง', 'long')}
      {text('relevance', 'เกี่ยวข้องกับข้อความนี้อย่างไร')}
      <div className="fieldPair">
        {select('stance', 'น้ำหนักต่อข้อกล่าวอ้าง', stances)}
        {select('rating', 'ความน่าเชื่อถือสำหรับข้อนี้', ratings)}
      </div>
      {text('rationale', 'เหตุผลที่ให้ระดับนี้', 'ความเชี่ยวชาญ วิธีศึกษา ช่วงเวลา และผลประโยชน์ทับซ้อน', 'long')}
      <p>{result}</p>
      <button className="link erase" onClick={remove}>
        นำหลักฐานนี้ออกจากฉบับร่าง
      </button>
    </div>
  )
}

function ClaimEditor({
  lead,
  claim,
  edit,
  remove,
  sources,
  checkResult,
}: {
  lead: Lead
  claim: Claim
  edit: (c: Claim) => void
  remove: () => void
  sources: Source[]
  checkResult: Assessment['claims'][number]
}) {
  const { text, select, check } = fields(claim, edit)
  const { verified: _, ...draftLabels } = states
  return (
    <>
      {text('text', 'ข้อความที่ต้องตรวจ', 'หนึ่งข้อเท็จจริงหรือความสัมพันธ์ต่อรายการ', 'long')}
      {text('scope', 'ขอบเขตของข้อความ')}
      <div className="fieldPair">
        {select('kind', 'ชนิดข้อกล่าวอ้าง', kinds)}
        {select('label', 'สถานะก่อนตรวจ', draftLabels)}
      </div>
      {claim.kind === 'fact' ? (
        check('material', 'มีผลต่อข้อสรุป การเดินทาง หรือความปลอดภัย')
      ) : (
        <div className="fieldPair">
          {text('from', 'ต้นทางของความสัมพันธ์')}
          {text('to', 'ปลายทางของความสัมพันธ์')}
        </div>
      )}
      {claim.kind !== 'fact' && (
        <label>
          เชื่อมกับคำถามปลายทาง (ไม่บังคับ)
          <select
            value={claim.targetId ?? ''}
            onChange={(e) => edit({ ...claim, targetId: e.target.value || undefined })}
          >
            <option value="">เก็บในแฟ้มนี้เท่านั้น</option>
            {branches(lead).map(({ target, check }) => (
              <option key={target.id} value={target.id}>
                {check ? 'ข้ามศาสตร์ · ' : ''}
                {target.title}
              </option>
            ))}
          </select>
          <small>แสดงข้อกล่าวอ้างนี้ใน Connections เฉพาะทิศจากคำถามนี้ไปคำถามที่เลือก ตรวจข้อความและทิศทางก่อนบันทึก</small>
        </label>
      )}
      {text('importance', 'เหตุผลที่จัดระดับความสำคัญ', 'หากไม่แน่ใจ ระบบจะนับเป็นข้อสำคัญ')}
      {claim.kind === 'causal' && (
        <>
          {text('chronology', 'ลำดับเวลาและหลักฐานว่าเหตุเกิดก่อนผล')}
          {text('mechanism', 'กลไกและหลักฐานที่รองรับ')}
          {text('alternatives', 'สาเหตุอื่นที่ทดสอบและผลการเปรียบเทียบ')}
        </>
      )}
      <h3>
        หลักฐานต้นทาง {checkResult.count} / {minOrigins}
      </h3>
      {claim.evidence.map((link, i) => (
        <EvidenceEditor
          key={link.id}
          link={link}
          sources={sources}
          result={checkResult.links[i]}
          edit={(next) => edit({ ...claim, evidence: replaceAt(claim.evidence, i, next) })}
          remove={() => edit({ ...claim, evidence: removeAt(claim.evidence, i) })}
        />
      ))}
      {sources.length ? (
        <button
          className="chip"
          disabled={claim.evidence.length >= 30}
          onClick={() =>
            edit({
              ...claim,
              evidence: [
                ...claim.evidence,
                { ...evidenceTemplate, id: crypto.randomUUID(), source: sources[0].id },
              ],
            })
          }
        >
          <Plus size={15} /> เชื่อมหลักฐาน
        </button>
      ) : (
        <p>เพิ่มต้นฉบับในแท็บแหล่งข้อมูลก่อนเชื่อมหลักฐาน</p>
      )}
      {(claim.label === 'disputed' || claim.evidence.some((e) => e.stance === 'contradicts')) &&
        text('resolution', 'วิธีคลี่คลายข้อขัดแย้ง', 'เก็บคำคัดค้านและอธิบายเหตุผลพร้อมหลักฐาน', 'long')}
      <ul>
        {checkResult.reasons.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <button className="link erase" onClick={remove}>
        ลบข้อนี้จากฉบับร่าง
      </button>
    </>
  )
}

function ReviewEditor({
  draft,
  report,
  review,
  edit,
}: {
  draft: Draft
  report: Assessment
  review: Review
  edit: (r: Review) => void
}) {
  const { text, check, select } = fields(review, edit)
  return (
    <>
      <h2>บันทึกการตรวจโดยคน</h2>
      <p>ตรวจต้นฉบับจริงและที่มาของข้อมูลก่อนยืนยัน ระบบนับตามรหัสที่กรอกและไม่รับรองตัวตนผู้ตรวจ</p>
      {draft.claims.map((claim, i) => {
        const status = report.claims[i]
        return (
          <div className="reviewItem" key={claim.id}>
            <b>
              {i + 1}. {claim.text}
            </b>
            <p>
              {claim.scope} · {status.material ? 'ข้อสำคัญ' : 'ข้อมูลเสริม'} · {states[status.state]}
            </p>
            {claim.kind !== 'fact' && (
              <p>
                {kinds[claim.kind as keyof typeof kinds]} · {claim.from} → {claim.to}
              </p>
            )}
            {claim.targetId && <p>คำถามปลายทางใน Connections · {findLead(claim.targetId)?.title}</p>}
            {claim.kind === 'causal' && (
              <p>
                ลำดับเวลา · {claim.chronology}
                <br />
                กลไก · {claim.mechanism}
                <br />
                สาเหตุอื่น · {claim.alternatives}
              </p>
            )}
            {claim.evidence.map((e, j) => (
              <p key={e.id}>
                {stances[e.stance as keyof typeof stances]} ·{' '}
                {draft.sources.find((s) => s.id === e.source)?.title} · {e.locator || 'ขาดตำแหน่ง'} ·{' '}
                {status.links[j]}
                <br />
                {e.note} · {e.relevance} · {ratings[e.rating as keyof typeof ratings]} · {e.rationale}
              </p>
            ))}
            {claim.resolution && <p>เหตุผลยุติข้อขัดแย้ง · {claim.resolution}</p>}
            <label className="tick">
              <input
                type="checkbox"
                checked={review.confirmed.includes(claim.id)}
                onChange={(e) =>
                  edit({
                    ...review,
                    confirmed: e.target.checked
                      ? [...review.confirmed, claim.id]
                      : review.confirmed.filter((id) => id !== claim.id),
                  })
                }
              />{' '}
              ตรวจข้อความและหลักฐานข้อนี้แล้ว
            </label>
          </div>
        )
      })}
      {text('reviewer', 'ชื่อหรือรหัสผู้ตรวจ')}
      {text('method', 'วิธีตรวจอิสระและผลที่พบ', 'ตรวจข้อมูลต้นทางคนละชุดอย่างไร รวมถึงข้อขัดแย้งที่พบ', 'long')}
      {text('limits', 'ข้อจำกัดของผลตรวจ')}
      {check('independent', 'ตรวจต้นฉบับที่เป็นอิสระจากกันแล้ว รวมถึงเวลา หน่วยและถ้อยคำ')}
      {draft.domain !== 'general' && (
        <>
          <h3>บันทึกผลตรวจโดยผู้เชี่ยวชาญ</h3>
          {text('expert', 'ชื่อหรือรหัสผู้เชี่ยวชาญ')}
          {text('qualification', 'คุณสมบัติที่เกี่ยวข้อง')}
          {text('expertScope', 'ขอบเขตที่ตรวจและหลักฐานผลตรวจ')}
          {text('expertDate', 'วันที่ผู้เชี่ยวชาญตรวจ', '', 'date')}
          {select('expertDecision', 'ผลการตรวจของผู้เชี่ยวชาญ', decisions)}
        </>
      )}
      <h3>สิทธิ์และเครดิต</h3>
      {check('rights', 'ตรวจหลักฐานสิทธิ์ทุกแหล่งแล้ว')}
      {check('attribution', 'ตรวจข้อความให้เครดิตครบแล้ว')}
    </>
  )
}

export function ResearchCase({
  lead,
  back,
  queue,
  editorial,
  flag,
}: {
  lead: Lead
  back: () => void
  editorial: () => void
  queue: ReactNode
  flag: boolean
}) {
  const [result, setResult] = useState<CaseResult>()
  const [draft, setDraft] = useState<Draft>()
  const [review, setReview] = useState<Review>(emptyReview)
  const [tab, setTab] = useState(0)
  const [past, setPast] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [confirm, setConfirm] = useState(false)
  const record = result?.record
  const dirty = !!record && !!draft && draft !== record.draft
  const reviewing = !!record && review !== (record.review ?? emptyReview)
  const changed = dirty || reviewing || !!reason
  const discard = () => !changed || window.confirm('ออกจากฉบับที่ยังไม่ได้บันทึกและทิ้งการเปลี่ยนแปลงหรือไม่?')
  async function send(op: string, extra: object = {}) {
    if (busy) return
    setBusy(true)
    setNotice('')
    setError('')
    try {
      const response = await query<CaseResult>({ id: lead.id, op, ...extra }, api)
      setResult(response)
      setDraft(response.record.draft)
      setReview(response.record.review ?? emptyReview)
      setPast(op === 'read' && 'seq' in extra)
      setReason('')
      setConfirm(false)
      if (op !== 'read')
        setNotice(op === 'erase' ? 'ลบแฟ้มวิจัยแล้ว' : 'บันทึกรุ่น ' + response.record.seq + ' แล้ว')
      if (op === 'erase' || op === 'reopen' || (op === 'read' && 'seq' in extra)) setTab(0)
    } catch (e) {
      const code = e instanceof Error ? e.message : ''
      setError(
        code === '409'
          ? 'แฟ้มเปลี่ยนแปลงหรือมีธงไม่น่าเชื่อถือ กรุณาตรวจรุ่นล่าสุดก่อนบันทึก'
          : code === '400'
            ? 'ตรวจชื่อเอกสาร ข้อความ วันที่ และแหล่งอ้างต่อ ห้ามอ้างวนกลับมาหากัน'
            : code === '413'
              ? 'แฟ้มใหญ่เกินกำหนด กรุณาย่อข้อความ'
              : 'ยืนยันข้อมูลไม่ได้ กรุณาลองโหลดใหม่',
      )
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    void send('read')
  }, [lead.id])
  useEffect(() => {
    if (!changed) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    function guard(e: Event) {
      if (!discard()) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    window.addEventListener('leave-research', guard)
    return () => {
      window.removeEventListener('beforeunload', warn)
      window.removeEventListener('leave-research', guard)
    }
  }, [changed])
  useEffect(() => {
    function refresh() {
      if (!document.hidden && !busy && !past && !changed && !confirm) void send('read')
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [busy, past, changed, confirm, lead.id])
  async function older() {
    if (!result) return
    setBusy(true)
    try {
      const page = await query<Pick<CaseResult, 'history' | 'more'>>(
        { id: lead.id, op: 'history', before: result.history.at(-1)?.seq },
        api,
      )
      setResult({ ...result, history: [...result.history, ...page.history], more: page.more })
    } catch {
      setError('โหลดประวัติไม่ได้')
    } finally {
      setBusy(false)
    }
  }
  const reload = () => {
    if (discard()) void send('read')
  }
  const toolbar = (
    <div className="trail">
      <button onClick={back}>
        <ArrowLeft size={17} /> ย้อนกลับ
      </button>
      <span>{places[lead.place]} · คำถามสาธิต</span>
    </div>
  )
  const alert = error && (
    <div className="syncError" role="alert">
      {error}
      <button className="link" onClick={reload}>
        โหลดรุ่นล่าสุด
      </button>
    </div>
  )
  if (!draft || !record || !result)
    return (
      <>
        {toolbar}
        {alert || <p role="status">กำลังเปิดแฟ้มวิจัย…</p>}
      </>
    )
  const flagged = record.flagged || flag
  const report =
    !dirty && record.flagged === flagged
      ? record.assessment
      : evaluate(draft, dirty ? null : record.review, flagged, today(), record.policy)
  function edit(next: Draft) {
    if (reviewing && !window.confirm('ทิ้งผลตรวจที่ยังไม่บันทึกเพื่อแก้ไขแฟ้มหรือไม่?')) return
    setDraft(next)
    setNotice('')
    setError('')
    setReview(record!.review ?? emptyReview)
  }
  const revision = record.seq
  const reviewed = !!record.review
  const reviewAllowed = revision > 0 && !dirty && !reviewed && !flagged && !past
  const missing = [
    reviewed && !reason.trim() && 'เหตุผลการแก้ไข',
    !draft.question.trim() && 'คำถามวิจัย',
    ...draft.sources.map((s, i) =>
      !s.title.trim()
        ? 'ชื่อแหล่งที่ ' + (i + 1)
        : s.kind === 'copy' && !s.derivedFrom && 'ต้นฉบับของแหล่งที่ ' + (i + 1),
    ),
    ...draft.claims.map((c, i) => !c.text.trim() && 'ข้อความข้อกล่าวอ้างที่ ' + (i + 1)),
  ].filter(Boolean)
  const draftAllowed = dirty && !missing.length
  const canReview =
    reviewAllowed &&
    review.reviewer.trim() &&
    review.method.trim() &&
    review.limits.trim() &&
    draft.claims.length > 0
  function historyRow(row: Revision) {
    return (
      <button
        key={row.seq}
        disabled={busy}
        onClick={() => {
          if (discard()) void send('read', row.seq === result!.history[0].seq ? {} : { seq: row.seq })
        }}
      >
        <b>
          รุ่น {row.seq} · {actions[row.action]}
        </b>{' '}
        {when(row.created)}
        <small>{row.reason}</small>
      </button>
    )
  }
  return (
    <div className="research">
      {toolbar}
      <section className="panel evidence researchHero">
        <div>
          <small>
            <FlaskConical size={16} /> RESEARCH LAB
          </small>
          <h2>{lead.title}</h2>
          <p>{lead.check || 'ยังไม่มีแผนตรวจสอบสำหรับคำถามนี้'}</p>
        </div>
        <div>
          {queue}
          <button className="link" onClick={editorial}>
            เปิด Editorial Bridge
          </button>
          <span>
            <LockKeyhole size={14} /> หน้านี้ยังอนุมัติหรือส่งออกไม่ได้
          </span>
        </div>
      </section>
      <div className="researchTabs">
        {tabs.map((name, i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => setTab(i)}>
            {name}
            {i === 1 ? ' ' + draft.sources.length : i === 2 ? ' ' + draft.claims.length : ''}
          </button>
        ))}
      </div>
      {past && (
        <div className="syncError">
          กำลังอ่านประวัติรุ่น {revision} · ผลเก่าไม่มีผลกับรุ่นปัจจุบัน{' '}
          <button className="link" onClick={reload}>
            กลับรุ่นล่าสุด
          </button>
        </div>
      )}
      {alert}
      <div className="labGrid">
        <section className="panel editor">
          <fieldset disabled={busy || (past && tab !== 4)}>
            {tab === 0 && <Scope draft={draft} edit={edit} />}
            {tab === 1 && (
              <>
                <h2>ทะเบียนแหล่งข้อมูล</h2>
                <p>
                  บันทึกต้นฉบับก่อนเอกสารที่อ้างต่อ ใช้รหัสต้นทางเดียวกันเมื่อหลายบทความอ้างงานชิ้นเดียวกัน เว้นช่องที่ยังไม่ทราบไว้
                </p>
                {draft.sources.map((s, i) => {
                  const linked =
                    draft.claims.some((c) => c.evidence.some((e) => e.source === s.id)) ||
                    draft.sources.some((other) => other.derivedFrom === s.id)
                  return (
                    <details
                      className="researchRow"
                      key={s.id}
                      open={!record.draft.sources.some((old) => old.id === s.id)}
                    >
                      <summary>
                        {i + 1}. {s.title || 'แหล่งข้อมูลใหม่'}
                      </summary>
                      <SourceEditor
                        source={s}
                        sources={draft.sources}
                        linked={linked}
                        edit={(next) =>
                          edit({
                            ...draft,
                            sources: replaceAt(draft.sources, i, {
                              ...next,
                              derivedFrom: next.kind === 'copy' ? next.derivedFrom : '',
                            }),
                          })
                        }
                        remove={() => edit({ ...draft, sources: removeAt(draft.sources, i) })}
                      />
                    </details>
                  )
                })}
                <button
                  className="chip"
                  disabled={draft.sources.length >= 30}
                  onClick={() =>
                    edit({
                      ...draft,
                      sources: [...draft.sources, { ...sourceTemplate, id: crypto.randomUUID() }],
                    })
                  }
                >
                  <Plus size={16} /> เพิ่มแหล่งข้อมูล
                </button>
              </>
            )}
            {tab === 2 && (
              <>
                <h2>ข้อกล่าวอ้างและหลักฐาน</h2>
                <p>แยกข้อเท็จจริงออกเป็นรายข้อ ระบุตำแหน่งในเอกสารและประเมินความน่าเชื่อถือสำหรับข้อความนั้นโดยเฉพาะ</p>
                {draft.claims.map((c, i) => (
                  <details
                    className="researchRow"
                    key={c.id}
                    open={!record.draft.claims.some((old) => old.id === c.id)}
                  >
                    <summary>
                      {i + 1}. {c.text || 'ข้อกล่าวอ้างใหม่'}{' '}
                      <small>
                        {states[report.claims[i].state]} · {report.claims[i].count} ต้นทาง
                      </small>
                    </summary>
                    <ClaimEditor
                      lead={lead}
                      claim={c}
                      sources={draft.sources}
                      checkResult={report.claims[i]}
                      edit={(next) =>
                        edit({
                          ...draft,
                          claims: replaceAt(
                            draft.claims,
                            i,
                            next.kind === 'fact' ? { ...next, targetId: undefined } : next,
                          ),
                        })
                      }
                      remove={() => edit({ ...draft, claims: removeAt(draft.claims, i) })}
                    />
                  </details>
                ))}
                <button
                  className="chip"
                  disabled={draft.claims.length >= 30}
                  onClick={() =>
                    edit({
                      ...draft,
                      claims: [...draft.claims, { ...claimTemplate, id: crypto.randomUUID() }],
                    })
                  }
                >
                  <Plus size={16} /> เพิ่มข้อกล่าวอ้าง
                </button>
              </>
            )}
            {tab === 3 && (
              <>
                {dirty && <p className="syncError">บันทึกการเปลี่ยนแปลงก่อนทบทวน</p>}
                {flagged && <p>มีธงไม่น่าเชื่อถือ ให้ตรวจสาเหตุในหน้าคำถามก่อนเริ่มทบทวนใหม่</p>}
                {reviewed && !dirty && (
                  <p>
                    ผลตรวจรุ่น {revision} · {when(record.created)} หากต้องแก้ไขให้เปิดทบทวนใหม่
                  </p>
                )}
                <fieldset disabled={!reviewAllowed}>
                  <ReviewEditor
                    draft={draft}
                    report={report}
                    review={dirty ? emptyReview : review}
                    edit={(r) => {
                      setReview(r)
                      setNotice('')
                    }}
                  />
                </fieldset>
                {reviewAllowed && (
                  <button
                    className="primary"
                    disabled={!canReview}
                    onClick={() => send('review', { revision, review })}
                  >
                    <BookOpenCheck size={17} /> บันทึกผลตรวจ
                  </button>
                )}
                {reviewed && !dirty && !past && (
                  <>
                    <label>
                      เหตุผลเปิดทบทวนใหม่
                      <input maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
                    </label>
                    <button
                      className="chip"
                      disabled={!reason.trim()}
                      onClick={() => send('reopen', { revision, reason })}
                    >
                      เปิดทบทวนใหม่
                    </button>
                  </>
                )}
              </>
            )}
            {tab === 4 && (
              <>
                <h2>
                  <History /> ประวัติแฟ้ม
                </h2>
                <p>เลือกดูข้อมูลแต่ละรุ่นแบบอ่านอย่างเดียว ผลตรวจผูกกับข้อความของรุ่นนั้น</p>
                <div className="revisionList">{result.history.map(historyRow)}</div>
                {!revision && <p>ยังไม่มีรุ่นที่บันทึก</p>}
                {result.more && (
                  <button className="link" onClick={older}>
                    ดูรุ่นก่อนหน้า
                  </button>
                )}
                {revision > 0 && !past && (
                  <button className="link erase" onClick={() => setConfirm(true)}>
                    ลบแฟ้มวิจัย
                  </button>
                )}
                {confirm && (
                  <div className="sourceLink">
                    <p>
                      ลบข้อมูลวิจัยและประวัติทุกรุ่นของเรื่องนี้ถาวรในแอป สมุดส่วนตัวและรอบจัดอันดับจะยังอยู่
                      ชุดงานและสำเนาข้อความใน Editorial Bridge เก็บแยก ต้องลบที่นั่นด้วย สำเนากู้คืนอาจอยู่ได้ถึง 30 วัน
                    </p>
                    <div className="flex gap-2">
                      <button className="chip" onClick={() => setConfirm(false)}>
                        ยกเลิก
                      </button>
                      <button className="chip erase" onClick={() => send('erase', { revision })}>
                        ยืนยันลบแฟ้ม
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </fieldset>
        </section>
        <div className="labSide">
          <section className="panel caseGate">
            <small>
              {past ? 'ประวัติ' : dirty ? 'ฉบับแก้ไข' : revision ? 'รุ่น ' + revision : 'แฟ้มใหม่'} ·{' '}
              {draft.real ? 'วิจัยส่วนตัว' : 'ทดลอง'}
            </small>
            <h2>
              {report.ready
                ? 'หลักฐานครบตามเกณฑ์'
                : record.action === 'flag' || record.action === 'reopen'
                  ? 'รอทบทวนใหม่'
                  : 'อยู่ระหว่างค้นคว้า'}
            </h2>
            <p>
              ยืนยันตามขอบเขต {report.claims.filter((c) => c.state === 'verified').length} จาก{' '}
              {draft.claims.length} ข้อ
            </p>
            <ul>
              {report.blocks.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <h3>ก่อนส่งต่อกองบรรณาธิการ</h3>
            <ul>
              {report.editorial.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p>ยังต้องตรวจและอนุมัติฉบับที่จะเผยแพร่โดยคน</p>
            {draft.next && (
              <p>
                <b>ตรวจต่อ</b> · {draft.next}
              </p>
            )}
          </section>
          {!past && (
            <section className="panel caseSave">
              {dirty && revision > 0 && (
                <>
                  <p>บันทึกรุ่นใหม่แล้วต้องตรวจหลักฐานอีกครั้ง ผลเดิมจะอยู่ในประวัติ</p>
                  <label>
                    เหตุผลการแก้ไข{reviewed ? ' (จำเป็น)' : ''}
                    <input value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
                  </label>
                </>
              )}
              <button
                className="primary"
                disabled={busy || !draftAllowed}
                onClick={() => send('draft', { revision, draft, reason })}
              >
                บันทึกแฟ้ม
              </button>
              {dirty && !draftAllowed && <p>ยังขาด {missing.join(' · ')}</p>}
              <p role="status">{busy ? 'กำลังบันทึก…' : changed ? 'มีข้อมูลที่ยังไม่บันทึก' : notice}</p>
              <button className="link" disabled={busy} onClick={reload}>
                โหลดแฟ้มล่าสุด
              </button>
              <p>เก็บเฉพาะข้อความและข้อมูลอ้างอิงที่มีสิทธิ์ใช้ หลีกเลี่ยงข้อมูลส่วนบุคคลและลิงก์ที่มีรหัสลับ</p>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
