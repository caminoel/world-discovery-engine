import type { Trial } from './taste'
import { compareRoute } from './geo'
import { crossings } from './crossings'
import { SearchPanel } from './Search'
import { Editorial } from './Editorial'
import { CaseList, ResearchCase } from './Research'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Compass,
  Sparkles,
  Newspaper,
  Earth,
  Network,
  FlaskConical,
  LibraryBig,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  Bot,
  ScrollText,
  Settings,
  Menu,
  Search,
  Shuffle,
  ChevronRight,
  X,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Info,
  Telescope,
  Mountain,
  Check,
  Globe,
  CircleHelp,
  Layers,
  MessageSquare,
  LockKeyhole,
  type LucideIcon,
} from 'lucide-react'
import { index as editions } from './dailyShelf'
import { brands, feedback, findLead, leads, places, type Lead } from './catalog'
import { Connections } from './Connections'
import { World } from './World'
import { Credits, Illustration, Spotlight, imageDescription } from './Atlas'
import { curiosity } from './ranker'
import { experience } from './experience'
import { fieldwork } from './fieldwork'
import { Ranking, FieldNotes, type Selection } from './Ranking'
import { History } from './History'
import { useNotebook, useTrail } from './session'
import '@fontsource-variable/noto-sans-thai'
import '@fontsource-variable/source-serif-4'
import './style.css'
import './engine.css'

const CompareEarth = lazy(() =>
  import('./CompareEarth').catch(() => ({
    default: () => (
      <section className="panel">
        <p role="alert">โหลดหน้าเปรียบเทียบไม่ได้</p>
        <button className="link" onClick={() => location.reload()}>
          โหลดหน้าใหม่
        </button>
      </section>
    ),
  })),
)
const Daily = lazy(() =>
  import('./DailyPage').catch(() => ({
    default: () => (
      <section className="panel">
        <p role="alert">เปิดชุดคำถามไม่ได้</p>
        <button className="link" onClick={() => location.reload()}>
          โหลดหน้าใหม่
        </button>
      </section>
    ),
  })),
)
const Taste = lazy(() =>
  import('./TastePage').catch(() => ({
    default: () => (
      <section className="panel">
        <p role="alert">เปิดหน้าแนะนำไม่ได้</p>
        <button className="link" onClick={() => location.reload()}>
          โหลดหน้าใหม่
        </button>
      </section>
    ),
  })),
)
const unified = document.documentElement.hasAttribute('data-unified')
type Destination = [string, string, LucideIcon]
const groups: [string, Destination[]][] = [
  [
    'Discovery',
    [
      ['discover', 'Discover', Compass],
      ['daily', unified ? 'เรื่องเล่าบนแผนที่' : 'Daily Discovery', Newspaper],
      ['taste', 'Curiosity Profile', Sparkles],
      ['curiosity', 'Curiosity Engine', Telescope],
      ['experience', 'Experience Engine', Mountain],
      ['earth', 'Explore Earth', Earth],
      ['connections', 'Connections', Network],
      ['lab', 'Research Lab', FlaskConical],
    ],
  ],
  [
    'Knowledge',
    [
      ['library', 'Knowledge Library', LibraryBig],
      ['saved', 'Saved Discoveries', Bookmark],
      ['bank', 'Story Bank', BookOpen],
      ['editorial', 'Editorial Bridge', BookOpenCheck],
    ],
  ],
  [
    'Brands',
    [
      [brands[0].id, brands[0].name, Globe],
      [brands[1].id, brands[1].name, Mountain],
    ],
  ],
  [
    'System',
    [
      ['ai', 'AI Configuration', Bot],
      ['rules', 'Editorial Rules', ScrollText],
      ['settings', 'Settings', Settings],
    ],
  ],
]
const screens = groups.flatMap(([, rows]) => rows)
const filters = ['ทั้งหมด', 'Curiosity', 'Experience']
const demoNote = 'คำถามสาธิต · บันทึกและความคิดเห็นเก็บในบัญชีส่วนตัว'
const status = 'ยังไม่ยืนยัน'
function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = ref.current!
    element.showModal()
    element.querySelector('input')?.focus()
    return () => element.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-body">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2>{title}</h2>
          <button aria-label="ปิด" onClick={close} className="square">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

function Navigation({ page, count, select }: { page: string; count: number; select: (id: string) => void }) {
  return (
    <nav aria-label="เมนูหลัก">
      <button className="brand" onClick={() => (unified ? location.assign('/') : select('discover'))}>
        <img width="44" src="/mark.svg" alt="" />
        <span>
          World Discovery<small>Engine</small>
        </span>
      </button>
      {unified && (
        <section>
          <a href="/" className="navlink">
            <Newspaper size={19} />
            วันนี้
          </a>
          <a href="/#explore" className="navlink">
            <Compass size={19} />
            สำรวจ
          </a>
          <a href="/#saved" className="navlink">
            <Bookmark size={19} />
            โลกของฉัน
          </a>
          <a href="/#research" className="navlink">
            <FlaskConical size={19} />
            วิจัย
          </a>
          <a href="/#studio" className="navlink">
            <BookOpenCheck size={19} />
            สตูดิโอ
          </a>
        </section>
      )}
      {unified && (
        <details className="moreTools">
          <summary>เครื่องมือทั้งหมด</summary>
          <ExtraTools page={page} count={count} select={select} />
        </details>
      )}
      {!unified && <ExtraTools page={page} count={count} select={select} />}
      <button className="about" onClick={() => select('about')}>
        <CircleHelp size={18} /> เกี่ยวกับต้นแบบ
      </button>
    </nav>
  )
}

function ExtraTools({ page, count, select }: { page: string; count: number; select: (id: string) => void }) {
  return (
    <>
      {groups.map(([name, rows]) => (
        <section key={name}>
          <h2>{name}</h2>
          {rows.map(([id, title, Icon]) => (
            <button
              key={id}
              aria-label={title}
              onClick={() => select(id)}
              aria-current={id === page ? 'page' : undefined}
              className={'navlink ' + id}
            >
              <Icon size={19} />
              {title}
              {id === 'saved' && count > 0 && <span className="count">{count}</span>}
            </button>
          ))}
        </section>
      ))}
    </>
  )
}

function App() {
  const { route, go, back } = useTrail()
  const { read, sync, state, assigned, inBank } = useNotebook()
  const [screen, slug, fromBrand] = route.split('/')
  const item = screen === 'connections' || screen === 'daily' ? undefined : findLead(slug)
  const detail = screen === 'topic' || screen === 'case'
  const page = screen === 'case' ? 'lab' : screen === 'topic' ? 'discover' : screen
  const section = screens.find(([key]) => key === page)
  const title = section?.[1] ?? 'ไม่พบหน้า'
  const [modal, setModal] = useState('')
  const [ranking, setRanking] = useState<Selection<keyof typeof curiosity.defaults>>({
    run: curiosity.baseline,
  })
  const [travelRanking, setTravelRanking] = useState<Selection<keyof typeof experience.defaults>>({
    run: experience.baseline,
  })
  const [trial, setTrial] = useState<Trial>({ owner: false, selected: [], muted: [] })
  useEffect(() => {
    const clear = () => setTrial({ owner: false, selected: [], muted: [] })
    window.addEventListener('pagehide', clear)
    return () => window.removeEventListener('pagehide', clear)
  }, [])
  const [filter, setFilter] = useState(0)
  const [index, setIndex] = useState(0)
  const [pending, setPending] = useState<number>()
  const disabled = state !== 'ready'
  const [notice, setNotice] = useState('')
  const saved = leads.filter((l) => read(l.id).saved)
  const brand = brands.find((b) => b.id === screen)
  const close = () => {
    setModal('')
    setPending(undefined)
  }
  function select(key: string) {
    close()
    if (['menu', 'search', 'about', 'ai', 'rules', 'settings'].includes(key)) {
      setModal(key)
    } else go(key)
  }
  function open(l: Lead) {
    select((screen === 'lab' ? 'case/' : 'topic/') + l.id)
  }
  function search() {
    select('search')
  }
  useEffect(() => {
    document.title = (item?.title ?? title) + ' · World Discovery Engine'
  }, [item, title])
  useEffect(() => {
    function hideModal() {
      setModal('')
      setPending(undefined)
    }
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (!document.querySelector('dialog')) {
          setModal('search')
        }
      }
    }
    window.addEventListener('keydown', shortcut)
    window.addEventListener('popstate', hideModal)
    return () => {
      window.removeEventListener('keydown', shortcut)
      window.removeEventListener('popstate', hideModal)
    }
  }, [])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 2300)
    return () => clearTimeout(t)
  }, [notice])
  async function change(id: string, action: string, revision = read(id).revision) {
    setNotice('')
    if (!(await sync({ id, action, revision }))) return
    if (action === 'bookmark')
      setNotice(read(id).saved ? 'นำออกจากรายการบันทึกแล้ว' : 'บันทึกไว้ใน Saved Discoveries แล้ว')
    if (action === 'clear') setNotice('ล้างข้อมูลเรื่องนี้แล้ว')
  }
  function save(l: Lead) {
    const active = read(l.id).saved
    const label = active ? 'เลิกบันทึก' : 'บันทึก'
    return (
      <button
        className="save"
        disabled={disabled}
        title={label}
        aria-label={label + ' ' + l.title}
        aria-pressed={active}
        onClick={() => change(l.id, 'bookmark')}
      >
        <Bookmark size={19} fill={active ? 'currentColor' : 'none'} />
      </button>
    )
  }
  function action(l: Lead, key: string, label: string) {
    const active = read(l.id).actions.includes(key)
    return (
      <button
        key={key}
        disabled={disabled}
        aria-pressed={active}
        className="chip"
        onClick={() => change(l.id, key)}
      >
        {active && <Check size={15} />}
        {label}
      </button>
    )
  }
  function labelRow(l: Lead) {
    return (
      <div className="meta flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1">
          <MapPin size={14} />
          {places[l.place]}
        </span>{' '}
        <i /> {l.topic}
      </div>
    )
  }
  function card(l: Lead) {
    return (
      <article key={l.id} className="card">
        <div className="photo">
          {l.image ? (
            <img src={'/images/' + l.image} alt={imageDescription[l.image]} loading="lazy" />
          ) : (
            <Illustration item={l} />
          )}
          <span className="tag">
            {l.lens === 'Curiosity' ? <Telescope size={15} /> : <Mountain size={15} />}
            {l.lens}
          </span>
        </div>
        {save(l)}
        <div className="cardCopy">
          {labelRow(l)}
          <h3>
            <button onClick={() => open(l)}>{l.title}</button>
          </h3>
          <div className="cardFoot">
            <span>{read(l.id).actions.includes('Not Credible') ? 'รอตรวจความน่าเชื่อถือ' : status}</span>
            <ArrowRight size={17} />
          </div>
          {screen !== 'discover' && (
            <div className="flags">
              {read(l.id).actions.map((a) => (
                <span key={a}>{feedback.find(([k]) => k === a)?.[1]}</span>
              ))}
            </div>
          )}
        </div>
      </article>
    )
  }
  function cards(list: Lead[]) {
    return list.length ? (
      <div className="cards">{list.map(card)}</div>
    ) : (
      <div className="panel empty">
        <Bookmark />
        <h2>ยังไม่มีเรื่องในหน้านี้</h2>
        <p>
          {screen === 'saved'
            ? 'กดสัญลักษณ์ที่คั่นหน้าเพื่อเก็บเรื่องที่สนใจ'
            : 'เปิดเรื่องที่สนใจ แล้วเลือกส่งให้แบรนด์หรือระบุโอกาสพัฒนาทริป'}
        </p>
        <button className="primary" onClick={() => go('discover')}>
          กลับไปสำรวจ <ArrowRight />
        </button>
      </div>
    )
  }
  function related(l: Lead) {
    return (
      <div className="relations">
        {l.related.map(([id, why]) => {
          const next = findLead(id)!
          return (
            <button key={id} onClick={() => open(next)}>
              <small>{why}</small>
              <strong>{next.title}</strong>
              <ChevronRight size={18} />
            </button>
          )
        })}
      </div>
    )
  }
  function evidence(l: Lead) {
    return (
      <section className="panel evidence">
        <h2>
          <FlaskConical /> หลักฐานที่ยังขาด
        </h2>
        <p>{l.check || 'ยังไม่มีแผนตรวจสอบสำหรับคำถามนี้'}</p>
        <button className="link" onClick={() => go('case/' + l.id)}>
          เปิด Research Lab <ArrowRight size={17} />
        </button>
        <div className="locked">
          <LockKeyhole size={16} /> หน้านี้ยังอนุมัติหรือส่งออกไม่ได้
        </div>
      </section>
    )
  }
  function topic(l: Lead) {
    const actions = read(l.id).actions
    const field = fieldwork[l.id]
    const opposite = l.lens === 'Experience' ? ranking.run.results : travelRanking.run.results
    const pair = opposite.find((row) => row.seed.topic === l.place)
    return (
      <>
        <div className="trail">
          <button onClick={back}>
            <ArrowLeft size={17} /> ย้อนกลับ
          </button>
          <ChevronRight size={16} />
          {places[l.place]} · {status}
        </div>
        <div className="columns">
          <div>
            <article className="panel reading">
              <div className="detailArt">
                <Illustration item={l} />
                {save(l)}
              </div>
              <div className="copy">
                {labelRow(l)}
                <h2>{l.title}</h2>
                <p>{l.observation}</p>
                {l.image && (
                  <button className="link" onClick={() => select('about')}>
                    <Info size={15} /> {l.id === 'language' ? 'เส้นประเป็นคำถามวิจัย · ' : ''}ดูที่มาของภาพ
                  </button>
                )}
              </div>
            </article>

            <section className="panel responses">
              <h2>
                <MessageSquare /> คุณคิดอย่างไร?
              </h2>
              <p>เลือกได้หลายข้อ กดซ้ำเพื่อยกเลิก ระบบเก็บประวัติไว้ในบัญชีส่วนตัว</p>
              <div className="flex gap-2 flex-wrap">
                {feedback.slice(0, 8).map(([key, label]) => action(l, key, label))}
              </div>
              {actions.includes('Not Credible') && <p>รอตรวจความน่าเชื่อถือ · ระงับการส่งออก</p>}
              {actions.includes('Explore Further') && (
                <button className="link" onClick={() => open(findLead(l.related[0][0])!)}>
                  ตามคำถามถัดไป <ArrowRight size={16} />
                </button>
              )}
              <h3>ส่งเข้า Story Bank เพื่อพิจารณา</h3>
              <p>เลือกได้ทั้งสองแบรนด์ หรือข้ามได้เลย</p>
              <div className="flex flex-wrap gap-2">
                {feedback.slice(8).map(([key, label]) => action(l, key, label))}
              </div>
              {inBank(l.id) && (
                <button className="link" onClick={() => go('bank')}>
                  ดูใน Story Bank <ArrowRight size={17} />
                </button>
              )}
            </section>
          </div>
          <div>
            {read(l.id).revision > 0 && (
              <section className="panel">
                <h2>
                  <Bookmark size={19} /> สมุดส่วนตัว
                </h2>
                <p>
                  {read(l.id).saved ? 'บันทึกแล้ว' : 'ไม่ได้ติดที่คั่นหน้า'} ·{' '}
                  {actions.includes('Save for Research') ? 'อยู่ในคิวค้นคว้า' : 'ยังไม่เข้าคิวค้นคว้า'}
                </p>
                <button disabled={disabled} className="link" onClick={() => setModal('history')}>
                  ดูประวัติและจัดการข้อมูล
                </button>
              </section>
            )}
            {field && (
              <section className="panel travelDetails">
                <h2>
                  <Mountain size={19} /> ก่อนวางแผนเดินทาง
                </h2>
                <p>แนวคิดเพื่อค้นคว้า · ยังไม่ยืนยันการเข้าถึง</p>
                <FieldNotes field={field} />
              </section>
            )}
            <section className="panel">
              <h2>
                <BookOpenCheck size={19} /> Editorial Bridge
              </h2>
              <button
                className="link"
                onClick={() =>
                  go(
                    'editorial/' +
                      l.id +
                      '/' +
                      (assigned(l.id, brands[1].id) && !assigned(l.id, brands[0].id)
                        ? brands[1].id
                        : brands[0].id),
                  )
                }
              >
                เปิดโต๊ะเขียน <ArrowRight size={17} />
              </button>
            </section>
            {evidence(l)}
            <section className="panel">
              <h2>
                <Network /> คำถามที่เชื่อมโยง
              </h2>
              <p>ความเชื่อมโยงยังไม่ยืนยัน</p>
              <button className="link" onClick={() => go('connections/' + l.id)}>
                <Network size={16} /> สำรวจจากคำถามนี้ใน Connections
              </button>
              {related(l)}
              <button className="crossInvite" onClick={() => go('connections/cross/' + l.id)}>
                <span>
                  <small>ข้ามศาสตร์ · ลองเปรียบเทียบ</small>
                  <strong>{crossings[l.id].question}</strong>
                </span>
                <ArrowRight size={18} />
              </button>
              {pair && (
                <button className="link otherLens" onClick={() => go('topic/' + pair.id)}>
                  {l.lens === 'Experience' ? <Telescope size={17} /> : <Mountain size={17} />} ดูมุม
                  {l.lens === 'Experience' ? ' Curiosity' : ' Experience'} ของ{places[l.place]}
                </button>
              )}
            </section>
          </div>
        </div>
      </>
    )
  }

  function content() {
    if (screen === 'case' && item)
      return (
        <ResearchCase
          key={item.id}
          lead={item}
          editorial={() =>
            go('editorial/' + item.id + (brands.some((b) => b.id === fromBrand) ? '/' + fromBrand : ''))
          }
          back={back}
          queue={action(item, 'Save for Research', 'เก็บไว้ค้นคว้า')}
          flag={read(item.id).actions.includes('Not Credible')}
        />
      )
    if (detail && item) return topic(item)
    if (!section || detail)
      return (
        <div className="panel">
          <p>ไม่พบหัวข้อที่ต้องการ</p>
          <button className="link" onClick={() => go('discover')}>
            กลับไปหน้า Discover
          </button>
        </div>
      )
    if (screen === 'curiosity')
      return (
        <Ranking
          key="curiosity"
          engine={curiosity}
          selection={ranking}
          choose={setRanking}
          go={go}
          flagged={(id) => read(id).actions.includes('Not Credible')}
        />
      )
    if (screen === 'experience')
      return (
        <Ranking
          key="experience"
          engine={experience}
          selection={travelRanking}
          choose={setTravelRanking}
          go={go}
          flagged={(id) => read(id).actions.includes('Not Credible')}
          opportunity={(id) => action(findLead(id)!, 'Product Opportunity', 'โอกาสพัฒนาทริป')}
        />
      )
    if (screen === 'daily')
      return (
        <Suspense fallback={<p role="status">กำลังเปิดชุดคำถาม…</p>}>
          <Daily route={route} go={go} back={back} />
        </Suspense>
      )
    if (screen === 'taste')
      return (
        <Suspense fallback={<p role="status">กำลังเปิดหน้าแนะนำ…</p>}>
          <Taste
            trial={trial}
            setTrial={setTrial}
            read={trial.owner && state === 'ready' ? read : undefined}
            open={open}
          />
        </Suspense>
      )
    if (screen === 'discover')
      return (
        <>
          <Spotlight index={index} setIndex={setIndex} open={open} info={() => select('about')} save={save} />
          <button className="crossInvite" onClick={() => go('connections/cross/' + leads[index].id)}>
            <Network size={25} />
            <span>
              <small>สำรวจข้ามศาสตร์ · คำถามชวนคิด</small>
              <strong>{crossings[leads[index].id].question}</strong>
            </span>
            <ArrowRight size={20} />
          </button>
          <div className="browse flex items-center justify-between gap-3 flex-wrap">
            <div className="flex gap-3 items-center flex-wrap">
              <h2>เรื่องน่าสำรวจ</h2>
              <button className="chip" onClick={() => go('daily')}>
                <Newspaper size={16} /> {unified ? 'เรื่องเล่าบนแผนที่' : 'Daily Discovery'}
              </button>
              <button className="chip" onClick={() => go('taste')}>
                <Sparkles size={15} /> แนะนำตามความสนใจ
              </button>
            </div>
            <div className="filters flex gap-1">
              {filters.map((f, i) => (
                <button key={f} aria-pressed={i === filter} onClick={() => setFilter(i)}>
                  {i === 1 ? (
                    <Telescope size={17} />
                  ) : i === 2 ? (
                    <Mountain size={17} />
                  ) : (
                    <Layers size={16} />
                  )}
                  {f}
                </button>
              ))}
            </div>
          </div>
          {filter === 2 && (
            <button className="rankInvite experienceInvite" onClick={() => go('experience')}>
              <Mountain size={20} /> สำรวจ 10 จุดหมายใน Experience Engine <ArrowRight size={17} />
            </button>
          )}
          {filter === 1 && (
            <button className="rankInvite" onClick={() => go('curiosity')}>
              <Telescope size={20} /> จัดอันดับ 10 คำถามใน Curiosity Engine <ArrowRight size={17} />
            </button>
          )}
          {cards(leads.filter((l, i) => i !== index && (!filter || l.lens === filters[filter])))}
        </>
      )
    if (screen === 'editorial') return <Editorial key={route} route={route} go={go} />
    if (screen === 'earth' && slug === 'compare')
      return (
        <Suspense fallback={<p role="status">กำลังเปิดหน้าเปรียบเทียบ…</p>}>
          <CompareEarth route={route} go={go} back={back} />
        </Suspense>
      )
    if (screen === 'earth')
      return (
        <World
          cards={cards}
          compare={(l) => go(l ? compareRoute(l.id, crossings[l.id].to) : compareRoute('light', 'waterline'))}
        />
      )
    if (screen === 'connections') return <Connections key={route} route={route} go={go} />
    if (screen === 'lab') {
      const queue = leads.filter((l) => read(l.id).actions.includes('Save for Research'))
      return (
        <>
          <CaseList go={go} />
          <h2 className="mb-4">คิวค้นคว้า ({queue.length})</h2>
          {queue.length ? cards(queue) : <p className="panel">ยังไม่มีรายการในคิว เลือกคำถามแล้วกด “เก็บไว้ค้นคว้า”</p>}
          <h2 className="mb-4 mt-6">คำถามอื่น ๆ</h2>
          {queue.length < leads.length ? (
            cards(leads.filter((l) => !queue.includes(l)))
          ) : (
            <p>ทุกคำถามอยู่ในคิวแล้ว</p>
          )}
        </>
      )
    }
    if (screen === 'library')
      return (
        <>
          <p className="intro">ดัชนีคำถามสาธิต · ดูผลตรวจของแฟ้มส่วนตัวใน Research Lab</p>
          {cards(leads)}
        </>
      )
    if (screen === 'saved')
      return (
        <>
          <p className="intro">{demoNote}</p>
          {cards(saved)}
        </>
      )
    if (screen === 'bank' || brand)
      return (
        <>
          <p className="intro">
            {brand?.lens ?? 'เรื่องที่เลือกส่งให้แบรนด์ หรือระบุเป็นโอกาสพัฒนาทริป'} · รอพิจารณา ยังส่งออกไม่ได้
          </p>
          {cards(leads.filter((l) => (brand ? assigned(l.id, brand.id) : inBank(l.id))))}
        </>
      )
    return (
      <button className="link" onClick={() => select(screen)}>
        ดูรายละเอียด
      </button>
    )
  }
  const edition = screen === 'daily' ? editions.find((e) => e.route === route) : undefined
  const subject = screen === 'topic' && item ? 'lead-' + item.id : edition ? 'special-' + edition.id : null
  const nav = <Navigation page={page} count={saved.length} select={select} />
  return (
    <>
      <aside>{nav}</aside>
      <main>
        <header>
          {unified && (
            <a className="todayHome" href="/" aria-label="กลับหน้าอ่านวันนี้">
              <img src="/mark.svg" width="32" alt="" />
              วันนี้
            </a>
          )}
          <button aria-label="เปิดเมนู" className="hamburger square" onClick={() => select('menu')}>
            <Menu />
          </button>
          <h1 tabIndex={-1}>{title}</h1>
          <button className="demo" onClick={() => select('about')}>
            <i />
            {screen === 'daily' ? 'รอตรวจ' : 'ข้อมูลสาธิต'}
          </button>
          <div className="tools">
            <button
              onClick={search}
              className="search"
              aria-label="ค้นหา"
              aria-keyshortcuts="Control+k Meta+k"
            >
              <Search size={19} />
              <span>ค้นหาสถานที่หรือหัวข้อ</span>
              <kbd>{/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd>
            </button>
            <button
              className="random"
              onClick={() => {
                const choices = leads.filter((l) => l !== item && l !== leads[index])
                open(choices[Math.floor(Math.random() * choices.length)])
              }}
              aria-label="สุ่มสำรวจ"
            >
              <Shuffle size={18} />
              <span>สุ่มสำรวจ</span>
            </button>
          </div>
        </header>
        {(state === 'error' || state === 'conflict') && (
          <div role="alert" className="syncError">
            {state === 'conflict'
              ? 'เรื่องนี้มีการเปลี่ยนแปลงในอีกหน้าต่าง โปรดโหลดข้อมูลล่าสุดก่อนเลือกใหม่'
              : 'ยืนยันข้อมูลไม่ได้ กรุณาลองอีกครั้ง หรือรีโหลดหน้าเพื่อลงชื่อเข้าใช้'}
            <button className="link" onClick={() => sync()}>
              โหลดข้อมูลล่าสุด
            </button>
          </div>
        )}
        {state === 'loading' && (['saved', 'bank', 'lab'].includes(screen) || brand) ? (
          <p role="status">กำลังเปิดสมุดส่วนตัว…</p>
        ) : (
          content()
        )}
        {unified && subject && (
          <section className="readerNext">
            <a href={'/#map/' + subject}>แผนที่และเรื่องที่เกี่ยวข้อง</a>
            <a href={'/#study/' + subject}>ค้นคว้าต่อ</a>
            <a href={'/#rank/' + subject}>เทียบกับเรื่องอื่น</a>
          </section>
        )}
        {unified &&
          [
            'curiosity',
            'experience',
            'lab',
            'connections',
            'editorial',
            'earth',
            'saved',
            'discover',
          ].includes(screen) && (
            <a
              className="link readerHome"
              href={
                '/#' +
                {
                  curiosity: 'rank',
                  experience: 'visit',
                  lab: 'research',
                  connections: 'explore',
                  editorial: 'studio',
                  earth: 'explore',
                  saved: 'saved',
                  discover: 'explore',
                }[screen]
              }
            >
              เปิดเรื่องจากฉบับเช้าและคลังเรื่องยาว
            </a>
          )}
        <footer>
          <button onClick={() => select('about')}>
            <Info size={15} /> เครดิตภาพและแผนที่
          </button>
          <span>{screen === 'daily' ? 'ชุดอ่านส่วนตัว · ไม่มีการบันทึกประวัติการอ่านในแอป' : demoNote}</span>
        </footer>
      </main>

      {(notice || state === 'saving') && (
        <div role="status" className="notice">
          {state === 'saving' ? 'กำลังบันทึก…' : notice}
        </div>
      )}
      {modal && (
        <Modal
          title={
            (
              {
                menu: 'เมนู',
                search: 'ค้นหา',
                about: 'เกี่ยวกับต้นแบบ',
                confirm: 'ยืนยันการล้างข้อมูล',
                history: 'ประวัติการเลือก',
                rules: 'Editorial Rules',
                ai: 'AI Configuration',
                settings: 'Settings',
              } as Record<string, string>
            )[modal]
          }
          close={close}
        >
          {modal === 'menu' ? (
            nav
          ) : modal === 'search' ? (
            <SearchPanel open={open} select={select} />
          ) : modal === 'history' && item ? (
            <History
              key={read(item.id).revision}
              id={item.id}
              revision={read(item.id).revision}
              confirm={() => {
                setPending(read(item.id).revision)
                setModal('confirm')
              }}
            />
          ) : modal === 'confirm' && pending && item ? (
            <>
              <p>{item.title}</p>
              <p>
                ลบที่คั่นหน้า คิวค้นคว้า ความคิดเห็น การเลือกทั้งสองแบรนด์ และประวัติในสมุดของเรื่องนี้ แฟ้มวิจัยแยกเก็บใน Research Lab
                ชุดงานยังอยู่แต่ต้องตรวจใหม่ใน Editorial Bridge ย้อนกลับในแอปไม่ได้ สำเนาสำหรับกู้คืนอาจอยู่ต่อได้ถึง 30 วัน
              </p>
              <div className="flex justify-end gap-3 mt-5">
                <button className="chip" onClick={close}>
                  ยกเลิก
                </button>
                <button
                  className="chip erase"
                  disabled={disabled}
                  onClick={() => {
                    change(item.id, 'clear', pending)
                    close()
                  }}
                >
                  ยืนยันล้างข้อมูล
                </button>
              </div>
            </>
          ) : modal === 'about' ? (
            <>
              {screen === 'daily' ? (
                <p>
                  ภาพจาก NASA Earth Observatory และคำถามจาก NASA EONET และ FAOSTAT ผ่าน World Bank
                  ยังรอการตรวจอิสระ ดูเครดิตภาพและแหล่งข้อมูลในแต่ละเรื่อง
                </p>
              ) : (
                <p>{demoNote} ทุกหัวข้อเป็นคำถามที่ยังไม่ยืนยัน</p>
              )}
              <Credits />
            </>
          ) : modal === 'ai' ? (
            <p>
              {unified
                ? 'ChatGPT ค้นคว้าและเขียนฉบับเช้าจากข้อมูลสาธารณะ การจัดอันดับในสองเครื่องมือนี้ใช้เกณฑ์ที่ปรับน้ำหนักได้ และเก็บข้อมูลส่วนตัวแยกจากงานเขียนรายวัน'
                : 'ต้นแบบใช้คำถามที่เตรียมไว้ ยังไม่มีการเชื่อมต่อ AI การจัดอันดับใช้เกณฑ์ที่กำหนดไว้และปรับน้ำหนักได้ใน Curiosity Engine และ Experience Engine'}
            </p>
          ) : modal === 'rules' ? (
            <p>
              ทุกเรื่องยังเป็นคำถามวิจัย คะแนนความสนใจไม่สามารถแทนหลักฐานได้ ต้องตรวจแหล่งข้อมูล สิทธิ์ใช้งาน
              และอนุมัติแยกตามแบรนด์ใน Editorial Bridge ยังไม่มีการส่งออก
            </p>
          ) : (
            <p>
              {demoNote} เปิดเรื่องจาก Knowledge Library แล้วเลือก “ดูประวัติและจัดการข้อมูล” เพื่อล้างข้อมูลเฉพาะเรื่อง
              รวมถึงประวัติการยกเลิก
            </p>
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
