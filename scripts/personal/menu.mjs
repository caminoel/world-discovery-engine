const host = document.querySelector('header .bar, header .mast')
const entries = [
  ['', 'วันนี้'],
  ['explore', 'สำรวจโลก'],
  ['studio', 'งานเขียน'],
  ...(document.documentElement.hasAttribute('data-brand-kit') ? [['social', 'Social Media']] : []),
  ['saved', 'โลกของฉัน'],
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
      location.pathname.endsWith('angles.html') || ['studio', 'calendar'].includes(route)
        ? 'studio'
        : host.classList.contains('mast') ||
            ['study', 'research', 'explore', 'map', 'rank', 'visit', 'pair'].includes(route)
          ? 'explore'
          : route === 'social'
            ? 'social'
            : ['saved', 'feedback'].includes(route)
              ? 'saved'
              : ''
    for (const a of nav.children) {
      if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    }
  }
  paint()
  addEventListener('hashchange', paint)
}
