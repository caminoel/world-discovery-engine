import reports from './report.mjs'
const $ = (id) => document.getElementById(id)
const labels = {
  conflict: 'ข้อมูลขัดกัน',
  missing: 'ยังไม่มีหลักฐานตรงคำถาม',
  scope: 'แยกขอบเขตให้ชัด',
  single: 'ต้นทางเดียว',
  compare: 'ต้องตรวจความเป็นอิสระ',
}
const stance = { supports: 'ตรงกับข้อที่ตรวจ', context: 'ให้บริบท', contradicts: 'ขัดกับข้อความที่ตรวจ' }
const el = (parent, tag, text, cls) => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text) e.textContent = text
  parent.append(e)
  return e
}
function link(parent, label, url) {
  const a = el(parent, 'a', label)
  a.href = url
  if (url.startsWith('https://')) {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  }
  return a
}
const pad = (n) => String(n).padStart(2, '0')
const sessions = new Map()
let report,
  mode,
  index,
  session,
  start = null,
  interval
function tick() {
  const seconds = Math.floor((session.time + (start === null ? 0 : performance.now() - start)) / 1000)
  $('elapsed').textContent = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
}
function pause() {
  if (start === null) return
  session.time += performance.now() - start
  start = null
  clearInterval(interval)
  $('timer').textContent = 'จับเวลาต่อ'
  tick()
}
$('timer').onclick = () => {
  if (start !== null) return pause()
  start = performance.now()
  $('timer').textContent = 'หยุดเวลา'
  interval = setInterval(tick, 500)
}
addEventListener('pagehide', pause)
function switchTo(next, view, reset = false) {
  pause()
  report = next
  mode = view
  const key = report.id + '-' + mode
  if (reset || !sessions.has(key)) sessions.set(key, { index: 0, time: 0, marks: new Map() })
  session = sessions.get(key)
  index = session.index
  $('timer').textContent = session.time ? 'จับเวลาต่อ' : 'เริ่มจับเวลา'
  tick()
  for (const a of $('topics').children)
    a.setAttribute('aria-current', a.hash === '#' + report.id ? 'page' : 'false')
  for (const id of ['questions', 'sources']) $(id).setAttribute('aria-pressed', String(mode === id))
  render()
}
$('clear').onclick = () => switchTo(report, mode, true)
for (const id of ['questions', 'sources']) $(id).onclick = () => switchTo(report, id)
function view() {
  switchTo(reports.find((r) => r.id === location.hash.slice(1)) || reports[0], 'questions')
}
for (const r of reports) {
  const a = link($('topics'), '', '#' + r.id)
  const img = el(a, 'img')
  img.src = r.cover[0] + '.jpg'
  img.alt = ''
  el(a, 'span', r.place)
  const credit = el($('credits'), 'p', r.cover[1] + ' · ')
  link(credit, r.cover[2], 'https://commons.wikimedia.org/wiki/File:' + r.cover[3])
  credit.append(' · ')
  const license = r.cover[5] ?? 'by-sa'
  link(
    credit,
    'CC ' + license.toUpperCase() + ' ' + r.cover[4],
    'https://creativecommons.org/licenses/' + license + '/' + r.cover[4] + '/',
  )
}
const items = () => (mode === 'questions' ? report.rows : report.tasks)
const task = (id) => report.tasks.find((t) => t.id === id)
function select(i) {
  index = session.index = i
  render()
  $('panel').focus({ preventScroll: true })
  $('panel').scrollIntoView({ block: 'start' })
}
function list() {
  $('choices').replaceChildren()
  items().forEach((item, i) => {
    const btn = el($('choices'), 'button')
    btn.setAttribute('aria-current', i === index ? 'step' : 'false')
    btn.onclick = () => select(i)
    const mark = session.marks.get(item.id)
    el(btn, 'span', pad(i + 1), 'num')
    const copy = el(btn, 'div')
    el(copy, 'b', item.prompt || item.title)
    el(
      copy,
      'div',
      mark || (item.result ? labels[item.result] : item.questions.length + ' คำถาม'),
      mark ? 'marked' : 'small',
    )
  })
  const n = Array.from(session.marks.values()).filter((m) => m === 'ค้นเพิ่ม').length
  const queue = $('queue')
  queue.replaceChildren()
  for (const [i, item] of items().entries()) {
    if (session.marks.get(item.id) !== 'ค้นเพิ่ม') continue
    const card = el(queue, 'div')
    el(card, 'button', item.prompt || item.title).onclick = () => select(i)
    if (mode === 'questions') el(card, 'p', item.next, 'small')
    else el(card, 'p', 'ย้อนตรวจ ' + item.questions.length + ' คำถามที่อ้างอิงเอกสารนี้', 'small')
  }
  $('counts').textContent = 'จัดคิวแล้ว ' + session.marks.size + ' / ' + items().length + ' · ค้นเพิ่ม ' + n
}
function source(parent, s) {
  if (s.reference) link(parent, s.title, s.reference)
  else el(parent, 'b', s.title + ' · งดลิงก์รอตรวจเว็บไซต์')
}
function passage(root, r) {
  const d = el(root, 'details', null, 'passage')
  el(d, 'summary', 'ดูย่อหน้าในเรื่อง · ' + r.heading)
  const p = el(d, 'p')
  const at = r.text.indexOf(r.anchor)
  p.append(r.text.slice(0, at))
  el(p, 'mark', r.anchor)
  p.append(r.text.slice(at + r.anchor.length))
  link(d, 'เปิดบทอ่านเต็ม →', './#' + report.id)
}
function showNote(root, n, withSource) {
  const card = el(root, 'div', null, 'note ' + n.stance)
  el(card, 'div', n.scope, 'small')
  el(card, 'strong', n.value)
  el(card, 'p', n.note)
  if (withSource) source(card, task(n.source))
  el(card, 'div', n.locator, 'small')
  el(card, 'span', stance[n.stance] + (n.fromSection ? '' : ' · จากตอนอื่น'), 'tag')
}
function showQuestion(root, q) {
  el(root, 'div', labels[q.result], 'kicker')
  el(root, 'h2', q.prompt)
  if (q.result !== 'missing') el(root, 'p', 'กำลังตรวจ “' + q.scope + ' · ' + q.value + '”', 'target')
  if (q.result === 'missing')
    el(root, 'p', 'ยังไม่มีบันทึกที่ตอบตรงขอบเขต “' + q.scope + '” ข้อมูลด้านล่างใช้ประกอบความเข้าใจเท่านั้น', 'alert')
  const grid = el(root, 'div', null, 'pairs')
  q.comparisons.forEach((n) => showNote(grid, n, true))
  const supporting = q.comparisons.filter((n) => n.stance === 'supports').length
  if (supporting)
    el(
      root,
      'p',
      'บันทึกที่ตรงกัน ' + supporting + ' รายการ จาก ' + q.groups + ' กลุ่มต้นทาง · ยังไม่ได้ยืนยันความเป็นอิสระ',
      'small',
    )
  passage(root, q)
  const next = el(root, 'div', null, 'next')
  el(next, 'b', 'ตรวจอะไรต่อ')
  el(next, 'p', q.next)
}
function showDocument(root, s) {
  const same = report.tasks.filter((t) => t.origin === s.origin).length
  el(root, 'div', 'เอกสารเดียว · ' + s.questions.length + ' คำถาม', 'kicker')
  el(root, 'h2', s.title)
  if (s.reference) link(root, 'เปิดต้นฉบับในแท็บใหม่ →', s.reference)
  else el(root, 'p', 'รอตรวจเว็บไซต์กับพิพิธภัณฑ์ จึงยังไม่เปิดลิงก์')
  if (same > 1) el(root, 'p', 'มี ' + same + ' หน้าในกลุ่มต้นทางเดียวกัน อย่านับแยกเป็นหลักฐานอิสระ', 'alert')
  for (const q of report.rows.filter((q) => s.questions.includes(q.id))) {
    el(root, 'h3', q.prompt)
    for (const n of q.comparisons.filter((n) => n.source === s.id)) showNote(root, n, false)
    passage(root, q)
  }
}
function render() {
  list()
  const root = $('panel')
  root.replaceChildren()
  const item = items()[index]
  const top = el(root, 'div', null, 'facts')
  el(top, 'span', report.tasks.length + ' เอกสาร · ' + report.groups + ' กลุ่มต้นทาง')
  el(top, 'span', pad(index + 1) + ' / ' + pad(items().length))
  if (mode === 'questions') showQuestion(root, item)
  else showDocument(root, item)
  const controls = el(root, 'div', null, 'actions')
  for (const mark of ['อ่านแล้ว', 'ค้นเพิ่ม']) {
    const b = el(controls, 'button', mark)
    b.setAttribute('aria-pressed', String(session.marks.get(item.id) === mark))
    b.onclick = () => {
      if (session.marks.get(item.id) === mark) session.marks.delete(item.id)
      else session.marks.set(item.id, mark)
      list()
      for (const btn of controls.querySelectorAll('button[aria-pressed]'))
        btn.setAttribute('aria-pressed', String(session.marks.get(item.id) === btn.textContent))
    }
  }
  const last = index === items().length - 1
  el(controls, 'button', last ? 'กลับข้อแรก ↑' : 'ถัดไป →', 'go').onclick = () => select(last ? 0 : index + 1)
  el(root, 'p', 'แฟ้มทดลอง · ' + report.editorial.join(' · '), 'small')
}
addEventListener('hashchange', view)
view()
