import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { intake, publicLimits } from './public-trial.mjs'
import { feeds } from './sources.mjs'

function render(report) {
  if (!report) return 'ยังไม่มีชุดคำถาม'
  const { day, seq, tracks, countries, picks } = report
  const lines = [
    '# คำถามจากข้อมูลสาธารณะ · M11',
    '',
    'รอบ ' +
      seq +
      ' · อ่านข้อมูลวันที่ ' +
      day +
      ' (UTC) · ' +
      tracks +
      ' ชุดตำแหน่งภูเขาน้ำแข็ง · ' +
      countries +
      ' ประเทศที่มีค่าครบสามปี',
    '',
    '**รอตรวจทุกเรื่อง** คำถามมาจากการคัดรูปแบบในข้อมูล ยังไม่มีคะแนนหรือการยืนยันจากแหล่งอิสระ ใช้สำรวจเท่านั้น',
    '',
  ]
  for (const [name, ice] of [
    ['ภูเขาน้ำแข็งในแผนที่ต่างวัน', true],
    ['ป่าในภาพรวมของประเทศ', false],
  ]) {
    lines.push('## ' + name, '')
    lines.push(
      ice
        ? 'ตำแหน่งโดยประมาณจาก [NASA EONET · NATICE](' +
            feeds.ice +
            ') เรียงละติจูดก่อนลองจิจูด วันตาม UTC เส้นระหว่างจุดยังยืนยันเส้นทางจริงไม่ได้ ห้ามใช้เพื่อการเดินเรือ'
        : 'สัดส่วนพื้นที่ป่าต่อพื้นที่ดินจาก [FAOSTAT ผ่าน World Bank WDI](' +
            feeds.forest +
            ') · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) เลือกเฉพาะสามปีและปัดค่าที่แสดง ค่าสัดส่วนระดับประเทศระบุที่ตั้งหรือชนิดป่าไม่ได้',
      '',
    )
    const group = picks.filter((p) => p.id.startsWith('EONET_') === ice)
    if (!group.length) lines.push('รอบนี้ไม่มีคำถามใหม่ที่ผ่านเกณฑ์', '')
    for (const p of group)
      lines.push(
        '### ' + p.title,
        '',
        p.lens + ' · [' + p.locator + '](' + p.url + ')',
        '',
        p.observation,
        '',
        '**วิธีตรวจต่อ** ' + p.check,
        '',
      )
  }
  return lines.join('\n').trimEnd()
}

async function run([action, arg, ...rest]) {
  if (
    rest.length ||
    (action === 'rollback' || (action === 'show' && arg !== undefined)
      ? !/^[1-9]\d*$/.test(arg)
      : !['fetch', 'show', 'status'].includes(action) || arg !== undefined)
  )
    throw Error('Invalid action')
  if (action === 'fetch' && process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0') throw Error('TLS required')
  mkdirSync('.m11-trial', { recursive: true, mode: 0o700 })
  const db = new DatabaseSync('.m11-trial/rehearsal.sqlite')
  try {
    const app = intake(db)
    if (action === 'status') return JSON.stringify(app.status())
    if (action === 'rollback') return JSON.stringify(app.rollback(Number(arg)))
    return render(
      action === 'fetch'
        ? await app.collect(publicLimits)
        : app.show(arg === undefined ? undefined : Number(arg)),
    )
  } finally {
    db.close()
  }
}
try {
  console.log(await run(process.argv.slice(2)))
} catch (e) {
  // Do not print upstream text, headers, proxy details or arbitrary input.
  const safe = [
    'Trial stopped',
    'Request limit reached',
    'Latest public batch only',
    'UTC date changed',
    'History changed during collection',
    'Invalid action',
    'Source or record failed validation',
  ]
  console.error(safe.includes(e.message) ? e.message : 'Public trial failed. Check status before retrying.')
  process.exitCode = 1
}
