// Keep the reader independent of the larger interactive map bundle.
const sections = [
  [
    'อ่านและบันทึก',
    [
      ['/', 'วันนี้'],
      ['/library.html', 'คลังเรื่องยาว'],
      ['/#saved', 'สมุดของฉัน'],
    ],
  ],
  [
    'ออกสำรวจ',
    [
      ['/explore#discover', 'Discover'],
      ['/explore#earth', 'Explore Earth'],
      ['/explore#connections', 'Connections'],
      ['/explore#daily', 'เรื่องเล่าบนแผนที่'],
      ['/explore#taste', 'ความสนใจของฉัน'],
    ],
  ],
  [
    'จัดอันดับ',
    [
      ['/explore#curiosity', 'Curiosity Engine'],
      ['/explore#experience', 'Experience Engine'],
    ],
  ],
  [
    'ค้นคว้าและเขียน',
    [
      ['/explore#lab', 'Research Lab'],
      ['/explore#bank', 'Story Bank'],
      ['/angles.html', 'มุมเล่าจากบทอ่าน'],
      ['/explore#editorial', 'Editorial Bridge'],
    ],
  ],
]
const host = document.querySelector('header .bar,header .mast')
if (host) {
  const button = document.createElement('button')
  button.className = 'world-menu'
  button.type = 'button'
  button.setAttribute('aria-label', 'เปิดเมนูหลัก')
  button.setAttribute('aria-haspopup', 'dialog')
  const lines = document.createElement('span')
  button.append(lines)
  host.prepend(button)
  const dialog = document.createElement('dialog')
  dialog.className = 'world-drawer'
  dialog.setAttribute('aria-label', 'เมนูหลัก')
  const close = document.createElement('button')
  close.textContent = 'ปิดเมนู ×'
  close.onclick = () => dialog.close()
  dialog.append(close)
  for (const [label, rows] of sections) {
    const heading = document.createElement('h2')
    heading.textContent = label
    dialog.append(heading)
    for (const [url, title] of rows) {
      const a = document.createElement('a')
      a.href = url
      a.textContent = title
      a.onclick = () => dialog.close()
      dialog.append(a)
    }
  }
  document.body.append(dialog)
  button.onclick = () => dialog.showModal()
  dialog.onclick = (e) => {
    if (e.target === dialog && e.clientX > dialog.getBoundingClientRect().right) dialog.close()
  }
}
