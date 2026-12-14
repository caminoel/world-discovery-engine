import { request } from './client.mjs'

// The two special editions render server-side. Other library stories change with the hash.
function mount() {
  const a = document.querySelector('a.extra-story[href^="angles.html#"]')
  if (!a || document.getElementById('favorite')) return
  const topic = a.hash.slice(1)
  const b = document.createElement('button')
  b.id = 'favorite'
  b.className = 'extra-story'
  b.textContent = 'เก็บไว้อ่านในสมุดของฉัน'
  a.before(b)
  b.onclick = async () => {
    b.disabled = true
    try {
      await request('favorite', { topic, on: true })
      const link = document.createElement('a')
      link.href = '/#saved'
      link.className = b.className
      link.id = 'favorite'
      link.textContent = 'เก็บแล้ว · เปิดสมุดของฉัน'
      b.replaceWith(link)
    } catch {
      b.disabled = false
      b.textContent = 'เก็บไม่ได้ · ลองอีกครั้ง'
    }
  }
}
addEventListener('DOMContentLoaded', mount)
for (const event of ['hashchange', 'popstate', 'click']) addEventListener(event, () => setTimeout(mount, 0))
