import { request } from './client.mjs'

function add(parent, tag, label, cls) {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (label) node.textContent = label
  parent.append(node)
  return node
}

const timing = 'ฉบับเช้าเริ่ม 06.00 น. เวลาไทย · คิวหลักและคิวสำรองเขียนได้คิวละ 1 เรื่องต่อวัน'
const paused = 'พักคิวพร้อมฉบับเช้า · เปิดรับอีกครั้งใน “โลกของฉัน”'
const action = 'ให้ AI เขียน 4 โพสต์'

export function selectArticle(parent, topic, title, data, update) {
  const row = add(parent, 'div', '', 'path-actions rewrite-choice')
  const existing = data.items.find((item) => item.topic === topic)
  if (existing) {
    if (!update) {
      const label = existing.reserve
        ? 'ดูคลังสำรอง'
        : existing.state === 'ready'
          ? existing.connectedOnly
            ? 'ดูโพสต์หมอๆ'
            : 'ดู 4 โพสต์จาก AI'
          : existing.state === 'pending'
            ? 'ดูคิว AI'
            : 'ดูสถานะ AI'
      add(row, 'a', label + ' ในงานเขียน').href = existing.reserve ? '/#studio/week' : '/#studio'
    } else row.remove()
    return
  }
  const button = add(row, 'button', action, 'rewrite-request')
  button.type = 'button'
  const hint = add(row, 'span', '', 'story-hint')
  hint.setAttribute('role', 'status')
  button.onclick = async () => {
    const message = [
      'เลือก “' + title + '” ให้ AI เรียบเรียงเป็นโพสต์ Facebook และ Instagram ของทั้ง 2 แบรนด์?',
      'ใช้เฉพาะบทอ่านและแหล่งที่มาเดิม เก็บผลแยกจากร่างของคุณ ไม่มีการเผยแพร่',
      data.mode === 'off' ? paused : timing,
      'ใช้โควตา ChatGPT เดิม ไม่มีค่า API เพิ่ม',
    ].join('\n\n')
    if (!confirm(message)) return
    button.disabled = true
    try {
      const response = await request('rewrites', { op: 'queue', topic })
      if (update) return update()
      button.remove()
      hint.textContent = response.mode === 'off' ? paused : 'เลือกเรื่องนี้ไว้แล้ว'
      add(row, 'a', 'ดูคิวในงานเขียน').href = '/#studio'
    } catch {
      button.disabled = false
      hint.textContent = 'เลือกเรื่องไม่ได้ ลองใหม่อีกครั้ง'
    }
  }
}

export async function articleChoice(panel, topic, title) {
  const slot = add(panel, 'div')
  try {
    const data = await request('rewrites')
    selectArticle(slot, topic, title, data)
  } catch {
    add(slot, 'a', 'เปิดคิว AI ในงานเขียน', 'story-angle').href = '/#studio'
  }
}

export async function queuePanel(root, slots, launch, refresh) {
  const panel = add(root, 'section', '', 'rewrite-panel')
  const header = add(panel, 'div', '', 'writing-head')
  add(header, 'h2', 'โพสต์จาก AI')
  const reload = add(header, 'button', 'เช็กคิว', 'writing-link')
  reload.onclick = () => refresh()
  const note = add(panel, 'div', 'กำลังเช็กคิว…', 'hint')
  note.setAttribute('role', 'status')
  let data
  try {
    data = await request('rewrites')
  } catch {
    note.textContent = 'โหลดคิว AI ไม่ได้ กดเช็กคิวเพื่อลองใหม่ ยังเขียนเองได้ตามปกติ'
    return
  }
  note.textContent = data.mode === 'off' ? paused : timing
  if (!data.items.length)
    add(panel, 'p', 'เลือก “' + action + '” ใต้เรื่องที่ชอบ เพื่อรับ Facebook และ Instagram สำหรับทั้งสองแบรนด์', 'hint')
  const stock = data.items.filter((i) => i.reserve)
  if (stock.length)
    add(
      panel,
      'a',
      'คลังสำรองหมอๆ ตะลุยโลก · พร้อมใช้ ' + stock.filter((i) => i.reviewed).length + ' / 7 เรื่อง →',
      'writing-link',
    ).href = '/#studio/week'
  let position = 0
  const past = document.createElement('details')
  const count = data.items.filter((row) => row.reviewed && !row.reserve).length
  if (count) add(past, 'summary', 'ตรวจแล้ว ' + count + ' เรื่อง')
  for (const { topic, ticket, title, state, reviewed, connectedDay, connectedOnly, reserve } of data.items) {
    if (reserve) continue
    const item = add(reviewed ? past : panel, 'div', '', 'rewrite-item')
    const pending = state === 'pending'
    const ready = state === 'ready'
    const line = add(item, 'div')
    add(
      line,
      'small',
      reviewed
        ? 'ตรวจแล้ว · ยังไม่เผยแพร่'
        : pending
          ? 'คิวที่ ' + ++position
          : ready
            ? 'พร้อมอ่าน · ยังไม่เผยแพร่'
            : connectedOnly
              ? 'ข้อมูลไม่พอสำหรับโพสต์สำรอง'
              : 'ข้อมูลไม่พอให้เขียนครบ 4 โพสต์',
    )
    add(line, 'strong', title)
    if (connectedDay) add(line, 'small', 'แผนหมอๆ ตะลุยโลก · ' + connectedDay)
    const controls = add(item, 'div', '', 'path-actions')
    if (ready)
      launch(
        controls,
        topic,
        connectedOnly ? 'connected-world' : 'both',
        connectedOnly ? 'เปิดโพสต์หมอๆ' : 'อ่านและแก้ 4 โพสต์',
        'path-primary',
        ticket,
      )
    const remove = add(controls, 'button', pending ? 'ยกเลิกคิว' : 'ลบออกจากคิว')
    remove.onclick = async () => {
      const warn = connectedDay ? ' รายการในแผนวันที่ ' + connectedDay + ' จะถูกลบด้วย' : ''
      if (
        !confirm(
          (pending ? 'ยกเลิกการเรียบเรียง' : 'ลบผล AI ของ') + ' “' + title + '”? ร่างในสมุดจะยังอยู่ครบ' + warn,
        )
      )
        return
      remove.disabled = true
      try {
        await request('rewrites', { op: pending ? 'cancel' : 'dismiss', ticket })
        refresh()
      } catch {
        note.textContent = 'คิวอาจเปลี่ยนไปแล้ว กดเช็กคิวอีกครั้ง'
        remove.disabled = false
      }
    }
  }
  if (count) panel.append(past)
  for (const slot of slots) selectArticle(...slot, data, refresh)
}
