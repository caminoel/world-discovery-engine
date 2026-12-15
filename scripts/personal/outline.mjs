import { request } from './client.mjs'
import { themes } from './paths.mjs'
import {
  capacity,
  shift,
  fill,
  balance,
  freshness,
  suggestions,
  timing,
  names,
  reminderDays,
} from './calendar-model.mjs'

const channels = { facebook: 'Facebook', instagram: 'Instagram' }
const current = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Bangkok' }).format(new Date()).slice(0, 7)
const memory = new Map()
const warn = (e) => {
  e.preventDefault()
  e.returnValue = ''
}
export function loadOutline(route) {
  const [, month = current(), brand = 'connected-world', channel = 'facebook'] = route.split('/')
  return request('calendar?' + new URLSearchParams({ month, brand, channel }))
}
function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  el.textContent = text
  parent.append(el)
  return el
}
function a(parent, text, href, cls = '') {
  const link = add(parent, 'a', text, cls)
  link.href = href
  if (href.startsWith('https://')) {
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
  return link
}
function action(parent, text, run, cls = '') {
  const el = add(parent, 'button', text, cls)
  el.type = 'button'
  el.onclick = async () => {
    el.disabled = true
    try {
      await run(el)
    } catch (err) {
      alert(err.message)
    } finally {
      el.disabled = false
    }
  }
  return el
}
const time = (minutes) => Math.floor(minutes / 60) + ' ชม. ' + (minutes % 60) + ' นาที'
const date = (value) =>
  new Date(value + 'T12:00:00Z').toLocaleDateString('th-TH-u-ca-gregory', {
    timeZone: 'Asia/Bangkok',
    dateStyle: 'medium',
  })

export function outline(root, data) {
  const { month, brand, channel, brands, items, pillars, months, today } = data
  const byId = new Map(items.map((s) => [s.id, s]))
  const url = (m = month, b = brand, c = channel) => '#calendar/' + m + '/' + b + '/' + c
  const key = url()
  const initial = memory.get(key)
  const defaults = () => (data.version ? data.picks : fill(data))
  let picks = initial?.picks || defaults()
  let version = initial?.version ?? data.version
  const monthName = (m) => months[Number(m.slice(-2)) - 1] + ' ' + m.slice(0, 4)
  const shell = add(root, 'div', '', 'outline')
  const head = add(shell, 'div', '', 'cal-head')
  a(head, 'งานเขียน', '/#studio', 'cal-home')
  add(head, 'h1', 'เดือนนี้เล่าอะไรดี?')
  add(head, 'p', 'เลือกเรื่องเด่นได้ถึง 4 เรื่องต่อเดือน แยกจากแผนรายวัน ไม่มีการตั้งเวลาโพสต์')
  if (brand === 'connected-world') a(head, 'วางแผนวันละ 1 โพสต์ →', '/#studio/week', 'cal-home')
  const bar = add(shell, 'div', '', 'cal-bar')
  const dates = add(bar, 'div', '', 'cal-month')
  if (month > '2000-01') a(dates, 'เดือนก่อน', url(shift(month, -1)))
  add(dates, 'h2', monthName(month))
  if (month < '2099-12') a(dates, 'เดือนถัดไป', url(shift(month, 1)))
  function tabs(values, selected, target, title) {
    const group = add(bar, 'div', '', 'cal-tabs')
    group.setAttribute('aria-label', title)
    group.setAttribute('role', 'group')
    for (const [value, label] of Object.entries(values)) {
      const link = a(group, label, target(value))
      if (value === selected) link.setAttribute('aria-current', 'true')
    }
  }
  tabs(brands, brand, (b) => url(month, b), 'แบรนด์')
  tabs(channels, channel, (c) => url(month, brand, c), 'ช่องทาง')
  const status = add(shell, 'div', '', 'cal-status')
  const layout = add(shell, 'div', '', 'cal-layout')
  const cards = add(layout, 'div', '', 'cal-cards')
  const wrap = add(layout, 'details', '', 'cal-stats')
  wrap.open = !matchMedia('(max-width:860px)').matches
  const toggle = add(wrap, 'summary')
  const stats = add(wrap, 'div')
  const modal = add(shell, 'dialog', '', 'cal-dialog')
  modal.setAttribute('aria-labelledby', 'choose-idea')
  function forget() {
    memory.delete(key)
    if (memory.size === 0) removeEventListener('beforeunload', warn)
  }
  function change(next) {
    picks = next
    memory.set(key, { picks, version })
    addEventListener('beforeunload', warn)
    render()
  }
  function choose(index) {
    modal.replaceChildren()
    const top = add(modal, 'div', '', 'cal-line')
    add(top, 'h2', index === picks.length ? 'เพิ่มเรื่อง' : 'เลือกเรื่องแทน').id = 'choose-idea'
    action(top, 'ปิด', () => modal.close())
    const input = add(modal, 'input')
    input.type = 'search'
    input.placeholder = 'ค้นชื่อเรื่อง สถานที่ หรือหมวด'
    input.setAttribute('aria-label', input.placeholder)
    const results = add(modal, 'div', '', 'cal-results')
    const choices = suggestions(
      data,
      picks.filter((_, i) => i !== index),
    ).filter((x) => x.id !== picks[index]?.id)
    function filter() {
      results.replaceChildren()
      for (const { id, pillar, why, repeat, duplicate } of choices) {
        const s = byId.get(id)
        if (
          ![s.title, s.pin, names[pillar], themes[s.theme]]
            .join(' ')
            .toLowerCase()
            .includes(input.value.toLowerCase().trim())
        )
          continue
        const option = action(
          results,
          '',
          () => {
            const next = picks.slice()
            next[index] = { id, pillar }
            modal.close()
            change(next)
            cards.children[index]?.focus()
          },
          'cal-option',
        )
        add(
          option,
          'small',
          names[pillar] + ' · ' + s.pin + (repeat ? ' · ซ้ำเดือนก่อน' : '') + (duplicate ? ' · หัวข้อคล้ายกัน' : ''),
        )
        add(option, 'strong', s.title)
        add(option, 'span', why)
      }
      if (!results.children.length) add(results, 'p', 'ลองค้นด้วยชื่อสถานที่หรือคำที่สั้นลง')
    }
    input.oninput = filter
    filter()
    modal.showModal()
    input.focus()
  }
  function drawStats() {
    stats.replaceChildren()
    toggle.textContent = 'สมดุลเรื่องเล่า · ' + picks.length + ' เรื่อง'
    add(stats, 'p', 'สัดส่วนที่เลือก เทียบกับเป้าหมายระยะยาวของ ' + channels[channel], 'cal-muted')
    const rows = balance(data, picks)
    const under = rows.filter((r) => !r.count).sort((x, y) => y.target - x.target)[0]
    for (const row of rows) {
      const line = add(stats, 'div', '', 'cal-measure')
      const label = add(line, 'div', '', 'cal-line')
      add(label, 'span', names[row.id])
      add(label, 'span', row.share + '% / ' + row.target + '%')
      const track = add(line, 'progress')
      track.max = 100
      track.value = row.share
      track.setAttribute('aria-label', names[row.id])
    }
    if (under)
      add(
        stats,
        'p',
        'ถ้าอยากเพิ่มความหลากหลาย ลองมุม' + names[under.id] + ' ยังไม่ต้องให้ครบทุกรูปแบบในเดือนเดียว',
        'cal-note',
      )
    const review = picks
      .map((p) => byId.get(p.id))
      .filter((s) => s && freshness(s, today, month) !== 'recent')
    add(stats, 'h3', 'ทบทวนแหล่งข้อมูล · ' + review.length + ' เรื่อง')
    add(
      stats,
      'p',
      'เตือนเมื่อยังไม่เคยบันทึก หรือครบ ' +
        reminderDays +
        ' วันนับถึงสิ้นเดือนที่เลือกหรือวันนี้ แล้วแต่วันไหนมาทีหลัง วันทบทวนใช้ร่วมกันทุกแบรนด์และไม่ได้ยืนยันความถูกต้อง',
      'cal-muted',
    )
    for (const item of review) a(stats, item.pin, '/#study/' + item.id, 'cal-review-link')
    const more = add(stats, 'details')
    add(more, 'summary', 'ที่มาของคำแนะนำ')
    add(
      more,
      'p',
      'พิจารณาเหตุการณ์ในบทอ่าน ช่วงแสงกลางวัน ร่างเดิม หมวดที่ยังขาด และวันที่ทบทวน ลดเรื่องซ้ำกับแผนเดือนก่อนในช่องทางนี้ คำแนะนำไม่เปลี่ยนหมวดในร่าง',
    )
    add(
      more,
      'p',
      'เวลากลางวันคำนวณจากละติจูดของจุดอ้างอิง ณ วันที่ 15 ในปีปกติ เป็นค่าประมาณ ไม่บอกสภาพอากาศหรือความปลอดภัยในการเดินทาง',
    )
    a(more, 'สูตรตำแหน่งดวงอาทิตย์ของ NOAA', data.solarSource)
  }
  function sourceBox(card, s) {
    const details = add(card, 'details', '', 'cal-sources')
    const state = freshness(s, today, month)
    const note =
      state === 'unknown'
        ? 'ยังไม่ได้บันทึกวันทบทวน'
        : (state === 'due' ? 'ควรทบทวนอีกครั้ง · ' : 'ทบทวนเมื่อ ') + date(s.checked)
    add(details, 'summary', 'แหล่งข้อมูล · ' + note)
    add(
      details,
      'p',
      'เปิดอ่านต้นฉบับเพื่อตรวจรายละเอียดและวันที่ก่อนใช้ โดยเฉพาะการเข้าถึงสถานที่และข้อมูลที่อาจเปลี่ยนแปลง',
      'cal-muted',
    )
    const original = a(details, 'เปิดบทอ่านและที่มา', s.href, 'cal-review-link')
    original.target = '_blank'
    original.rel = 'noopener noreferrer'
    for (const source of s.sources) {
      const link = a(details, source.title, source.url, 'cal-review-link')
      if (source.locator) add(link, 'small', source.locator)
    }
    const row = add(details, 'div', '', 'cal-tools')
    function mark(on) {
      return async () => {
        const result = await request('calendar', { op: 'review', topic: s.id, on })
        s.checked = result.checked
        render(on ? 'บันทึกวันทบทวนแล้ว' : 'ล้างวันทบทวนแล้ว')
      }
    }
    if (s.sources.length && s.checked !== today) action(row, 'ฉันทบทวนแล้ววันนี้', mark(true))
    if (s.checked) action(row, 'ล้างวันทบทวน', mark(false))
  }
  function render(message = '') {
    cards.replaceChildren()
    status.replaceChildren()
    const state = memory.has(key) ? 'แก้ไขแล้ว ยังไม่ได้บันทึก' : version ? 'แผนที่บันทึกไว้' : 'ข้อเสนอเบื้องต้น ยังไม่ได้บันทึก'
    const msg = add(status, 'span', (message ? message + ' · ' : '') + state, 'cal-muted')
    msg.setAttribute('role', 'status')
    const buttons = add(status, 'div', '', 'cal-tools')
    if (memory.has(key))
      action(buttons, 'คืนค่าเดิม', () => {
        version = data.version
        forget()
        picks = defaults()
        render()
      })
    if (picks.length < capacity) {
      action(buttons, 'เพิ่มเรื่อง', () => choose(picks.length))
      action(buttons, 'เติมเรื่องแนะนำ', () => change(fill(data, picks)))
    }
    if (version || picks.length) {
      const save = action(
        buttons,
        picks.length ? 'บันทึกแผน' : 'ลบแผนเดือนนี้',
        async () => {
          if (!picks.length && !confirm('ลบเฉพาะแผนนี้? บทอ่านและร่างเดิมยังอยู่')) return
          shell.inert = true
          try {
            const response = await request('calendar', { op: 'save', month, brand, channel, version, picks })
            version = data.version = response.version
            data.picks = picks
            forget()
            picks = defaults()
            render(version ? 'บันทึกสำเร็จ' : 'ลบแล้ว')
          } catch (err) {
            msg.textContent = err.message
            action(buttons, 'เปิดแผนล่าสุด', () => {
              if (confirm('ละทิ้งการแก้ไขเฉพาะแผนนี้แล้วเปิดข้อมูลล่าสุด?')) {
                forget()
                window.dispatchEvent(new Event('hashchange'))
              }
            })
          } finally {
            shell.inert = false
          }
        },
        'cal-primary',
      )
      save.disabled = !!version && !memory.has(key)
    }
    for (const [i, pick] of picks.entries()) {
      const s = byId.get(pick.id)
      const card = add(cards, 'section', '', 'cal-card')
      card.tabIndex = -1
      const over = add(card, 'div', '', 'cal-line')
      const select = add(over, 'select')
      select.setAttribute('aria-label', 'หมวดของเรื่อง ' + (i + 1))
      for (const p of pillars) {
        const opt = add(select, 'option', names[p.id])
        opt.value = p.id
        opt.selected = p.id === pick.pillar
      }
      select.onchange = () => change(picks.map((v, k) => (i === k ? { ...v, pillar: select.value } : v)))
      const controls = add(over, 'div', '', 'cal-tools')
      if (i > 0)
        action(controls, 'ขึ้นก่อน', () => {
          const next = picks.slice()
          next.splice(i, 1)
          next.splice(i - 1, 0, pick)
          change(next)
          cards.children[i - 1]?.focus()
        })
      action(controls, 'เปลี่ยนเรื่อง', () => choose(i))
      action(controls, 'เอาออก', () => change(picks.filter((_, k) => i !== k)))
      if (!s) {
        add(card, 'p', 'เรื่องนี้ไม่พร้อมแล้ว กรุณาเลือกเรื่องอื่น')
        continue
      }
      add(card, 'div', s.pin + (s.draft ? ' · มีร่างแล้ว' : ''), 'cal-place')
      a(card, s.title, s.href, 'cal-title')
      const t = timing(s, month)
      const similar = picks.some((other) => other.id !== s.id && byId.get(other.id)?.theme === s.theme)
      const prior = data.previous.some((x) => x.id === s.id)
      const why =
        t.kind === 'any'
          ? t.why + ' · ' + (s.draft ? 'กลับไปเขียนต่อจากร่างเดิมได้' : 'ลองเล่าผ่านมุม' + names[pick.pillar])
          : t.why
      add(card, 'p', why, 'cal-why')
      if (s.writable && s.hook && s.hook !== s.title) add(card, 'p', s.hook, 'cal-hook')
      if (t.kind === 'solar')
        add(
          card,
          'p',
          'กลางวัน ' +
            monthName(month) +
            ' ประมาณ ' +
            time(s.light) +
            ' · ' +
            monthName(shift(month, 6)) +
            ' ประมาณ ' +
            time(s.opposite),
          'cal-muted',
        )
      if (prior || similar)
        add(
          card,
          'p',
          [
            prior ? 'เลือกไว้ในแผนเดือนก่อนด้วย' : '',
            similar ? 'มีเรื่องแนว' + themes[s.theme] + ' อีกเรื่องในเดือนนี้' : '',
          ]
            .filter(Boolean)
            .join(' · '),
          'cal-warn',
        )
      const row = add(card, 'div', '', 'cal-links')
      if (s.writable)
        a(row, s.draft ? 'เปิดร่างเดิม' : 'ลองเขียนเรื่องนี้', '/angles.html?resume=' + brand + '#' + s.id)
      a(row, 'ค้นคว้าต่อ', '/#study/' + s.id)
      a(row, 'ดูแผนที่', '/#map/' + s.id)
      sourceBox(card, s)
    }
    if (!picks.length) add(cards, 'p', 'เลือกเรื่องเองหรือเติมจากคำแนะนำได้ทุกเมื่อ', 'cal-note')
    drawStats()
  }
  render()
}
