import { stories } from './stories.mjs'
import { drawAtlas } from './projection.mjs'
const main = document.querySelector('main')
const progress = document.querySelector('progress')
const back = document.querySelector('.back')
const issue = 'โลกในรายละเอียด'
const number = (i) => String(i + 1).padStart(2, '0')
const byId = (id) => stories.find((s) => s.id === id)
// Keep positions only for this document. An explicit story click starts a fresh read.
const positions = new Map()
const pageId = () => crypto.randomUUID()
let listing

let active,
  bound,
  chapters = []
function el(root, tag, text, cls) {
  const item = document.createElement(tag)
  if (cls) item.className = cls
  if (tag === 'p' && text) {
    // Make a search term selectable as a unit without sending a search or reading the clipboard.
    text.split(/\((\p{Script=Latin}[^()]+)\)/u).forEach((part, i) => {
      if (i % 2 === 0) item.append(part)
      else {
        item.append('(')
        el(item, 'span', part).lang = 'en'
        item.append(')')
      }
    })
  } else if (text) item.textContent = text
  root.append(item)
  return item
}
function link(root, title, url, cls) {
  const a = el(root, 'a', title, cls)
  a.href = url
  if (url.startsWith('https://')) {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  }
  return a
}
function photo(root, asset, cls) {
  const img = el(root, 'img', '', cls)
  img.alt = asset[1]
  img.src = asset[0] + '.jpg'
  return img
}
function credit(root, [id, caption, author, url, v, rights]) {
  const row = el(root, 'div', '', 'credit')
  el(row, 'span', caption + ' · ')
  const study = url.startsWith('https://')
  link(row, author, study ? url : 'https://commons.wikimedia.org/wiki/File:' + url)
  if (rights === 'public')
    return link(row, 'Public Domain Mark 1.0', 'https://creativecommons.org/publicdomain/mark/1.0/')
  const license = rights ?? (study ? 'by' : 'by-sa')
  link(
    row,
    'CC ' + license.toUpperCase() + ' ' + v,
    'https://creativecommons.org/licenses/' + license + '/' + v + '/',
  )
}
function disclosure(root, label, cls) {
  const d = el(root, 'details', '', cls)
  el(d, 'summary', label)
  return d
}
function showSources(root, s, numbers) {
  const list = el(root, 'ol', '', 'sources')
  numbers.forEach((n) => {
    const [title, where, url] = s.sources[n - 1]
    const li = el(list, 'li')
    li.value = n
    if (url) link(li, title, url)
    else el(li, 'b', title)
    el(li, 'div', where)
    const chapters = s.sections.flatMap(([name, refs]) => (refs.includes(n) ? [name] : []))
    el(li, 'small', 'ในตอน ' + chapters.join(' · '))
  })
}
function headline(root, tag, s) {
  const heading = el(root, tag)
  // Keep each half of a two-part question together where space allows.
  const cut = s.title.indexOf(' ')
  if (cut < 0) heading.textContent = s.title
  else {
    el(heading, 'span', s.title.slice(0, cut))
    heading.append(' ')
    el(heading, 'span', s.title.slice(cut + 1))
  }
}
function poster(root, s, question, cls = '') {
  const card = link(root, '', '#' + s.id, 'poster ' + s.id + ' ' + cls)
  photo(card, s.cover)
  const copy = el(card, 'div', '', 'copy')
  el(copy, 'div', s.place + '  ·  ' + s.time + ' นาที', 'place')
  if (question) el(copy, 'h2', question)
  else headline(copy, 'h2', s)
  if (cls === 'lead') el(copy, 'p', s.teaser)
  el(card, 'span', '', 'arrow').ariaHidden = 'true'
}
function home() {
  document.title = issue + ' · World Discovery'
  const page = el(main, 'div', '', 'wrap front')
  const title = el(page, 'div', '', 'title')
  el(title, 'div', 'DEEP DISCOVERY   /   VOL. 02', 'kicker')
  el(title, 'h1', issue)
  el(title, 'p', 'สี่คำถามจากแผนที่ บ้าน พรมแดน และอาหารในจานเรา')
  const grid = el(page, 'div', '', 'covers')
  stories.forEach((s, i) => poster(grid, s, null, i ? '' : 'lead'))
  link(page, 'โต๊ะบรรณาธิการ · เรื่องเดียว เล่าได้สองแบบ →', 'angles.html', 'extra-story')
  link(page, 'สมัยที่ญี่ปุ่นปิดประเทศ ข่าวจากยุโรปเข้ามาได้อย่างไร?', 'edition-story.html', 'extra-story')
  link(page, 'เรื่องพิเศษ · ทะเลทรายซาฮาราช่วยเลี้ยงป่าแอมะซอนได้อย่างไร? →', 'wind.html', 'extra-story')
  link(page, 'เบื้องหลังการคัดเรื่องเดจิมะ', 'edition.html', 'extra-story')
  const credits = disclosure(page, 'ภาพเปิดเรื่องในฉบับนี้', 'credits')
  for (const s of stories) credit(credits, s.cover)
}
function interactive(root, s, initial) {
  const { heading, steps, note } = s.explore
  const panel = el(root, 'section', '', 'interactive')
  el(panel, 'span', 'ลองสำรวจ', 'kicker')
  el(panel, 'h3', heading)
  const tabs = el(panel, 'div', '', 'tabs')
  tabs.role = 'group'
  tabs.ariaLabel = heading
  const scene = el(panel, 'div', '', 'scene')
  scene.append(document.getElementById(s.id).content.cloneNode(true))
  const info = el(panel, 'div', '', 'info')
  info.setAttribute('aria-live', 'polite')
  info.setAttribute('aria-atomic', 'true')
  const title = el(info, 'strong')
  const detail = el(info, 'div')
  el(panel, 'p', note, 'fine')
  const buttons = steps.map(([name], i) => {
    const b = el(tabs, 'button', name)
    b.onclick = () => select(i)
    return b
  })
  function select(i) {
    panel.dataset.step = i
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)))
    if (s.id === 'atlas') drawAtlas(panel.querySelector('.atlas-map'), i)
    if (s.id === 'border') {
      const sides = ['ตะวันตก', 'ตะวันออก', 'ตะวันตก', 'ตะวันออก']
      const labels =
        i === 0 ? ['บริติชอินเดีย', 'บริติชอินเดีย'] : ['ปากีสถาน', 'อินเดีย', 'อินเดีย', i === 3 ? 'บังกลาเทศ' : 'ปากีสถาน']
      panel.querySelectorAll('.lands b').forEach((cell, j) => {
        cell.replaceChildren()
        cell.hidden = i === 0 && j % 2 === 1
        if (i === 0) {
          if (!cell.hidden) el(cell, 'strong', labels[j / 2])
          return
        }
        el(cell, 'span', sides[j])
        el(cell, 'strong', labels[j])
      })
      panel.querySelector('.legend').textContent = [
        'สองภูมิภาคก่อนแบ่งเขต',
        'เส้นประ · รอประกาศแนวเขต',
        'ปากีสถานอยู่สองฟากของอินเดีย',
        'ฝั่งตะวันออกของเบงกอลเป็นบังกลาเทศ',
      ][i]
    }
    title.textContent = steps[i][1]
    detail.textContent = steps[i][2]
  }
  select(initial)
}
function jump(target) {
  target.tabIndex = -1
  target.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'start' })
}
function article(s, state) {
  document.title = s.title + ' · World Discovery'
  const frame = el(main, 'article', '', s.id)
  const hero = el(frame, 'div', '', 'hero')
  photo(hero, s.cover)
  const top = el(hero, 'div', '', 'wrap')
  const place = el(top, 'div', s.place + '  /  ' + s.category, 'place')
  el(place, 'span', 'อ่านประมาณ ' + s.time + ' นาที')
  headline(top, 'h1', s)
  const layout = el(frame, 'div', '', 'layout wrap')
  const aside = el(layout, 'aside')
  const nav = el(aside, 'nav')
  nav.ariaLabel = 'สารบัญบทอ่าน'
  el(nav, 'div', 'ในเรื่องนี้', 'kicker')
  const body = el(layout, 'div', '', 'reading')
  const preface = el(body, 'div', '', 'preface')
  el(preface, 'span', 'ฉบับทดลองอ่าน', 'draft')
  const quick = disclosure(preface, 'อ่านย่อใน 30 วินาที', 'quick')
  el(quick, 'p', s.quick)
  el(body, 'p', s.intro, 'intro')
  const entries = []
  s.sections.forEach(([heading, , ...paragraphs], i) => {
    const section = el(body, 'section', '', 'chapter')
    const h = el(section, 'h2', heading)
    entries.push([heading, h])
    paragraphs.forEach((p, j) => {
      el(section, 'p', p)
      const asset = s.images?.[i]
      if (asset && j === 0) {
        const fig = el(section, 'figure')
        photo(fig, asset)
        credit(el(fig, 'figcaption'), asset)
      }
    })
    if (i === 1) interactive(section, s, state?.step || 0)
  })
  const visit = el(body, 'section', '', 'visit')
  el(visit, 'div', 'ชวนไปดู', 'kicker')
  el(visit, 'h3', s.visit[0])
  el(visit, 'p', s.visit[1])
  const all = disclosure(body, 'ที่มาและบันทึกท้ายเรื่อง', 'cite')
  if (s.endnote) el(all, 'p', s.endnote.text)
  el(all, 'p', s.lab)
  el(all, 'p', 'ฉบับทดลอง ยังรอการทบทวนโดยอิสระ · ตรวจแหล่งข้อมูลเมื่อ 13 ธันวาคม 2026', 'fine')
  showSources(
    all,
    s,
    s.sources.map((_, i) => i + 1),
  )
  credit(body, s.cover)
  link(body, 'ลองเลือกมุมเล่าเรื่องนี้ →', 'angles.html#' + s.id, 'extra-story')
  bound = el(frame, 'div', '', 'wrap related')
  el(bound, 'h2', 'สงสัยอะไรต่อ?')
  const more = el(bound, 'div', '', 'more')
  for (const [id, q] of s.next) poster(more, byId(id), q)
  link(bound, '← กลับไปเลือกเรื่อง', '#home', 'return')
  chapters = entries.map(([name, h], i) => {
    const button = el(nav, 'button')
    el(button, 'span', number(i))
    el(button, 'b', name)
    button.onclick = () => jump(h)
    return [h, button]
  })
  if (state)
    main.querySelectorAll('details').forEach((d, i) => {
      d.open = state.open.includes(i)
    })
}
function update() {
  if (!bound) return
  const y = window.scrollY
  progress.value = (100 * y) / Math.max(1, bound.offsetTop - innerHeight + 70)
  const current = chapters.findLast(([heading]) => heading.getBoundingClientRect().top <= innerHeight * 0.4)
  for (const row of chapters) row[1].setAttribute('aria-current', row === current ? 'location' : 'false')
}
function route() {
  const s = byId(location.hash.slice(1))
  if (active && active === history.state?.reader) return
  if (active)
    positions.set(active, {
      y: window.scrollY,
      step: Number(main.querySelector('.interactive')?.dataset.step),
      open: [...main.querySelectorAll('details')].flatMap((d, i) => (d.open ? [i] : [])),
    })
  if (!history.state?.reader) history.replaceState({ reader: pageId() }, '')
  active = history.state.reader
  const state = positions.get(active) || (!s && positions.get(listing))
  if (!s) listing = active
  bound = null
  chapters = []
  back.hidden = progress.hidden = !s
  document.querySelector('.edition').hidden = !!s
  main.replaceChildren()
  if (s) article(s, state)
  else {
    home()
    main.querySelector('.credits').open = !!state?.open.length
  }
  main.focus({ preventScroll: true })
  window.scrollTo(0, state?.y || 0)
  update()
}
history.scrollRestoration = 'manual'
document.addEventListener('click', (event) => {
  const anchor = event.target.closest('a[href^="#"]')
  if (
    !anchor ||
    event.defaultPrevented ||
    event.button ||
    event.metaKey ||
    event.altKey ||
    event.ctrlKey ||
    event.shiftKey
  )
    return
  event.preventDefault()
  history.pushState({ reader: pageId() }, '', anchor.hash)
  route()
})
addEventListener('popstate', route)
addEventListener('hashchange', route)
addEventListener('scroll', update, { passive: true })
addEventListener('resize', update)
route()
