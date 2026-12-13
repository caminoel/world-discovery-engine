// Original explanatory drawings. Screen coordinates do not represent surveyed locations.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const label = (x, y, w, text) =>
  `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-21" width="${w}" height="40" rx="10" fill="#102f38"/><text y="6" font-size="19" text-anchor="middle" fill="#fff6dd" font-weight="630">${text}</text></g>`
const birds =
  '<path d="M54 74q9-9 17 1 7-12 16-9m12-22q6-5 11 0 5-8 10-6M39 109q6-6 12 0 4-7 11-6" fill="none" stroke="#31464a" stroke-width="2.8"/>'
const sea =
  '<rect width="560" height="420" fill="url(#sea)"/><rect width="560" height="420" fill="url(#waves)"/>'
function siam(open) {
  const temple = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
 <path d="M-24 0h48v-6h-4v-6h-4q-12-8-12-23H2L0-67l-2 32h-2Q-5-20-16-12h-4v6h-4" fill="#9b452e"/>
 <path d="M0-60v48h-16Q-5-20-4-35h2Z" fill="#e4a044"/>
 <path d="M-18-11h33M-24-4h39M-5-33h10" stroke="#f6c661" stroke-width="3"/></g>`
  const house = (x, y) =>
    `<g transform="translate(${x} ${y})"><path d="M-33 0v22m23-22v22M10 0v22M33 0v22" stroke="#613f31" stroke-width="5"/><path d="M-38-22h76v29h-76" fill="#ffd58a"/><path d="M-46-18l16-21h62l14 21" fill="#ae442f"/><path d="M-30 4v-15h13V4M-8 7v-20H8V7M16 4v-15h14V4" fill="#523b33"/></g>`
  return `${sea}
 <path d="M0 0H253C350 62 90 100 198 176S110 260 144 327L0 380ZM560 0H302C361 71 171 89 254 128S363 194 317 245Q240 312 461 337L560 371Z" fill="#92c48c" stroke="#efe3a4" stroke-width="7"/>
 <path d="M271 0Q360 15 406 75T560 133M2 42Q145 27 185 83L204 125M222 100L302 86" stroke="#287f87" stroke-width="17" fill="none"/>
 <path d="M285 85Q386 25 408 86L397 150Q306 166 285 85" fill="#f2cc79" stroke="#207a83" stroke-width="12"/>
 ${repeat(56, (i) => `<circle cx="${i % 2 ? 461 + ((i * 21) % 103) : (i * 13) % 107}" cy="${20 + ((i * 81) % 283)}" r="${6 + (i % 10)}" fill="${['#356951', '#5f945f', '#77aa6a'][i % 3]}"/>`)}
 ${temple(318, 109, 0.72)}${temple(345, 104, 1.3)}${temple(375, 121, 0.81)}
 ${label(432, 36, 134, 'เกาะอยุธยา')}
 <path d="M225 356Q161 316 236 249T219 148Q188 120 220 97L278 89" fill="none" stroke="#ffe7a4" stroke-width="4" stroke-dasharray="7 8"/>
 <g transform="translate(228 352)"><path d="M-52-11H55L39 10H-34Z" fill="#5e3a2d"/><path d="M0-8V-83M-28-10V-56M26-10V-61" stroke="#643a24" stroke-width="3"/>
 <path d="M-17-67h34l-4 48h-34Q-10-42-17-67M-46-50h25q8 15-1 33h-30q10-12 6-33M24-55l25 37H22Z" fill="#fff0c7"/>
 <path d="M0-83l24 5-24 6" fill="#b34629"/></g>
 ${open ? house(114, 246) + house(363, 246) + label(104, 191, 183, 'โกดังอัมสเตอร์ดัม') + label(377, 191, 145, 'ด่านของสยาม') : label(115, 226, 173, 'อัมสเตอร์ดัม ?')}
 ${label(414, 301, 142, 'สมุทรปราการ')}${label(227, 392, 114, 'อ่าวสยาม')}`
}
function petra(open) {
  return `<rect width="560" height="420" fill="url(#sky)"/><circle cx="377" cy="85" r="58" fill="#fff3c1"/>${birds}
 <path d="M0 145l128-50 40 9 45-38 37-4 43 66 34 11 62-16 66 22 105-89v313H0" fill="#dc9568"/>
 <path d="M0 0l52 8 19 37 50 22 12 56 68 22 44 94 85-39 54-37 38-31 18-61 38-18 16-53h66v331H0" fill="#b35740"/>
 <path d="M0 85l71-40-37 78 30 18-24 74 93-92-9 68 50-10-23 78-151 4ZM560 64L498 155l-63 42 51-1-27 96 101-28" fill="#783839"/>
 <path d="M0 258l190-30 172 2 198 45v145H0" fill="#efb16a"/>
 <path d="M301 166l94-38 94 38v12H301zM310 180h171v73H310" fill="#743e36"/>
 <path d="M298 165l98-46 97 46H298L395 136l62 22" fill="#ffc285"/>
 ${repeat(7, (i) => `<path d="M${309 + i * 26} 175h15l-2 69h-12Z" fill="#fbc48c"/>`)}
 <path d="M298 171h194M306 245h182M291 254h205M280 263h230" stroke="#ffd191" stroke-width="7"/>
 <path d="M0 150l36 25 42 4 39 56-16 40-80 97" fill="none" stroke="#633841" stroke-width="14"/>
 <path d="M0 150l36 25 42 4 39 56-16 40-80 97" fill="none" stroke="#73d8cf" stroke-width="6"/>
 ${
   open
     ? `<path d="M30 420l123-146h335l72 94v52" fill="#749456"/>
 <path d="M87 393l105-94h257l89 94Z" fill="#227d85" stroke="#ffde9e" stroke-width="9"/>
 <path d="M127 382l51-42 35 3-36 39M395 327l55-1 49 55h-72" fill="#55b6ae"/>
 ${repeat(6, (i) => `<g transform="translate(${[110, 158, 211, 448, 488, 533][i]} ${[344, 307, 286, 299, 322, 367][i]})"><path d="M0 0v-48" stroke="#593532" stroke-width="8"/><ellipse cy="-52" rx="18" ry="33" fill="#205f4d"/><ellipse cx="-6" cy="-59" rx="12" ry="26" fill="#639145"/></g>`)}
 <path d="M249 352h116v-12H249zM269 340v-54h9v54M332 340v-54h9v54M255 287l50-31 50 31" fill="#ffe3a9"/>${label(294, 380, 132, 'สระกับศาลา')}`
     : `<path d="M0 386Q111 340 266 363T560 339v81H0" fill="#bd6946"/>
 <path d="M114 353l65-56 236-4 79 60Z" fill="none" stroke="#824329" stroke-dasharray="8 6" stroke-width="3"/>${label(303, 321, 168, 'ตรงนี้เคยมีอะไร?')}`
 }
 ${label(414, 82, 136, 'วิหารใหญ่')}${label(98, 135, 108, 'ร่องน้ำ')}`
}
function beemster(open) {
  return `<rect width="560" height="420" fill="url(#sky)"/><circle cx="136" cy="109" r="65" fill="#fff8ce"/>${birds}
 <path d="M0 202q175-56 296-18t264-15v251H0" fill="#5b8b68"/>
 <path d="M0 214Q130 182 292 202T560 187V420H0" fill="#265c4e"/>
 ${
   open
     ? ''
     : `<g transform="translate(430 116)"><path d="M-36 85l16-85h40l16 85" fill="#ac6540"/><path d="M-27 1L0-25 27 1" fill="#513d3c"/>
 ${repeat(4, (i) => `<g transform="rotate(${30 + i * 90})"><path d="M0 0V-89" stroke="#56392f" stroke-width="6"/><path d="M0-89h16v64H0Z" fill="#ffefbd" stroke="#71482d" stroke-width="2"/></g>`)}
 <circle r="8" fill="#704536"/></g>`
 }
 ${
   open
     ? `<path d="M0 238h560v182H0" fill="#825538"/>
 <path d="M0 238h560" stroke="#98b14f" stroke-width="19"/><path d="M0 297h560M0 371h560" stroke="#ad7750" stroke-width="5"/>
 ${repeat(6, (i) => `<path d="M${35 + i * 37} 235q-25-25-17-43 20 7 19 33 3-30 23-31-6 34-25 41" fill="#d0d857"/>`)}
 <path d="M308 232h168v52H308" fill="#c8a47f"/><path d="M321 284V394M368 284V394M417 284V394M463 284V394" stroke="#422e2c" stroke-width="14"/>
 <path d="M300 232v-80h182v80" fill="#fece85"/><path d="M281 162l37-59h145l39 59" fill="#9d4230"/><path d="M324 193h23v-17h-23M373 232v-50h31v50M434 195h24v-19h-24" fill="#263f43"/>
 <path d="M0 344h270v-75h290v151H0Z" fill="#258da1" opacity=".8"/>
 <path d="M0 344h270M270 269h290" stroke="#a8efed" stroke-width="5"/>
 ${label(132, 302, 181, 'น้ำใต้แปลงต่ำกว่า')}${label(406, 340, 179, 'น้ำใต้บ้านสูงกว่า')}`
     : `<g transform="translate(0 212)">${sea}</g>${label(262, 301, 188, 'ทะเลสาบเบมสเตอร์')}`
 }`
}
export function scene(id, open) {
  const art = { siam, petra, beemster }[id]
  return `<defs>
 <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#145967"/><stop offset="1" stop-color="#2899a5"/></linearGradient>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#83c7cb"/><stop offset=".34" stop-color="#ffd89e"/><stop offset="1" stop-color="#ed9b6b"/></linearGradient>
 <pattern id="waves" width="62" height="27" patternUnits="userSpaceOnUse"><path d="M2 9h22m7 12h18" stroke="#b6e3d4" stroke-width="2" opacity=".35"/></pattern>
 </defs>${art(open)}`
}
