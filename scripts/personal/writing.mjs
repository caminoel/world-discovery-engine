import { queuePanel } from './rewrites.mjs'
import { request, dateOf } from './client.mjs'
import catalog from './angle-data.mjs'
import { match, postChoices } from './model.mjs'
import { isDaily } from './paths.mjs'

function el(root, tag, label, cls) {
  const item = document.createElement(tag)
  if (label) item.textContent = label
  if (cls) item.className = cls
  root.append(item)
  return item
}
function link(root, href, label, cls) {
  const a = el(root, 'a', label, cls)
  a.href = href
  return a
}
const name = (id) => catalog.brands.find((b) => b.id === id)?.name
export function writing(main, shelf, work, daily, refresh) {
  const root = el(main, 'section', '', 'writing')
  const head = el(root, 'div', '', 'writing-head')
  el(head, 'h1', 'งานเขียน')
  const social = document.documentElement.hasAttribute('data-brand-kit')
  link(head, '/#studio/week', 'รอบสัปดาห์', 'writing-link week-link')
  if (social) link(head, '/#social', 'Social Media', 'writing-link')
  link(head, '/#calendar', 'ปฏิทินรายเดือน', 'writing-link')
  const queue = el(root, 'div')
  const slots = []
  const grouped = new Map()
  for (const row of shelf.drafts) {
    if (!grouped.has(row.topic)) grouped.set(row.topic, [])
    grouped.get(row.topic).push(row)
  }
  const { status, launch } = launcher(root, daily, refresh)
  const tabs = el(root, 'div', '', 'writing-tabs')
  const saved = el(root, 'div')
  const starters = el(root, 'div')
  const legacy = (work || []).filter((d) => d.brand)
  const count = grouped.size + legacy.length
  const buttons = ['ร่างของฉัน · ' + count, 'เริ่มเรื่องใหม่'].map((title) => el(tabs, 'button', title))
  function show(i) {
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    saved.hidden = i !== 0
    starters.hidden = i !== 1
    status.textContent = ''
  }
  buttons.forEach((b, i) => (b.onclick = () => show(i)))
  show(count ? 0 : 1)
  if (!count) {
    el(saved, 'p', 'ยังไม่มีร่างที่บันทึก เลือกเรื่องจากฉบับเช้าหรือคลังเรื่องเพื่อเริ่มเขียน', 'hint')
    el(saved, 'button', 'เลือกเรื่อง', 'writing-link').onclick = () => show(1)
  }
  for (const [id, rows] of grouped) {
    const group = el(saved, 'section', '', 'draft-group')
    group.dataset.topic = id
    const header = el(group, 'div', '', 'writing-head')
    el(header, 'h2', shelf.titles[id]?.title || rows[0].title)
    launch(header, id, 'both', rows.length === 2 ? 'แก้ทั้งสองแบรนด์' : 'เปิดคู่กับอีกแบรนด์')
    if (social) link(header, '/#social/' + id, 'ดูรูปแบบโพสต์', 'writing-link')
    slots.push([group, id, shelf.titles[id]?.title || rows[0].title])
    for (const row of rows) {
      const slot = el(group, 'div', '', 'draft-slot')
      const open = launch(slot, id, row.brand, row.title, 'resume-draft')
      const info = el(open, 'small', name(row.brand) + ' · รุ่น ' + row.count)
      open.prepend(info)
      const options = el(slot, 'details')
      el(options, 'summary', 'จัดการ')
      const erase = el(options, 'button', 'ลบร่าง')
      erase.onclick = async () => {
        if (pending || !confirm('ลบทุกฉบับของร่าง “' + row.title + '” เฉพาะ ' + name(row.brand) + '?')) return
        pending = true
        erase.disabled = true
        try {
          await request('book', { topic: id, version: row.version, brand: row.brand, erase: true })
          if (root.isConnected) refresh(id)
        } catch (err) {
          status.textContent = err.message
          slot.after(status)
        } finally {
          pending = false
          erase.disabled = false
        }
      }
    }
  }
  if (!work) el(saved, 'p', 'โหลดรายชื่อร่างจากแฟ้มวิจัยไม่ได้', 'hint')
  if (legacy.length) {
    el(saved, 'h2', 'ร่างจากแฟ้มวิจัย')
    for (const d of legacy)
      link(
        saved,
        '/explore#editorial/' + d.lead + '/' + d.brand,
        (d.title || 'ยังไม่ตั้งชื่อ') + ' · ' + name(d.brand),
        'path-entry',
      )
  }
  function starter(id, title, kind) {
    const group = el(starters, 'section', '', 'draft-group')
    el(group, 'small', kind)
    el(group, 'h2', title)
    const row = el(group, 'div', '', 'path-actions')
    for (const brand of catalog.brands) launch(row, id, brand.id, brand.name, '')
    launch(row, id, 'both', 'ทั้งสองแบรนด์', 'path-primary')
    slots.push([group, id, title])
  }
  el(starters, 'h2', 'จากฉบับเช้า')
  if (!daily?.stories.length) el(starters, 'p', 'ฉบับเช้ายังไม่พร้อม เลือกเรื่องจากคลังได้เลย', 'hint')
  for (const story of daily?.stories || [])
    starter(story.id, story.title, story.place + (grouped.has(story.id) ? ' · เปิดร่างเดิม' : ' · เริ่มจากบทอ่าน'))
  el(starters, 'h2', 'จากคลังเรื่อง')
  for (const s of catalog.entries.filter((s) => !s.hold))
    starter(
      s.id,
      s.title,
      s.label +
        (grouped.has(s.id)
          ? ' · เปิดร่างเดิม'
          : ['water', 'dejima'].includes(s.id)
            ? ' · มีร่างตั้งต้นทั้งสองช่องทาง'
            : ' · มีประโยคเปิด'),
    )
  queuePanel(queue, slots, launch, () => {
    if (root.isConnected && !document.getElementById('bridge')) {
      refresh()
      window.scrollTo(0, 0)
    }
  })
  const links = el(root, 'div', '', 'path-actions')
  link(links, '/angles.html', 'เลือกมุมเล่าเอง')
  link(links, '/explore#bank', 'คลังไอเดีย')
  link(links, '/explore#editorial', 'เขียนและตรวจจากแฟ้มวิจัย')
}

export function launcher(root, daily, refresh) {
  const status = el(root, 'div', '', 'writing-status')
  status.setAttribute('role', 'status')
  let pending = false
  function launch(parent, id, target, label, cls = 'writing-link', ticket) {
    const b = el(parent, 'button', label, cls)
    b.type = 'button'
    b.setAttribute('aria-haspopup', 'dialog')
    b.onclick = async () => {
      if (pending || document.getElementById('bridge')) return
      pending = true
      b.disabled = true
      const old = Array.from(b.childNodes)
      b.textContent = 'กำลังเปิด…'
      status.textContent = ''
      try {
        let entry
        if (isDaily(id)) {
          const issue = daily?.stories.some((s) => s.id === id)
            ? daily
            : await request('daily?day=' + dateOf(id))
          const story = issue.stories.find((s) => s.id === id)
          if (story) entry = { ...story, care: 'ต้นฉบับจาก AI · ตรวจทานก่อนเผยแพร่' }
        } else entry = catalog.entries.find((s) => s.id === id)
        if (!entry) throw Error()
        const topic = match(entry, catalog.brands, catalog.pillars)
        const selected = postChoices(topic).find(({ pick }) =>
          target === 'both'
            ? pick.choices.length === 2
            : pick.choices.length === 1 && pick.choices[0] === target,
        )
        if (!selected) throw Error()
        const { openBridge } = await import('./bridge.mjs')
        const result = ticket ? await request('rewrites?ticket=' + encodeURIComponent(ticket)) : null
        if (ticket && !result?.posts) throw Error()
        if (!b.isConnected) return
        await openBridge(
          topic,
          selected.pick,
          (changed) => {
            if (!root.isConnected) return
            if (changed) refresh(id)
            else b.focus({ preventScroll: true })
          },
          true,
          b,
          result?.posts,
        )
      } catch {
        status.textContent = 'เปิดร่างไม่ได้ กรุณาลองอีกครั้ง'
        b.after(status)
      } finally {
        b.disabled = false
        b.replaceChildren(...old)
        pending = false
      }
    }
    return b
  }
  return { status, launch }
}
