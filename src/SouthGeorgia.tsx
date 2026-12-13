import { specials } from './readingLinks'
import { useState, useRef } from 'react'
import { ArrowRight, ExternalLink, MapPin } from 'lucide-react'
import DailyPaths, { type Follow } from './DailyPaths'
import { readings } from './dailyStories'

const chapters = [
  {
    time: '1775',
    label: 'ในอ่าว',
    heading: 'เสียงเหมือนปืนใหญ่',
    body: 'กัปตันเจมส์ คุกออกตามหาทวีปทางใต้ เมื่อมาถึงอ่าวแห่งหนึ่ง เขาเห็นน้ำแข็งก้อนใหญ่พังลงทะเล เสียงดังจนเขาเปรียบกับเสียงปืนใหญ่',
    end: 'เมื่อรู้ว่าที่นี่เป็นเพียงเกาะ เขาตั้งชื่อแหลมทางใต้ว่า Cape Disappointment หรือ “แหลมแห่งความผิดหวัง” อีก 141 ปีต่อมา เกาะเดียวกันกลับเป็นความหวังของลูกเรืออีกคณะหนึ่ง',
    next: 'ข้ามไปปี 1916',
  },
  {
    time: '1916',
    label: '06:30 น.',
    heading: 'เสียงที่ยังไม่กล้าเชื่อ',
    body: 'หลังเรือเอนดูแรนซ์ถูกน้ำแข็งบีบจนพัง เออร์เนสต์ แช็กเคิลตันกับเพื่อนอีกห้าคนออกจากเกาะเอเลแฟนต์ด้วยเรือเล็ก ฝ่าทะเลราว 1,300 กม. เพื่อมาขอความช่วยเหลือที่เซาท์จอร์เจีย แต่พวกเขาขึ้นฝั่งคนละด้านกับสถานีล่าวาฬ',
    end: 'แช็กเคิลตันกับเพื่อนอีกสองคนจึงเดินข้ามเขา ตอนหกโมงครึ่ง เขาคล้ายจะได้ยินอะไรบางอย่างจากอีกฟาก ทั้งสามจับตาดูนาฬิกา ทำไมต้องรออีกครึ่งชั่วโมง?',
    next: 'รอถึง 07:00 น.',
  },
  {
    time: '1916',
    label: '07:00 น.',
    heading: 'หวูดเรียกคนไปทำงาน',
    body: 'เจ็ดโมงตรง เสียงหวูดไอน้ำดังข้ามแนวหินและหิมะ แช็กเคิลตันรู้ว่าตอนนี้เป็นเวลาเรียกคนงานที่สถานีล่าวาฬ เสียงที่เขาไม่แน่ใจเมื่อครึ่งชั่วโมงก่อนจึงมีความหมายขึ้นมาทันที อีกฟากของภูเขามีคนอยู่จริง ๆ',
    end: 'ในหนังสือ South เขาเล่าว่าพวกเขาไม่เคยได้ยินดนตรีที่ไพเราะเท่านี้มาก่อน กว่าจะกลับไปรับเพื่อนที่รออยู่บนเกาะเอเลแฟนต์ได้ก็อีกหลายเดือน ทุกคนบนเรือเอนดูแรนซ์รอดชีวิต',
    next: 'กลับไปที่อ่าวในปี 1775',
  },
] as const

export default function SouthGeorgia({ go }: { go: Follow }) {
  const [step, setStep] = useState<number>(() =>
    [1, 2].includes(history.state?.dailyStep) ? history.state.dailyStep : 0,
  )
  const [failed, setFailed] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const scene = chapters[step]
  function pick(i: number) {
    history.replaceState({ ...history.state, dailyStep: i }, '')
    const changePhoto = (step === 0) !== (i === 0)
    setStep(i)
    requestAnimationFrame(() => {
      const target = changePhoto ? panel.current : panel.current?.querySelector('.islandText')
      if (target && target.getBoundingClientRect().top < 0) target.scrollIntoView({ block: 'start' })
    })
    setFailed(false)
  }
  return (
    <article className="dailyRead">
      <div className="dailyKicker">
        <MapPin size={16} /> เกาะเซาท์จอร์เจีย · แอตแลนติกใต้ · รอตรวจสอบ
      </div>
      <h2>{specials.south.title}</h2>
      <div className="islandScene" ref={panel}>
        <figure>
          {failed ? (
            <p role="alert">โหลดภาพไม่ได้ อ่านเรื่องต่อหรือดูภาพที่ลิงก์ NASA ด้านล่างได้</p>
          ) : (
            <img
              key={step === 0 ? 'coast' : 'ridge'}
              onError={() => setFailed(true)}
              src={step === 0 ? '/images/south-coast.jpg' : '/images/south-ridge.jpg'}
              alt={
                step === 0
                  ? 'ชายฝั่งเว้าเป็นอ่าวหลายแห่งรอบเกาะที่ปกคลุมด้วยน้ำแข็ง'
                  : 'แนวภูเขาและธารน้ำแข็งพาดระหว่างชายฝั่งทั้งสองด้าน'
              }
              width="720"
              height="480"
            />
          )}
          <figcaption>
            {step === 0 ? 'ภาพดาวเทียมจากด้านบน' : 'ภาพดาวเทียมซ้อนบนแบบจำลองภูมิประเทศ'} · 25 ธ.ค. 2018
            <br />
            NASA Earth Observatory · Joshua Stevens / USGS{step !== 0 ? ' / SRTM' : ''}
          </figcaption>
        </figure>
        <div className="islandText">
          <div role="group" aria-label="เลือกช่วงเวลา">
            {chapters.map((chapter, index) => (
              <button key={index} aria-pressed={step === index} onClick={() => pick(index)}>
                {chapter.time}
                <small>{chapter.label}</small>
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h3>{scene.heading}</h3>
            <p>{scene.body}</p>
            <p>{scene.end}</p>
          </div>
          <button className="islandNext" onClick={() => pick((step + 1) % chapters.length)}>
            {scene.next} <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <details className="dailySources">
        <summary>อ่านบันทึกการเดินทางและดูที่มาของภาพ</summary>
        <p>
          เรื่องนี้สรุปจากบันทึกและบทความ ภาพปี 2018 ช่วยให้เห็นภูมิประเทศ ตำแหน่งที่ได้ยินเสียงและแนวเดินข้ามเกาะยังไม่ได้ระบุบนภาพ
          เวลาอ้างตามบันทึกของแช็กเคิลตัน
        </p>
        <a
          href="https://www.gutenberg.org/cache/epub/5199/pg5199-images.html#chap10"
          target="_blank"
          rel="noopener noreferrer"
        >
          แช็กเคิลตันเล่าถึงเสียงหวูด · South บทที่ 10 <ExternalLink size={14} />
        </a>
        {[...readings.a85.references.slice(0, 2), readings.d33c.references[0]].map(([name, url]) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {name} <ExternalLink size={14} />
          </a>
        ))}
      </details>
      <DailyPaths from="south" go={go} />
    </article>
  )
}
