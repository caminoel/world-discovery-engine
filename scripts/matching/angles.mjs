import catalog from './angle-data.mjs'
import { match, decide, fresh, issue, understand } from './model.mjs'

const $ = (selector) => document.querySelector(selector)
const shelf = globalThis.readerShelf
const entries = [...catalog.entries]
if (shelf) {
  const topic = await shelf.topic()
  if (topic) entries.unshift(topic)
}
const stories = entries.map((t) => match(t, catalog.brands, catalog.pillars))
const drafts = new Map(stories.map((s) => [s.id, fresh(s)]))
const controls = new Map()
const current = () => drafts.get(story.id)
let story, bridge

function add(root, tag, text, cls) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (cls) el.className = cls
  root.append(el)
  return el
}
function link(root, text, url) {
  const el = add(root, 'a', text)
  el.href = url
  el.rel = 'noopener noreferrer'
  el.target = '_blank'
  return el
}

for (const s of stories) {
  const a = add($('#topics'), 'a', s.label)
  a.href = '#' + s.id
}
function cover() {
  const hero = $('#hero')
  hero.replaceChildren()
  const fig = add(hero, 'figure')
  const image = add(fig, 'img')
  image.src = story.image
  image.alt = story.alt
  const caption = add(fig, 'figcaption')
  if (story.credit) {
    const { author, file, v, license } = story.credit
    link(caption, author, 'https://commons.wikimedia.org/wiki/File:' + file)
    caption.append(' · ')
    link(
      caption,
      'CC ' + license.toUpperCase() + ' ' + v,
      'https://creativecommons.org/licenses/' + license + '/' + v + '/',
    )
    caption.append(' · ตัดขอบภาพ')
  } else caption.textContent = story.alt
  const copy = add(hero, 'div')
  add(
    copy,
    'span',
    'เรื่องที่ ' + (stories.indexOf(story) + 1) + ' จาก ' + stories.length + '  /  ' + story.label,
  )
  add(copy, 'h2', story.title).id = 'story'
  link(copy, 'เปิดเรื่องเต็มในแท็บใหม่ →', story.href)
  const ol = $('#sources ol')
  ol.replaceChildren()
  for (const ref of story.references) {
    const row = add(ol, 'li')
    if (ref.url) link(row, ref.title, ref.url)
    else add(row, 'strong', ref.title)
    add(row, 'p', ref.locator)
  }
  $('#sources').open = false
  $('#hold').textContent = story.hold || story.care || ''
  $('#hold').hidden = !$('#hold').textContent
}
function makePanel(angle) {
  const { id, name, hook, category, reason, suggested } = angle
  const box = add($('#panels'), 'article', '', id)
  const row = add(box, 'div', '', 'identity')
  add(row, 'h3', name)
  add(row, 'span', suggested ? 'แนะนำ' : story.hold ? 'พักไว้ก่อน' : 'รอข้อมูลเพิ่ม')
  add(box, 'small', category).lang = 'en'
  const headline = add(box, 'h4', hook)
  add(box, 'p', reason)
  if (id !== understand && story.encounter) add(box, 'p', story.limit, 'condition')
  const tools = add(box, 'div', '', 'tools')
  const choose = add(tools, 'button', '', 'pick')
  choose.setAttribute('aria-label', 'เลือก ' + name)
  choose.onclick = () => apply(id)
  const edit = add(tools, 'button', 'แก้ประโยคเปิด', 'edit')
  edit.setAttribute('aria-expanded', 'false')
  edit.setAttribute('aria-controls', 'edit-' + id)
  const field = add(box, 'textarea')
  field.id = 'edit-' + id
  field.setAttribute('aria-label', 'ประโยคเปิดของ ' + name)
  field.autocomplete = 'off'
  field.rows = 3
  field.maxLength = 200
  field.hidden = true
  field.value = current().hooks[id]
  field.oninput = () => {
    current().hooks[id] = field.value
    headline.textContent = field.value.trim() || 'ยังไม่มีประโยคเปิด'
    status()
  }
  edit.onclick = () => {
    field.hidden = !field.hidden
    edit.setAttribute('aria-expanded', String(!field.hidden))
    edit.textContent = field.hidden ? 'แก้ประโยคเปิด' : 'ปิดช่องแก้ไข'
    if (!field.hidden) field.focus()
  }
  controls.set(id, { box, choose, field, headline })
}
function apply(action) {
  drafts.set(story.id, decide(story, current(), action))
  if (action === 'reset') render()
  else status()
}
function description(s, state) {
  if (state.personal) return 'เก็บไว้อ่านเอง'
  if (!state.choices.length) return 'ยังไม่เลือกแบรนด์'
  return s.angles
    .filter((a) => state.choices.includes(a.id))
    .map((a) => a.name)
    .join(' และ ')
}
function status() {
  const state = current()
  for (const a of story.angles) {
    const { box, choose, headline } = controls.get(a.id)
    const chosen = state.choices.includes(a.id)
    box.classList.toggle('chosen', chosen)
    headline.textContent = state.hooks[a.id].trim() || 'ยังไม่มีประโยคเปิด'
    choose.setAttribute('aria-pressed', String(chosen))
    choose.textContent = chosen ? '✓ เลือกแล้ว' : 'เลือกมุมนี้'
  }
  $('#personal').setAttribute('aria-pressed', String(state.personal))
  const warning = issue(state)
  $('#status').textContent = description(story, state) + (warning ? ' · ' + warning : '')
  $('#status').classList.toggle('alert', !!warning)
  $('#transfer').hidden = !state.choices.length || state.personal || !!warning || !!story.hold
  $('#transfer-error').hidden = true
  const saved = bridge?.savedLabels(story) ?? []
  $('#revisions').hidden = !saved.length
  $('#revisions').textContent =
    (shelf ? 'ร่างในสมุด · ' : 'ร่างในหน้านี้ · ') + saved.join(' · ') + ' · เลือกแบรนด์เดิมเพื่อเปิดอีกครั้ง'
  const list = $('#summary div')
  list.replaceChildren()
  let count = 0
  for (const s of stories) {
    const pick = drafts.get(s.id)
    if (!pick.personal && !pick.choices.length) continue
    count++
    const row = add(list, 'section')
    const jump = add(row, 'a', s.label + ' →')
    jump.href = '#' + s.id
    jump.onclick = () => $('#topics').scrollIntoView()
    if (pick.personal) add(row, 'p', 'เก็บไว้อ่านเอง')
    for (const a of s.angles.filter((a) => pick.choices.includes(a.id))) {
      add(row, 'strong', a.name)
      add(row, 'p', pick.hooks[a.id])
    }
    if (issue(pick)) add(row, 'p', issue(pick), 'alert')
    if (s.hold || s.care) add(row, 'p', s.hold || s.care, 'condition')
  }
  $('#summary summary').textContent = 'รายการที่เลือก · ' + count + ' เรื่อง'
  if (!count) add(list, 'p', 'เมื่อเลือกมุมเล่าหรือเก็บไว้อ่านเอง เรื่องจะปรากฏที่นี่')
}
function render() {
  story = stories.find((s) => s.id === location.hash.slice(1)) || stories[0]
  for (const a of $('#topics').children) {
    if (a.hash === '#' + story.id) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
  document.title = story.label + ' · เลือกมุมเล่า'
  cover()
  controls.clear()
  $('#panels').replaceChildren()
  story.angles.forEach(makePanel)
  $('#accept').hidden = !story.angles.some((a) => a.suggested)
  status()
}
$('#write').onclick = () => write(false)
async function write(posts) {
  const topic = story
  const snapshot = structuredClone(current())
  $('#write').disabled = true
  try {
    bridge = await import('./bridge.mjs')
    if (story === topic && JSON.stringify(snapshot) === JSON.stringify(current()))
      await bridge.openBridge(topic, snapshot, status, posts)
  } catch {
    $('#transfer-error').hidden = false
    $('#transfer-error').textContent = 'เปิดโต๊ะเขียนไม่ได้ มุมเล่ายังอยู่ ลองอีกครั้ง'
  } finally {
    $('#write').disabled = false
  }
}
$('#accept').onclick = () => apply('suggestion')
$('#personal').onclick = async () => {
  const id = story.id
  try {
    if (shelf) await shelf.favorite(id)
    if (story.id === id) {
      apply('personal')
      if (shelf) $('#status').textContent = 'เก็บในสมุดของฉันแล้ว'
    }
  } catch {
    if (story.id === id) $('#status').textContent = 'เก็บไม่ได้ ลองอีกครั้ง'
  }
}
$('#reset').onclick = () => apply('reset')
window.addEventListener('hashchange', render)
render()

if (shelf) {
  const resume = new URLSearchParams(location.search).get('resume')
  if (
    location.hash === '#' + story.id &&
    !story.hold &&
    new URLSearchParams(location.search).get('posts') === 'both' &&
    story.angles.every((a) => a.suggested)
  ) {
    apply('suggestion')
    await write(true)
  } else if (location.hash === '#' + story.id && story.angles.some((a) => a.id === resume) && !story.hold) {
    apply(resume)
    $('#write').click()
  }
}
