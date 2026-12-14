const host = document.querySelector('header .bar, header .mast')
const entries = [
  ['', 'วันนี้'],
  ['explore', 'สำรวจ'],
  ['saved', 'โลกของฉัน'],
  ['research', 'วิจัย'],
  ['studio', 'สตูดิโอ'],
]
if (host) {
  const nav = document.createElement('nav')
  nav.className = 'world-tabs'
  nav.setAttribute('aria-label', 'เมนูหลัก')
  for (const [id, title] of entries) {
    const a = document.createElement('a')
    a.href = id ? '/#' + id : '/'
    a.textContent = title
    a.dataset.tab = id
    nav.append(a)
  }
  host.append(nav)
  function paint() {
    const route = location.hash.slice(1).split('/')[0]
    const tab =
      location.pathname.endsWith('angles.html') || route === 'calendar'
        ? 'studio'
        : host.classList.contains('mast')
          ? 'explore'
          : ['study', 'research'].includes(route)
            ? 'research'
            : ['explore', 'map', 'rank', 'visit', 'pair'].includes(route)
              ? 'explore'
              : route === 'feedback'
                ? 'saved'
                : ['saved', 'studio'].includes(route)
                  ? route
                  : ''
    for (const a of nav.children) {
      if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    }
  }
  paint()
  addEventListener('hashchange', paint)
}
