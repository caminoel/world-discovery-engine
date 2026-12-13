const root = document.querySelector('main')
const letters = ['ก', 'ข', 'ค']
const marks = ['มุมใหม่', 'เคยเห็นแล้ว', 'สงสัยข้อมูล']
const votes = letters.map(() => ({ choice: null, flags: letters.map(() => new Set()) }))
let survey
const load = async (name) => {
  const res = await fetch('./' + name + '.json', {
    cache: 'no-store',
    redirect: 'error',
    credentials: 'same-origin',
  })
  if (!res.ok) throw Error()
  return res.json()
}
function add(parent, tag, text, cls) {
  const el = document.createElement(tag)
  el.textContent = text
  if (cls) el.className = cls
  parent.append(el)
  return el
}
function button(parent, text, handler, cls) {
  const b = add(parent, 'button', text, cls)
  b.onclick = handler
  return b
}
function start() {
  root.replaceChildren()
  root.focus()
  window.scrollTo(0, 0)
}
function source(parent, r) {
  const d = add(parent, 'details', '')
  add(d, 'summary', 'อ่านข้อมูลตั้งต้นและตรวจแหล่งที่มา')
  add(d, 'p', r.facts)
  const a = add(d, 'a', new URL(r.source).hostname + ' · ' + r.locator + ' ↗')
  a.href = r.source
  a.target = '_blank'
  a.rel = 'noreferrer noopener'
}
function show(i) {
  start()
  const r = survey.rounds[i],
    v = votes[i]
  add(root, 'div', 'สถานที่ ' + (i + 1) + ' / 3    ·    ' + r.place, 'kicker')
  add(root, 'h1', 'เรื่องไหนทำให้คุณอยากอ่านต่อ?')
  add(
    root,
    'p',
    survey.demo
      ? 'รอบซ้อมนี้ใช้คำถามที่เขียนไว้ล่วงหน้า ลองเลือกหนึ่งข้อหรือข้ามได้'
      : 'เลือกหนึ่งข้อจากคำถามที่ AI เขียน หรือข้ามได้ ชื่อรุ่นจะเปิดหลังยืนยันครบ 3 แห่ง',
    'intro',
  )
  const choices = add(root, 'section', '')
  const select = (k) => {
    v.choice = k
    choices
      .querySelectorAll('.pick')
      .forEach((b, index) => b.setAttribute('aria-pressed', String(k === index)))
    next.disabled = false
  }
  r.options.forEach((q, k) => {
    const card = add(choices, 'article', '')
    const b = button(card, '', () => select(k), 'pick')
    b.disabled = !q
    add(b, 'span', letters[k], 'letter')
    add(b, 'span', q || 'ไม่มีคำถามให้เลือกในข้อนี้')
    if (!q) return
    const flags = add(card, 'div', '', 'flags')
    marks.forEach((m, j) => {
      const f = button(flags, m, () => {
        const flags = v.flags[k]
        if (flags.has(j)) flags.delete(j)
        else flags.add(j)
        f.setAttribute('aria-pressed', String(flags.has(j)))
      })
      f.setAttribute('aria-label', letters[k] + ' · ' + m)
      f.setAttribute('aria-pressed', String(v.flags[k].has(j)))
    })
  })
  button(choices, 'ยังไม่อยากอ่านสักข้อ', () => select(3), 'pick none')
  add(root, 'p', 'ป้ายใต้คำถามเลือกได้หลายป้าย หรือเว้นไว้ก็ได้', 'note')
  source(root, r)
  const nav = add(root, 'nav', '')
  const back = button(nav, '← ย้อนกลับ', () => show(i - 1))
  back.disabled = !i
  const next = button(
    nav,
    i === 2 ? 'ยืนยันและดูผล' : 'ถัดไป →',
    async () => {
      if (i < 2) return show(i + 1)
      root.inert = true
      try {
        summary(await load('reveal'))
      } catch {
        add(root, 'p', 'เปิดผลไม่ได้ ลองกดยืนยันอีกครั้ง การดูผลไม่เรียก AI เพิ่ม')
      } finally {
        root.inert = false
        root.focus()
      }
    },
    'primary',
  )
  next.disabled = true
  if (v.choice !== null) select(v.choice)
}
function summary({ scores, order }) {
  start()
  add(root, 'div', survey.demo ? 'ผลรอบซ้อม · ไม่มีการใช้โมเดล' : 'ผลการเลือกของคุณ · คำถามจาก AI', 'kicker')
  add(root, 'h1', 'คุณเลือกอ่าน ' + votes.filter((v) => v.choice !== 3).length + ' จาก 3 เรื่อง')
  add(root, 'p', 'จำนวนข้อที่เลือกได้อาจต่างกัน ข้อที่ขาดไปไม่ถือว่าแพ้ และทุกคำถามยังต้องตรวจข้อเท็จจริง', 'intro')
  const money = (n) => 'US$' + (n / 1e6).toFixed(6)
  const list = add(root, 'section', '', 'totals')
  scores.forEach(({ name, microUSD, skipped, invalid }, j) => {
    const card = add(list, 'article', '')
    const slots = votes.map((v, i) => order[i].indexOf(j))
    add(card, 'h2', name)
    const eligible = survey.demo ? 3 : 3 - invalid - skipped
    const chosen = votes.filter((v, i) => v.choice === slots[i]).length
    add(card, 'strong', eligible ? 'เลือก ' + chosen + ' จาก ' + eligible + ' ข้อ' : 'ไม่มีข้อให้ประเมิน')
    if (eligible)
      add(
        card,
        'p',
        marks.map((m, k) => m + ' ' + votes.filter((v, i) => v.flags[slots[i]].has(k)).length).join(' · '),
      )
    if (!survey.demo) add(card, 'p', 'งดตอบ ' + skipped + ' · ผิดรูปแบบ ' + invalid + ' · ' + money(microUSD))
  })
  if (!survey.demo)
    add(
      root,
      'p',
      'ประมาณการรอบที่ได้ผลครบ ' +
        money(scores.reduce((sum, x) => sum + x.microUSD, 0)) +
        ' จากโทเคนตามราคาปกติ ยอดเรียกเก็บจริงอาจต่างออกไป',
      'note',
    )
  survey.rounds.forEach((r, i) => {
    add(root, 'h2', r.place)
    r.options.forEach((q, k) => {
      const p = add(root, 'div', '', votes[i].choice === k ? 'chosen' : 'answer')
      add(
        p,
        'strong',
        (votes[i].choice === k ? '✓ เลือก · ' : '') + letters[k] + ' · ' + scores[order[i][k]].name,
      )
      add(p, 'p', q || 'ไม่มีคำถามที่ผ่านรูปแบบ')
    })
    source(root, r)
  })
  if (survey.demo) button(root, 'เริ่มซ้อมใหม่', () => location.reload(), 'primary')
}
load('survey')
  .then((data) => {
    survey = data
    document.querySelector('#mode').textContent = survey.demo ? 'ซ้อมเลือก · ไม่มีค่าใช้จ่าย' : 'ทดสอบปิดชื่อรุ่น'
    show(0)
  })
  .catch(() => {
    root.textContent = 'ยังเปิดชุดคำถามไม่ได้ กรุณาลองโหลดหน้าอีกครั้ง'
  })
