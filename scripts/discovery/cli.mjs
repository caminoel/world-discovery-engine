import { existsSync, mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { days, engines, limits, trial } from './trial.mjs'

function describe({ day, picks, held }) {
  const lines = ['วันจำลองที่ ' + day + ' · คำถามสาธิตสำหรับวิจัยเท่านั้น · ยังไม่ยืนยัน']
  for (const p of picks) {
    const reason = p.lens === 'Curiosity' ? p.reasons.connection : p.reasons.experientialUniqueness
    lines.push(
      '',
      p.lens + ' · อันดับ ' + p.rank + ' · ' + p.score + '/100 · ' + p.id,
      p.title,
      'จุดที่น่าสนใจ · ' + reason,
      'วิธีตรวจ · ' + p.check,
      'ข้อจำกัด · ' + p.blocks.join(' · '),
    )
    if (p.field) lines.push('ก่อนเดินทาง · ' + p.field.access)
    if (p.deferredSamePlace) lines.push('เลื่อนหัวข้อที่ซ้ำสถานที่กับอีกมุมมองไปพิจารณาครั้งหน้า')
  }
  for (const lens of held) lines.push(lens + ' · งดเสนอ เพราะไม่มีคำถามใหม่ที่มีคะแนน')
  return lines.join('\n')
}

function compare(command) {
  const baseline = engines.map((e) => e.baseline.results[0])
  const rows = Array.from({ length: days }, (_, i) => command('run', i + 1, limits))
  const picks = rows.flatMap((r) => r.picks)
  const distinct = (items) => new Set(items.map((p) => p.id)).size
  const lines = [
    '# คำถามประจำวัน · ทดลอง M11',
    '',
    'คำถามสาธิตที่ยังไม่ยืนยัน ใช้เพื่อเลือกประเด็นวิจัยเท่านั้น ไม่มีการตั้งเวลาหรือส่งงานออก',
    '',
    '| วันจำลอง | Curiosity | Experience |',
    '| ---: | --- | --- |',
  ]
  for (const row of rows) {
    const cells = engines.map(({ lens }) => {
      const p = row.picks.find((item) => item.lens === lens)
      return p ? p.title.replaceAll('|', '\\|') + ' (' + p.score + '/100)' : 'งดเสนอ'
    })
    lines.push('| ' + [row.day, ...cells].join(' | ') + ' |')
  }
  lines.push(
    '',
    'คะแนนจัดลำดับความน่าสนใจแยกตามมุมมอง ความถูกต้องและความเป็นไปได้ในการเดินทางยังต้องตรวจเพิ่ม',
    '',
    '- หากเลือกอันดับหนึ่งของแต่ละมุมมองทุกวัน จะมี ' +
      baseline.length * days +
      ' รายการ จาก ' +
      distinct(baseline) +
      ' คำถาม',
    '- เมื่อคัดเรื่องซ้ำออก มี ' +
      picks.length +
      ' รายการ จาก ' +
      distinct(picks) +
      ' คำถาม และงดเสนอทั้งสองมุมมอง ' +
      rows.filter((r) => !r.picks.length).length +
      ' วัน',
    '- จำนวนครั้งที่เลื่อนเรื่องสถานที่เดียวกันไปพิจารณาวันถัดไป ' + picks.filter((p) => p.deferredSamePlace).length,
    '',
    '[วิธีทดลองและข้อจำกัด](M11-TRIAL.md)',
  )
  return lines.join('\n')
}

function stopped() {
  const file = '.m11-trial/rehearsal.sqlite'
  if (!existsSync(file)) return false
  const db = new DatabaseSync(file, { readOnly: true })
  try {
    return db.prepare('SELECT stopped FROM control WHERE id=1').get()?.stopped !== 0
  } finally {
    db.close()
  }
}

async function main([action, raw, ...extra]) {
  if (
    ['find', 'prompts', 'sample', 'draft', 'preview', 'focus', 'focus-draft', 'focus-prompts'].includes(
      action,
    )
  ) {
    if (extra.length || (raw !== undefined && (!raw.trim() || raw.length > 80 || !/[ก-ฮ]/u.test(raw))))
      throw Error('Use one short Thai search term')
    const { inquiry } = await import('./inquiry-cli.mjs')
    return inquiry(action, raw, stopped)
  }
  const numbered = ['run', 'rollback'].includes(action)
  if (
    extra.length ||
    (numbered
      ? !/^(?:[1-9]|1[0-4])$/.test(raw)
      : !['compare', 'status', 'stop', 'resume'].includes(action) || raw !== undefined)
  )
    throw Error('Use compare, status, run 1–14, stop, resume or rollback 1–14')
  const memory = action === 'compare'
  const file = '.m11-trial/rehearsal.sqlite'
  if (memory && stopped()) throw Error('Trial stopped')
  if (!memory) mkdirSync('.m11-trial', { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(memory ? ':memory:' : file)
  try {
    const command = trial(db)
    if (memory) return compare(command)
    const result = command(action, numbered ? Number(raw) : undefined, limits)
    return numbered && action === 'run' ? describe(result) : JSON.stringify(result)
  } finally {
    db.close()
  }
}

try {
  console.log(await main(process.argv.slice(2)))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
