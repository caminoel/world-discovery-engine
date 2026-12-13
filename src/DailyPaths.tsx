import { ArrowRight, Compass } from 'lucide-react'
import { paths, detours } from './readingLinks'
import { readings } from './dailyStories'
import { stories } from './orbit'

export type Follow = (to: string, initial?: { dailyBranch: true }) => void

type Props = { from: keyof typeof paths | keyof typeof detours; go: Follow }
function isPhoto(key: Props['from']): key is keyof typeof detours {
  return Object.hasOwn(detours, key)
}

export default function DailyPaths({ from, go }: Props) {
  const choices = isPhoto(from) ? [detours[from]] : paths[from]
  return (
    <section className="dailyPaths" aria-label="เลือกเรื่องต่อไป">
      <h3>
        <Compass size={19} /> {isPhoto(from) ? 'หรือแวะไปอีกทาง' : 'อยากตามเรื่องไหนต่อ?'}
      </h3>
      <div>
        {choices.map(([id, question]) => {
          const sky = stories.find((s) => s.id === id)
          const route = id === 'south' ? 'daily/south' : sky ? 'daily/sky/' + id : 'daily/all/' + id
          const place =
            id === 'south' ? 'เกาะเซาท์จอร์เจีย · สองยุค' : isPhoto(id) ? sky!.place : readings[id].place
          return (
            <button
              key={id}
              onClick={() => {
                if (isPhoto(from)) history.replaceState({ ...history.state, dailyReveal: true }, '')
                go(route, { dailyBranch: true })
              }}
            >
              <span>
                <small>{place}</small>
                {question}
              </span>
              <ArrowRight size={19} />
            </button>
          )
        })}
      </div>
    </section>
  )
}
