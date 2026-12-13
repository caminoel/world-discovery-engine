import { useEffect, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { brands, leads, places, type Lead } from './catalog'
import { query } from './session'
import { searchKey } from './search'

type Entry = { lead: string; brand: string | null; title: string }
function WorkResults({ term, select }: { term: string; select: (route: string) => void }) {
  const [entries, setEntries] = useState<Entry[]>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let generation = 0
    async function load() {
      const request = ++generation
      setEntries(undefined)
      setFailed(false)
      try {
        const result = await query<Entry[]>({ op: 'titles' }, '/api/editorial')
        if (request === generation) setEntries(result)
      } catch {
        if (request === generation) setFailed(true)
      }
    }
    const refresh = () => {
      if (!document.hidden) void load()
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      generation++
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  if (failed) return <p role="alert">เปิดรายชื่องานไม่ได้ กรุณาเปิดช่องค้นหาอีกครั้ง</p>
  if (!entries) return <p role="status">กำลังค้นในงานส่วนตัว…</p>
  const matches = entries.filter((row) => searchKey(row.title).includes(term))
  return (
    <div className="relations">
      {matches.map(({ lead, brand, title }) => {
        const route = brand ? 'editorial/' + lead + '/' + brand : 'case/' + lead
        return (
          <button data-private key={route} onClick={() => select(route)}>
            <small>{brand ? brands.find((b) => b.id === brand)?.name : 'Research Lab'} · รุ่นล่าสุด</small>
            {title || 'ยังไม่ตั้งชื่อ'}
            <ChevronRight />
          </button>
        )
      })}
      {!matches.length && <p>ไม่พบคำถามวิจัยหรือชื่อร่างในงานของฉัน</p>}
    </div>
  )
}
export function SearchPanel({
  open,
  select,
}: {
  open: (l: Lead) => void
  select: (route: string) => void
}) {
  const [mine, setMine] = useState(false)
  const [value, setValue] = useState('')
  const term = searchKey(value)
  const found = leads.filter((l) =>
    searchKey(
      [
        l.place,
        places[l.place],
        l.title,
        l.topic,
        l.observation,
        l.lens,
        l.id === 'language' ? 'Borneo Malagasy' : '',
      ].join(' '),
    ).includes(term),
  )
  return (
    <>
      <div className="flex gap-2 mb-3">
        <button className="chip" aria-pressed={!mine} onClick={() => setMine(false)}>
          คำถามสาธิต
        </button>
        <button className="chip" aria-pressed={mine} onClick={() => setMine(true)}>
          งานของฉัน
        </button>
      </div>
      <input
        aria-label="คำค้น"
        autoComplete="off"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={mine ? 'ค้นคำถามวิจัยหรือชื่อร่าง' : 'ค้นหาสถานที่หรือหัวข้อ'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing)
            e.currentTarget
              .closest('dialog')
              ?.querySelector<HTMLButtonElement>('.relations button')
              ?.click()
        }}
      />
      {mine ? (
        <WorkResults term={term} select={select} />
      ) : (
        <div className="relations">
          {found.map((l) => (
            <button key={l.id} onClick={() => open(l)}>
              <small>
                {l.place} · {l.topic}
              </small>
              {l.title}
              <ChevronRight />
            </button>
          ))}
          {!found.length && <p>ไม่พบหัวข้อนี้ ลองค้นหา “มาดากัสการ์” หรือ “Patagonia”</p>}
        </div>
      )}
    </>
  )
}
