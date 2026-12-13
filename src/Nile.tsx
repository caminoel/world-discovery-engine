import { specials } from './readingLinks'
import { useRef, useState } from 'react'
import { ArrowRight, ExternalLink, MapPin } from 'lucide-react'
import DailyPaths, { type Follow } from './DailyPaths'
import { photos, scenes, waterline } from './nileStory'

const references = [
  ['โครงการช่วยโบราณสถานในนูเบีย · UNESCO', 'https://whc.unesco.org/en/activities/172/'],
  ['พื้นที่มรดกโลกอาบูซิมเบลถึงฟีเล · UNESCO', 'https://whc.unesco.org/en/list/88/'],
  ['ขนาดวิหาร การย้าย และโครงสร้างเนิน · Britannica', 'https://www.britannica.com/place/Abu-Simbel'],
  ['เขื่อนอัสวานสูงและการย้ายถิ่น · Britannica', 'https://www.britannica.com/topic/Aswan-High-Dam'],
  [
    'ภาพต้นฉบับ Abou Simbel, Nubia ปี 1857 · The Met',
    'https://www.metmuseum.org/art/collection/search/271099',
  ],
  ...Object.values(photos).map(({ credit, file }) => [
    credit,
    'https://commons.wikimedia.org/wiki/File:' + file,
  ]),
  ['สัญญาอนุญาตภาพด้านหน้า · CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'],
]

function Water({ level, change }: { level: number; change: (n: number) => void }) {
  const { y, description } = waterline(level)
  return (
    <figure className="reservoir">
      <svg
        viewBox="0 0 440 290"
        role="img"
        aria-label={'ผังเปรียบเทียบตำแหน่งวิหารริมฝั่งกับบนเนิน · ' + description}
      >
        <defs>
          <linearGradient id="nileSky" x2="0" y2="1">
            <stop stopColor="#c7dfeb" />
            <stop offset="1" stopColor="#ffedcc" />
          </linearGradient>
          <linearGradient id="nileLake" x2="0" y2="1">
            <stop stopColor="#1c92a8" />
            <stop offset="1" stopColor="#095775" />
          </linearGradient>
          <clipPath id="nileBasin">
            <path d="M126 86 157 135 186 157 204 213 284 213 330 250 440 284V86Z" />
          </clipPath>
          <g id="nileGate" stroke="#704124" strokeWidth="2">
            <path fill="#f5bc75" d="M0 63 7 3H65L72 63Z" />
            <path fill="#9a5f3a" d="M4 0H68V7H4Z" />
            <path fill="#52342b" d="M28 62V30H44V62" />
            {[16, 56].map((x) => (
              <g key={x} transform={'translate(' + x + ',0)'} fill="#ffdc9d">
                <path d="M-6 55V33L-3 26H3L6 33V55Z" />
                <path d="M-7 60V43H7V60Z" />
                <circle cy="21" r="6" />
              </g>
            ))}
          </g>
        </defs>
        <path fill="url(#nileSky)" d="M0 0H440V290H0Z" />
        <circle cx="386" cy="54" r="30" fill="#fff4c2" />
        <path fill="#edc595" d="M0 150 234 144 299 95 319 106 370 88 440 114V290H0Z" />
        <path
          fill="#cc8854"
          d="M0 28 26 43 60 86 126 86 157 135 186 157 204 213 284 213 330 250 440 284V290H0Z"
        />
        <path fill="#a35835" d="M0 111 69 126 100 178 142 203 172 249 280 264 326 290H0Z" />
        <use href="#nileGate" x="42" y="23" />
        <use href="#nileGate" x="200" y="152" />
        <path d="M174 197 130 103" fill="none" stroke="#51362c" strokeWidth="3" strokeDasharray="6 3" />
        <path d="M129 116 130 103 142 110" stroke="#51362c" fill="none" strokeWidth="3" />
        <g clipPath="url(#nileBasin)">
          <rect x="0" y={y} width="440" height={290 - y} fill="url(#nileLake)" opacity=".74" />
          <path
            d={'M290 ' + (y + 8) + 'h38m18 7h58m-82 8h25'}
            fill="none"
            stroke="#b3f1ea"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        <g fill="#17344a" fontWeight="700" fontSize="20">
          <text x="126" y="51">
            จุดใหม่
          </text>
          <text x="126" y="75" fontSize="16">
            สูงขึ้นกว่า 60 เมตร
          </text>
          <rect x="196" y="119" width="80" height="31" rx="7" fill="#fff4d6" />
          <text x="236" y="142" textAnchor="middle">
            จุดเดิม
          </text>
        </g>
      </svg>
      <label>
        ระดับน้ำจำลอง
        <input
          aria-valuetext={description}
          type="range"
          min="0"
          max="100"
          value={level}
          onChange={(e) => change(e.target.valueAsNumber)}
        />
      </label>
      <div>
        <button onClick={() => change(0)}>น้ำต่ำ</button>
        <button onClick={() => change(100)}>น้ำสูง</button>
      </div>
      <output>{description}</output>
      <figcaption>ผังประกอบเพื่อเทียบสองตำแหน่ง ระดับน้ำและระยะในภาพเป็นค่าจำลอง</figcaption>
    </figure>
  )
}

function Photograph({ id }: { id: keyof typeof photos }) {
  const [failed, setFailed] = useState(false)
  const photo = photos[id]
  return (
    <figure>
      {failed ? (
        <p role="alert">ภาพไม่ขึ้น อ่านเรื่องต่อหรือเปิดภาพต้นฉบับจากที่มาด้านล่างได้</p>
      ) : (
        <img onError={() => setFailed(true)} alt={photo.alt} src={'/images/nile-' + id + '.jpg'} />
      )}
      <figcaption>
        <a
          href={'https://commons.wikimedia.org/wiki/File:' + photo.file}
          target="_blank"
          rel="noopener noreferrer"
        >
          {photo.credit} <ExternalLink size={13} />
        </a>
      </figcaption>
    </figure>
  )
}

function savedView() {
  const v = history.state?.nile
  return {
    step: Number.isInteger(v?.step) && scenes[v.step] ? Number(v.step) : 0,
    level: Number.isInteger(v?.level) && v.level >= 0 && v.level <= 100 ? Number(v.level) : 0,
    hill: v?.hill === true,
  }
}

export default function Nile({ go }: { go: Follow }) {
  const [view, setView] = useState(savedView)
  const { step, level, hill } = view
  const scene = scenes[step]
  const panel = useRef<HTMLDivElement>(null)
  function show(update: Partial<typeof view>) {
    const nile = { ...view, ...update }
    setView(nile)
    if (update.step !== undefined)
      requestAnimationFrame(() => {
        if (panel.current && panel.current.getBoundingClientRect().top < 0)
          panel.current.scrollIntoView({ block: 'start' })
      })
  }
  const photo = 'photo' in scene ? (scene.photo === 'front' && hill ? 'hill' : scene.photo) : null
  return (
    <article className="dailyRead nile">
      <div className="dailyKicker">
        <MapPin size={16} />
        อาบูซิมเบล · อียิปต์ · รอตรวจสอบ
      </div>
      <h2>{specials.nile.title}</h2>
      <div className="islandScene" ref={panel}>
        <div className="nileMedia">
          {photo ? (
            <Photograph id={photo} key={photo} />
          ) : (
            <Water level={level} change={(n) => show({ level: n })} />
          )}
          {(photo === 'front' || photo === 'hill') && (
            <button className="flipHill" onClick={() => show({ hill: !hill })}>
              {hill ? 'ดูด้านหน้า' : 'ดูด้านหลัง'}
            </button>
          )}
        </div>
        <div className="islandText">
          <div role="group" aria-label="เลือกตอนของเรื่อง">
            {scenes.map(({ label }, index) => (
              <button key={label} aria-pressed={step === index} onClick={() => show({ step: index })}>
                {label}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h3>{scene.heading}</h3>
            {scene.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <button className="islandNext" onClick={() => show({ step: (step + 1) % scenes.length })}>
            {scene.next}
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <details className="dailySources">
        <summary>ที่มาของภาพและเรื่องราวริมแม่น้ำไนล์</summary>
        <p>
          ผังวางจุดก่อนและหลังการย้ายไว้ด้วยกันเพื่อให้เปรียบเทียบได้ ระดับน้ำจำลองใช้แทนค่าที่วัดจริงไม่ได้
          ภาพถ่ายแต่ละใบต่างมุมและต่างเวลา ตัวเลขความสูงและความลึกอ้างตาม Britannica
        </p>
        <p>ภาพจาก Wikimedia Commons ใช้ไฟล์ย่อโดยคงสัดส่วนเดิม ภาพด้านหน้าโดย youssef_alam เผยแพร่ภายใต้ CC BY 3.0</p>
        {references.map(([name, url]) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {name} <ExternalLink size={14} />
          </a>
        ))}
      </details>
      <DailyPaths
        from="nile"
        go={(to, initial) => {
          history.replaceState({ ...history.state, nile: view }, '')
          go(to, initial)
        }}
      />
    </article>
  )
}
