import { useState } from 'react'
import {
  ArrowRight,
  Check,
  Compass,
  LockKeyhole,
  RotateCcw,
  Shuffle,
  Plus,
  BookOpen,
  ChevronDown,
} from 'lucide-react'
import { leads, places, type Lead } from './catalog'
import {
  initialTrial,
  minimum,
  profile,
  tags,
  themes,
  type Trial,
  type Reader,
  type Suggestion,
} from './taste'
import './taste.css'

type Props = { trial: Trial; setTrial: (t: Trial) => void; read?: Reader; open: (l: Lead) => void }
const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
const short = (l: Lead) => places[l.place] + ' · ' + l.topic
const sample = ['language', 'silver', 'detour']

function Pick({
  lead,
  why,
  detour,
  open,
}: {
  lead: Lead
  why?: Suggestion
  detour: boolean
  open: Props['open']
}) {
  const fresh = why?.fresh.map((t) => themes[t]).join(' · ')
  return (
    <article className={'tastePick' + (detour ? ' outside' : '')}>
      <small>
        {detour ? <Shuffle size={16} /> : why ? <Compass size={16} /> : <BookOpen size={16} />}
        {detour ? 'ลองต่างแนว' : why ? 'ต่อยอดความสนใจ' : 'ลำดับเดิม'}
      </small>
      <span>{short(lead)}</span>
      <h3>
        <button onClick={() => open(lead)}>
          {lead.title} <ArrowRight size={17} />
        </button>
      </h3>
      {why && (
        <details>
          <summary>
            ทำไมถึงแนะนำ <ChevronDown size={15} />
          </summary>
          {detour ? (
            <p>มีหมวดที่ยังไม่อยู่ในชุดที่เลือก · {fresh}</p>
          ) : (
            <>
              <p>มีหมวดร่วมกับ {why.matches.length} คำถามที่เลือก</p>
              <ul>
                {why.matches.map(({ lead: other }) => (
                  <li key={other.id}>
                    {short(other)}
                    <small>
                      {tags[other.id]
                        .filter((t) => tags[lead.id].includes(t))
                        .map((t) => themes[t])
                        .join(' · ')}
                    </small>
                  </li>
                ))}
              </ul>
            </>
          )}
        </details>
      )}
      <div className="tasteFoot">{lead.lens} · คำถามสาธิต ยังไม่ยืนยัน</div>
    </article>
  )
}

function jumpToResults() {
  const panel = document.getElementById('taste-results')
  panel?.focus({ preventScroll: true })
  panel?.scrollIntoView({ block: 'start' })
}

export default function Taste({ trial, setTrial, read, open }: Props) {
  const [original, showOriginal] = useState(false)
  const [expanded, showAll] = useState(false)
  const result = profile(trial, read)
  const { owner } = trial
  function reset(next: Trial) {
    setTrial(next)
    showOriginal(false)
    showAll(false)
  }
  function choose(id: string) {
    const fromBook =
      result?.seeds.some((s) => s.lead.id === id && s.reasons.length) ||
      result?.paused.some((s) => s.lead.id === id)
    setTrial(
      fromBook
        ? { ...trial, muted: toggle(trial.muted, id), selected: trial.selected.filter((x) => x !== id) }
        : { ...trial, selected: toggle(trial.selected, id) },
    )
    showOriginal(false)
  }
  const count = result?.seeds.length ?? 0
  const ready = count >= minimum
  const choices = leads.filter((l) => !result?.omitted.some((o) => o.lead === l))
  const first = ['language', 'light', 'silver', 'species', 'ports', 'motif']
  const shown = expanded
    ? choices
    : choices.filter(
        (l) =>
          first.includes(l.id) ||
          result?.seeds.some((s) => s.lead === l) ||
          result?.paused.some((s) => s.lead === l),
      )
  return (
    <div className="tastePage" data-private>
      <section className="tasteHero">
        <div>
          <small>
            <Compass size={17} />{' '}
            {owner ? 'ใช้ความคิดเห็นจากสมุด · เฉพาะแท็บนี้' : 'โหมดทดลอง · ไม่อ่านความคิดเห็นจากสมุด'}
          </small>
          <h2>วันนี้อยากรู้เรื่องอะไรต่อ?</h2>
          <p>เลือกอย่างน้อย {minimum} คำถาม ลองดูเรื่องที่มีจุดร่วมกันกับอีกเรื่องที่พาออกไปต่างแนว</p>
          <div className="tasteActions">
            {ready && (
              <button onClick={jumpToResults}>
                ดูคำแนะนำ <ArrowRight size={15} />
              </button>
            )}
            {!owner && !count && (
              <button onClick={() => reset({ ...initialTrial, selected: sample })}>ลองชุดตัวอย่าง</button>
            )}
            {owner ? (
              <button onClick={() => reset(initialTrial)}>ปิดและล้างการทดลอง</button>
            ) : (
              <button disabled={!count} onClick={() => reset(initialTrial)}>
                <RotateCcw size={15} /> เริ่มใหม่
              </button>
            )}
          </div>
        </div>
        <div className="tastePrivacy">
          <strong>
            <LockKeyhole size={16} /> สมุดส่วนตัว
          </strong>
          <p>นับ “น่าสนใจมาก” และ “สำรวจต่อ” ข้ามเรื่องที่รู้อยู่แล้วหรือมีข้อทักท้วง ไม่นับการอ่าน การบันทึก หรือการเลือกแบรนด์</p>
          <p>
            คำนวณในแท็บนี้ ไม่ส่งให้ AI ไม่บันทึกโปรไฟล์{' '}
            {owner ? 'ปิดหรือรีโหลดเพื่อล้างการทดลอง สมุดเดิมยังอยู่' : 'เปิดแล้วเริ่มชุดใหม่ รีโหลดแล้วปิดอัตโนมัติ'}
          </p>
          {!owner && (
            <button onClick={() => reset({ ...initialTrial, owner: true })}>เปิดใช้ความคิดเห็นจากสมุด</button>
          )}
        </div>
      </section>
      {!result ? (
        <p role="status" className="panel">
          พักคำแนะนำจนกว่าจะโหลดสมุดล่าสุดได้ คุณปิดโหมดนี้ได้ทุกเมื่อ
        </p>
      ) : (
        <>
          <section className="panel tasteInputs">
            <div className="tasteHeading">
              <h2>คำถามที่สนใจ</h2>
              <span role="status">
                {count} เรื่อง {ready ? '· พร้อมแนะนำ' : '· เลือกอีก ' + (minimum - count) + ' เรื่อง'}
              </span>
            </div>
            <p>
              {choices.length
                ? 'กดเพื่อเลือกหรือพักไว้ในแท็บนี้ การเลือกที่นี่ไม่แก้สมุดส่วนตัว'
                : 'เว้นไว้ทุกเรื่องแล้ว ปิดโหมดสมุดเพื่อลองเลือกเอง'}
            </p>
            <div className="tasteOptions">
              {shown.map((l) => {
                const seed = result.seeds.find((s) => s.lead === l)
                const paused = result.paused.find((s) => s.lead === l)
                return (
                  <button key={l.id} aria-pressed={!!seed} onClick={() => choose(l.id)}>
                    {seed ? <Check size={17} /> : <Plus size={17} />}
                    <span>
                      {short(l)}
                      <small>
                        {paused
                          ? 'พักความคิดเห็นจากสมุด · กดเพื่อใช้ต่อ'
                          : seed?.reasons.length
                            ? 'จากสมุด · ' + seed.reasons.join(' · ')
                            : l.title}
                      </small>
                    </span>
                  </button>
                )
              })}
            </div>
            {choices.length > shown.length || expanded ? (
              <button className="link" aria-expanded={expanded} onClick={() => showAll(!expanded)}>
                {expanded ? 'แสดงชุดย่อ' : 'ดูตัวเลือกทั้งหมด (' + choices.length + ')'} <ChevronDown size={16} />
              </button>
            ) : null}
            {ready && (
              <button className="link" onClick={jumpToResults}>
                ไปที่คำแนะนำ <ArrowRight size={16} />
              </button>
            )}
            {owner && (
              <p>
                จากสมุด {result.seeds.filter((s) => s.reasons.length).length} เรื่อง · เลือกเพิ่มชั่วคราว{' '}
                {result.seeds.filter((s) => !s.reasons.length).length} เรื่อง
              </p>
            )}
            {result.omitted.length > 0 && (
              <details>
                <summary>เรื่องที่เว้นไว้ ({result.omitted.length})</summary>
                <p>เว้นเฉพาะเรื่องนี้โดยไม่ลดความสนใจทั้งหมวด เปิดเรื่องเพื่อทบทวนความคิดเห็นในสมุด</p>
                {result.omitted.map(({ lead, reasons }) => (
                  <button className="tasteSkipped" key={lead.id} onClick={() => open(lead)}>
                    {short(lead)} · {reasons.join(' · ')} <ArrowRight size={16} />
                  </button>
                ))}
              </details>
            )}
          </section>
          {ready && (
            <>
              <section className="tasteSummary" id="taste-results" tabIndex={-1}>
                <h2>หมวดที่พบในชุดนี้</h2>
                <p>หนึ่งคำถามมีสองหมวด ความคิดเห็นหลายปุ่มในเรื่องเดียวกันนับครั้งเดียว</p>
                <div>
                  {result.counts.map(({ theme, count: n }) => (
                    <span key={theme}>
                      {themes[theme]} <b>{n}</b>
                    </span>
                  ))}
                </div>
              </section>
              <div className="tasteHeading">
                <h2>ลองสำรวจต่อ</h2>
                <div className="tasteTabs">
                  <button aria-pressed={!original} onClick={() => showOriginal(false)}>
                    ตามความสนใจ
                  </button>
                  <button aria-pressed={original} onClick={() => showOriginal(true)}>
                    ลำดับเดิม
                  </button>
                </div>
              </div>
              <p>
                {original
                  ? 'สามเรื่องแรกตามลำดับในคลัง หลังเว้นเรื่องที่เลือกและเรื่องที่ข้าม'
                  : 'เรียงตามจำนวนคำถามที่มีหมวดร่วมกัน กันหนึ่งที่ให้หมวดใหม่เมื่อมี ถ้าเสมอกันในช่องนี้ ชุดที่เลือกจะช่วยตัดสิน เลือกชุดเดิมได้ผลเดิม'}
              </p>
              <div className="tastePicks">
                {original
                  ? result.baseline.map((l) => <Pick key={l.id} lead={l} detour={false} open={open} />)
                  : result.suggestions.map((s) => (
                      <Pick
                        key={s.lead.id}
                        lead={s.lead}
                        why={s}
                        detour={s === result.detour}
                        open={open}
                      />
                    ))}
              </div>
              {!result.baseline.length ? (
                <p role="status">ไม่มีคำถามเหลือในชุดนี้ ลองลดจำนวนเรื่องที่เลือก</p>
              ) : (
                !original && !result.detour && <p>ยังไม่มีหมวดใหม่เหลือให้ลองในชุดนี้</p>
              )}
              <p>นี่เป็นการทดลองจากตัวเลือกปัจจุบัน คะแนนของทั้งสอง Engine และสถานะหลักฐานคงเดิม</p>
            </>
          )}
        </>
      )}
    </div>
  )
}
