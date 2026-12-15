import { request } from './client.mjs'
import { launcher } from './writing.mjs'

const lens = { map: 'แผนที่', exchange: 'โลกเชื่อมกัน', history: 'ประวัติศาสตร์', landscape: 'ภูมิประเทศ' }
function add(root, tag, text, cls) {
  const el = document.createElement(tag)
  el.textContent = text || ''
  if (cls) el.className = cls
  root.append(el)
  return el
}
function date(day) {
  return new Date(day + 'T00:00:00+07:00').toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Bangkok',
  })
}
function action(root, title, run, cls) {
  const button = add(root, 'button', title, cls)
  button.type = 'button'
  button.onclick = run
  return button
}

// Prefer different subjects, then fill the remaining places chronologically.
export function shortlist(rows, n) {
  const seen = new Set(),
    first = [],
    more = []
  for (const row of rows) {
    const key = row.lens || 'other'
    if (seen.has(key)) more.push(row)
    else first.push(row)
    seen.add(key)
  }
  return [...first, ...more].slice(0, n)
}

export function weekly(main, initial) {
  const root = add(main, 'section', '', 'wk')
  const bar = add(root, 'div', '', 'wk-row')
  add(bar, 'a', '‹ งานเขียนทั้งหมด').href = '/#studio'
  add(bar, 'a', 'ปฏิทินรายเดือน').href = '/#calendar'
  const hero = add(root, 'div', '', 'wk-hero')
  add(hero, 'small', 'งานเขียน  /  ' + date(initial.today))
  add(hero, 'h1', 'รอบสัปดาห์')
  const progress = add(hero, 'p')
  const info = add(root, 'div', '', 'wk-info')
  info.setAttribute('role', 'status')
  const review = add(root, 'div', '', 'wk-review')
  const queue = add(root, 'section', '', 'wk-queue')
  const next = add(root, 'section', '', 'wk-next')
  const picked = new Set()
  let data = initial,
    busy = false,
    full = false
  const { launch } = launcher(root, null, (id) => {
    info.textContent = 'บันทึกร่างแล้ว · ถ้าตรวจครบแล้ว กด “ตรวจแล้ว” เพื่อเก็บเรื่องนี้'
    review.querySelector('[data-topic="' + id + '"] button')?.focus()
  })
  function task(parent, label, body, message) {
    const button = action(parent, label, () => send(body, message))
    button.className = 'wk-minor'
  }
  async function send(body, message) {
    if (busy || !root.isConnected) return
    busy = true
    info.textContent = 'กำลังบันทึก…'
    root.setAttribute('aria-busy', 'true')
    for (const area of [review, queue, next]) area.inert = true
    let saved = false
    try {
      await request('rewrites', body)
      saved = true
      if (body.op === 'week') picked.clear()
      data = await request('rewrites?view=week')
      if (!root.isConnected) return
      draw()
      info.textContent = message
    } catch {
      info.textContent = saved
        ? 'บันทึกแล้ว แต่โหลดรายการใหม่ไม่ได้ กรุณาเปิดรอบสัปดาห์อีกครั้ง'
        : 'ยังยืนยันผลไม่ได้ กรุณาโหลดรายการล่าสุดก่อนลองใหม่'
      action(info, 'โหลดล่าสุด', () => location.reload())
    } finally {
      busy = false
      root.removeAttribute('aria-busy')
      for (const area of [review, queue, next]) area.inert = false
      if (root.isConnected) info.scrollIntoView({ block: 'nearest' })
    }
  }
  function row(parent, item) {
    const line = add(parent, 'div', '', 'wk-item')
    line.dataset.topic = item.topic
    const txt = add(line, 'div')
    add(txt, 'strong', item.title)
    return { txt, tools: add(line, 'div', '', 'wk-buttons') }
  }
  function draw() {
    review.replaceChildren()
    queue.replaceChildren()
    next.replaceChildren()
    const pending = data.items.filter((i) => i.state === 'pending')
    const ready = data.items.filter((i) => i.state === 'ready' && !i.reviewed).reverse()
    const archived = data.items.filter((i) => i.reviewed || i.state === 'skipped').reverse()
    const remaining = Math.max(0, 7 - pending.length)
    for (const id of picked) if (!data.candidates.some((c) => c.id === id)) picked.delete(id)
    progress.textContent =
      ready.length || pending.length
        ? 'รอตรวจ ' + ready.length + ' เรื่อง　·　รอเขียน ' + pending.length + ' เรื่อง'
        : 'เริ่มด้วย 3 เรื่อง แล้วกลับมาตรวจพร้อมกันสัปดาห์หน้า'
    if (data.mode === 'off')
      add(review, 'p', 'พักฉบับเช้าอยู่ · เลือกเก็บไว้ได้ คิวจะเริ่มเดินเมื่อเปิดรับใน “โลกของฉัน”', 'wk-paused')
    if (ready.length) {
      add(review, 'h2', 'ตรวจงานรอบก่อน')
      add(review, 'p', 'เปิดอ่านและบันทึกร่างที่ชอบก่อนกด “ตรวจแล้ว” ปุ่มนี้ใช้จัดรายการ ไม่มีการเผยแพร่')
      for (const item of ready) {
        const { txt, tools } = row(review, item)
        add(txt, 'small', 'เขียนเมื่อ ' + date(item.done) + ' · 4 โพสต์')
        launch(tools, item.topic, 'both', 'อ่านและแก้ 4 โพสต์', 'wk-primary', item.ticket)
        task(
          tools,
          'ตรวจแล้ว',
          { op: 'review', ticket: item.ticket, reviewed: true },
          'ย้ายไป “ตรวจแล้ว” · ยังเปิดอ่านหรือย้ายกลับได้',
        )
      }
    }
    if (archived.length) {
      const past = add(review, 'details')
      add(
        past,
        'summary',
        'ตรวจแล้ว ' +
          archived.filter((r) => r.reviewed).length +
          ' · ข้อมูลไม่พอ ' +
          archived.filter((r) => r.state === 'skipped').length,
      )
      for (const item of archived) {
        const { txt, tools } = row(past, item)
        if (item.reviewed) {
          add(txt, 'small', 'ตรวจแล้ว ' + date(item.reviewed))
          launch(tools, item.topic, 'both', 'เปิดอ่านอีกครั้ง', 'wk-minor', item.ticket)
          task(tools, 'ย้ายกลับ', { op: 'review', ticket: item.ticket, reviewed: false }, 'ย้ายกลับไปรอตรวจแล้ว')
        } else add(txt, 'small', 'ข้อมูลไม่พอสำหรับ 4 โพสต์ · ข้ามเรื่องนี้แล้ว')
      }
    }
    if (pending.length) {
      add(queue, 'h2', 'คิวที่เลือกไว้')
      pending.forEach((item, i) => {
        const { txt, tools } = row(queue, item)
        txt.prepend(add(document.createDocumentFragment(), 'small', 'ลำดับ ' + (i + 1)))
        action(
          tools,
          'ถอนจากคิว',
          () => {
            if (confirm('ถอน “' + item.title + '” จากคิวเขียน?'))
              send({ op: 'cancel', ticket: item.ticket }, 'ถอนจากคิวแล้ว')
          },
          'wk-minor',
        )
      })
    }
    add(next, 'h2', 'เลือกเรื่องรอบถัดไป')
    add(
      next,
      'p',
      'เรื่องละ 4 โพสต์ สำหรับ Facebook และ Instagram ของทั้งสองแบรนด์ · เขียนตามลำดับที่เลือก วันละ 1 เรื่องในรอบ 06.00 น. เวลาไทย',
    )
    if (!remaining) {
      add(next, 'p', 'มีเรื่องรอครบ 7 รอบเช้าแล้ว ไม่ต้องเลือกเพิ่ม', 'wk-paused')
      return
    }
    const rows = data.candidates
    if (!rows.length) {
      add(next, 'p', 'ยังไม่มีเรื่องใหม่ที่อยู่นอกคิวและร่างเดิม ลองกลับมาเมื่อมีฉบับใหม่')
      return
    }
    add(next, 'p', 'จากฉบับ 7 วันล่าสุดและคลังเรื่อง · เว้นเรื่องที่มีร่างหรืออยู่ในคิวแล้ว', 'wk-muted')
    const top = add(next, 'div', '', 'wk-buttons')
    const n = Math.min(remaining, rows.length, 3)
    action(
      top,
      'ลองจัด ' + n + ' เรื่องต่างมุม',
      () => {
        picked.clear()
        for (const r of shortlist(rows, n)) picked.add(r.id)
        paint()
      },
      'wk-suggest',
    )
    action(
      top,
      'ล้างที่เลือก',
      () => {
        picked.clear()
        paint()
      },
      'wk-minor',
    )
    const panel = add(next, 'div', '', 'wk-options')
    const tray = add(next, 'div', '', 'wk-tray')
    const number = add(tray, 'strong')
    number.setAttribute('aria-live', 'polite')
    const submit = action(
      tray,
      'ยืนยันเข้าคิว',
      () => {
        if (!picked.size || picked.size > remaining) return
        const topics = [...picked]
        const names = topics.map((id, i) => i + 1 + '. ' + rows.find((r) => r.id === id).title)
        const message = [
          'ให้ AI เขียนตามลำดับนี้?',
          ...names,
          '',
          'ใช้เฉพาะบทอ่านและแหล่งเดิม · ไม่มีค่า API เพิ่ม',
          'เก็บผลแยกจากร่าง ไม่โพสต์หรือส่งออก',
          data.mode === 'off' ? 'ตอนนี้พักคิวอยู่' : 'ทำได้วันละ 1 เรื่อง หากข้อมูลไม่พอจะข้าม',
        ].join('\n')
        if (confirm(message))
          send(
            { op: 'week', topics },
            'เข้าคิวแล้ว ' + topics.length + ' เรื่อง · กลับมาหน้านี้สัปดาห์หน้าเพื่อตรวจพร้อมกันได้',
          )
      },
      'wk-primary',
    )
    function update() {
      number.textContent =
        'เลือก ' + picked.size + ' / ' + remaining + ' เรื่อง · สูงสุด ' + picked.size * 4 + ' โพสต์'
      submit.disabled = !picked.size || picked.size > remaining
      for (const input of panel.querySelectorAll('input')) {
        const order = [...picked].indexOf(input.value)
        input.checked = order !== -1
        input.disabled = !input.checked && picked.size >= remaining
        input.parentElement.querySelector('small').textContent =
          (order >= 0 ? 'คิวใหม่ ' + (order + 1) + '　·　' : '') + input.dataset.hint
      }
    }
    function paint() {
      panel.replaceChildren()
      const display = full
        ? rows
        : [...new Set([...shortlist(rows, 6), ...rows.filter((r) => picked.has(r.id))])]
      for (const entry of display) {
        const card = add(panel, 'label')
        const input = add(card, 'input')
        input.type = 'checkbox'
        input.value = entry.id
        input.dataset.hint =
          (entry.day ? date(entry.day) : 'คลังเรื่อง') + ' · ' + (lens[entry.lens] || 'ชวนสงสัย')
        const text = add(card, 'span')
        add(text, 'small')
        add(text, 'strong', entry.title)
        if (entry.encounter) add(text, 'span', entry.encounter)
        input.onchange = () => {
          if (input.checked) picked.add(entry.id)
          else picked.delete(entry.id)
          update()
        }
      }
      if (rows.length > 6)
        action(
          panel,
          full ? 'ย่อรายการ' : 'ดูทั้งหมด ' + rows.length + ' เรื่อง',
          () => {
            full = !full
            paint()
          },
          'wk-minor',
        )
      update()
    }
    paint()
    add(next, 'p', 'ผล AI รอคุณตรวจเสมอ · ไม่มีการตั้งเวลาโพสต์หรือเผยแพร่', 'wk-muted')
  }
  draw()
}
