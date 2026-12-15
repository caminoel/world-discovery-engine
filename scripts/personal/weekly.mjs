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
  const plan = add(root, 'section', '', 'wk-plan')
  const reserve = add(root, 'section', '', 'wk-reserve')
  const review = add(root, 'div', '', 'wk-review')
  const queue = add(root, 'section', '', 'wk-queue')
  const next = add(root, 'section', '', 'wk-next')
  const selections = [new Set(), new Set()]
  let reserveMode = false
  let data = initial,
    busy = false,
    full = false
  const { launch } = launcher(root, null, (id) => {
    info.textContent = 'บันทึกร่างแล้ว · ถ้าตรวจครบแล้ว กด “ตรวจแล้ว” เพื่อเก็บเรื่องนี้'
    root.querySelector('[data-topic="' + id + '"] button')?.focus()
  })
  function task(parent, label, body, message) {
    const button = action(parent, label, () => send(body, message))
    button.className = body.op === 'store' ? 'wk-store' : 'wk-minor'
  }
  async function send(body, message) {
    if (busy || !root.isConnected) return
    busy = true
    info.textContent = 'กำลังบันทึก…'
    root.setAttribute('aria-busy', 'true')
    for (const area of [plan, reserve, review, queue, next]) area.inert = true
    let saved = false
    try {
      await request('rewrites', body)
      saved = true
      if (body.op === 'week') selections[0].clear()
      if (body.op === 'reserveWeek') selections[1].clear()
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
      for (const area of [plan, reserve, review, queue, next]) area.inert = false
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
  function drawReserve(stock) {
    reserve.replaceChildren()
    const waiting = stock.filter((i) => i.state === 'pending')
    const ready = stock.filter((i) => i.reviewed)
    const check = stock.length - waiting.length - ready.length
    const head = add(reserve, 'div', '', 'wk-row')
    add(head, 'h2', 'คลังสำรอง · หมอๆ ตะลุยโลก')
    add(head, 'strong', 'พร้อมใช้ ' + ready.length + ' / 7 เรื่อง')
    const meter = add(reserve, 'div', '', 'wk-meter')
    meter.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < 7; i++)
      add(
        meter,
        'span',
        '',
        i < ready.length
          ? 'checked'
          : i < ready.length + check
            ? 'written'
            : i < stock.length
              ? 'waiting'
              : '',
      )
    add(
      reserve,
      'p',
      'รอตรวจ ' + check + '　·　รอเขียน ' + waiting.length + '　·　รับเพิ่มได้ ' + (7 - stock.length) + ' เรื่อง',
    )
    add(reserve, 'small', 'เก็บเรื่องที่ยังไม่กำหนดวันไว้ที่นี่ เปิดอ่านแล้วกด “ตรวจแล้ว” จึงจะนำไปเติมวันว่างได้', 'wk-muted')
    if (stock.length < 7) action(reserve, 'เลือกเรื่องสำรอง', () => switchQueue(true), 'wk-primary')
    if (stock.length) {
      const list = add(reserve, 'details')
      list.open = !!check
      add(list, 'summary', 'เปิดคลัง ' + stock.length + ' เรื่อง')
      for (const item of [...stock].sort(
        (a, b) => Number(b.state === 'ready' && !b.reviewed) - Number(a.state === 'ready' && !a.reviewed),
      )) {
        const { tools, txt } = row(list, item)
        const ticket = item.ticket
        if (item.state === 'pending') {
          add(txt, 'small', 'รอเขียน · คิวสำรองที่ ' + (waiting.indexOf(item) + 1))
          action(
            tools,
            'ถอนจากคิว',
            () => {
              if (confirm('ถอน “' + item.title + '” จากคิวสำรอง?'))
                send({ op: 'cancel', ticket }, 'ถอนออกจากคิวสำรองแล้ว')
            },
            'wk-minor',
          )
          continue
        }
        add(
          txt,
          'small',
          item.reviewed ? 'พร้อมใช้ · ตรวจแล้ว ' + date(item.reviewed) : 'รอตรวจ · เขียนเมื่อ ' + date(item.done),
        )
        launch(tools, item.topic, 'connected-world', 'เปิดโพสต์', 'wk-minor', ticket)
        task(
          tools,
          item.reviewed ? 'ย้ายกลับไปรอตรวจ' : 'ตรวจแล้ว',
          { op: 'review', ticket, reviewed: !item.reviewed },
          item.reviewed ? 'ย้ายกลับไปรอตรวจแล้ว' : 'สำรองไว้พร้อมใช้แล้ว',
        )
        task(tools, 'ย้ายออกจากคลัง', { op: 'release', ticket }, 'คืนเรื่องให้รายการปกติแล้ว · ยังไม่ได้กำหนดวัน')
      }
    }
  }
  function switchQueue(value) {
    reserveMode = value
    full = false
    draw()
    next.scrollIntoView({ block: 'start' })
  }
  function drawPlan(stock) {
    plan.replaceChildren()
    const { items, days, today } = data
    const assigned = new Map(items.filter((i) => i.connectedDay).map((i) => [i.connectedDay, i]))
    const pool = items.filter((i) => i.state === 'ready' && !i.connectedDay && !i.reserve).reverse()
    const backup = stock.filter((i) => i.reviewed).sort((a, b) => a.done.localeCompare(b.done))
    const choices = [...pool, ...backup]
    const gaps = days.filter((day) => !assigned.has(day))
    const count = 7 - gaps.length
    const heading = add(plan, 'div', '', 'wk-row')
    add(heading, 'h2', 'หมอๆ ตะลุยโลก · วันละ 1 โพสต์')
    add(heading, 'strong', count === 7 ? 'ครบ 7 วันแล้ว' : 'วางแผนแล้ว ' + count + ' / 7 วัน')
    add(
      plan,
      'p',
      date(days[0]) +
        ' – ' +
        date(days[6]) +
        ' · หนึ่งเรื่องต่อวัน เลือกใช้ฉบับ Facebook หรือ Instagram ได้ · ไม่มีการโพสต์อัตโนมัติ',
      'wk-muted',
    )
    const strip = add(plan, 'div', '', 'wk-strip')
    for (const day of days) {
      const item = assigned.get(day)
      const cell = add(strip, 'div', '', item ? 'wk-set' : '')
      const label = new Date(day).toLocaleDateString('th-TH', { weekday: 'short', timeZone: 'Asia/Bangkok' })
      add(cell, 'small', label)
      add(cell, 'strong', String(Number(day.slice(-2))))
      add(cell, 'small', item ? 'จัดแล้ว' : 'ว่าง')
    }
    const show = (day, i) => {
      const { txt, tools } = row(plan, i)
      txt.prepend(
        add(
          document.createDocumentFragment(),
          'small',
          (day === today ? 'วันนี้ · ' : '') + date(day) + (i.reviewed ? ' · ตรวจแล้ว' : ' · รอตรวจ'),
        ),
      )
      launch(tools, i.topic, 'connected-world', 'เปิดโพสต์', 'wk-minor', i.ticket)
      if (day !== today)
        action(
          tools,
          'เอาออก',
          () => {
            if (confirm('เอาเรื่องนี้ออกจากแผนวันที่ ' + date(day) + '? ร่างและผล AI จะยังอยู่'))
              send({ op: 'freeDay', day, ticket: i.ticket }, 'คืนช่องว่างให้วันที่ ' + date(day) + ' แล้ว')
          },
          'wk-minor',
        )
    }
    if (assigned.has(today)) show(today, assigned.get(today))
    const fill = (rows) => {
      const useReserve = !!rows[0][1].reserve
      const names = rows.map(([day, item]) => date(day) + ' · ' + item.title)
      if (
        confirm(
          [
            useReserve ? 'นำเรื่องออกจากคลังสำรองไปใส่แผน?' : 'บันทึกแผนหมอๆ ตะลุยโลก?',
            ...names,
            'ยังไม่มีการเผยแพร่หรือตั้งเวลาโพสต์',
          ].join('\n'),
        )
      )
        send(
          {
            op: useReserve ? 'useReserve' : 'planDays',
            slots: rows.map(([day, item]) => ({ day, ticket: item.ticket })),
          },
          'บันทึกแผนแล้ว ' + rows.length + ' วัน · ยังไม่ได้เผยแพร่',
        )
    }
    if (gaps.length && pool.length) {
      const n = Math.min(gaps.length, pool.length)
      const tools = add(plan, 'div', '', 'wk-buttons')
      action(
        tools,
        'จัด ' + n + ' เรื่องลงวันว่าง',
        () => fill(gaps.slice(0, n).map((day, i) => [day, pool[i]])),
        'wk-primary',
      )
      add(tools, 'small', 'เริ่มจากผล AI ล่าสุด · ดูรายชื่อก่อนยืนยันได้')
    }
    if (gaps.length && backup.length) {
      const n = Math.min(gaps.length, backup.length)
      action(
        plan,
        'เติม ' + n + ' วันจากคลังสำรอง',
        () => fill(gaps.slice(0, n).map((day, i) => [day, backup[i]])),
        'wk-use-reserve',
      )
    }
    for (const day of days) {
      const item = assigned.get(day)
      if (item) show(day, item)
      else if (choices.length) {
        const line = add(plan, 'div', '', 'wk-slot')
        const label = add(line, 'label', date(day))
        const select = add(line, 'select')
        label.htmlFor = select.id = 'cw-' + day
        add(select, 'option', 'เลือกเรื่องสำหรับวันนี้').value = ''
        for (const r of choices)
          add(
            select,
            'option',
            (r.reserve ? 'จากคลังสำรอง · ' : r.reviewed ? 'ตรวจแล้ว · ' : '') + r.title,
          ).value = r.ticket
        const save = action(
          line,
          'ใส่ในแผน',
          () => fill([[day, choices.find((i) => i.ticket === select.value)]]),
          'wk-minor',
        )
        select.onchange = () => {
          save.disabled = !select.value
        }
        save.disabled = true
      }
    }
    if (gaps.length > choices.length)
      add(
        plan,
        'p',
        'ยังต้องมีงานเขียนเสร็จเพิ่มอีก ' + (gaps.length - choices.length) + ' เรื่องเพื่อให้ครบ 7 วัน · ดูคิวเขียนด้านล่าง',
        'wk-muted',
      )
  }
  function draw() {
    const stock = data.items.filter((i) => i.reserve)
    const ordinary = data.items.filter((i) => !i.reserve)
    drawPlan(stock)
    drawReserve(stock)
    review.replaceChildren()
    queue.replaceChildren()
    next.replaceChildren()
    const pending = ordinary.filter((i) => i.state === 'pending')
    const ready = ordinary.filter((i) => i.state === 'ready' && !i.reviewed).reverse()
    const archived = ordinary.filter((i) => i.reviewed || i.state === 'skipped').reverse()
    const used = reserveMode ? stock.length : pending.length
    const remaining = Math.max(0, 7 - used)
    const picked = selections[Number(reserveMode)]
    const other = selections[Number(!reserveMode)]
    for (const set of selections)
      for (const id of set) if (!data.candidates.some((c) => c.id === id)) set.delete(id)
    progress.textContent = data.items.length
      ? 'คิวหลัก · รอตรวจ ' + ready.length + ' เรื่อง　·　รอเขียน ' + pending.length + ' เรื่อง'
      : 'เริ่มจากเลือก 7 เรื่องด้านล่าง แล้วกลับมาจัดวันเมื่อ AI เขียนเสร็จ'
    if (data.mode === 'off')
      add(review, 'p', 'พักฉบับเช้าอยู่ · เลือกเก็บไว้ได้ คิวจะเริ่มเดินเมื่อเปิดรับใน “โลกของฉัน”', 'wk-paused')
    if (ready.length) {
      add(review, 'h2', 'ตรวจงานรอบก่อน')
      add(review, 'p', 'เปิดอ่านและบันทึกร่างที่ชอบก่อนกด “ตรวจแล้ว” ปุ่มนี้ใช้จัดรายการ ไม่มีการเผยแพร่')
      for (const item of ready) {
        const { txt, tools } = row(review, item)
        add(
          txt,
          'small',
          'เขียนเมื่อ ' +
            date(item.done) +
            (item.connectedOnly ? ' · หมอๆ ตะลุยโลก' : ' · 4 ฉบับ') +
            (item.connectedDay ? ' · แผนหมอๆ ' + date(item.connectedDay) : ''),
        )
        launch(
          tools,
          item.topic,
          item.connectedOnly ? 'connected-world' : 'both',
          item.connectedOnly ? 'เปิดโพสต์' : 'อ่านและแก้ 4 โพสต์',
          'wk-primary',
          item.ticket,
        )
        task(
          tools,
          'ตรวจแล้ว',
          { op: 'review', ticket: item.ticket, reviewed: true },
          'ย้ายไป “ตรวจแล้ว” · ยังเปิดอ่านหรือย้ายกลับได้',
        )
        if (!item.connectedDay && stock.length < 7)
          task(tools, 'เก็บสำรอง', { op: 'store', ticket: item.ticket }, 'ย้ายไปคลังสำรองแล้ว · รอตรวจ')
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
          launch(
            tools,
            item.topic,
            item.connectedOnly ? 'connected-world' : 'both',
            'เปิดอ่านอีกครั้ง',
            'wk-minor',
            item.ticket,
          )
          task(tools, 'ย้ายกลับ', { op: 'review', ticket: item.ticket, reviewed: false }, 'ย้ายกลับไปรอตรวจแล้ว')
          if (!item.connectedDay && stock.length < 7)
            task(tools, 'เก็บสำรอง', { op: 'store', ticket: item.ticket }, 'ย้ายไปคลังสำรองแล้ว')
        } else
          add(
            txt,
            'small',
            item.connectedOnly ? 'ข้อมูลไม่พอ · ข้ามคิวสำรองแล้ว' : 'ข้อมูลไม่พอสำหรับ 4 โพสต์ · ข้ามเรื่องนี้แล้ว',
          )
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
    add(next, 'h2', 'เลือกเรื่องให้ AI เขียน')
    const tabs = add(next, 'div', '', 'wk-buttons wk-modes')
    for (const [i, title] of ['คิวหลัก', 'คิวสำรอง'].entries()) {
      const button = action(tabs, title + (selections[i].size ? ' · เลือกไว้ ' + selections[i].size : ''), () =>
        switchQueue(!!i),
      )
      button.setAttribute('aria-pressed', String(reserveMode === !!i))
    }
    add(
      next,
      'p',
      reserveMode
        ? 'เฉพาะหมอๆ ตะลุยโลก · เขียนเพิ่มวันละ 1 เรื่องในรอบเช้าเดิม จนหมดคิวที่คุณยืนยัน ได้ทั้ง Facebook และ Instagram'
        : 'เตรียม 7 เรื่องสำหรับ 7 วัน · AI เขียนวันละ 1 เรื่องในรอบ 06.00 น. เวลาไทย แต่ละเรื่องมีฉบับ Facebook และ Instagram ของทั้งสองแบรนด์ เลือกใช้ Patourlogy แยกได้',
    )
    if (!remaining) {
      add(
        next,
        'p',
        reserveMode ? 'คลังและคิวสำรองรวมครบ 7 เรื่องแล้ว' : 'มีเรื่องรอครบ 7 รอบเช้าแล้ว ไม่ต้องเลือกเพิ่ม',
        'wk-paused',
      )
      return
    }
    const rows = data.candidates.filter((r) => !other.has(r.id))
    if (!rows.length) {
      add(next, 'p', 'ยังไม่มีเรื่องใหม่ที่อยู่นอกคิวและร่างเดิม ลองกลับมาเมื่อมีฉบับใหม่')
      return
    }
    add(next, 'p', 'จากฉบับ 7 วันล่าสุดและคลังเรื่อง · เว้นเรื่องที่มีร่างหรืออยู่ในคิวแล้ว', 'wk-muted')
    const top = add(next, 'div', '', 'wk-buttons')
    const n = Math.min(remaining, rows.length)
    action(
      top,
      reserveMode ? 'เลือกสำรอง ' + n + ' เรื่อง' : n === 7 ? 'เลือกให้ครบ 7 วัน' : 'เลือกเพิ่ม ' + n + ' เรื่อง',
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
      reserveMode ? 'ยืนยันคิวสำรอง' : 'ยืนยันเข้าคิว',
      () => {
        if (!picked.size || picked.size > remaining) return
        const topics = [...picked]
        const names = topics.map((id, i) => i + 1 + '. ' + rows.find((r) => r.id === id).title)
        const message = [
          reserveMode ? 'ให้ AI เขียนสำรองสำหรับหมอๆ ตะลุยโลก วันละ 1 เรื่องเพิ่มจากคิวหลัก?' : 'ให้ AI เขียนตามลำดับนี้?',
          ...names,
          '',
          'ใช้เฉพาะบทอ่านและแหล่งเดิม · ไม่มีค่า API เพิ่ม',
          'เก็บผลแยกจากร่าง ไม่โพสต์หรือส่งออก',
          data.mode === 'off' ? 'ตอนนี้พักคิวอยู่' : 'ทำได้วันละ 1 เรื่อง หากข้อมูลไม่พอจะข้าม',
        ].join('\n')
        if (confirm(message))
          send(
            { op: reserveMode ? 'reserveWeek' : 'week', topics },
            (reserveMode ? 'เข้าคิวสำรองแล้ว ' : 'เข้าคิวแล้ว ') +
              topics.length +
              ' เรื่อง · กลับมาหน้านี้สัปดาห์หน้าเพื่อตรวจพร้อมกันได้',
          )
      },
      'wk-primary',
    )
    function update() {
      ;[...tabs.children].forEach((button, i) => {
        button.textContent =
          (i ? 'คิวสำรอง' : 'คิวหลัก') + (selections[i].size ? ' · เลือกไว้ ' + selections[i].size : '')
      })
      number.textContent =
        'เลือกเพิ่ม ' +
        picked.size +
        (reserveMode ? ' เรื่อง · รวมคลังและคิว ' : ' เรื่อง · รวมคิวเดิม ') +
        (used + picked.size) +
        ' / 7 เรื่อง'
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
        : [...new Set([...shortlist(rows, 7), ...rows.filter((r) => picked.has(r.id))])]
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
      if (rows.length > 7)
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
    add(next, 'p', 'คิวเขียนแยกจากแผนลงโพสต์ · ถ้าข้อมูลไม่พอ AI จะข้ามเรื่องนั้น', 'wk-muted')
  }
  draw()
}
