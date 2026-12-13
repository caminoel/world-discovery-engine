import { useState, useEffect } from 'react'
import { feedback } from './catalog'
import type { HistoryPage } from './notebook'
import { query } from './session'

export function History({ id, revision, confirm }: { id: string; revision: number; confirm: () => void }) {
  const [page, setPage] = useState<HistoryPage>()
  const [before, setBefore] = useState(Number.MAX_SAFE_INTEGER)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let stale = false
    setPage(undefined)
    setFailed(false)
    query<HistoryPage>({ id, action: 'history', revision, before })
      .then((result) => {
        if (!stale) setPage(result)
      })
      .catch(() => {
        if (!stale) setFailed(true)
      })
    return () => {
      stale = true
    }
  }, [id, revision, before])
  if (failed) return <p role="alert">โหลดประวัติไม่ได้ กรุณาปิดแล้วลองใหม่</p>
  if (!page) return <p role="status">กำลังโหลดประวัติ…</p>
  return (
    <>
      <ol className="activity">
        {page.events.map((event) => (
          <li key={event.seq}>
            <time dateTime={event.occurred}>
              {new Date(event.occurred).toLocaleString('th-TH', {
                dateStyle: 'medium',
                timeStyle: 'medium',
              })}
            </time>
            {event.active ? 'เลือก' : 'ยกเลิก'} ·{' '}
            {event.action === 'bookmark' ? 'บันทึก' : feedback.find(([key]) => key === event.action)?.[1]}
          </li>
        ))}
      </ol>
      {page.more && (
        <button className="link" onClick={() => setBefore(page.events.at(-1)!.seq)}>
          ดูรายการก่อนหน้า
        </button>
      )}
      {before !== Number.MAX_SAFE_INTEGER && (
        <button className="link" onClick={() => setBefore(Number.MAX_SAFE_INTEGER)}>
          กลับไปล่าสุด
        </button>
      )}
      <button className="link erase" onClick={confirm}>
        ล้างข้อมูลเรื่องนี้
      </button>
    </>
  )
}
