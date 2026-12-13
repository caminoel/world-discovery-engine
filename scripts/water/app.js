import { stories } from './stories.js'
import { scene } from './scenes.js'
const el = (selector) => document.querySelector(selector)
function append(parent, tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  parent.append(node)
  return node
}
const visited = new Map()
let story
for (const [index, item] of stories.entries()) {
  const tab = append(el('nav'), 'a', '0' + (index + 1) + '  ' + item.place)
  tab.href = '#' + item.id
}
function illustrate(open) {
  const svg = el('svg')
  // Only authored SVG templates reach this sink. Page fragments select an existing story.
  svg.innerHTML = scene(story.id, open)
  svg.setAttribute('aria-label', open ? story.after : story.before)
  el('#note').textContent = visited.has(story.id) ? story.notes[Number(open)] : ''
  el('#compare')
    .querySelectorAll('button')
    .forEach((button, index) => button.setAttribute('aria-pressed', String(index === Number(open))))
}
function reveal(choice, focus) {
  visited.set(story.id, choice)
  el('#response').textContent =
    (choice === story.answer ? 'ใช่แล้ว ' : '') + story.reply[choice ?? story.answer]
  el('#guess').hidden = true
  el('#compare').hidden = el('#answer').hidden = el('aside').hidden = false
  illustrate(true)
  if (focus) el('#response').focus({ preventScroll: true })
  if (focus && matchMedia('(max-width: 800px)').matches) el('figure').scrollIntoView()
}
function read() {
  story = stories.find((s) => location.hash === '#' + s.id) ?? stories[0]
  document.title = story.place + ' · รอยน้ำ · World Discovery'
  el('nav')
    .querySelectorAll('a')
    .forEach((a) => {
      if (a.hash === '#' + story.id) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    })
  el('h1').textContent = story.heading
  for (const tag of ['period', 'setup', 'ask', 'body', 'turn', 'hint'])
    el('#' + tag).textContent = story[tag]
  el('#choices').replaceChildren()
  story.options.forEach((text, i) => {
    append(el('#choices'), 'button', text).onclick = () => reveal(i, true)
  })
  el('#compare').replaceChildren()
  ;[story.before, story.after].forEach((text, i) => {
    append(el('#compare'), 'button', text).onclick = () => illustrate(i === 1)
  })
  el('#sources').replaceChildren()
  for (const [name, url, locator] of story.refs) {
    const a = append(el('#sources'), 'a', name + ' (เปิดแท็บใหม่)')
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    append(el('#sources'), 'div', locator)
  }
  el('details').open = false
  el('#bridge').textContent = story.bridge + ' →'
  el('#bridge').href = '#' + story.next
  el('#detour').textContent = story.detour + ' →'
  el('#detour').href = '/index.html#daily/' + story.related
  if (visited.has(story.id)) reveal(visited.get(story.id), false)
  else {
    el('#guess').hidden = false
    el('#compare').hidden = el('#answer').hidden = el('aside').hidden = true
    illustrate(false)
  }
  el('h1').focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
el('#skip').onclick = () => reveal(null, true)
el('#reset').onclick = () => {
  visited.delete(story.id)
  read()
}
window.addEventListener('hashchange', read)
read()
