import { storyActions } from './actions.mjs'
import { loadPaths, continueStory } from './journey.mjs'
import { request } from './client.mjs'

// The two special editions render server-side. Other library stories change with the hash.
function mount() {
  const a = document.querySelector('a.extra-story[href^="angles.html#"]')
  if (!a || document.getElementById('favorite')) return
  const topic = a.hash.slice(1)
  const b = document.createElement('button')
  b.id = 'favorite'
  b.textContent = 'เก็บไว้อ่าน'
  const related = document.createElement('div')
  const actions = document.createElement('div')
  storyActions(actions, topic, b)
  if (!actions.childElementCount) return
  a.replaceWith(actions, related)
  loadPaths(topic)
    .then((p) =>
      continueStory(
        related,
        p.items.find((s) => s.id === topic),
        p,
        true,
      ),
    )
    .catch(() => {
      const resume = document.createElement('a')
      resume.href = '/#map/' + topic
      resume.textContent = 'เปิดแผนที่และเรื่องที่เกี่ยวข้อง'
      related.append(resume)
    })
  b.onclick = async () => {
    b.disabled = true
    try {
      await request('favorite', { topic, on: true })
      const link = document.createElement('a')
      link.href = '/#saved'
      link.id = 'favorite'
      link.textContent = 'เก็บแล้ว · เปิดโลกของฉัน'
      b.replaceWith(link)
    } catch {
      b.disabled = false
      b.textContent = 'เก็บไม่ได้ · ลองอีกครั้ง'
    }
  }
}
addEventListener('DOMContentLoaded', mount)
for (const event of ['hashchange', 'popstate', 'click']) addEventListener(event, () => setTimeout(mount, 0))
