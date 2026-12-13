import { ArrowRight, Compass } from 'lucide-react'
import { paths, detours, destination, isPhoto, type Destination } from './readingLinks'

export type Follow = (to: string, initial?: { dailyBranch: true }) => void

type Props = { from: Destination; go: Follow }
export default function DailyPaths({ from, go }: Props) {
  const choices = isPhoto(from) ? [detours[from]] : paths[from]
  return (
    <section className="dailyPaths" aria-label="เลือกเรื่องต่อไป">
      <h3>
        <Compass size={19} /> {isPhoto(from) ? 'หรือแวะไปอีกทาง' : 'อยากตามเรื่องไหนต่อ?'}
      </h3>
      <div>
        {choices.map(([id, question]) => {
          const { route, place } = destination(id)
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
