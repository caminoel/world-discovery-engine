import { useRef, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  ChevronDown,
  History,
  LockKeyhole,
  RotateCcw,
  SlidersHorizontal,
  Telescope,
  Mountain,
  CalendarDays,
  Signpost,
  Lightbulb,
  Trash2,
} from 'lucide-react'
import type { Engine, ResultSet, RecordRun } from './scoring'
import type { Fieldwork } from './fieldwork'
import { findLead, places } from './catalog'
import { query } from './session'

export type Selection<K extends string> = { run: ResultSet<K>; saved?: RecordRun<K> }
export function FieldNotes({ field }: { field: Fieldwork }) {
  return (
    <dl className="fieldNotes">
      <div>
        <dt>
          <CalendarDays size={16} /> ฤดูกาลที่ต้องตรวจ
        </dt>
        <dd>{field.season}</dd>
      </div>
      <div>
        <dt>
          <Signpost size={16} /> ข้อจำกัดการเข้าถึง
        </dt>
        <dd>{field.access}</dd>
      </div>
      <div>
        <dt>
          <Lightbulb size={16} /> แนวคิดทริปที่ต้องศึกษา
        </dt>
        <dd>{field.idea}</dd>
      </div>
    </dl>
  )
}
const format = (n: number) => n.toLocaleString('th-TH', { maximumFractionDigits: 2 })
const date = (s: string) => new Date(s).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'medium' })

export function Ranking<K extends string>({
  engine,
  opportunity,
  selection,
  choose,
  go,
  flagged,
}: {
  engine: Engine<K>
  opportunity?: (id: string) => ReactNode
  selection: Selection<K>
  choose: (s: Selection<K>) => void
  go: (path: string) => void
  flagged: (id: string) => boolean
}) {
  type Page = { runs: RecordRun<K>[]; more: boolean }
  const { baseline, adjust, factors, labels, rank } = engine
  const travel = engine.lens === 'Experience'
  const api = travel ? '/api/experience' : '/api/curiosity'
  const { run, saved } = selection
  const [expanded, setExpanded] = useState(() => !matchMedia('(max-width:850px)').matches)
  const [page, setPage] = useState<Page>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [notice, setNotice] = useState('')
  const [confirm, setConfirm] = useState<number>()
  const drag = useRef(run.weights)
  const original = run === baseline
  const duplicates = run.checks.filter((c) => c.duplicate).length
  function show(next: Selection<K>) {
    setNotice('')
    setError(false)
    setConfirm(undefined)
    choose(next)
  }
  async function request(task: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setError(false)
    setNotice('')
    try {
      await task()
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  function save() {
    request(async () => {
      const record = await query<RecordRun<K>>({ weights: run.weights }, api)
      setPage(undefined)
      show({ run: record.run, saved: record })
      setNotice('บันทึกรอบนี้แล้ว')
    })
  }
  function browse(before?: number) {
    request(async () => {
      setPage(await query<Page>(undefined, api + (before ? '?before=' + before : '')))
      setConfirm(undefined)
    })
  }
  function remove(seq: number) {
    request(async () => {
      await query({ remove: seq }, api)
      if (saved?.seq === seq) show({ run: baseline })
      setPage(undefined)
      setConfirm(undefined)
      setNotice('ลบรอบที่บันทึกแล้ว')
    })
  }
  return (
    <div className={travel ? 'engine travel' : 'engine'}>
      <section className="engineHero">
        <div>
          <span>
            {travel ? (
              <>
                <Mountain size={18} /> FIELD NOTES
              </>
            ) : (
              <>
                <Telescope size={18} /> CURIOUS QUESTIONS
              </>
            )}
          </span>
          <h2>{travel ? 'ที่ไหนน่าไปสัมผัสด้วยตัวเอง?' : 'คำถามไหนน่าตามต่อ?'}</h2>
          <p>
            {travel
              ? 'จัดอันดับแนวคิดการเดินทางด้วยน้ำหนักเบื้องต้น ลองดูฤดูกาลและข้อจำกัดก่อนเลือกเรื่องไปศึกษาต่อ ต้องตรวจสิทธิ์เข้าพื้นที่ก่อนเดินทาง'
              : 'ลองปรับน้ำหนักแล้วดูว่าเรื่องไหนขยับขึ้นมา คะแนนใช้จัดคิวค้นคว้า ทุกเรื่องยังขาดหลักฐานยืนยัน'}
          </p>
        </div>
        <div className="runCount">
          <b>{run.results.length}</b>
          {travel ? 'จุดหมาย' : 'คำถาม'} · ซ้ำ {duplicates}
        </div>
      </section>
      <div className="engineLayout">
        <div>
          <details
            className="panel controls"
            open={expanded}
            onToggle={(event) => setExpanded(event.currentTarget.open)}
          >
            <summary>
              <SlidersHorizontal size={19} /> ปรับน้ำหนักคะแนน{' '}
              <small>{factors.reduce((sum, k) => sum + run.weights[k], 0)}%</small>
              <ChevronDown size={16} />
            </summary>
            <p>เลื่อนทีละเกณฑ์ ระบบจะแบ่งน้ำหนักที่เหลือตามสัดส่วนเดิม กดบันทึกเพื่อเก็บผลไว้ดูภายหลัง</p>
            {travel && (
              <p className="travelNote">
                คะแนนฤดูกาลบอกว่าช่วงเวลาสำคัญแค่ไหน คะแนนสูงยังต้องตรวจสอบวันเปิดและสภาพจริง
                การเลือกแบรนด์เป็นอิสระจากคะแนน
              </p>
            )}
            <fieldset disabled={busy}>
              {factors.map((k) => (
                <label key={k}>
                  <span>
                    {labels[k]}
                    <b>{run.weights[k]}%</b>
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={run.weights[k]}
                    aria-label={labels[k]}
                    aria-valuetext={run.weights[k] + '%'}
                    onPointerDown={() => {
                      drag.current = run.weights
                    }}
                    onKeyDown={() => {
                      drag.current = run.weights
                    }}
                    onChange={(e) =>
                      show({ run: rank(adjust(drag.current, k, e.currentTarget.valueAsNumber)) })
                    }
                  />
                </label>
              ))}
            </fieldset>
            <div className="runButtons">
              <button className="primary" disabled={busy || !!saved} onClick={save}>
                {saved ? 'บันทึกแล้ว' : 'บันทึกรอบนี้'}
              </button>
              <button className="chip" disabled={busy} onClick={() => show({ run: baseline })}>
                <RotateCcw size={15} /> ค่าเริ่มต้น
              </button>
            </div>
            <button className="link" disabled={busy} onClick={() => (page ? setPage(undefined) : browse())}>
              <History size={16} /> {page ? 'ปิดประวัติ' : 'รอบที่บันทึก'}
            </button>
            {busy && <p role="status">กำลังติดต่อสมุดส่วนตัว…</p>}
            {notice && <p role="status">{notice}</p>}
            {error && <p role="alert">ยืนยันข้อมูลไม่ได้ ตรวจรอบที่บันทึกอีกครั้ง หรือรีโหลดเพื่อลงชื่อเข้าใช้</p>}
            {page && (
              <div className="runHistory">
                {!page.runs.length && <p>ยังไม่มีรอบที่บันทึกไว้</p>}
                {page.runs.map((record) => (
                  <div key={record.seq}>
                    <button disabled={busy} onClick={() => show({ run: record.run, saved: record })}>
                      รอบ {record.seq} · {date(record.created)}
                      <small>{factors.map((k) => record.run.weights[k]).join(' / ')} %</small>
                    </button>
                    <button
                      className="square"
                      aria-label={'ลบรอบ ' + record.seq}
                      disabled={busy}
                      onClick={() => setConfirm(record.seq)}
                    >
                      <Trash2 size={16} />
                    </button>
                    {confirm === record.seq && (
                      <div>
                        <p>ลบผลรอบนี้ถาวรในแอป? สำเนากู้คืนอาจอยู่ต่อถึง 30 วัน</p>
                        <button className="chip erase" disabled={busy} onClick={() => remove(record.seq)}>
                          ยืนยันลบรอบ
                        </button>
                        <button className="chip" onClick={() => setConfirm(undefined)}>
                          ยกเลิก
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {page.more && (
                  <button className="link" disabled={busy} onClick={() => browse(page.runs.at(-1)!.seq)}>
                    รอบก่อนหน้า
                  </button>
                )}
                <button className="link" disabled={busy} onClick={() => browse()}>
                  โหลดรอบล่าสุด
                </button>
              </div>
            )}
          </details>
          <details className="method panel">
            <summary>ที่มาของคะแนนและวิธีตรวจซ้ำ</summary>
            <p>
              ประเมินคำถามด้วยมือเพื่อทดลองจัดอันดับ คะแนนแต่ละข้ออยู่ระหว่าง 0–5 คูณด้วยน้ำหนักแล้วหาร 5 ก่อนรวม
              เรียงคะแนนเท่ากันตามรหัสเรื่อง
            </p>
            <p>ตรวจ {run.checks.length} รายการ ตัดรหัสหรือคำถามซ้ำหลังปรับรูปแบบข้อความ ไม่ได้ตรวจความหมายใกล้เคียง</p>
            <p>
              {run.method} · ชุดคำถาม v{run.benchmarkVersion} · เกณฑ์ v{run.scoringVersion} · ข้อมูล{' '}
              {run.corpusDate}
            </p>
          </details>
        </div>
        <section className="results" aria-label="อันดับคำถาม">
          <div className="rankHeading">
            <h2>{saved ? 'รอบ ' + saved.seq : original ? 'อันดับเริ่มต้น' : 'ทดลองจัดอันดับ'}</h2>
            <span>
              {saved
                ? date(saved.created)
                : original
                  ? run.results.length + ' เรื่อง · เต็ม 100'
                  : 'เทียบกับค่าเริ่มต้น'}
            </span>
          </div>
          <ol>
            {run.results.map((row, i) => {
              const lead = findLead(row.id)
              const previous = baseline.results.findIndex((r) => r.id === row.id)
              const diff = previous - i
              return (
                <li key={row.id} data-lead={row.id} className="rankItem">
                  <div className="rankNo">
                    {String(i + 1).padStart(2, '0')}
                    {!original && previous >= 0 && diff !== 0 && (
                      <small>
                        {diff > 0 ? '↑' : '↓'} {Math.abs(diff)}
                      </small>
                    )}
                  </div>
                  <div className="question">
                    <small>
                      {lead ? places[lead.place] : row.seed.topic} · {row.seed.topic}
                    </small>
                    <h3>
                      <button disabled={!lead} onClick={() => go('topic/' + row.id)}>
                        {row.title}
                      </button>
                    </h3>
                    <span>
                      <LockKeyhole size={13} /> {flagged(row.id) ? 'รอตรวจความน่าเชื่อถือ' : 'ค้นคว้าเท่านั้น'}
                    </span>
                  </div>
                  <strong>{row.score === null ? '–' : format(row.score)}</strong>
                  {row.field && (
                    <div className="fieldSummary">
                      <details>
                        <summary>
                          ฤดูกาล ข้อจำกัด และแนวคิดทริป <ChevronDown size={15} />
                        </summary>
                        <FieldNotes field={row.field} />
                        {lead && opportunity?.(row.id)}
                        <p className="ideaHint">กดเพื่อเก็บไว้ใน Story Bank โดยยังไม่เลือกแบรนด์ กดซ้ำเพื่อยกเลิก</p>
                      </details>
                    </div>
                  )}
                  <details className="why">
                    <summary>
                      ทำไมได้คะแนนนี้ <ChevronDown size={15} />
                    </summary>
                    <div>
                      {factors.map((k) => (
                        <div className="metric" key={k}>
                          <b>{labels[k]}</b>
                          <span>
                            {row.ratings[k]} × {run.weights[k]} ÷ 5 ={' '}
                            <b>{format((row.ratings[k] * run.weights[k]) / 5)}</b>
                          </span>
                          <p>{row.reasons[k]}</p>
                        </div>
                      ))}
                      <p className="locked">{row.blocks.join(' · ')}</p>
                      <p>
                        <b>วิธีตรวจต่อ</b> {row.check}
                      </p>
                      {lead && (
                        <button className="link" onClick={() => go('topic/' + row.id)}>
                          เปิดเรื่องและบันทึก <ArrowRight size={15} />
                        </button>
                      )}
                    </div>
                  </details>
                </li>
              )
            })}
          </ol>
        </section>
      </div>
    </div>
  )
}
