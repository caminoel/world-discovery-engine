import { storyActions } from './actions.mjs'
import { hub, pairUI, continueStory, personalize, loadPaths } from './journey.mjs'
import { readingSet } from './feedback.mjs'
import { preference, themes } from './paths.mjs'
import { request, dateOf } from './client.mjs'
const main = document.querySelector('main')
const lens = { history: 'ประวัติศาสตร์', exchange: 'โลกเชื่อมกัน', map: 'อ่านแผนที่', landscape: 'ภูมิประเทศ' }
const date = (day) =>
  new Date(day + 'T12:00:00+07:00').toLocaleDateString('th-TH', {
    dateStyle: 'long',
    timeZone: 'Asia/Bangkok',
  })
function add(root, tag, text, cls) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (cls) el.className = cls
  root.append(el)
  return el
}
function link(root, href, label, cls) {
  const a = add(root, 'a', label, cls)
  a.href = href
  return a
}
function button(root, label, run, on) {
  const b = add(root, 'button', label)
  if (on !== undefined) b.setAttribute('aria-pressed', String(on))
  b.onclick = async () => {
    b.disabled = true
    try {
      await run()
      await render(false)
    } catch (err) {
      alert(err.message)
    } finally {
      b.disabled = false
    }
  }
  return b
}
function star(root, id, profile) {
  const on = profile.stars.includes(id)
  return button(
    root,
    on ? 'นำออกจากรายการโปรด' : 'เก็บไว้อ่าน',
    () => request('favorite', { topic: id, on: !on }),
    on,
  )
}
function saved(p, collection, work, profile) {
  const book = add(main, 'section', '', 'notebook')
  add(book, 'h1', 'โลกของฉัน')
  const lists = add(book, 'div', '', 'tools')
  link(lists, '/#research', 'แฟ้มและเรื่องที่ขอให้ค้น', 'action')
  link(lists, '/#studio', 'ร่างและงานเขียน', 'tag')
  link(lists, '/library.html', 'คลังเรื่องยาว', 'tag')
  const stars = add(book, 'section')
  add(stars, 'h2', 'เรื่องโปรด')
  if (!p.stars.length && !collection?.length)
    add(stars, 'p', 'กด “เก็บไว้อ่าน” ในเรื่องที่ชอบ แล้วกลับมาอ่านได้จากทุกเครื่องที่ใช้บัญชีนี้', 'hint')
  for (const id of p.stars) {
    const row = add(stars, 'div', '', 'row')
    link(row, p.titles[id].href || '#' + id, p.titles[id].title)
    star(row, id, p)
  }
  if (!collection) add(stars, 'p', 'โหลดเรื่องที่เก็บจากหน้าสำรวจไม่ได้ ลองเปิดอีกครั้ง', 'hint')
  for (const item of collection || []) {
    const row = add(stars, 'div', '', 'row')
    const a = link(row, '/explore#topic/' + item.id, item.title)
    add(a, 'small', 'Discover · อ่านและจัดการประวัติ')
  }
  const projects = add(book, 'details')
  add(projects, 'summary', 'แฟ้มวิจัยและเครื่องมือเพิ่มเติม')
  if (!work) add(projects, 'p', 'โหลดแฟ้มวิจัยไม่ได้ กรุณาเปิดใหม่', 'hint')
  for (const d of (work || []).filter((d) => !d.brand)) {
    const row = add(projects, 'div', '', 'row')
    link(row, '/explore#case/' + d.lead, d.title || 'ยังไม่ตั้งชื่อ')
  }
  const shortcuts = add(projects, 'div', '', 'tools')
  for (const [route, text] of [
    ['lab', 'แฟ้มวิจัยเชิงลึก'],
    ['curiosity', 'จัดอันดับเรื่องน่าอ่าน'],
    ['experience', 'จัดอันดับจุดหมาย'],
    ['editorial', 'ตรวจงานจากแฟ้มวิจัย'],
  ]) {
    link(shortcuts, '/explore#' + route, text, 'action')
  }
  const prefs = add(book, 'details')
  add(prefs, 'summary', 'ตั้งค่าความสนใจและฉบับเช้า')
  personalize(prefs, profile)
  const settings = add(prefs, 'section')
  add(settings, 'h2', 'อยากอ่านเรื่องแบบไหนก่อน')
  add(
    settings,
    'p',
    'เลือกได้หลายหมวดเพื่อเรียงฉบับประจำวันใหม่ ยกเลิกทุกหมวดเพื่อกลับไปใช้ลำดับเดิม ระบบไม่ติดตามการอ่านและไม่ส่งรายการโปรดให้ AI',
    'hint',
  )
  const tools = add(settings, 'div', '', 'tools')
  for (const [key, title] of Object.entries(lens)) {
    const selected = p.lenses.includes(key)
    button(
      tools,
      title,
      () =>
        request('settings', { lenses: selected ? p.lenses.filter((k) => k !== key) : [...p.lenses, key] }),
      selected,
    )
  }
  const on = p.mode === 'on'
  add(settings, 'h2', 'ฉบับเช้า')
  add(
    settings,
    'p',
    on ? 'ฉบับเช้าและคิวเขียนโพสต์เริ่ม 06.00 น. ตามเวลาไทย' : 'พักทั้งฉบับเช้าและคิวเขียนโพสต์แล้ว ยังเปิดฉบับเก่าได้',
    'hint',
  )
  button(settings, on ? 'พักรับเรื่องใหม่' : 'รับเรื่องใหม่อีกครั้ง', () =>
    request('settings', { mode: on ? 'off' : 'on' }),
  )
  add(
    settings,
    'p',
    'เมื่อพัก งานตามตารางจะตรวจสถานะแล้วข้ามการค้นเรื่อง หากต้องการหยุดงานทั้งหมดให้ปิดตารางใน ChatGPT',
    'hint',
  )
}
function article(s, issue, p, profile) {
  const page = add(main, 'article')
  link(page, '#issue-' + issue.day, 'กลับไปฉบับ ' + date(issue.day), 'tag')
  add(page, 'h1', s.title)
  add(page, 'div', lens[s.lens] + ' · ' + s.place + ' · ค้นคว้าและเรียบเรียงโดย AI', 'hint')
  for (const text of s.paragraphs) add(page, 'p', text)
  const details = add(page, 'details')
  add(details, 'summary', 'อ่านต่อจากต้นทาง · ' + s.references.length + ' แหล่ง')
  const list = add(details, 'ol')
  for (const ref of s.references) {
    const li = add(list, 'li'),
      a = link(li, ref.url, ref.title)
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    add(li, 'div', ref.locator, 'hint')
  }
  storyActions(page, s, star(page, s.id, p))
  const node = profile.items.find((t) => t.id === s.id)
  continueStory(page, node, profile, true)
}
// Reuse the reader's equirectangular Natural Earth layer. Wrap the date line
// and keep polar anchors in view without stretching the continents.
function coverMap(root, point) {
  if (!point || !Number.isFinite(point.lon) || !Number.isFinite(point.lat)) return
  const box = add(root, 'div', '', 'cover-locator')
  const draw = (parent, tag, attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
    parent.append(node)
    return node
  }
  const svg = draw(box, 'svg', { viewBox: '0 0 320 320', 'aria-hidden': 'true' })
  const center = Math.max(-52, Math.min(52, point.lat))
  const y = (lat) => 160 + (center - lat) * 3
  for (const offset of [-360, 0, 360]) {
    draw(svg, 'image', {
      href: '/images/world-land.svg',
      x: 160 + (-180 - point.lon + offset) * 3,
      y: y(90),
      width: 1080,
      height: 540,
      preserveAspectRatio: 'none',
    })
  }
  for (let i = -180; i < 180; i += 15) {
    const x = 160 + (((i - point.lon + 540) % 360) - 180) * 3
    draw(svg, 'path', { d: 'M' + x + ' 0v320', stroke: '#edf9e239' })
    if (Math.abs(i) <= 90) draw(svg, 'path', { d: 'M0 ' + y(i) + 'h320', stroke: '#edf9e239' })
  }
  const pin = { cx: 160, cy: y(point.lat) }
  draw(svg, 'circle', { ...pin, r: 16, fill: '#ffda8750', stroke: '#ffdc88' })
  draw(svg, 'circle', { ...pin, r: 7, fill: '#ffdc88', stroke: '#123d37', 'stroke-width': 2 })
  add(box, 'span', point.pin + ' · Natural Earth')
}
function show(issue, p, archive, profile) {
  const bar = add(main, 'div', '', 'mastline')
  add(bar, 'h1', archive ? 'ย้อนอ่านฉบับเช้า' : 'โลกวันนี้')
  if (!issue.stories.length) {
    add(main, 'p', 'ฉบับนี้ยังไม่พร้อมอ่าน')
    link(main, 'library.html', 'เปิดคลังเรื่อง', 'tag')
    return
  }
  add(bar, 'span', date(issue.day) + ' · 5 เรื่อง')
  if (!archive && issue.today !== issue.day)
    add(
      main,
      'p',
      p.mode === 'off' ? 'พักรับเรื่องใหม่ · กำลังแสดงฉบับล่าสุด' : 'ฉบับวันนี้ยังไม่พร้อม · กำลังแสดงฉบับล่าสุด',
      'hint',
    )
  const paths = add(main, 'div', '', 'paths')
  for (const [route, label, desc] of [
    ['explore', 'แผนที่เรื่องเล่า', 'เลือกที่หมายใหม่'],
    ['research', 'ค้นคว้าต่อ', 'เปิดแฟ้มที่จดไว้'],
    ['rank', 'น่าอ่าน', 'เทียบทางค้นต่อ'],
    ['visit', 'น่าไป', 'เทียบจุดหมาย'],
  ]) {
    const a = link(paths, '/#' + route, '')
    add(a, 'strong', label)
    add(a, 'span', desc)
  }
  const rank = (s) => preference(profile.items.find((t) => t.id === s.id) || s, profile)
  const list = [...issue.stories].sort((a, b) => rank(b) - rank(a))
  const [lead, ...rest] = list
  const cover = link(main, '#' + lead.id, '', 'issue-cover')
  const intro = add(cover, 'div', '', 'cover-copy')
  add(
    intro,
    'div',
    (lead.parent ? 'ค้นต่อจากเรื่องเดิม' : 'เรื่องเด่น') + '  /  ' + lens[lead.lens] + '  ·  ' + lead.place,
    'cover-line',
  )
  add(intro, 'h2', lead.title)
  add(intro, 'p', lead.paragraphs[0])
  add(intro, 'b', 'เปิดอ่านเรื่องนี้  →')
  coverMap(cover, profile.items.find((t) => t.id === lead.id) || lead)
  add(main, 'h2', 'เรื่องอื่นในฉบับนี้', 'issue-title')
  const grid = add(main, 'div', '', 'grid')
  for (const [i, s] of rest.entries()) {
    const a = link(grid, '#' + s.id, '', 'tile')
    const info = add(a, 'div', '', 'meta')
    add(info, 'span', String(i + 2).padStart(2, '0'), 'folio')
    add(info, 'span', (s.parent ? 'ค้นต่อจากเรื่องเดิม · ' : '') + lens[s.lens] + ' · ' + s.place)
    add(a, 'h3', s.title)
    add(a, 'p', s.connection)
  }
  const tools = add(main, 'div', '', 'tools')
  if (issue.older) link(tools, '#issue-' + issue.older, 'ฉบับก่อนหน้า', 'action')
  if (archive) link(tools, '/', 'เปิดฉบับล่าสุด', 'tag')
  link(tools, 'library.html', 'อ่านเรื่องยาวในคลัง', 'tag')
  link(tools, '/#studio', 'เปิดงานเขียนของฉัน', 'tag')
  main.append(paths)
  if (profile.mode !== 'off' && profile.signals.length) {
    const { picks } = readingSet(profile, { exclude: issue.stories.map((s) => s.id) })
    if (picks.length) {
      add(main, 'h2', 'อ่านต่อตามความสนใจ')
      for (const { s, fresh } of picks) {
        const a = link(main, s.href, '', 'tile')
        add(a, 'div', (fresh ? 'ลองข้ามหมวด · ' : '') + themes[s.theme], 'meta')
        add(a, 'h2', s.title)
      }
    }
  }
  link(add(main, 'div', '', 'tools'), '/#feedback', 'อ่านอะไรต่อดี?', 'action')
  add(
    main,
    'p',
    'ค้นคว้าและเรียบเรียงโดย AI · ที่มาอยู่ท้ายเรื่อง' + (p.lenses.length ? ' · เรียงตามหมวดที่คุณเลือก' : ''),
    'hint',
  )
}
let unmountSocial
let turn = 0
async function render(scroll = true, savedId) {
  const seq = ++turn
  unmountSocial?.()
  unmountSocial = undefined
  const opened = !scroll ? Array.from(main.querySelectorAll('.notebook > details'), (d) => d.open) : []
  const id = location.hash.slice(1)
  // Preserve the discovery bookmarks when the old fragment is used on this host.
  const route = id.split('/')[0]
  if (
    [
      'discover',
      'daily',
      'earth',
      'connections',
      'lab',
      'curiosity',
      'experience',
      'editorial',
      'taste',
      'topic',
      'case',
      'bank',
      'library',
      'patourlogy',
      'connected-world',
    ].includes(route)
  ) {
    location.replace('/explore#' + id)
    return
  }
  if (['water', 'atlas', 'chilli', 'border', 'home'].includes(id)) {
    location.replace('library.html#' + id)
    return
  }
  const archive = /^issue-\d{4}-\d{2}-\d{2}$/.test(id)
  const topic = /^day-\d{8}-[1-5]$/.test(id)
  const day = archive ? id.slice(6) : topic ? dateOf(id) : ''
  try {
    if (route === 'social') {
      if (!document.documentElement.hasAttribute('data-brand-kit')) throw Error('Missing brand kit')
      main.textContent = 'กำลังเปิดตัวอย่างโพสต์…'
      const { social } = await import('./social.mjs')
      const mount = await social(id.slice('social/'.length) || 'water')
      if (seq !== turn) return
      main.replaceChildren()
      document.title = 'Social Media · World Discovery'
      unmountSocial = mount(main)
      if (scroll) window.scrollTo(0, 0)
      return
    }
    if (id === 'studio/week') {
      const [{ weekly }, data] = await Promise.all([import('./weekly.mjs'), request('rewrites?view=week')])
      if (seq !== turn) return
      main.replaceChildren()
      weekly(main, data)
      document.title = 'รอบสัปดาห์ · World Discovery'
      if (scroll) {
        main.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      }
      return
    }
    if (route === 'studio') {
      const [{ writing }, shelf, work, daily] = await Promise.all([
        import('./writing.mjs'),
        request('shelf'),
        request('editorial', { op: 'titles' }).catch(() => null),
        request('daily').catch(() => null),
      ])
      if (seq !== turn) return
      main.replaceChildren()
      writing(main, shelf, work, daily, (topic) => render(false, topic))
      document.title = 'งานเขียน · World Discovery'
      if (scroll) {
        main.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      }
      if (savedId) {
        const group = Array.from(main.querySelectorAll('[data-topic]')).find(
          (el) => el.dataset.topic === savedId,
        )
        const target =
          group?.querySelector('.resume-draft') ||
          main.querySelector('.writing-tabs button[aria-pressed=true]')
        target?.focus()
        target?.scrollIntoView({ block: 'nearest' })
      }
      return
    }
    if (route === 'calendar') {
      const { loadOutline, outline } = await import('./outline.mjs')
      const data = await loadOutline(id)
      if (seq !== turn) return
      main.replaceChildren()
      outline(main, data)
      document.title = 'แผนเรื่องรายเดือน · World Discovery'
      if (scroll) {
        main.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      }
      return
    }
    const [, target, peer] = id.split('/')
    if (['map', 'study', 'research', 'explore', 'rank', 'visit', 'feedback', 'pair'].includes(route)) {
      const [profile, pair] = await Promise.all([
        loadPaths(target, route, peer),
        route === 'pair' ? import('./pair.mjs') : null,
      ])
      if (seq !== turn) return
      main.replaceChildren()
      if (pair) pair.renderPair(main, profile, id, pairUI)
      else hub(main, route, target, profile)
      document.title = (main.querySelector('h1')?.textContent || 'สำรวจ') + ' · World Discovery'
      if (scroll) {
        main.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      }
      return
    }
    const [p, issue, collection, work, profile] = await Promise.all([
      request('shelf'),
      id === 'saved' ? null : request('daily' + (day ? '?day=' + day : '')),
      id === 'saved' ? request('collection').catch(() => null) : null,
      id === 'saved' ? request('editorial', { op: 'titles' }).catch(() => null) : null,
      loadPaths(topic ? id : archive ? 'day-' + day.replaceAll('-', '') + '-1' : null),
    ])
    if (seq !== turn) return
    main.replaceChildren()
    profile.lenses = p.lenses
    const s = issue?.stories.find((s) => s.id === id)
    if (!issue) {
      saved(p, collection, work, profile)
      main.querySelectorAll('.notebook > details').forEach((d, i) => (d.open = !!opened[i]))
    } else if (s) article(s, issue, p, profile)
    else show(issue, p, archive, profile)
    document.title = main.querySelector('h1').textContent + ' · World Discovery'
    if (scroll) {
      main.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  } catch {
    if (seq !== turn) return
    if (route === 'calendar') {
      main.textContent = 'เปิดแผนเดือนนี้ไม่ได้ในขณะนี้ '
      link(main, '/#studio', 'กลับไปงานเขียน', 'tag')
      button(main, 'ลองใหม่', () => {})
      return
    }
    if (route === 'social') {
      main.textContent = 'เรื่องนี้ยังเปิดเป็นโพสต์ไม่ได้ '
      link(main, '/#social', 'ดูเรื่องตัวอย่าง', 'tag')
      link(main, '/#studio', 'กลับไปงานเขียน', 'tag')
      return
    }
    main.textContent = 'เปิดสมุดไม่ได้ในขณะนี้ '
    link(main, 'library.html', 'อ่านจากคลังเรื่อง', 'tag')
    button(main, 'ลองใหม่', () => {})
  }
}
addEventListener('hashchange', () => render())
addEventListener('pageshow', (event) => {
  if (event.persisted) render(false)
})
render()
