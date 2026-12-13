import { useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, MapPin, RotateCcw } from 'lucide-react'
import DailyPaths, { type Follow } from './DailyPaths'
import { specials } from './readingLinks'
import { chapters, trip, readFrame } from './lockTrip'

const sources = [
  ['เรือขนปูนในวันเปิดคลอง · การคลองปานามา', 'https://pancanal.com/en/end-of-the-construction/'],
  ['เรือที่ขนวัสดุและการไหลของน้ำ · การคลองปานามา', 'https://pancanal.com/en/design-of-the-locks/'],
  ['ประตูน้ำยกเรือขึ้นสู่ทะเลสาบ · การคลองปานามา', 'https://pancanal.com/en/history-of-the-panama-canal/'],
  ['ลำดับห้องประตูน้ำและทางข้ามสันปันน้ำ · Britannica', 'https://www.britannica.com/topic/Panama-Canal'],
  ['ฝนกับการเดินเรือผ่านคลอง · NASA', 'https://science.nasa.gov/earth/earth-observatory/panama-canal-3257/'],
  [
    'น้ำในฤดูแล้งและน้ำประปา · การคลองปานามา',
    'https://pancanal.com/en/water-the-challenges-that-come-with-the-dry-season/',
  ],
]

export function Steamer() {
  return (
    <g>
      <path d="M-37 -11H38L31 4H-30Z" fill="#18293b" stroke="#faf0d2" strokeWidth="1.7" />
      <path d="M-32 0H33L31 5H-30Z" fill="#bc492c" />
      <path d="M-23 -12V-18H15V-12 M-12 -18V-24H11V-18" fill="#fff7d9" />
      <path d="M-8 -21H8M-19 -15H12" stroke="#284456" strokeDasharray="4 3" strokeWidth="3" />
      <path d="M-7 -24V-36H0V-24" fill="#cc4523" />
      <path d="M-8 -35H1" stroke="#162d3f" strokeWidth="4" />
      <path d="M24 -11V-34M-27 -11V-27" stroke="#172b3e" strokeWidth="2" />
      <path d="M24 -34l-12 4 12 3Z" fill="#e44728" />
    </g>
  )
}

const y = (level: number) => 300 - level * 48
function Canal({ index }: { index: number }) {
  const { place, level, levels, position } = trip[index]
  return (
    <svg
      className="canal"
      viewBox="0 0 840 396"
      role="img"
      aria-label={'ผังด้านข้าง เรืออยู่ที่' + place + ' ระดับ ' + level + ' จาก 3 ขั้น'}
    >
      <defs>
        <linearGradient id="canalSky" x2="0" y2="1">
          <stop stopColor="#8bcac8" />
          <stop offset=".55" stopColor="#ffe0a0" />
          <stop offset="1" stopColor="#eba65f" />
        </linearGradient>
        <linearGradient id="canalWater" x2="0" y2="1">
          <stop stopColor="#39b3be" />
          <stop offset=".45" stopColor="#106486" />
          <stop offset="1" stopColor="#0b3855" />
        </linearGradient>
        <pattern id="canalRipples" width="76" height="29" patternUnits="userSpaceOnUse">
          <path d="M2 8h31m14 12h15" stroke="#a2f5de" strokeWidth="2" opacity=".3" />
        </pattern>
      </defs>
      <rect width="840" height="396" fill="url(#canalSky)" />
      <circle cx="689" cy="96" r="67" fill="#fff4c4" />
      <path
        d="M20 104h210q-5-14-37-13-14-37-53-17-39-27-57 9-43 1-63 21M530 53h106q-12-18-41-12-18-16-43 4Z"
        fill="#fff9dc"
        opacity=".7"
      />
      <path
        d="M504 97q10-14 20 0 11-15 21-2 M548 76q8-12 16-2 8-10 17-1"
        fill="none"
        stroke="#244352"
        strokeWidth="3"
      />
      <path
        d="M0 260L65 206 115 199 192 143 231 157 319 84 345 77 421 112 489 130 558 83 610 132 646 129 698 186 725 178 840 254V396H0Z"
        fill="#769e80"
      />
      <path
        d="M0 243L118 197 149 170 221 190 287 139 325 130 393 151 477 89 537 144 610 155 707 219 753 204 840 250V396H0Z"
        fill="#427d68"
      />
      <path
        d="M0 283L100 242 176 192 197 196 232 170 290 148 352 118 401 144 457 133 515 179 568 164 630 196 721 217 840 288V396H0Z"
        fill="#205754"
      />
      <path d="M0 354H168V306H252V258H420V210H504V258H672V306H756V354H840V396H0Z" fill="#102e3c" />
      {levels.map((h, i) => (
        <g key={i} transform={'translate(' + i * 84 + ' ' + y(h) + ')'} className="lockWater">
          <rect width="84.5" height="240" fill="url(#canalWater)" />
          <rect width="84.5" height="240" fill="url(#canalRipples)" />
          <path d="M0 1H84" stroke="#c0fff3" strokeWidth="4" />
        </g>
      ))}
      {levels.map(
        (h, i) =>
          i > 0 &&
          levels[i - 1] !== h && (
            <g key={i} transform={'translate(' + i * 84 + ' ' + (y(Math.max(h, levels[i - 1])) - 9) + ')'}>
              <path d="M0 0V240" stroke="#163847" strokeWidth="10" />
              <path d="M0 0V240" stroke="#f5af65" strokeWidth="4" />
            </g>
          ),
      )}
      <g className="canalShip" transform={'translate(' + (position * 84 + 42) + ' ' + y(level) + ')'}>
        <circle cy="-14" r="38" fill="#fff7bf" opacity=".54" />
        <path d="M-10 -64H10L0 -51Z" fill="#fff1b3" stroke="#153e4c" strokeWidth="2" />
        <Steamer />
      </g>
      <g fontSize="29" fontWeight="650" textAnchor="middle">
        <text x="390" y="47" fill="#123746">
          ทะเลสาบกาตูน · ราว 26 ม.
        </text>
        <path d="M390 58v46" stroke="#224757" strokeDasharray="4 5" strokeWidth="3" />
        <path d="M0 344H840V396H0Z" fill="#082d41" />
        <text x="126" y="380" fill="#fff8df">
          แอตแลนติก
        </text>
        <text x="420" y="380" fill="#9ddbd8">
          ขึ้น 3 ขั้น · ลง 3 ขั้น
        </text>
        <text x="720" y="380" fill="#fff8df">
          แปซิฟิก
        </text>
      </g>
    </svg>
  )
}

function account(i: number) {
  if (i === 0)
    return [
      'เรือขนปูนได้เปิดคลอง',
      '15 สิงหาคม 1914 เรืออันคอนที่เคยขนปูนมาสร้างคลองได้แล่นผ่านในพิธีเปิด ลองพาเรือจำลองตามทางจากฝั่งแอตแลนติก แล้วดูว่ามันข้ามแนวเขาได้อย่างไร',
    ]
  if (i === 1)
    return [
      'ปิดประตูแล้วปล่อยน้ำเข้า',
      'เรือลอยอยู่ในห้องที่มีประตูทั้งสองด้าน น้ำจากที่สูงไหลเข้าทางช่องใต้ท้องเรือ ลองเติมน้ำแล้วดูว่าอะไรยกเรือขึ้น',
    ]
  if (i === 4)
    return [
      'เหลืออีกหนึ่งขั้น',
      'ลองดูทางซ้าย ตอนนี้พื้นน้ำที่เรือเคยลอยอยู่ต่ำกว่าท้องเรือไปสองขั้นแล้ว ทางขวายังมีอีกห้องกั้นเรือจากทะเลสาบ',
    ]
  if (i === 5)
    return [
      'ใต้ท้องเรือมีช่องน้ำถึงร้อยช่อง',
      'พื้นห้องประตูน้ำแบบดั้งเดิมมีช่องน้ำกระจายอยู่ 100 ช่อง ช่วยให้น้ำไหลเข้าหลายจุดพร้อมกัน ลองยกเรือขึ้นขั้นสุดท้าย',
    ]
  if (i < 4)
    return i % 2 === 0
      ? [
          'ระดับน้ำเท่ากันแล้ว',
          'ตอนนี้เรือลอยสูงเท่าผิวน้ำในห้องถัดไป ประตูเปิดให้เรือแล่นต่อได้ ลองสังเกตว่าเรือขยับไปข้างหน้าโดยยังอยู่ที่ความสูงเดิม',
        ]
      : [
          'เรืออยู่กับที่ แต่น้ำกำลังจะขึ้น',
          'น้ำไหลลงจากที่สูงด้วยแรงโน้มถ่วง เมื่อประตูปิดแล้ว ระดับน้ำในห้องนี้จะค่อย ๆ สูงขึ้นพร้อมกับเรือ',
        ]
  if (i === 6)
    return [
      'สูงถึงระดับทะเลสาบแล้ว',
      'เพียงสามขั้น เรือก็ขึ้นมาสูงกว่าระดับทะเลราว 26 เมตร ข้างหน้าคือทะเลสาบที่เกิดจากการสร้างเขื่อนกั้นแม่น้ำชาเกรส',
    ]
  if (i === 7)
    return [
      'กลางคลองกลับเป็นทะเลสาบ',
      'แทนที่จะขุดทางลึกถึงระดับทะเลตลอดแนว คนสร้างคลองยกเรือขึ้นมาลอยบนทะเลสาบ แล้วขุดช่องผ่านสันปันน้ำตรงคูเลบรา',
    ]
  if (i === 8)
    return [
      'ถึงเวลาลงเขา',
      'ประตูน้ำเปโดร มิเกลอยู่ถัดจากช่องเขา ลองปล่อยน้ำออกจากห้อง เรือจะลดระดับลงจนเสมอกับทะเลสาบอีกแห่ง',
    ]
  if (i === 10)
    return [
      'ทะเลสาบสั้น ๆ คั่นกลาง',
      'จากเปโดร มิเกล เรือแล่นผ่านทะเลสาบนี้เพียงราว 2 กิโลเมตร ก็ถึงประตูน้ำชุดสุดท้ายที่มิราฟลอเรส',
    ]
  if (i === 9)
    return [
      'ยังเหลือทะเลสาบอีกแห่ง',
      'เรือผ่านประตูน้ำขาลงมาแล้วหนึ่งขั้น ตรงหน้าเป็นทะเลสาบมิราฟลอเรส จากที่นี่ต้องลงอีกสองขั้นจึงจะถึงฝั่งแปซิฟิก',
    ]
  if (i === 12)
    return [
      'ฝั่งเดียวกัน คนละระดับ',
      'มองกลับไปทางซ้าย เหนือผิวน้ำที่เราลอยอยู่ยังเห็นทะเลสาบกาตูน อีกแค่ห้องเดียวเราก็จะลงถึงทะเล',
    ]
  if (i === 13)
    return [
      'ขั้นสุดท้ายสูงเท่ากันทุกครั้งไหม?',
      'ระดับทะเลฝั่งแปซิฟิกเปลี่ยนตามน้ำขึ้นน้ำลง ระยะที่ต้องลดเรือลงจริงจึงเปลี่ยนได้ แม้ในผังนี้จะวาดทุกขั้นเท่ากัน',
    ]
  if (i === 11)
    return [
      'น้ำที่ยกเรือมาจากไหน?',
      'แม้ทะเลจะอยู่ใกล้ น้ำที่ใช้ยกเรือมาจากทะเลสาบด้านบน ฝนที่ตกในลุ่มน้ำจึงช่วยพาเรือจากมหาสมุทรหนึ่งไปอีกมหาสมุทรหนึ่ง',
    ]
  if (i === 14) return ['กลับมาเสมอทะเล', 'เรือกลับมาอยู่ที่ระดับทะเลอีกครั้ง คราวนี้อีกด้านของประตูคือมหาสมุทรแปซิฟิก']
  return [
    'ถ้าฝนทิ้งช่วง ใครต้องแบ่งน้ำกับเรือ?',
    'น้ำที่เก็บในฤดูฝนยังต้องส่งไปผลิตน้ำประปาในฤดูแล้งด้วย ลองย้อนกลับไปดูที่ทะเลสาบ ทุกครั้งที่เราใช้บันไดน้ำ เรากำลังใช้น้ำจากแหล่งเดียวกับผู้คนบนฝั่ง',
  ]
}

export default function Locks({ go }: { go: Follow }) {
  const [{ index, scene }, setView] = useState(() => ({
    index: readFrame(history.state?.lockStep),
    scene: 0,
  }))
  // A chapter jump cuts to a new scene so the ship never slides diagonally through several gates.
  function setIndex(to: number) {
    setView((previous) => ({
      index: to,
      scene: Math.abs(to - previous.index) > 1 ? previous.scene + 1 : previous.scene,
    }))
  }
  const { next, place, level } = trip[index]
  const [title, story] = account(index)
  const status = level === 0 ? 'ระดับทะเล' : level === 3 ? 'สูงราว 26 ม.' : 'ระดับที่ ' + level + ' จาก 3'
  return (
    <article className="dailyRead locks">
      <div className="dailyKicker">
        <MapPin size={16} />
        {specials.locks.place} · รอตรวจสอบ
      </div>
      <h2>{specials.locks.title}</h2>
      <div className="canalBoard">
        <div className="canalScene">
          <div className="canalStatus" aria-live="polite">
            <b>{place}</b>
            <span>{status}</span>
          </div>
          <Canal key={scene} index={index} />
          <div className="canalTools">
            <div className="canalActions">
              <button aria-label="ถอยหนึ่งจังหวะ" disabled={index === 0} onClick={() => setIndex(index - 1)}>
                <ArrowLeft size={19} />
              </button>
              <button className="lockNext" onClick={() => setIndex(next ? index + 1 : 0)}>
                {next ? (
                  <>
                    {next}
                    <ArrowRight size={18} />
                  </>
                ) : (
                  <>
                    <RotateCcw size={17} />
                    เริ่มใหม่
                  </>
                )}
              </button>
            </div>
            <input
              type="range"
              aria-label="เลื่อนดูการข้ามคลอง"
              min={0}
              max={trip.length - 1}
              value={index}
              aria-valuetext={place + ' · ' + status}
              onChange={(e) => setIndex(e.target.valueAsNumber)}
            />
            <div className="lockStops" role="group" aria-label="เลือกช่วงการเดินเรือ">
              {chapters.map(({ index: start, label }, i) => (
                <button
                  key={start}
                  aria-pressed={index >= start && index < (chapters[i + 1]?.index ?? trip.length)}
                  onClick={() => setIndex(start)}
                >
                  {label}
                </button>
              ))}
            </div>
            <small>ผังจำลองด้านข้าง · ย่อระยะทางและความสูงเพื่อให้เห็นแต่ละขั้น</small>
          </div>
        </div>
        <div className="canalAccount" aria-live="polite" aria-atomic="true">
          <div>ปานามา · เส้นทางประตูน้ำดั้งเดิม</div>
          <h3>{title}</h3>
          <p>{story}</p>
        </div>
      </div>
      <details className="dailySources">
        <summary>ก่อนพิธีเปิด มีเรือลำไหนผ่านคลองมาแล้วบ้าง?</summary>
        <p>
          เรือเครนเก่าของฝรั่งเศสชื่อ Alexandre La Valley เดินทางผ่านคลองครบเส้นทางในเดือนมกราคม 1914
          ก่อนที่เรืออันคอนจะแล่นผ่านในพิธีเปิดอย่างเป็นทางการเดือนสิงหาคม จอร์จ เกอธัลส์ติดตามเรือในวันเปิดคลองจากบนฝั่งโดยรถไฟ
        </p>
        <p>
          ผังแสดงหลักการของเส้นทางดั้งเดิม เรือเป็นภาพสมมติ ระดับแต่ละขั้นวาดให้เท่ากันเพื่ออ่านง่าย
          สภาพจริงขึ้นกับระดับน้ำทะเลและทะเลสาบ ภาพย่อการทำงานของประตูและทางน้ำ ใช้เพื่อเรียนรู้เท่านั้น
        </p>
        {sources.map(([name, url]) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {name} <ExternalLink size={14} />
          </a>
        ))}
      </details>
      <DailyPaths
        from="locks"
        go={(to, initial) => {
          history.replaceState({ ...history.state, lockStep: index }, '')
          go(to, initial)
        }}
      />
    </article>
  )
}
