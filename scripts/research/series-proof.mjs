import { stories } from './three-stories.mjs'
import { checkedChapters, esc } from './web-proof.mjs'

const places = { crossing: 'หนองคาย · เวียงจันทน์', ice: 'บอสตัน · กัลกัตตา', dust: 'ซาฮารา · แอมะซอน' }
const index = 'series.html'
function frame(title, main, script = false) {
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${esc(title)} · World Discovery</title><link rel="icon" href="ice.svg"><link rel="stylesheet" href="reader.css"><link rel="stylesheet" href="field-reader.css"><link rel="stylesheet" href="series.css">
${script ? '<script type="module" src="field-reader.mjs"></script>' : ''}</head>
<body><header><div class="wrap mast"><a class="brand" href="./">World Discovery</a><a class="back" href="${script ? index : './'}">${script ? 'ทั้งสามเรื่อง' : 'คลังเรื่อง'} →</a></div>
${script ? '<progress aria-label="ความคืบหน้าการอ่าน" value="0" max="100"></progress>' : ''}</header>
<main>${main}</main></body></html>`
}
const paragraphs = (list, kind = '') => list.map((p) => `<p${kind}>${p}</p>`).join('')
const illustration = (id) => `<img src="${id}.svg" alt="">`
const card = (id) =>
  `<a class="poster" href="${id}.html">${illustration(id)}<div><div class="place">${places[id]}</div><h2>${stories[id]}</h2><span class="read-on">อ่านเรื่องนี้ →</span></div></a>`

function article(id, review, next) {
  const { candidate, reviewedDigest, checked, note } = review
  if (review.story !== id || !note?.trim()) throw Error('Missing review notes')
  const { intro, sections, refs } = checkedChapters(candidate, reviewedDigest, checked)
  const nav = sections
    .map(({ heading }, i) => `<a href="#part-${i}"><span>0${i + 1}</span>${esc(heading)}</a>`)
    .join('')
  const content = sections
    .map(
      ({ heading, paragraphs: ps }, i) =>
        `<section class="chapter" id="part-${i}"><h2>${esc(heading)}</h2>${paragraphs(ps)}</section>`,
    )
    .join('')
  const sources = refs
    .map(
      ({ url, title }) =>
        `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a></li>`,
    )
    .join('')
  return frame(
    stories[id],
    `<article class="field series"><div class="hero">${illustration(id)}<div class="wrap"><div class="place">${places[id]}</div><h1>${stories[id]}</h1></div></div>
 <div class="layout wrap"><aside><nav aria-label="สารบัญ"><div class="kicker">ในเรื่องนี้</div>${nav}</nav></aside>
 <div class="reading"><div class="kicker">AI ค้นคว้าและเขียน · ฉบับทดลองหลังเรียบเรียง</div>
 ${paragraphs(intro, ' class="intro"')}${content}
 <details class="cite"><summary>แหล่งอ้างอิงและบันทึกการตรวจทาน</summary><p>${esc(note)}</p><p>ภาพปกเป็นภาพวาดประกอบ บทความยังรอการตรวจทานโดยอิสระ</p><ol class="sources">${sources}</ol></details>
 <section class="related"><h2>อ่านต่ออีกเรื่อง</h2>${card(next)}</section></div></div></article>`,
    true,
  )
}

// Only complete, individually reviewed packets reach the private static preview.
export function compileSeries(reviews) {
  const ids = Object.keys(stories)
  const pages = {}
  for (const [i, id] of ids.entries())
    pages[id + '.html'] = article(id, reviews[id], ids[(i + 1) % ids.length])
  pages[index] = frame(
    'สามเรื่องข้ามพรมแดน',
    `<div class="wrap series"><div class="title"><div class="kicker">ฉบับทดลอง · ภูมิศาสตร์และประวัติศาสตร์</div><h1>สามเรื่องข้ามพรมแดน</h1></div><div class="trio">${ids.map(card).join('')}</div><footer>AI ค้นคว้าและเขียน · ผ่านการเรียบเรียงเบื้องต้น <a href="./">กลับไปที่คลังเรื่อง →</a></footer></div>`,
  )
  return pages
}
