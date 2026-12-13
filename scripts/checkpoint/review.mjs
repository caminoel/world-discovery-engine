import { outcomes, flags, week, change, reading, parseWeek, summary } from './rules.mjs'
let days = week()
const find = (selector) => document.querySelector(selector)
function add(parent, tag, text = '') {
  const el = document.createElement(tag)
  el.textContent = text
  parent.append(el)
  return el
}
function show() {
  const box = find('#days')
  box.replaceChildren()
  days.forEach((day, i) => {
    const group = add(box, 'div')
    group.className = 'day'
    const title = 'วันที่ ' + (i + 1)
    const label = add(group, 'label', title)
    const select = add(label, 'select')
    for (const [key, name] of outcomes) add(select, 'option', name).value = key
    select.value = day.outcome
    const options = add(group, 'div')
    function update() {
      options.replaceChildren()
      const current = days[i]
      for (const [key, name] of flags) {
        const item = add(options, 'label')
        const input = add(item, 'input')
        input.type = 'checkbox'
        input.setAttribute('aria-label', title + ' · ' + name)
        input.disabled = !(reading(current) || (key === 'concern' && current.outcome === 'passed'))
        input.checked = current[key]
        item.append(name)
        input.onchange = () => {
          current[key] = input.checked
          refresh()
        }
      }
    }
    select.onchange = () => {
      days[i] = change(days[i], select.value)
      update()
      refresh()
    }
    update()
  })
  refresh()
}
function refresh() {
  const r = summary(days)
  find('#count').textContent = 'บันทึกแล้ว ' + r.done + ' / 7 วัน'
  const numbers = find('#numbers')
  numbers.replaceChildren()
  for (const [label, value] of [
    ['อ่านเอง', r.read],
    ['พบมุมใหม่', r.fresh],
    ['ตามต่อ', r.more],
    ['รู้ข้อจำกัด', r.limits],
  ]) {
    const item = add(numbers, 'div')
    add(item, 'strong', String(value))
    item.append(label + ' (วัน)')
  }
  const message = {
    check: 'พบคำถามชวนเข้าใจผิด ' + r.concern + ' วัน ควรตรวจหลักฐานและแก้ถ้อยคำก่อน',
    pending: 'ยังเหลืออีก ' + (7 - r.done) + ' วัน จึงจะสรุปสัปดาห์ได้',
    revise: 'ยังไม่ถึงเกณฑ์ทดลอง ลองทบทวนว่าติดตรงชื่อเรื่อง เนื้อหา หรือเรื่องที่แนะนำต่อ',
    discuss: 'ถึงเกณฑ์ทดลองด้านการอ่านแล้ว ขั้นต่อไปคือทบทวนคุณภาพแหล่งข้อมูลและผลทดสอบ AI แยกกัน',
  }
  find('#verdict').textContent =
    'ไม่ได้เปิด ' + r.away + ' วัน · เปิดแล้วข้าม ' + r.passed + ' วัน — ' + message[r.result]
}
find('#save').onclick = () => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 'm11-week-1', days })], { type: 'application/json' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'daily-discovery-week.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
const file = find('#file')
find('#open').onclick = () => file.click()
file.onchange = async () => {
  const chosen = file.files[0]
  if (!chosen) return
  file.value = ''
  const alert = find('[role="alert"]')
  alert.hidden = true
  try {
    if (chosen.size > 4096) throw Error()
    const parsed = parseWeek(await chosen.text())
    if (summary(days).done && !window.confirm('แทนที่ข้อมูลในแท็บนี้ด้วยไฟล์ที่เลือกหรือไม่?')) return
    days = parsed
    show()
  } catch {
    alert.textContent = 'เปิดไม่ได้ กรุณาเลือกไฟล์ JSON จากแบบประเมินนี้ ข้อมูลเดิมยังอยู่'
    alert.hidden = false
  }
}
show()
