import { issue, themes } from './issue.mjs'
import { rank } from './rank.mjs'

const { ranked } = rank(issue)
const votes = new Map()
const labels = ['อยากอ่านต่อ', 'ไกลตัวไป', 'เคยรู้แล้ว']
const modal = document.querySelector('dialog')
const panel = document.querySelector('#panel')
const summary = document.querySelector('#summary')
const shelf = document.querySelector('#stories')
const nav = document.querySelector('nav')

function add(parent, tag, text, cls) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (cls) el.className = cls
  parent.append(el)
  return el
}
function button(parent, text, fn, cls) {
  const b = add(parent, 'button', text, cls)
  b.onclick = fn
  return b
}
function art(parent, item) {
  const img = add(parent, 'img', '', 'scene')
  img.alt = ''
  img.src = item.id + '.svg'
}
function locationLabel(item) {
  return item.place + (item.scenario ? ' · สมมติ' : '')
}
function update() {
  summary.querySelector('b').textContent = votes.size
  for (const tag of shelf.querySelectorAll('[data-id]')) {
    tag.textContent = labels[votes.get(tag.dataset.id)] || ''
  }
}
function render(theme) {
  for (const tab of nav.children) tab.setAttribute('aria-pressed', String(tab.dataset.key === theme))
  shelf.replaceChildren()
  // Show a different theme after the lead while preserving rank within each theme.
  const items = ranked.filter((t) => !theme || t.theme === theme)
  const seen = new Set()
  const rest = []
  const first = []
  for (const item of items) {
    if (seen.has(item.theme)) rest.push(item)
    else first.push(item)
    seen.add(item.theme)
  }
  for (const [i, item] of [...first, ...rest].entries()) {
    const b = button(shelf, '', () => read(item), i ? 'story' : 'story lead')
    art(b, item)
    const text = add(b, 'span', '', 'copy')
    add(text, 'span', locationLabel(item), 'place')
    add(text, 'strong', item.title)
    if (!i) add(text, 'span', item.hook, 'dek')
    const foot = add(text, 'span', '', 'actions')
    add(foot, 'span', i ? 'เปิดเรื่อง  →' : 'เริ่มสำรวจ  →', 'open')
    add(foot, 'span', '', 'choice').dataset.id = item.id
  }
  update()
}
function open(title) {
  panel.replaceChildren()
  const h = add(panel, 'h2', title)
  h.id = 'dialog-title'
  h.tabIndex = -1
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  h.focus({ preventScroll: true })
}
function feedback(parent, item) {
  const group = add(parent, 'div', '', 'votes')
  group.setAttribute('role', 'group')
  group.setAttribute('aria-label', item.title)
  function refresh() {
    Array.from(group.children).forEach((b, i) =>
      b.setAttribute('aria-pressed', String(votes.get(item.id) === i)),
    )
    update()
  }
  labels.forEach((label, i) =>
    button(group, label, () => {
      if (votes.get(item.id) === i) votes.delete(item.id)
      else votes.set(item.id, i)
      refresh()
    }),
  )
  refresh()
}
function read(item) {
  open(item.title)
  const kicker = add(panel, 'div', 'ร่างทดลอง · ' + locationLabel(item), 'place')
  panel.prepend(kicker)
  art(panel, item)
  for (const { fact } of item.notes) add(panel, 'p', fact)
  add(panel, 'p', item.take, 'take')
  add(panel, 'p', item.limit, 'limit')
  const details = add(panel, 'details')
  add(details, 'summary', 'เปิดที่มา ' + item.notes.length + ' แห่ง')
  for (const note of item.notes) {
    const a = add(details, 'a', note.publisher + ' · ' + note.locator + ' →')
    a.href = note.url
    a.target = '_blank'
    a.rel = 'noreferrer noopener'
  }
  add(panel, 'h3', 'อยากตามเรื่องนี้ต่อไหม?')
  feedback(panel, item)
  add(panel, 'p', 'แตะซ้ำเพื่อยกเลิก · รีโหลดแล้วตัวเลือกจะหาย', 'fine')
  const next = ranked.find((t) => t.id === item.next)
  if (next) {
    const b = button(panel, '', () => read(next), 'another')
    add(b, 'span', 'สำรวจต่อ  →', 'place')
    add(b, 'strong', next.title)
  }
  button(panel, 'กลับไปหน้ารวม', () => modal.close(), 'back')
}

document.querySelector('#titles').onclick = () => {
  open('เลือกจากชื่อเรื่อง')
  add(panel, 'p', 'เลือกตามความรู้สึกแรก ข้ามได้ทุกข้อ หรือแตะซ้ำเพื่อยกเลิก เมื่อรีโหลดตัวเลือกจะหาย', 'fine')
  for (const item of ranked) {
    const row = add(panel, 'div', '', 'row')
    add(row, 'strong', item.title)
    feedback(row, item)
  }
  button(panel, 'ดูเรื่องที่ฉันเลือก →', () => summary.click(), 'back')
}
summary.onclick = () => {
  open('เรื่องที่ฉันเลือก')
  add(panel, 'p', 'เก็บเฉพาะในแท็บนี้ รีโหลดแล้วตัวเลือกจะหาย', 'fine')
  if (!votes.size) add(panel, 'p', 'เปิดเรื่องที่สนใจ แล้วเลือกความเห็นใต้เรื่องได้เลย')
  labels.forEach((label, i) => {
    const items = ranked.filter((t) => votes.get(t.id) === i)
    if (!items.length) return
    add(panel, 'h3', label + ' · ' + items.length)
    for (const t of items) button(panel, t.title + ' →', () => read(t), 'row')
  })
  if (votes.size)
    button(
      panel,
      'ล้างตัวเลือก',
      () => {
        votes.clear()
        update()
        summary.onclick()
      },
      'back',
    )
}
document.querySelector('.close').onclick = () => modal.close()
for (const [key, label] of Object.entries({ '': 'ทั้งหมด', ...themes })) {
  button(nav, label, () => render(key)).dataset.key = key
}
render('')
