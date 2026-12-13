import { drawAtlas } from './projection.mjs'

const links = Array.from(document.querySelectorAll('nav a'))
const sections = links.map((link) => document.getElementById(link.hash.slice(1)))
const progress = document.querySelector('progress')
function update() {
  const index = sections.findLastIndex((s) => s.getBoundingClientRect().top <= innerHeight * 0.38)
  links.forEach((a, i) => {
    if (i === index) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
  const end = document.querySelector('.cite').getBoundingClientRect().top + scrollY
  progress.value = Math.min(100, (100 * scrollY) / Math.max(1, end - innerHeight))
}
addEventListener('scroll', update, { passive: true })
addEventListener('resize', update)
update()

const panel = document.querySelector('.interactive')
if (panel) {
  const buttons = Array.from(panel.querySelectorAll('button'))
  function show(index) {
    drawAtlas(panel.querySelector('svg'), index)
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(index === j)))
    panel.querySelector('.info').textContent = buttons[index].dataset.caption
  }
  buttons.forEach((b, i) => b.addEventListener('click', () => show(i)))
  show(0)
  panel.hidden = false
}

const polar = document.querySelector('.polar')
polar?.addEventListener('click', () => {
  const zoom = polar.getAttribute('aria-pressed') === 'false'
  polar.setAttribute('aria-pressed', String(zoom))
  polar.querySelector('span').textContent = zoom ? 'ดูแผนที่ทั้งใบ' : 'ขยายมุมซ้ายล่าง'
})
