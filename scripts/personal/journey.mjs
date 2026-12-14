import { readingSet } from './feedback.mjs'
import { request } from './client.mjs'
import { themes, related, interests, preference, ranked, isDaily } from './paths.mjs'
const find = (p, id) => p.items.find((s) => s.id === id)
const url = (route, id) => '/#' + route + (id ? '/' + id : '')
const write = (op, topic, fields) => request('paths', { op, topic, ...fields })
export async function loadPaths(id, view = '', peer) {
  const query = new URLSearchParams({ view })
  if (id) query.set('topic', id)
  if (view === 'pair' && peer) query.set('peer', peer)
  return request('paths?' + query)
}
function el(parent, tag, text, cls) {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text) node.textContent = text
  parent.append(node)
  return node
}
function link(root, href, title, cls = '') {
  const a = el(root, 'a', title, cls)
  a.href = href
  if (href.startsWith('https://')) {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  }
  return a
}
function button(root, title, fn, active) {
  const b = el(root, 'button', title)
  b.type = 'button'
  if (active !== undefined) b.setAttribute('aria-pressed', String(active))
  b.onclick = async () => {
    b.disabled = true
    try {
      await fn(b)
    } catch (err) {
      alert(err.message)
    } finally {
      b.disabled = false
    }
  }
  return b
}
function group(root) {
  return el(root, 'div', '', 'path-actions')
}
function heading(root, kicker, title) {
  el(root, 'div', kicker, 'path-kicker')
  el(root, 'h1', title)
}
function listItem(root, s, reason, href = s.href) {
  const a = link(root, href, '', 'path-entry')
  el(a, 'small', reason || themes[s.theme] + ' · ' + s.pin)
  el(a, 'strong', s.title)
  return a
}
function map(root, s, p, wide = false) {
  const wrap = el(root, 'section', '', 'locator')
  const line = el(wrap, 'div', '', 'map-caption')
  el(line, 'strong', s.pin)
  const controls = group(line)
  const box = el(wrap, 'div', '', 'map-window')
  const draw = (parent, tag, attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
    parent.append(node)
    return node
  }
  let span = wide ? 360 : 52
  function paint() {
    box.replaceChildren()
    const w = 760,
      h = 354
    const scale = w / span
    const center = wide && span === 360 ? 0 : s.lon
    const half = h / 2 / scale
    const north = wide && span === 360 ? 0 : Math.min(90 - half, Math.max(-90 + half, s.lat))
    const x = (lon) => w / 2 + (((lon - center + 540) % 360) - 180) * scale
    const y = (lat) => h / 2 + (north - lat) * scale
    const svg = draw(box, 'svg', { viewBox: '0 0 760 354', role: 'group', 'aria-label': 'แผนที่ · ' + s.pin })
    for (const dx of [-360, 0, 360])
      draw(svg, 'image', {
        href: '/images/world-land.svg',
        x: w / 2 + (-180 - center + dx) * scale,
        y: y(90),
        width: 360 * scale,
        height: 180 * scale,
        preserveAspectRatio: 'none',
      })
    const interval = span > 100 ? 30 : span > 35 ? 10 : 2
    for (let i = -180; i < 180; i += interval) {
      draw(svg, 'path', { d: 'M' + x(i) + ' 0v354', stroke: '#ffffff25' })
      if (Math.abs(i) <= 90) draw(svg, 'path', { d: 'M0 ' + y(i) + 'h760', stroke: '#ffffff25' })
    }
    const taken = []
    function dot(item, selected) {
      const cx = x(item.lon),
        cy = y(item.lat)
      if (cx < 0 || cx > w || cy < 0 || cy > h) return
      if (!selected && taken.some(([a, b]) => Math.hypot(a - cx, b - cy) < 27)) return
      taken.push([cx, cy])
      const a = draw(svg, 'a', { href: url('map', item.id), 'aria-label': item.pin + ' · ' + item.title })
      draw(a, 'title', {}).textContent = item.pin
      draw(a, 'circle', { cx, cy, r: 20, fill: selected ? '#ffbf514f' : 'transparent' })
      draw(a, 'circle', {
        cx,
        cy,
        r: selected ? 10 : 6,
        stroke: '#fff',
        'stroke-width': 2,
        fill: selected ? '#ef772d' : '#0b4857',
      })
    }
    dot(s, true)
    for (const item of [...related(s, p.items, p), ...p.items]) if (item.id !== s.id) dot(item, false)
    plus.disabled = span <= 13
    minus.disabled = span >= 360
  }
  const minus = el(controls, 'button', '−')
  const plus = el(controls, 'button', '+')
  // These are synchronous controls, so the redraw owns their disabled state.
  minus.onclick = () => {
    span = Math.min(360, span * 2)
    paint()
  }
  plus.onclick = () => {
    span = Math.max(13, span / 2)
    paint()
  }
  minus.setAttribute('aria-label', 'ย่อแผนที่')
  plus.setAttribute('aria-label', 'ขยายแผนที่')
  button(controls, 'ทั่วโลก', () => {
    span = 360
    paint()
  })
  button(controls, 'ใกล้จุดนี้', () => {
    span = 26
    paint()
  })
  paint()
  const foot = el(wrap, 'div', '', 'map-foot')
  el(foot, 'span', 'สีส้มคือจุดอ้างอิงของเรื่อง · แตะจุดอื่นเพื่อไปต่อ')
  if (s.anchor) el(foot, 'span', s.anchor)
  link(foot, s.geoUrl, 'ที่มาของพิกัด')
}
const parallels = {
  'day-20261214-1': {
    'lead-ports': 'ถ้าเรือผ่านหน้าบ้านเรา จะทำอย่างไรให้เรือแวะจอด?',
    'lead-detour': 'ถ้าทางลัดปิด เรือหนึ่งลำต้องอ้อมไกลแค่ไหน?',
    'special-panama': 'อีกฝั่งโลกก็มีทางลัด แต่ลองเดาทิศทางเรือก่อนดูแผนที่',
    dejima: 'เมื่อท่าเรือเป็นประตูรับข่าวสารด้วย',
  },
  'day-20261214-3': {
    water: 'จากเมืองที่ต้องเก็บน้ำ ถึงชุมชนที่ต้องสูบน้ำออก',
    'day-20261214-4': 'ถ้าฝนมาไม่ถึงครึ่งปี เมืองจะเก็บน้ำไว้ที่ไหน?',
  },
  'day-20261214-5': { 'special-nile': 'จากย้ายสะพานข้ามทะเล ไปถึงย้ายวิหารหนีน้ำ' },
}
function links(root, s, p) {
  el(root, 'h2', 'จากเรื่องนี้ ไปไหนต่อดี?')
  for (const other of related(s, p.items, p)) {
    const why =
      other.parent === s.id
        ? 'เรื่องที่ค้นต่อให้คุณ'
        : s.parent === other.id
          ? 'ย้อนอ่านต้นเรื่อง'
          : s.reasons?.[other.id] ||
            parallels[s.id]?.[other.id] ||
            (other.theme === s.theme ? 'อีกมุมของ' + themes[s.theme] : 'ลองเทียบกับ' + themes[other.theme])
    listItem(root, other, why + ' · ' + other.pin)
  }
}
const labels = { later: 'อยากรู้ต่อ', visit: 'อยากไปสัมผัส', less: 'ลดเรื่องแนวนี้' }
async function respond(p, s, kind) {
  await write('signal', s.id, { kind })
  p.signals = p.signals.filter((v) => v.topic !== s.id)
  if (kind !== 'clear') p.signals.unshift({ topic: s.id, kind, theme: s.theme })
}

function feedback(root, p) {
  const enabled = ['personal', 'morning'].includes(p.mode)
  let personal = enabled
  const baseline = readingSet(p, { personal: false }).picks.map(({ s }) => s.id)
  const head = el(root, 'div', '', 'thread-head')
  link(head, '/#saved', 'โลกของฉัน')
  el(head, 'h1', 'อ่านอะไรต่อดี?')
  el(head, 'p', 'สามเรื่อง สามมุมมอง ลองตามเรื่องที่ชอบไปเจอเรื่องที่คาดไม่ถึง')
  const controls = group(root)
  const note = el(root, 'p', '', 'path-minor')
  const status = el(root, 'div', '', 'thread-status')
  status.setAttribute('role', 'status')
  const history = el(root, 'details', '', 'thread-log')
  const summary = el(history, 'summary')
  const log = el(history, 'div')
  const results = el(root, 'div')
  const footer = group(root)
  link(footer, '/#explore', 'สำรวจทุกเรื่อง')
  link(footer, '/#saved', 'ตั้งค่าหรือล้างความเห็น')
  const tabs = []
  if (enabled) {
    for (const [use, text] of [[true, 'จากความเห็นของฉัน'], [false, 'ไม่ใช้ความเห็น']]) {
      const tab = button(controls, text, () => {
        personal = use
        status.replaceChildren()
        draw()
      })
      tabs.push({ tab, use })
    }
  } else {
    link(controls, '/#saved', 'เลือกเปิด “แนะนำในเว็บ”', 'path-primary')
  }

  async function change(s, kind, previous) {
    root.inert = true
    try {
      await respond(p, s, kind)
      draw()
      status.replaceChildren()
      el(status, 'span', (kind === 'clear' ? 'ยกเลิกความเห็นแล้ว' : 'บันทึก “' + labels[kind] + '”') + ' · ' + s.title)
      button(status, 'เลิกทำ', () => change(s, previous, kind))
    } finally {
      root.inert = false
    }
    status.tabIndex = -1
    status.focus()
  }

  function draw() {
    const { picks, signals, scores } = readingSet(p, { personal })
    for (const { tab, use } of tabs) tab.setAttribute('aria-pressed', String(use === personal))
    note.textContent = !enabled
      ? 'คำแนะนำส่วนตัวยังปิดอยู่ ลองอ่านสามหมวดจากคลัง หรือเปิดเพื่อเลือกแนวที่อยากอ่านต่อ'
      : !personal
        ? 'ชุดเปรียบเทียบจากคลังเดียวกัน ข้ามความเห็นของคุณเฉพาะหน้านี้ การตั้งค่าเดิมยังอยู่'
        : !signals.length
          ? 'เลือกใต้ชื่อเรื่องเพื่อปรับชุดถัดไปได้ทันที โดยไม่ต้องให้คะแนนทุกเรื่อง'
          : 'เลือกจากเรื่องที่คุณกดไว้ ถ้ามีหมวดที่คุณยังไม่เคยกด เราจะชวนลองอย่างน้อยหนึ่งเรื่อง'
    if (personal && p.mode === 'morning')
      note.textContent += ' คุณเปิดให้หมวดที่สนใจที่สุดช่วยเลือกเรื่องเช้าไว้ด้วย'
    history.hidden = !signals.length
    if (!signals.length) history.open = false
    summary.textContent = 'ดูและแก้ความเห็นของฉัน · ' + signals.length + ' เรื่อง'
    log.replaceChildren()
    if (signals.length) {
      const changed = picks.filter(({ s }) => !baseline.includes(s.id)).length
      const counted = (kind) => signals.filter((v) => v.kind === kind).length
      el(log, 'p', Object.entries(labels).map(([k, label]) => label + ' ' + counted(k)).join(' · '), 'path-minor')
      el(log, 'p', changed ? 'มี ' + changed + ' เรื่องที่ไม่อยู่ในชุดเปรียบเทียบ' : 'ยังไม่มีชื่อเรื่องใหม่เมื่อเทียบกับชุดที่ไม่ใช้ความเห็น', 'path-minor')
      const less = Object.keys(scores).filter((key) => scores[key] < 0)
      if (less.length) el(log, 'p', 'พักหมวด ' + less.map((key) => themes[key]).join(' · '), 'path-minor')
      for (const { topic, kind } of signals) {
        const s = find(p, topic)
        const row = el(log, 'div', '', 'thread-record')
        listItem(row, s, labels[kind] + ' · ' + themes[s.theme])
        button(row, 'ยกเลิก', () => change(s, 'clear', kind)).setAttribute('aria-label', 'ยกเลิกความเห็นเรื่อง ' + s.title)
      }
    }
    results.replaceChildren()
    if (!picks.length) el(results, 'p', 'ยังไม่มีเรื่องเข้าเงื่อนไข ลองดูชุดที่ไม่ใช้ความเห็นหรือเปิดคลังทั้งหมด')
    for (const { s, source, kind, reason, fresh } of picks) {
      const card = el(results, 'section', '', 'thread-card')
      const intro = fresh ? 'ลองข้ามหมวด' : reason === 'linked' ? 'ตามรอยเรื่องเดิม' : reason === 'theme' ? 'อีกมุมที่คุณสนใจ' : 'จากคลัง'
      const a = link(card, s.href, '')
      el(a, 'small', intro + ' · ' + themes[s.theme])
      el(a, 'h2', s.title)
      el(a, 'span', s.pin, 'path-minor')
      if (kind === 'visit' && s.encounter) el(a, 'p', s.encounter, 'path-minor')
      if (source) {
        const why = el(card, 'p', '', 'thread-why')
        el(why, 'span', (reason === 'linked' ? 'เชื่อมกับเรื่อง' : 'อยู่ในหมวดเดียวกับเรื่อง') + 'ที่คุณกด “' + labels[kind] + '” ')
        link(why, source.href, source.title)
        link(card, '/#pair/' + source.id + '/' + s.id, 'เทียบสองเรื่องนี้', 'path-minor')
      }
      if (personal) {
        const actions = group(card)
        actions.setAttribute('role', 'group')
        actions.setAttribute('aria-label', s.title)
        for (const [k, label] of Object.entries(labels)) button(actions, label, () => change(s, k, 'clear'))
      }
    }
  }
  draw()
}

function choice(root, s, p, onChange) {
  if (p.mode === 'off') {
    link(root, '/#saved', 'เลือกเปิดคำแนะนำจากเรื่องที่สนใจ', 'path-minor')
    return
  }
  const row = group(root)
  const status = el(root, 'div', '', 'path-minor')
  status.setAttribute('role', 'status')
  function draw() {
    const value = p.signals.find((v) => v.topic === s.id)?.kind
    row.replaceChildren()
    for (const [kind, title] of Object.entries(labels)) {
      button(
        row,
        title,
        async () => {
          const next = value === kind ? 'clear' : kind
          await respond(p, s, next)
          status.textContent = next === 'clear' ? 'ยกเลิกแล้ว' : 'จำไว้แล้ว · แตะซ้ำเพื่อยกเลิก'
          draw()
          onChange?.()
        },
        kind === value,
      )
    }
  }
  draw()
}
export function continueStory(root, s, p, hasStudyLink = false) {
  if (!s) return
  const pane = el(root, 'section', '', 'path-panel')
  el(pane, 'div', themes[s.theme], 'path-kicker')
  el(pane, 'h2', 'เรื่องนี้เกิดที่ไหน?')
  map(pane, s, p)
  el(pane, 'div', s.era, 'time-note')
  const row = group(pane)
  if (!hasStudyLink) link(row, url('study', s.id), 'ค้นคว้าต่อ', 'path-primary')
  if (!s.hold) link(row, url('pair', s.id), 'มองสองเรื่องพร้อมกัน')
  link(row, url('rank', s.id), 'เทียบเรื่องน่าอ่าน')
  link(row, url('visit', s.id), 'เทียบจุดหมาย')
  const next = document.createElement('div')
  choice(pane, s, p, () => {
    next.replaceChildren()
    links(next, s, p)
  })
  link(pane, '/#feedback', 'อ่านอะไรต่อดี?', 'path-minor')
  pane.append(next)
  links(next, s, p)
}
export function personalize(root, p) {
  const area = el(root, 'section', '', 'path-panel')
  root.querySelector('h1').after(area)
  el(area, 'h2', 'เลือกว่าจะให้เว็บเรียนรู้อะไร')
  el(
    area,
    'div',
    'ใช้เฉพาะปุ่ม “อยากรู้ต่อ” “อยากไปสัมผัส” และ “ลดเรื่องแนวนี้” ไม่มีการจับเวลาอ่านหรือส่งโน้ตให้ AI',
    'path-minor',
  )
  const opts = group(area)
  const summary = el(area, 'div')
  function draw() {
    opts.replaceChildren()
    summary.replaceChildren()
    for (const [mode, title] of [
      ['off', 'ปิด'],
      ['personal', 'แนะนำในเว็บ'],
      ['morning', 'ช่วยเลือกเรื่องเช้าด้วย'],
    ]) {
      button(
        opts,
        title,
        async () => {
          if (
            mode === 'morning' &&
            p.mode !== mode &&
            !confirm('อนุญาตให้ ChatGPT รับชื่อหมวดที่คุณชอบที่สุดหนึ่งหมวดเพื่อช่วยเลือกเรื่องเช้าไหม? ปิดได้ทุกเมื่อ')
          )
            return
          await write('mode', null, { mode })
          p.mode = mode
          draw()
        },
        mode === p.mode,
      )
    }
    if (p.mode === 'off')
      el(summary, 'div', 'ปิดการเรียนรู้แล้ว ความเห็นเดิมจะไม่ถูกนำมาใช้จนกว่าจะเปิดใหม่', 'path-minor')
    else {
      const chosen = Object.entries(interests(p))
        .filter(([, n]) => n > 0)
        .sort((a, b) => b[1] - a[1])
      el(
        summary,
        'div',
        chosen.length
          ? 'ตอนนี้คุณสนใจ ' + chosen.map(([k]) => themes[k]).join(' · ')
          : 'เมื่ออ่านเรื่อง ลองแตะสิ่งที่สนใจ ระบบจะเรียงเรื่องครั้งถัดไปให้',
        'path-minor',
      )
      if (p.mode === 'morning')
        el(summary, 'div', 'งานตอนเช้ารับเฉพาะชื่อหมวดที่ได้คะแนนบวกสูงสุดหนึ่งหมวด', 'path-minor')
    }
    link(group(summary), '/#feedback', 'อ่านอะไรต่อดี?', 'path-primary')
    if (p.signals.length)
      button(group(summary), 'ล้างความสนใจทั้งหมด', async () => {
        if (!confirm('ล้างเฉพาะความเห็นที่ใช้แนะนำ? เรื่องโปรดและร่างยังอยู่ครบ')) return
        await write('reset')
        p.signals = []
        draw()
      })
  }
  draw()
}
function explore(root, p) {
  heading(root, 'EXPLORE', 'อยากเริ่มจากที่ไหน?')
  const row = group(root)
  for (const [href, title] of [
    ['/#pair', 'มองสองเรื่องพร้อมกัน'],
    ['/explore#earth', 'แผนที่สำรวจโลก'],
    ['/library.html', 'คลังเรื่องยาว'],
    ['/explore#discover', 'คำถามชวนคิด'],
    ['/explore#taste', 'ลองเลือก 3 คำถามในแท็บนี้'],
    ['/explore#connections', 'โยงข้ามเรื่อง'],
    ['/explore#daily', 'เรื่องเล่าบนแผนที่'],
  ])
    link(row, href, title)
  const sorted = [...p.items].sort((a, b) => preference(b, p) - preference(a, p))
  const panel = el(root, 'div', '', 'finder')
  const overview = el(panel, 'div')
  const results = el(panel, 'div')
  const search = el(results, 'input')
  search.type = 'search'
  search.placeholder = 'ค้นชื่อเรื่อง สถานที่ หรือหมวด'
  search.setAttribute('aria-label', 'ค้นเรื่องและสถานที่')
  const count = el(results, 'div', '', 'path-minor')
  const list = el(results, 'div', '', 'found')
  function filter() {
    const term = search.value.trim().toLowerCase()
    const matches = sorted.filter((s) =>
      [s.title, s.pin, themes[s.theme], s.era].join(' ').toLowerCase().includes(term),
    )
    count.textContent = matches.length + ' เรื่อง · เลือกเพื่อดูแผนที่และเรื่องที่เชื่อมกัน'
    list.replaceChildren()
    for (const s of matches) listItem(list, s, null, url('map', s.id))
    overview.replaceChildren()
    if (matches[0]) {
      map(overview, matches[0], p, !term)
      listItem(overview, matches[0], 'เปิดอ่าน · ' + matches[0].pin)
    } else el(overview, 'p', 'ลองใช้ชื่อประเทศหรือคำสั้นลง')
  }
  search.oninput = filter
  filter()
}
function research(root, p) {
  heading(root, 'RESEARCH', 'เรื่องที่อยากรู้ต่อ')
  el(root, 'div', 'จากท้ายบทความ กด “ค้นคว้าต่อ” เพื่อจดคำถาม หรือเลือกให้ฉบับเช้าค้นจากประเด็นสาธารณะ', 'path-minor')
  const row = group(root)
  link(row, '/#explore', 'เลือกเรื่องมาค้นต่อ', 'path-primary')
  link(row, '/explore#lab', 'แฟ้ม Research Lab')
  link(row, '/#rank', 'จัดอันดับเรื่องน่าค้น')
  el(root, 'h2', 'งานค้นต่อของฉบับเช้า')
  if (!p.requests.length) el(root, 'p', 'ยังไม่มีหัวข้อในคิว')
  for (const task of p.requests) {
    const origin = find(p, task.topic),
      answer = find(p, task.result)
    if (origin)
      listItem(
        root,
        answer || origin,
        answer ? 'ค้นต่อจาก ' + origin.title : 'อยู่ในคิว · จัดการคำขอ',
        answer?.href || url('study', origin.id),
      )
  }
  el(root, 'h2', 'แฟ้มจากบทอ่าน')
  if (!p.studies.length) el(root, 'p', 'คำถามที่คุณบันทึกจะอยู่ที่นี่')
  for (const record of p.studies) {
    const original = find(p, record.topic)
    if (original)
      listItem(root, { ...original, title: record.question }, original.title, url('study', original.id))
  }
}
// Retain edits across hash navigation in this tab only. A stale server version still conflicts.
const edits = new Map()
function warn(event) {
  event.preventDefault()
  event.returnValue = ''
}
function clearEdit(id) {
  edits.delete(id)
  if (!edits.size) removeEventListener('beforeunload', warn)
}
function study(root, s, p) {
  link(root, s.href, 'กลับไปอ่านต้นเรื่อง', 'path-kicker')
  el(root, 'h1', s.title)
  el(root, 'div', s.era, 'time-note')
  if (s.sources.length) {
    const more = el(root, 'details')
    el(more, 'summary', 'เปิดแหล่งข้อมูลจากเรื่องนี้')
    for (const r of s.sources) link(more, r.url, r.title, 'path-entry')
  }
  if (s.id.startsWith('lead-')) link(group(root), '/explore#case/' + s.id.slice(5), 'เปิดแฟ้มใน Research Lab')
  if (!s.hold) link(group(root), url('pair', s.id), 'ลองโยงกับอีกเรื่อง')
  const task = p.requests.find((t) => t.topic === s.id)
  if (!s.hold) {
    const area = el(root, 'section', '', 'morning')
    el(area, 'h2', 'ให้ AI ค้นต่อให้')
    el(
      area,
      'div',
      'ส่งเฉพาะชื่อและรหัสเรื่องสาธารณะให้ ChatGPT ค้นอีกมุมในฉบับเช้า วันละหนึ่งคิวในห้าเรื่องเดิม เมื่อพักฉบับเช้าคิวจะรอ',
      'path-minor',
    )
    const row = group(area)
    function queue(active) {
      row.replaceChildren()
      button(
        row,
        active ? 'ยกเลิกคำขอ' : 'ส่งหัวข้อนี้ให้ฉบับเช้า',
        async () => {
          await write('follow', s.id, { on: !active })
          queue(!active)
        },
        active,
      )
      if (active) el(row, 'span', 'อยู่ในคิวแล้ว')
      link(row, '/#research', 'ดูคิวทั้งหมด')
    }
    if (task?.result) link(row, '/#' + task.result, 'เปิดเรื่องที่ค้นต่อให้แล้ว', 'path-primary')
    else queue(!!task)
  } else el(root, 'p', s.hold)
  el(root, 'h2', 'แฟ้มส่วนตัว')
  el(root, 'div', 'คำถามและบันทึกนี้มีแค่คุณที่เห็น', 'path-minor')
  function field(label, value, max, rows) {
    const wrap = el(root, 'label', label)
    const input = el(wrap, 'textarea')
    input.rows = rows
    input.maxLength = max
    input.value = value
    return input
  }
  const draft = edits.get(s.id) || p.study
  const question = field('คำถามของฉัน', draft?.question || s.question || s.title, 400, 2)
  const notes = field('สิ่งที่พบและแหล่งข้อมูล', draft?.notes || '', 12000, 5)
  const row = group(root)
  const status = el(root, 'div', '', 'path-minor')
  status.setAttribute('role', 'status')
  let version = draft?.version || ''
  if (edits.has(s.id)) status.textContent = 'มีข้อความที่ยังไม่ได้บันทึกในแท็บนี้'
  const save = button(row, 'บันทึกแฟ้ม', async () => {
    if (!question.value.trim()) {
      question.focus()
      return
    }
    const payload = { version, question: question.value, notes: notes.value }
    const result = await write('study', s.id, payload)
    version = result.version
    remove.hidden = false
    if (question.value === payload.question && notes.value === payload.notes) {
      clearEdit(s.id)
      status.textContent = 'บันทึกแล้ว'
    } else question.oninput()
  })
  save.className = 'path-primary'
  const remove = button(row, 'ลบแฟ้ม', async () => {
    if (!confirm('ลบแฟ้มส่วนตัวของเรื่องนี้? คำขอฉบับเช้าแยกจากแฟ้มนี้')) return
    await write('study', s.id, { version, erase: true })
    clearEdit(s.id)
    version = ''
    question.value = s.title
    notes.value = ''
    remove.hidden = true
    status.textContent = 'ลบแฟ้มแล้ว'
  })
  remove.hidden = !version
  link(row, '/#research', 'ดูแฟ้มทั้งหมด')
  question.oninput = notes.oninput = () => {
    edits.set(s.id, { version, question: question.value, notes: notes.value })
    addEventListener('beforeunload', warn)
    status.textContent = 'ยังไม่ได้บันทึก'
  }
}
function ranking(root, p, s, kind) {
  const trip = kind === 'visit'
  heading(root, trip ? 'EXPERIENCE' : 'CURIOSITY', trip ? 'อยากไปสัมผัสที่ไหน?' : 'อยากค้นเรื่องไหนต่อ?')
  const row = group(root)
  link(row, url(trip ? 'rank' : 'visit', s?.id), trip ? 'เทียบเรื่องน่าอ่าน' : 'เทียบจุดหมาย')
  link(row, trip ? '/explore#experience' : '/explore#curiosity', 'เครื่องมือจัดอันดับคำถามเดิม')
  if (s) link(row, s.href, 'กลับไปอ่านต้นเรื่อง')
  el(
    root,
    'div',
    trip
      ? 'เทียบไอเดียจากสิ่งที่มองหาได้และข้อจำกัดในบทอ่าน ยังไม่ได้ประเมินความปลอดภัยหรือการเข้าถึง'
      : 'เทียบจำนวนแหล่งอ่านต่อและทางเชื่อมไปเรื่องอื่น คะแนนนี้ใช้จัดลำดับการอ่าน',
    'path-minor',
  )
  const label = el(root, 'label')
  const caption = el(label, 'span')
  const range = el(label, 'input')
  range.type = 'range'
  range.step = 5
  range.value = 50
  const result = el(root, 'div')
  function draw() {
    const mix = Number(range.value)
    caption.textContent =
      'ความสนใจของฉัน ' + (100 - mix) + '% · ' + (trip ? 'ข้อมูลสำหรับไปสัมผัส' : 'ทางค้นต่อ') + ' ' + mix + '%'
    result.replaceChildren()
    const rows = ranked(p.items, p, kind, mix)
    const show = (entry, i) => {
      const { s: item, choice, depth } = entry
      const a = listItem(
        result,
        item,
        'อันดับ ' + (i + 1) + ' · ' + item.pin + (choice === kind ? ' · คุณเลือกไว้' : ''),
      )
      el(
        a,
        'span',
        trip
          ? item.encounter || 'ยังไม่มีรายละเอียดภาคสนาม'
          : item.sources.length + ' แหล่งอ่านต่อ · ' + item.links.length + ' เรื่องเชื่อมโยง',
      )
      if (trip && item.limit) el(a, 'span', item.limit)
      if (item.id === s?.id) a.classList.add('current-topic')
    }
    const current = rows.findIndex((r) => r.s.id === s?.id)
    if (current >= 0) {
      el(result, 'h2', 'เรื่องที่กำลังอ่าน')
      show(rows[current], current)
    }
    el(result, 'h2', 'เรื่องอื่นในอันดับต้น ๆ')
    rows.slice(0, 11).forEach((entry, i) => {
      if (i !== current) show(entry, i)
    })
  }
  if (s) {
    el(root, 'h2', s.title)
    choice(root, s, p, draw)
    root.append(result)
  }
  range.oninput = draw
  draw()
}
export const pairUI = { el, link, group }
export function hub(main, route, id, p) {
  const root = el(main, 'div', '', 'journey ' + (route === 'explore' ? 'wide' : ''))
  const s = find(p, id)
  if (id && !s) {
    heading(root, '', 'ไม่พบเรื่องนี้')
    link(root, '/#explore', 'เลือกเรื่องใหม่')
    return
  }
  if (route === 'feedback') feedback(root, p)
  if (route === 'explore') explore(root, p)
  if (route === 'map' && s) {
    link(root, s.href, 'เปิดเรื่องเต็ม', 'path-kicker')
    el(root, 'h1', s.title)
    continueStory(root, s, p)
    link(root, '/#explore', 'ดูแผนที่รวมทุกเรื่อง', 'path-minor')
  }
  if (route === 'research') research(root, p)
  if (route === 'study' && s) study(root, s, p)
  if (route === 'rank' || route === 'visit') ranking(root, p, s, route === 'visit' ? 'visit' : 'later')
  if (route === 'studio') {
    heading(root, 'STUDIO', 'อยากเล่าเรื่องไหนต่อ?')
    el(root, 'h2', 'เรื่องเดียว สองแบรนด์')
    el(root, 'p', 'เปิดอ่านและแก้โพสต์ Facebook กับ Instagram สลับแบรนด์ได้ในหน้าเดียว ถ้าเคยบันทึกไว้จะเห็นร่างล่าสุดก่อน')
    listItem(
      root,
      { title: 'ทำไมกังหันลมต้องยกน้ำขึ้นสูง?', href: '/angles.html?posts=both#water' },
      'คินเดอร์ไดก์ · ตามทางน้ำ หรือเดินดูว่าแถวกังหันซ่อนอะไรไว้',
    )
    listItem(
      root,
      { title: 'ถ้าข่าวต่างประเทศต้องรอเรือเข้า', href: '/angles.html?posts=both#dejima' },
      'เดจิมะ · ตามข่าวไปถึงโชกุน หรือเดินตามขอบเกาะที่หายไป',
    )
    const promo = link(root, '/#calendar', '', 'cal-promo')
    el(promo, 'small', 'แผนเรื่องรายเดือน')
    el(promo, 'strong', 'เดือนนี้เล่าอะไรดี?')
    el(promo, 'span', 'ดูเรื่องที่เข้ากับฤดูกาล เช็กหัวข้อซ้ำ แล้วเลือกเก็บไว้ให้แต่ละแบรนด์')
    for (const [href, title, desc] of [
      ['/angles.html', 'เขียนจากบทอ่าน', 'เลือกมุมเล่าให้หมอๆ ตะลุยโลก หรือ Patourlogy'],
      ['/#saved', 'กลับไปเขียนร่างที่บันทึก', 'เปิดร่างล่าสุดของแต่ละแบรนด์'],
      ['/explore#bank', 'คลังไอเดีย', 'เรื่องที่เลือกไว้สำหรับแบรนด์และการเดินทาง'],
      ['/explore#editorial', 'Editorial Bridge', 'เขียนและตรวจชุดงานจากแฟ้มวิจัย'],
    ])
      listItem(root, { title, href }, desc)
    el(root, 'h2', 'เลือกจากฉบับเช้า')
    for (const s of p.items.filter((s) => isDaily(s.id)).slice(0, 5))
      listItem(root, s, 'เริ่มร่าง · ' + s.pin, '/angles.html#' + s.id)
  }
}
