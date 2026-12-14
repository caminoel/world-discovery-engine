import { esc } from '../web-proof.mjs'
import { prepare } from './desk.mjs'

// Schematic westbound movement, not a reconstruction of a particular plume.
// Crop the same equirectangular Natural Earth layer as the development atlas.
const atlantic = `<figure class="wind">
<svg role="img" aria-label="ภาพสังเขป ลมพาฝุ่นจากแอฟริกาทางขวา ข้ามมหาสมุทรแอตแลนติกไปทางป่าแอมะซอนทางซ้าย" viewBox="0 0 660 340">
<rect width="660" height="340" fill="#0f4149"/>
<image href="/images/world-land.svg" x="-600" y="-300" width="2400" height="1200" preserveAspectRatio="none"/>
<g fill="none" stroke="#ffe2a1" stroke-linecap="round">
<path d="M564 151 Q430 142 330 225 T155 293" stroke-width="20" opacity=".19"/>
<path d="M564 151 Q430 142 330 225 T155 293" stroke-width="4" stroke-dasharray="2 11"/>
<path d="m172 307 -25 -16 30 -9" stroke-width="5"/>
</g>
<g font-size="23" font-weight="650" fill="#fff9e9" stroke="#193b3a" stroke-width="4" paint-order="stroke" text-anchor="middle">
<text x="555" y="127">ซาฮารา</text><text x="161" y="266">แอมะซอน</text>
<text x="329" y="162">แอตแลนติก</text>
</g></svg>
<figcaption>ฝุ่นเดินทางจากขวาไปซ้าย เส้นนี้แสดงทิศทางโดยคร่าว ๆ ลมแต่ละวันพาฝุ่นไปคนละทางได้ · แผนที่ Natural Earth</figcaption></figure>`

export function render(
  brief,
  draft,
  reviewedKey,
  { dust = false, compare = false, edition = false, demo = false, ideas = [] } = {},
) {
  const { key, content, details } = prepare(brief, draft)
  if (key !== reviewedKey) throw Error('Recheck changed draft or evidence')
  const { intro, sections, refs } = content
  const title = esc(brief.question)
  const nav = sections
    .map(({ heading }, i) => `<a href="#part-${i}"><span>0${i + 1}</span>${esc(heading)}</a>`)
    .join('')
  const cite = (n) =>
    `<a class="ref" href="${esc(refs[n - 1].url)}" aria-label="${esc(refs[n - 1].title)}" target="_blank" rel="noopener noreferrer">[${n}]</a>`
  const notes = (after) =>
    details
      .filter((d) => d.after === after)
      .map(
        (d) =>
          `<details class="aside-note"><summary>${esc(d.label)}</summary><p>${esc(d.body)} ${d.refs.map(cite).join('')}</p></details>`,
      )
      .join('')
  const article = sections
    .map(({ heading, paragraphs, references }, i) => {
      const lead = i === 0 ? intro.map((line) => `<p class="intro">${line}</p>`).join('') : ''
      return `${lead}<section class="chapter" id="part-${i}"><h2>${esc(heading)}</h2>
   ${paragraphs.map((p, j) => `<p>${p}</p>${dust && i === 1 && j === 1 ? atlantic : ''}`).join('')}
   <div class="chapter-links">ที่มาของตอนนี้ ${Array.from(references, cite).join('')}</div>${notes(i + 1)}</section>`
    })
    .join('')
  const sources = refs
    .map(
      ({ title, url }) =>
        `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a></li>`,
    )
    .join('')
  const selection = edition
    ? `<details class="aside-note selection"><summary>ทำไมเลือกเรื่องนี้จากสามคำถาม?</summary>
  <p>ให้คะแนนจากความใกล้ตัว ความสำคัญ ความแปลกใจ ประวัติศาสตร์ การเดินทาง และความน่าติดตาม คะแนนเต็มร้อยนี้ใช้เลือกเรื่องมาเล่าเท่านั้น</p>
  ${ideas.map(({ question, reason, score }) => `<p><strong>${score} · ${esc(question)}</strong><br>${esc(reason)}</p>`).join('')}</details>`
    : ''
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${title} · World Discovery</title>
 <link rel="icon" href="/mark.svg"><link rel="stylesheet" href="reader.css"><link rel="stylesheet" href="field-reader.css"><link rel="stylesheet" href="series.css"><link rel="stylesheet" href="desk.css">
 <script type="module" src="field-reader.mjs"></script></head>
 <body><header><div class="wrap mast"><a class="brand" href="./">World Discovery</a>
 ${edition ? '<a class="back" href="edition.html">ห้องสร้างเรื่อง →</a>' : compare ? '<a class="back" href="dust.html">ฉบับเดิม →</a>' : '<a class="back" href="./">คลังเรื่อง →</a>'}
 </div><progress aria-label="ความคืบหน้าการอ่าน" value="0" max="100"></progress></header>
 <main><article class="field series"><div class="hero">${demo ? '<img src="harbor.svg" alt="ภาพวาดประกอบเมืองท่าริมอ่าว">' : dust ? '<img src="dust.svg" alt="">' : ''}<div class="wrap"><div class="place">สารคดีภูมิศาสตร์และประวัติศาสตร์</div><h1>${title}</h1></div></div>
 <div class="layout wrap"><aside><nav aria-label="สารบัญ"><div class="kicker">ในเรื่องนี้</div>${nav}</nav></aside>
 <div class="reading"><div class="kicker">${demo ? 'ฉบับสาธิต · เรียบเรียงจากเอกสารสาธารณะ · รอตรวจทาน' : 'ฉบับทดลอง · รอผู้เชี่ยวชาญตรวจทาน'}</div>${article}
 <details class="cite"><summary>เปิดแหล่งข้อมูลทั้งหมด</summary><ol class="sources">${sources}</ol></details>${selection}
 ${demo || dust ? `<a class="extra-story" href="angles.html#${demo ? 'dejima' : 'dust'}">ลองเลือกมุมเล่าเรื่องนี้ →</a>` : ''}
 <div class="related"><a class="visit" href="${compare ? 'series.html' : './'}">${compare ? 'กลับไปเลือกเรื่องในชุดสามเรื่องข้ามพรมแดน' : 'เลือกเรื่องอ่านต่อ'} →</a></div>
 </div></div></article></main></body></html>`
}
