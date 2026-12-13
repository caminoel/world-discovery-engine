// No model or visitor text is interpreted as HTML. Only the rehearsal CLI renders this page.
const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const art = {
  'havasu-crossing': `<rect width="420" height="190" fill="#fbd692"/><circle cx="325" cy="64" r="41" fill="#fff4c2"/>
 <path fill="#d38353" d="M0 138L63 54 81 65 119 39 189 112 228 60 313 100 377 68 420 90V190H0"/>
 <path fill="#993f38" d="M0 79L40 65 62 88 89 88 146 111 253 155 301 136 339 139 420 92V190H0"/>
 <path d="M0 134H420V190H0Z" fill="#398797"/>
 ${repeat(10, (i) => `<path stroke="#92d9c9" stroke-width="3" d="M${(i * 123) % 412} ${149 + ((i * 9) % 42)}h32"/>`)}
 <path d="M0 86h420v66h-25a45 40 0 0 0-90 0h-54a54 46 0 0 0-108 0H91a45 40 0 0 0-90 0H0" fill="#f3cd9f"/>
 <path d="M0 86h420M0 95h420" stroke="#5a3b39" stroke-width="5"/>
 ${repeat(3, (i) => `<g transform="translate(${117 + i * 161} 84)"><path d="M0 0v-36" stroke="#343039" stroke-width="4"/><path d="M-7-43h14l-2 14h-10z" fill="#fff7b7" stroke="#56343b" stroke-width="3"/></g>`)}`,
  'dejima-shore': `<rect width="420" height="190" fill="#287e83"/>
 ${repeat(17, (i) => `<path stroke="#7bbeb3" stroke-width="2" d="M${(i * 111) % 412} ${(i * 73) % 190}h41"/>`)}
 <path d="M0 0H420V49Q236 20 0 53Z" fill="#8bb582"/><path d="M212 20V90" stroke="#ffd6a1" stroke-width="14"/>
 <path d="M102 64Q210 84 318 64L363 149Q210 189 57 149Z" stroke="#e7ddab" stroke-width="7" fill="#9da46b"/>
 <path d="M90 110Q210 138 330 110" stroke="#f4d7a1" stroke-width="12" fill="none"/>
 ${repeat(
   6,
   (
     i,
   ) => `<g transform="translate(${104 + i * 42} ${88 + 10 * Math.sin((i / 5) * Math.PI)}) rotate(${11 - i * 4})">
 <path d="M-15-5H15V13H-15" fill="#f9dfb1"/><path d="M-19-4l8-11h22l8 11Z" fill="#3a4144"/>
 <path d="M-5 13V3h10v10" fill="#9e4b3b"/></g>`,
 )}
 ${repeat(7, (i) => `<circle fill="#286445" cx="${90 + i * 40}" cy="${134 + 13 * Math.sin((i / 6) * Math.PI)}" r="9"/>`)}`,
  'kiruna-church': `<rect width="420" height="190" fill="#385c74"/>
 <circle cx="85" cy="64" r="37" fill="#fff0c0"/>
 <path fill="#8bb1bb" d="M0 118L81 74 135 105 195 45 252 118 345 49 420 100V190H0Z"/>
 <path d="M0 166Q245 102 420 151V190H0" fill="#e1eee8"/>
 ${repeat(11, (i) => `<path d="M${i * 44} ${130 + 21 * Math.sin(i)}l-23 7 22-67 24 67Z" fill="#204453"/>`)}
 <path d="M100 157L211 17 324 157Z" fill="#542d31"/><path d="M119 157L211 29 302 157Z" fill="#af4835"/>
 <path d="M157 157l54-81 54 81Z" fill="#6d3431" stroke="#f3ba79" stroke-width="4"/>
 <path d="M193 157v-25q18-34 36 0v25M203 65h16v14h-16" fill="#ffde92"/>
 <path d="M0 168Q156 145 420 175v15H0" fill="#f1faf5"/>`,
}
function tile(c) {
  return `<article><svg viewBox="0 0 420 190" aria-hidden="true">${art[c.topic] ?? ''}</svg>
 <section><span>${escape(c.place)}</span><h2>${escape(c.title)}</h2>
 <details><summary>เปิดดูเบาะแส</summary>
 <p>${escape(c.clue)}</p>
 <details><summary>ตามไปดูคำตอบ</summary><p>${escape(c.reveal)}</p>
 <h3>ลองค้นต่อ</h3><p>${escape(c.check)}</p>
 <details><summary>ที่มาของคำถาม</summary><p>${escape(c.search)}</p>
 ${c.refs.map((r) => `<a href="${escape(r.url)}" target="_blank" rel="noreferrer noopener">${escape(r.publisher)}</a><small>${escape(r.locator)}</small>`).join('')}
 </details></details></details>
 </section></article>`
}
export function preview(cards) {
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 <link rel="stylesheet" href="./questions.css"><title>อยากรู้เรื่องไหนก่อน · World Discovery</title></head>
 <body><header><div class="wrap"><strong>World Discovery</strong><span>ฉบับทดลอง · รอตรวจหลักฐาน</span></div></header>
 <main class="wrap"><h1>อยากรู้เรื่องไหนก่อน?</h1>
 <p>ลองเดาก่อนเปิดเบาะแส แล้วค่อยดูว่าหลักฐานอีกชิ้นเปลี่ยนคำตอบของคุณไหม</p>
 <div class="grid">${cards.map(tile).join('') || '<p>ยังไม่มีเรื่องใหม่ที่มีเบาะแสเพียงพอ</p>'}</div>
 <footer>คำถามตัวอย่างที่เรียบเรียงไว้เพื่อทดสอบวิธีค้นหา · ไม่ได้เรียก AI รอบใหม่ · ภาพประกอบสมมติ · ไม่มีการเก็บคำตอบ</footer>
 </main></body></html>`
}
