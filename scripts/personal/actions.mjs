import { articleChoice } from './rewrites.mjs'
// This module runs only in the owner reader, alongside the compiled matching assets.
import catalog from './angle-data.mjs'
import { match, postChoices } from './model.mjs'

let opening = false

export function storyActions(root, story, favorite) {
  const daily = typeof story !== 'string'
  const entry = daily
    ? { ...story, care: 'ต้นฉบับจาก AI · ตรวจทานก่อนเผยแพร่' }
    : catalog.entries.find((s) => s.id === story)
  if (!entry) return
  const topic = match(entry, catalog.brands, catalog.pillars)
  function add(parent, tag, text, cls) {
    const el = document.createElement(tag)
    if (cls) el.className = cls
    if (text) el.textContent = text
    parent.append(el)
    return el
  }
  const panel = add(root, 'section', '', 'story-actions')
  add(panel, 'h2', 'คุณอยากทำอะไรกับเรื่องนี้?')
  const row = add(panel, 'div', '', 'path-actions')
  row.append(favorite)
  add(row, 'a', 'อยากรู้ลึกกว่านี้').href = '/#study/' + topic.id
  if (topic.hold) {
    add(panel, 'div', 'พักการเขียนเรื่องนี้ไว้ก่อน · ' + topic.hold, 'story-hint')
    return
  }
  if (document.documentElement.hasAttribute('data-brand-kit'))
    add(row, 'a', 'ดูรูปแบบโพสต์').href = '/#social/' + topic.id
  articleChoice(panel, topic.id, entry.title)
  add(panel, 'h3', 'เขียนโพสต์เอง')
  add(
    panel,
    'div',
    daily ? 'เริ่มจากบทอ่านฉบับเช้า หรือเปิดร่างล่าสุดที่เคยบันทึกไว้' : 'เปิดร่างล่าสุดของแต่ละแบรนด์ ถ้ายังไม่มีจะเริ่มจากข้อความตั้งต้น',
    'story-hint',
  )
  const choices = add(panel, 'div', '', 'post-choices')
  const status = add(panel, 'div', '', 'story-hint')
  status.setAttribute('role', 'status')
  for (const { name, pick } of postChoices(topic)) {
    const button = add(choices, 'button', name)
    button.type = 'button'
    button.setAttribute('aria-haspopup', 'dialog')
    button.setAttribute('aria-label', 'เขียนโพสต์ให้' + name)
    button.onclick = async () => {
      if (opening || document.getElementById('bridge')) return
      opening = true
      choices.inert = true
      status.textContent = 'กำลังเปิดร่าง…'
      try {
        const { openBridge } = await import('./bridge.mjs')
        if (!button.isConnected) return
        await openBridge(topic, pick, () => button.focus({ preventScroll: true }), true, button)
        status.textContent = ''
      } catch {
        status.textContent = 'เปิดร่างไม่ได้ ลองอีกครั้ง หรือเลือกมุมเล่าเองด้านล่าง'
      } finally {
        choices.inert = false
        opening = false
      }
    }
  }
  add(panel, 'a', 'เลือกมุมเล่าเอง', 'story-angle').href = '/angles.html#' + topic.id
}
