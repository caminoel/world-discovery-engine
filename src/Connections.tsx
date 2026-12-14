import { compareRoute } from './geo'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  FlaskConical,
  Earth,
  GitBranch,
  Network,
  RotateCcw,
  CornerUpLeft,
  RefreshCw,
  ShieldQuestion,
} from 'lucide-react'
import { leads, places, type Lead } from './catalog'
import { recommend, linked, branches, inspect, pathFor, signals, step } from './connections'
import { kinds, states, stances, ratings, type CaseRecord, type CaseResult } from './research'
import { query } from './session'
import './connections.css'

type Go = (route: string) => void
const date = (s: string) => new Date(s).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })

function useEvidence(ownerLead: string) {
  const [snapshot, setSnapshot] = useState<{ ownerLead: string; record: CaseRecord }>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const reload = () => setAttempt((n) => n + 1)
  useEffect(() => {
    let active = true
    setFailed(false)
    setSnapshot(undefined)
    query<CaseResult>({ op: 'read', id: ownerLead }, '/api/research')
      .then(({ record }) => {
        if (active) setSnapshot({ ownerLead, record })
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    const refresh = () => {
      if (!document.hidden) reload()
    }
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [ownerLead, attempt])
  return { snapshot, failed, reload }
}

function Findings({ record, edge }: { record: CaseRecord; edge: NonNullable<ReturnType<typeof inspect>> }) {
  return (
    <>
      {record.flagged && <p role="alert">คำถามต้นทางมีธงไม่น่าเชื่อถือ ต้องทบทวนใหม่</p>}
      {!edge.claims.length ? (
        <p>
          ยังไม่มีข้อกล่าวอ้างที่ผูกกับเส้นนี้ ในแฟ้มต้นทาง เลือกชนิด “ความสัมพันธ์” หรือ “เหตุและผล”
          แล้วเลือกคำถามปลายทางในแท็บข้อกล่าวอ้าง
        </p>
      ) : (
        <>
          <p>
            {record.draft.real ? 'แฟ้มส่วนตัว' : 'แฟ้มทดลอง'} · รุ่น {record.seq} · {date(record.created)}
          </p>
          {edge.claims.map(({ claim, assessment }) => (
            <details className="claimTrace" key={claim.id}>
              <summary>
                {kinds[claim.kind as keyof typeof kinds]} · {states[assessment.state]} · {assessment.count}{' '}
                ต้นทาง
              </summary>
              <h3>{claim.text}</h3>
              <p>
                {claim.from || 'ขาดต้นทาง'} → {claim.to || 'ขาดปลายทาง'}
                <br />
                ขอบเขต · {claim.scope || 'ยังไม่ระบุ'}
              </p>
              {claim.kind === 'causal' && (
                <p>
                  ลำดับเวลา · {claim.chronology || 'ยังไม่ระบุ'}
                  <br />
                  กลไก · {claim.mechanism || 'ยังไม่ระบุ'}
                  <br />
                  ทางเลือก · {claim.alternatives || 'ยังไม่ระบุ'}
                </p>
              )}
              {assessment.reasons.length > 0 && (
                <ul>
                  {assessment.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              )}
              {claim.evidence.length === 0 && <p>ยังไม่มีหลักฐานอ้างอิง</p>}
              {claim.evidence.map((e, i) => {
                const source = record.draft.sources.find((s) => s.id === e.source)
                return (
                  <div className="traceSource" key={e.id}>
                    <strong>
                      {stances[e.stance as keyof typeof stances]} · {source?.title}
                    </strong>
                    <p>
                      {source?.author} · {source?.issued} · {e.locator || 'ขาดตำแหน่ง'}
                    </p>
                    <p>
                      {source?.reference || 'ขาดรหัสเอกสาร'}
                      <br />
                      ต้นทาง · {source?.origin || 'ยังไม่ระบุ'}
                    </p>
                    <p>
                      {e.note}
                      <br />
                      {e.relevance}
                    </p>
                    <p>
                      {ratings[e.rating as keyof typeof ratings]} · {e.rationale}
                    </p>
                    <b>{assessment.links[i]}</b>
                  </div>
                )
              })}
              {claim.resolution && <p>การคลี่คลายข้อขัดแย้ง · {claim.resolution}</p>}
              {record.review && (
                <p>
                  ผู้ตรวจ · {record.review.reviewer} · {date(record.created)}
                  <br />
                  วิธีตรวจ · {record.review.method}
                  <br />
                  ข้อจำกัด · {record.review.limits}
                </p>
              )}
              <p>ผลตรวจใช้เฉพาะข้อความในขอบเขตนี้ ยังไม่อนุมัติการเผยแพร่</p>
            </details>
          ))}
        </>
      )}
    </>
  )
}

function Fork({
  count,
  index,
  status,
  active,
}: {
  count: number
  index: number
  status: keyof typeof signals
  active: boolean
}) {
  const end = (100 * (index + 0.5)) / count
  const phoneEnd = count === 3 ? (index === 0 ? 25 : 75) : end
  return (
    <div aria-hidden="true" className={'forkLine ' + status + (active ? ' highlighted' : '')}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="across">
        <path vectorEffect="non-scaling-stroke" d={`M0 50 C48 50 48 ${end} 100 ${end}`} />
      </svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="down">
        <path vectorEffect="non-scaling-stroke" d={`M50 0 C50 48 ${phoneEnd} 48 ${phoneEnd} 100`} />
      </svg>
      <span>{String(index + 1).padStart(2, '0')}</span>
    </div>
  )
}

type Pair = { source: Lead; target: Lead; go: Go }
function EvidencePanel({ source, target, go, data }: Pair & { data: ReturnType<typeof useEvidence> }) {
  const { snapshot, failed, reload } = data
  const edge = inspect(source.id, target.id, snapshot)
  const signal = edge?.status ?? 'unavailable'
  return (
    <section className="panel edgeEvidence">
      <h2>
        <ShieldQuestion size={21} /> หลักฐานของเส้นนี้
      </h2>
      <div role="status" className={'edgeState ' + signal}>
        <i />
        {!snapshot && !failed ? 'กำลังตรวจแฟ้ม…' : signals[signal]}
      </div>
      {failed && <p role="alert">อ่านแฟ้มไม่ได้ ขณะนี้สำรวจได้เฉพาะคำถามสาธิต</p>}
      {snapshot && edge && <Findings key={target.id} record={snapshot.record} edge={edge} />}
      <div className="nextMoves">
        <button className="link" onClick={() => go('case/' + source.id)}>
          <FlaskConical size={16} /> เปิดแฟ้มต้นทาง
        </button>
        {(failed || snapshot) && (
          <button className="link" onClick={reload}>
            <RefreshCw size={15} /> โหลดผลใหม่
          </button>
        )}
      </div>
    </section>
  )
}
function Earlier({ source, target, go }: Pair) {
  const data = useEvidence(source.id)
  return (
    <div className="earlier">
      <strong>{source.title}</strong>
      <p>{branches(source).find((o) => o.target.id === target.id)?.why}</p>
      <strong>{target.title}</strong>
      <EvidencePanel source={source} target={target} go={go} data={data} />
    </div>
  )
}
// Only catalog IDs are retained in the history entry. Recheck the current source on expansion.
function Incoming({ target, go }: { target: Lead; go: Go }) {
  const sources = leads.filter((l) => linked(l.id, target.id))
  const [expanded, setExpanded] = useState(Boolean(history.state?.incoming))
  const [sourceId, setSourceId] = useState<string | undefined>(history.state?.incomingSource)
  const [loaded, setLoaded] = useState<string[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!expanded) return
    let active = true
    setLoaded(undefined)
    setFailed(false)
    query<string[]>({ op: 'incoming', id: target.id }, '/api/research')
      .then((rows) => {
        if (active) setLoaded(rows)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    function refresh() {
      if (!document.hidden) retry((n) => n + 1)
    }
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [expanded, target.id, attempt])
  if (!sources.length) return null
  function choose(id?: string) {
    history.replaceState({ ...history.state, incomingSource: id }, '')
    setSourceId(id)
  }
  const source = sources.find((l) => l.id === sourceId)
  return (
    <section className="panel incoming">
      <button
        className="pastToggle"
        aria-expanded={expanded}
        onClick={() => {
          history.replaceState({ ...history.state, incoming: !expanded }, '')
          setExpanded(!expanded)
        }}
      >
        <span>ตรวจเส้นที่ชี้มาที่คำถามนี้ · {sources.length} เส้น</span>
        <ChevronRight size={18} />
      </button>
      {expanded && (
        <>
          <p>เลือกต้นทางเพื่อดูข้อกล่าวอ้างที่ผูกไว้และหลักฐานคัดค้าน การเปิดจากปลายทางไม่เปลี่ยนทิศของข้อกล่าวอ้าง</p>
          {failed && (
            <p role="alert">
              อ่านรายการแฟ้มไม่ได้{' '}
              <button className="link" onClick={() => retry((n) => n + 1)}>
                ลองอีกครั้ง
              </button>
            </p>
          )}
          {sources.map((l) => (
            <button
              className="incomingSource"
              key={l.id}
              aria-expanded={source === l}
              onClick={() => choose(l.id === sourceId ? undefined : l.id)}
            >
              <span>
                {l.topic} → {target.topic}
              </span>
              <strong>{l.title}</strong>
              <small>
                {loaded
                  ? loaded.includes(l.id)
                    ? 'มีข้อกล่าวอ้างในแฟ้ม · เปิดดูผลตรวจ'
                    : 'คำถามสาธิต · ยังไม่มีข้อกล่าวอ้าง'
                  : failed
                    ? 'ยังไม่ทราบสถานะแฟ้ม'
                    : 'กำลังตรวจแฟ้ม…'}
              </small>
            </button>
          ))}
          {source && <Earlier key={source.id} source={source} target={target} go={go} />}
        </>
      )}
    </section>
  )
}

function NetworkView({ path, go, cross }: { path: Lead[]; go: Go; cross: boolean }) {
  const routeFor = (items: Lead[], guided = cross) =>
    (guided ? 'connections/cross/' : 'connections/') + items.map((l) => l.id).join('/')
  const current = path.at(-1)!
  const options = branches(current)
  const [past, setPast] = useState<number | null>(() =>
    Number.isInteger(history.state?.pastEdge) ? history.state.pastEdge : null,
  )
  function togglePast(index: number) {
    const next = past === index ? null : index
    history.replaceState({ ...history.state, pastEdge: next }, '')
    setPast(next)
  }
  const [pick, setPick] = useState<string>(() => history.state?.branch)
  const selected = options.find((o) => o.target.id === pick) ?? recommend(path, options, cross)
  const { snapshot, failed, reload } = useEvidence(current.id)
  const edgeFor = (id: string) => inspect(current.id, id, snapshot)
  const statusFor = (id: string) => edgeFor(id)?.status ?? 'unavailable'
  function inspectTarget(id: string) {
    history.replaceState({ ...history.state, branch: id }, '')
    setPick(id)
  }
  const visited = path.indexOf(selected.target)
  const next = step(path, selected.target.id)!
  return (
    <div className="connections">
      <div className="graphTools">
        <label>
          เลือกคำถามตั้งต้น
          <select
            aria-label="เลือกคำถามตั้งต้น"
            value={path[0].id}
            onChange={(e) => go(routeFor([leads.find((l) => l.id === e.target.value)!]))}
          >
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {places[l.place]} · {l.title}
              </option>
            ))}
          </select>
        </label>
        <button className="chip" aria-pressed={cross} onClick={() => go(routeFor(path, !cross))}>
          <GitBranch size={16} /> เน้นข้ามศาสตร์
        </button>
        <button className="chip" disabled={path.length === 1} onClick={() => go(routeFor([path[0]]))}>
          <RotateCcw size={16} /> กลับคำถามแรก
        </button>
      </div>
      <section className="networkPanel" aria-label="แผนผังคำถาม">
        <div className="networkTop">
          <span>
            <GitBranch size={17} /> KNOWLEDGE CONNECTIONS
          </span>
          <span>เดินทางมาแล้ว {path.length - 1} ทอด</span>
        </div>
        {path.length > 1 && (
          <ol aria-label="เส้นทางที่สำรวจ" className="graphTrail">
            {path.map((l, i) => (
              <li key={l.id}>
                {i > 0 && <ChevronRight size={14} />}
                {i === path.length - 1 ? (
                  <span aria-current="step">{l.topic}</span>
                ) : (
                  <button title={l.title} onClick={() => go(routeFor(path.slice(0, i + 1)))}>
                    {l.topic}
                  </button>
                )}
              </li>
            ))}
          </ol>
        )}
        <div className={options.length === 3 ? 'diagram three' : 'diagram'}>
          <article className="rootNode">
            <div>
              <span>
                <Network size={16} /> คำถามปัจจุบัน
              </span>
              <small>{places[current.place]}</small>
            </div>
            <h2>{current.title}</h2>
            <button onClick={() => go('topic/' + current.id)}>
              <BookOpen size={16} /> อ่านเรื่องนี้
            </button>
          </article>
          <div className="graphFork">
            {options.map(({ target }, i) => (
              <Fork
                key={target.id}
                count={options.length}
                index={i}
                status={statusFor(target.id)}
                active={selected.target === target}
              />
            ))}
          </div>
          <div className="neighbors">
            {options.map(({ target, check }) => {
              const active = target === selected.target
              const state = statusFor(target.id)
              return (
                <button
                  key={target.id}
                  aria-pressed={active}
                  aria-controls="connection-inspector"
                  className={'neighbor ' + state}
                  onClick={() => inspectTarget(target.id)}
                >
                  <span className="pointName">
                    {check && <b>ข้ามศาสตร์</b>}
                    {places[target.place]} · {target.topic}
                  </span>
                  <strong>{target.title}</strong>
                  <span className="lineStatus">
                    <i />
                    {!snapshot && !failed ? 'กำลังตรวจ…' : signals[state]}
                    {path.includes(target) && (
                      <em>
                        <CornerUpLeft size={13} /> เคยผ่าน
                      </em>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="graphKey">
          <span>
            <i /> เส้นประคือทางสำรวจคำถามสาธิต
          </span>
          <span>ลำดับการเปิดเรื่องไม่ได้พิสูจน์เหตุและผล</span>
        </div>
      </section>
      <div id="connection-inspector" className="inspectGrid">
        <section className="panel linkReason">
          <h2>
            <GitBranch size={20} /> ทำไมจึงเชื่อมกัน
          </h2>
          <div aria-live="polite" aria-atomic="true">
            <small>
              {current.topic} → {selected.target.topic}
            </small>
            <p className="reasonText">{selected.why}</p>
            {selected.check && (
              <div className="crossTest">
                <b>ลองตรวจอย่างไร</b>
                <p>{selected.check}</p>
                <small>คำถามเปรียบเทียบ · ยังไม่ยืนยันความสัมพันธ์</small>
              </div>
            )}
            <h3>{selected.target.title}</h3>
            {visited >= 0 && (
              <p className="cycleNote">เคยผ่านคำถามนี้แล้ว เมื่อย้อนกลับจะตัดเส้นทางให้สิ้นสุดที่คำถามเดิม</p>
            )}
          </div>
          <div className="nextMoves">
            <button className="primary" onClick={() => go(routeFor(next))}>
              {visited >= 0 ? 'ย้อนถึงคำถามนี้' : 'ตามไปคำถามนี้'}
              {visited >= 0 ? <CornerUpLeft size={17} /> : <ArrowRight size={17} />}
            </button>
            <button className="link" onClick={() => go(compareRoute(current.id, selected.target.id))}>
              <Earth size={16} /> เทียบพื้นที่และเวลา
            </button>
            {path.length > 1 && (
              <button className="link" onClick={() => go(routeFor(path.slice(0, -1)))}>
                <ArrowLeft size={16} /> ถอยหนึ่งทอด
              </button>
            )}
          </div>
        </section>
        <EvidencePanel
          source={current}
          target={selected.target}
          go={go}
          data={{ snapshot, failed, reload }}
        />
      </div>
      <Incoming target={current} go={go} />
      {path.length > 1 && (
        <section className="panel pastEdges">
          <h2>ทบทวนเส้นที่ผ่าน</h2>
          {path.slice(1).map((target, i) => (
            <div key={target.id}>
              <button className="pastToggle" aria-expanded={past === i} onClick={() => togglePast(i)}>
                <span>
                  {i + 1}. {path[i].topic} → {target.topic}
                </span>
                <ChevronRight size={18} />
              </button>
              {past === i && <Earlier source={path[i]} target={target} go={go} />}
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

export function Connections({ route, go }: { route: string; go: Go }) {
  const path = pathFor(route)
  if (!path)
    return (
      <section className="panel">
        <p role="alert">เส้นทางนี้ไม่มีในชุดคำถาม หรือมีการวนซ้ำ</p>
        <button className="link" onClick={() => go('connections')}>
          เริ่มสำรวจใหม่
        </button>
      </section>
    )
  if (route.startsWith('connections/review/'))
    return (
      <section className="panel pastEdges">
        <h1>ตรวจเส้นเชื่อมจากแฟ้มต้นทาง</h1>
        <Earlier source={path[0]} target={path[1]} go={go} />
        <button className="link" onClick={() => go('connections/' + path[0].id + '/' + path[1].id)}>
          สำรวจเส้นทางต่อ
        </button>
      </section>
    )
  return <NetworkView path={path} go={go} cross={route.startsWith('connections/cross/')} />
}
