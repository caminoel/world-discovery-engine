import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronRight, ExternalLink, Focus, Orbit, RotateCcw } from 'lucide-react'
import { clocks, stories, type Story } from './orbit'
import DailyPaths, { type Follow } from './DailyPaths'
import './orbit.css'

const picture = (name: string) => '/images/orbit-' + name + '.jpg'

function Gulf() {
  const [spot, setSpot] = useState(0)
  const labels = ['ภาพเต็ม', 'จุดสีเขียว', 'กรุงเทพฯ']
  return (
    <>
      <button
        className="skyZoom"
        aria-label={spot ? 'กลับไปดูภาพเต็ม' : 'ซูมจุดสีเขียว'}
        onClick={() => setSpot(spot ? 0 : 1)}
      >
        <svg
          viewBox={['0 0 1440 960', '42 647 294 196', '565 180 498 332'][spot]}
          role="img"
          aria-label={'อ่าวไทยยามค่ำคืน · ' + labels[spot]}
        >
          <image width="1440" height="960" href={picture('city')} />
          {!spot && (
            <g fill="none" stroke="#ffce74" strokeWidth="5">
              <circle cx="173" cy="750" r="75" />
              <path d="M237 708L310 638H477" />
              <text x="318" y="620" fill="#ffe5ad" stroke="none" fontSize="37">
                ลองซูม
              </text>
            </g>
          )}
        </svg>
      </button>
      <div className="skyControls">
        {labels.map((l, i) => (
          <button key={l} aria-pressed={spot === i} onClick={() => setSpot(i)}>
            {i === 1 && <Focus size={16} />}
            {l}
          </button>
        ))}
      </div>
    </>
  )
}

function Wipe({ aral, revealed }: { aral: boolean; revealed: boolean }) {
  const [position, setPosition] = useState(50)
  const [later, setLater] = useState(false)
  const imageHeight = aral ? 720 : 600
  const x = position * 7.2
  const first = aral ? '2000' : '2015',
    last = aral ? (later ? '2018' : '2014') : '2020'
  return (
    <>
      <div className="skyWipe">
        <svg
          viewBox={'0 0 720 ' + imageHeight}
          role="img"
          aria-label={(aral ? 'ทะเลอารัล' : 'แม่น้ำโขง') + ' เทียบปี ' + first + ' กับ ' + last}
        >
          <defs>
            <clipPath id="skyCut">
              <rect width={x} height={imageHeight} />
            </clipPath>
          </defs>
          <image width="720" height={imageHeight} href={picture(aral ? (later ? 'wet' : 'dry') : 'blue')} />
          <image
            clipPath="url(#skyCut)"
            width="720"
            height={imageHeight}
            href={picture(aral ? 'old' : 'brown')}
          />
          <path d={'M' + x + ' 0v' + imageHeight} stroke="white" strokeWidth="3" />
          <g transform={'translate(' + x + ' ' + imageHeight / 2 + ')'}>
            <circle r="26" fill="#ffcd77" />
            <path d="m-7 -8 -9 8 9 8M7 -8l9 8 -9 8" fill="none" stroke="#122e3d" strokeWidth="4" />
          </g>
        </svg>
        <input
          type="range"
          aria-label="เลื่อนเส้นแบ่งภาพสองปี"
          min="0"
          max="100"
          value={position}
          aria-valuetext={'ภาพปี ' + first + ' กว้าง ' + position + '% ของกรอบ'}
          onChange={(e) => setPosition(Number(e.target.value))}
        />
      </div>
      <div className="skyControls">
        <button aria-pressed={position === 100} onClick={() => setPosition(100)}>
          {first}
        </button>
        <button aria-pressed={position === 50} onClick={() => setPosition(50)}>
          เลื่อนเทียบ
        </button>
        <button
          aria-pressed={position === 0 && !later}
          onClick={() => {
            setLater(false)
            setPosition(0)
          }}
        >
          {aral ? '2014' : last}
        </button>
        {aral && revealed && (
          <button
            aria-pressed={position === 0 && later}
            onClick={() => {
              setLater(true)
              setPosition(0)
            }}
          >
            2018
          </button>
        )}
      </div>
      <small className="skyLegend" aria-live="polite">
        {position > 0 && 'ซ้าย ' + first}
        {position > 0 && position < 100 && ' · '}
        {position < 100 && 'ขวา ' + last}
      </small>
    </>
  )
}

function Islands({ revealed }: { revealed: boolean }) {
  const [hour, setHour] = useState(1)
  const { alaska, russia } = clocks(hour)
  return (
    <>
      <img src={picture('twins')} alt="บิ๊กไดโอมีดทางซ้าย ลิตเทิลไดโอมีดทางขวา มีทะเลคั่น 3.8 กม." />
      <div className="skyTime" aria-live="polite">
        <b>
          รัสเซีย <span>{revealed ? russia.day + ' ม.ค. · ' + russia.time : '? ม.ค. · ??:??'}</span>
        </b>
        <b>
          อะแลสกา <span>1 ม.ค. · {alaska.time}</span>
        </b>
      </div>
      {revealed && (
        <label className="skyClock">
          เลื่อนเวลาฝั่งอะแลสกา · 1 ม.ค. 2026
          <input
            type="range"
            min="0"
            max="23"
            value={hour}
            onChange={(e) => setHour(Number(e.target.value))}
            aria-valuetext={alaska.time}
          />
        </label>
      )}
    </>
  )
}

function Panama({ revealed }: { revealed: boolean }) {
  const [photo, setPhoto] = useState(false)
  return (
    <>
      {revealed && !photo ? (
        <svg viewBox="0 0 540 396" role="img" aria-label="ผังทิศทางปากคลอง ฝั่งบัลบัวอยู่ทางตะวันออกเฉียงใต้ของโกลอน">
          <rect width="540" height="396" fill="#12384c" />
          <g fill="#e4f7ee" fontSize="22">
            <path stroke="#91bbbd" strokeDasharray="6 7" d="M130 83V312H394" fill="none" />
            <path d="M130 83L394 312m-36 -1 36 1 -5 -36" stroke="#ffca6f" strokeWidth="5" fill="none" />
            <circle cx="130" cy="83" r="9" fill="#ffca6f" />
            <text x="130" y="54" textAnchor="middle">
              โกลอน · แคริบเบียน
            </text>
            <text x="394" y="355" textAnchor="middle">
              บัลบัว · แปซิฟิก
            </text>
            <text x="149" y="294">
              ตะวันออก ≈ 40 กม.
            </text>
            <text x="446" y="60" textAnchor="middle">
              เหนือ
            </text>
            <path stroke="white" strokeWidth="3" fill="none" d="M446 144V79l-12 15m12 -15 12 15" />
          </g>
        </svg>
      ) : (
        <img src={picture('locks')} alt="คลองปานามาและทะเลสาบกาตูนคั่นระหว่างสองฝั่งทะเล" />
      )}
      {revealed && (
        <div className="skyControls">
          <button aria-pressed={!photo} onClick={() => setPhoto(false)}>
            ผังทิศทาง
          </button>
          <button aria-pressed={photo} onClick={() => setPhoto(true)}>
            ภาพจากอวกาศ
          </button>
        </div>
      )}
      <small className="skyLegend">
        {revealed && !photo
          ? 'ผังโดยสังเขป · เส้นลูกศรแสดงทิศระหว่างปลายคลองเท่านั้น'
          : 'ลองหาแนวป่าสีเข้มที่พาดผ่านคอคอด'}
      </small>
    </>
  )
}

type Props = { story: Story; go: Follow }
export default function OrbitReader({ story: s, go }: Props) {
  const [choice, setChoice] = useState<number | null>(() =>
    history.state?.dailyReveal === true ? -1 : null,
  )
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const shown = choice !== null
  const heading = useRef<HTMLHeadingElement>(null)
  function choose(index: number | null) {
    if (history.state?.dailyReveal) history.replaceState({ ...history.state, dailyReveal: false }, '')
    if (index === null) {
      setAttempt((a) => a + 1)
      setFailed(false)
    }
    setChoice(index)
  }
  useLayoutEffect(() => {
    if (attempt === 0 && (choice === null || history.state?.dailyReveal)) return
    heading.current?.focus({ preventScroll: true })
    const stage = heading.current?.closest('article')
    if (stage && stage.getBoundingClientRect().top < -10) stage.scrollIntoView({ block: 'start' })
  }, [attempt, choice])
  const next = stories.find((n) => n.id === s.next)!
  return (
    <section className="sky" aria-label="โลกจากวงโคจร">
      <div className="skyHead">
        <h2>
          <Orbit size={22} />
          โลกจากวงโคจร
        </h2>
        <span>
          0{stories.indexOf(s) + 1} / 0{stories.length}
        </span>
      </div>
      <article className="skyStage">
        <div className="skyMedia" key={attempt} onErrorCapture={() => setFailed(true)}>
          {failed ? (
            <p role="alert">ภาพไม่ครบ โปรดดูภาพจากลิงก์ต้นทางด้านล่างก่อนเปรียบเทียบ</p>
          ) : s.id === 'gulf' ? (
            <Gulf />
          ) : s.id === 'islands' ? (
            <Islands revealed={shown} />
          ) : s.id === 'panama' ? (
            <Panama revealed={shown} />
          ) : (
            <Wipe aral={s.id === 'aral'} revealed={shown} />
          )}
          <div className="skyCredit">{s.credit}</div>
        </div>
        <div className="skyText">
          <div className="skyPlace">
            {s.place} <span>· รอตรวจอิสระ</span>
          </div>
          <h3 tabIndex={-1} ref={heading}>
            {shown ? s.reveal : s.title}
          </h3>
          {!shown ? (
            <>
              <p>{s.prompt}</p>
              <div className="skyChoices">
                {s.choices.map((c, i) => (
                  <button key={c} onClick={() => choose(i)}>
                    {c}
                    <ChevronRight size={17} />
                  </button>
                ))}
              </div>
              <button className="skySkip" onClick={() => choose(-1)}>
                ข้ามไปดูคำอธิบาย <ArrowRight size={15} />
              </button>
            </>
          ) : (
            <>
              <div className="skyAnswer">
                {choice === s.answer
                  ? 'ตรงกับข้อมูลต้นทาง'
                  : choice === -1
                    ? 'ข้อมูลต้นทาง'
                    : 'คุณเลือก “' + s.choices[choice] + '” แต่ข้อมูลชี้ไปที่'}{' '}
                “{s.choices[s.answer]}”
              </div>
              <p>{s.story}</p>
              {s.id === 'aral' && <p className="skyHint">กด 2018 ใต้ภาพ แล้วสลับกับ 2014</p>}
              <button className="skyNext" onClick={() => go('daily/sky/' + next.id)}>
                <span>
                  <small>สำรวจต่อ · {next.place}</small>
                  {s.bridge}
                </span>
                <ArrowRight size={19} />
              </button>
              <button className="skySkip" onClick={() => choose(null)}>
                <RotateCcw size={15} /> ดูคำถามอีกครั้ง
              </button>
            </>
          )}
        </div>
      </article>
      {shown && <DailyPaths from={s.id} go={go} />}
      <details className="skyEvidence">
        <summary>ตรวจที่มาและสิ่งที่ภาพยังบอกไม่ได้</summary>
        <p>{s.limit}</p>
        <p>
          <b>ลองตามต่อ</b> · {s.check}
        </p>
        {s.sources.map(([name, url]) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {name} <ExternalLink size={14} />
          </a>
        ))}
      </details>
      <div className="skyRail" role="group" aria-label="เลือกภาพจากอวกาศ">
        {stories.map((t) => (
          <button
            key={t.id}
            aria-pressed={s.id === t.id}
            onClick={() => t.id !== s.id && go('daily/sky/' + t.id)}
          >
            <img
              src={picture(t.cover)}
              alt=""
              onError={() => {
                if (s.id === t.id) setFailed(true)
              }}
            />
            <span>
              <small>{t.place}</small>
              {t.tag}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
