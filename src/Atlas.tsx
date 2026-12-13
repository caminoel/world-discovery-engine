import {
  Coins,
  Bird,
  Waves,
  Anchor,
  Flower,
  Ship,
  Mountain,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Info,
} from 'lucide-react'
import { type ReactNode } from 'react'
import { leads, type Lead } from './catalog'

export const imageDescription: Record<string, string> = {
  'tambora.jpg': 'ภาพปากปล่องตัมโบราจากสถานีอวกาศ',
  'peaks.jpg': 'แสงสีชมพูบนแนวยอดเขาตอร์เรสเดลไปเน',
  'lake.jpg': 'ทะเลสาบสีฟ้าอ่อนเบื้องหน้าแนวเขาที่มีหิมะ',
  'sunset.jpg': 'ดวงอาทิตย์ลับฟ้าระหว่างต้นเบาบับ',
  'avenue.jpg': 'ทางเดินระหว่างต้นเบาบับที่มาดากัสการ์',
  'crater.jpg': 'แนวปากปล่องตัมโบราท่ามกลางเมฆ',
  'indian-ocean.webp': 'แผนที่มหาสมุทรอินเดีย',
}

const credits = [
  ['Mount Tambora Volcano, Sumbawa Island, Indonesia', 'NASA Expedition 20', 'Public domain', ''],
  ['Cuernos del Paine in Torres del Paine National Park', 'Pedro Szekely', 'CC BY-SA 2.0', 'by-sa/2.0'],
  ['Avenue of the Baobabs at Sunset', 'Gavinevans', 'CC BY-SA 3.0', 'by-sa/3.0'],
  ['Patagonia-62 (26027075260)', 'Ajay Suresh', 'CC BY 2.0', 'by/2.0'],
  [
    'Caldera Mt Tambora Sumbawa Indonesia',
    'Jialiang Gao (peace-on-earth.org)',
    'CC BY-SA 3.0',
    'by-sa/3.0',
  ],
  ['Walking the Avenue of the Baobabs', 'Gavinevans', 'CC BY-SA 3.0', 'by-sa/3.0'],
]
export function Credits() {
  return (
    <section className="credits">
      <h3>แผนที่และภาพถ่าย</h3>
      <p>
        <a
          href="https://www.naturalearthdata.com/downloads/10m-raster-data/10m-natural-earth-1/"
          target="_blank"
          rel="noreferrer"
        >
          Natural Earth I · 1:10m
        </a>{' '}
        · Public domain
        <br />
        ภูมิประเทศและความลึกมหาสมุทร ฉายแผนที่แบบทรงกระบอกระยะเท่ากัน ตัดขอบและปรับสีเฉพาะภาพฐาน เส้นประแสดงคำถามวิจัย
        ยังไม่ยืนยันเส้นทางการเดินทาง
      </p>
      <p>ภาพจาก Wikimedia Commons แสดงบางส่วนตามขนาดจอ สิทธิ์เป็นไปตามสัญญาอนุญาตของแต่ละภาพ</p>
      {credits.map(([title, author, license, path]) => (
        <p key={title}>
          <a
            href={'https://commons.wikimedia.org/wiki/File:' + title.replaceAll(' ', '_') + '.jpg'}
            target="_blank"
            rel="noreferrer"
          >
            {title}
          </a>
          <br />
          {author} ·{' '}
          {path ? (
            <a href={'https://creativecommons.org/licenses/' + path + '/'} target="_blank" rel="noreferrer">
              {license}
            </a>
          ) : (
            license
          )}
        </p>
      ))}
    </section>
  )
}

function MapOverlay() {
  return (
    <svg className="overlay" viewBox="0 0 1820 660" aria-hidden="true">
      <defs>
        <pattern id="graticule" width="100" height="100" x="30" y="60" patternUnits="userSpaceOnUse">
          <path d="M100 0H0V100" stroke="white" opacity=".23" fill="none" strokeWidth="1.6" />
        </pattern>
      </defs>
      <rect width="1820" height="660" fill="url(#graticule)" />
      <g fill="#fff3d6" fontFamily="Georgia, serif" className="atlas-labels">
        <text
          x="1200"
          y="508"
          textAnchor="middle"
          fontSize="22"
          letterSpacing="8"
          fontStyle="italic"
          opacity=".78"
        >
          INDIAN OCEAN
        </text>
        <text x="1545" y="203" fontSize="32" letterSpacing="1">
          Borneo
        </text>
        <text x="903" y="537" fontSize="32" textAnchor="middle" letterSpacing="1">
          Madagascar
        </text>
      </g>
      <path
        d="M900 446 Q1160 40 1570 250"
        fill="none"
        stroke="#ffbf55"
        strokeWidth="3.3"
        strokeDasharray="10 10"
      />
      {[
        [900, 446],
        [1570, 250],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="32" fill="#ffad27" fillOpacity=".28" stroke="#ffbf55" strokeWidth="2" />
          <circle r="17" fill="#ffac28" stroke="#fff4d8" strokeWidth="4" />
        </g>
      ))}
      <g transform="translate(1722 96)" fill="#ffe9bb">
        <text y="-52" fontFamily="serif" fontSize="20" textAnchor="middle">
          N
        </text>
        <circle r="35" stroke="currentColor" fill="none" opacity=".7" />
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 -49 L8 0H0Z M0 -27L21 -21L0 0Z" opacity=".5" />
            <path d="M0 -49 L-8 0H0Z" />
          </g>
        ))}
      </g>
    </svg>
  )
}
export function Illustration({ item }: { item: Lead }) {
  if (!item.image) {
    const icons: Record<string, typeof Coins> = {
      mint: Coins,
      birdsong: Bird,
      waterline: Waves,
      harbour: Anchor,
      tile: Flower,
      crossing: Ship,
      window: Mountain,
      silver: Coins,
      species: Bird,
      shore: Waves,
      ports: Anchor,
      motif: Flower,
      detour: Ship,
      passes: Mountain,
    }
    const Icon = icons[item.id] ?? Compass
    return (
      <div aria-hidden="true" className={'illustrated ' + item.id}>
        <Icon strokeWidth={1.1} />
        <span>{item.place}</span>
      </div>
    )
  }
  const map = item.id === 'language'
  return (
    <div className={map ? 'map artwork' : 'artwork'}>
      <img
        src={'/images/' + item.image}
        alt={
          map
            ? 'แผนที่มหาสมุทรอินเดีย เส้นประเชื่อมมาดากัสการ์และบอร์เนียวเป็นคำถามที่ยังไม่ยืนยัน'
            : imageDescription[item.image]
        }
      />
      {map && <MapOverlay />}
    </div>
  )
}

const features = [
  ['ภาษาบนเกาะมาดากัสการ์', 'เกี่ยวข้องกับบอร์เนียว', 'ได้อย่างไร?'],
  ['ภูเขาไฟตัมโบราจะเปลี่ยน', 'ฤดูร้อนในอีกซีกโลก', 'ได้อย่างไร?'],
  ['ต้องไปปาตาโกเนียช่วงไหน', 'ถึงจะเห็นแสงแรก', 'แตะยอดเขา?'],
]
export function Spotlight({
  index,
  setIndex,
  open,
  save,
  info,
}: {
  index: number
  setIndex: (i: number) => void
  open: (item: Lead) => void
  save: (item: Lead) => ReactNode
  info: () => void
}) {
  const item = leads[index]
  return (
    <section className="spotlight" aria-label="เรื่องเด่น">
      <Illustration item={item} />
      <div className="spotContent">
        <div className="eyebrow flex items-center gap-2">
          <Compass size={18} /> Featured Discovery
        </div>
        <h2 aria-live="polite">
          {features[index].map((line) => (
            <span className="block" key={line}>
              {line}
            </span>
          ))}
        </h2>
        <div className="flex gap-3 items-center">
          <button className="primary" onClick={() => open(item)}>
            เริ่มสำรวจ <ArrowRight size={19} />
          </button>
          {save(item)}
        </div>
      </div>
      <button className="caption" onClick={info}>
        <Info size={14} />
        {index === 0 ? 'เส้นเชื่อมยังไม่ยืนยัน' : 'ข้อมูลสาธิต · ยังไม่ยืนยัน'}
      </button>
      <div className="slider flex gap-2 items-center">
        <span className="mr-2">
          0{index + 1} <span className="opacity-70">/ 03</span>
        </span>
        <button aria-label="เรื่องเด่นก่อนหน้า" onClick={() => setIndex((index + 2) % 3)}>
          <ChevronLeft />
        </button>
        <button aria-label="เรื่องเด่นถัดไป" onClick={() => setIndex((index + 1) % 3)}>
          <ChevronRight />
        </button>
      </div>
    </section>
  )
}
