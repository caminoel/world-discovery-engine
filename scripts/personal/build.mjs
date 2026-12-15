import { readFileSync as read, writeFileSync as write, mkdirSync, cpSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { resolve, basename, dirname } from 'node:path'
import { build } from 'vite'
import { readingCopy } from './reading-copy.mjs'
import catalog from '../../dist/deep/angle-data.mjs'

const output = resolve(process.argv[2] || 'dist/personal')
const dir = 'scripts/personal/'
const files = {}
const manifest = process.argv[3]
const kit = manifest ? resolve(dirname(manifest), '../brand') : process.env.READER_BRAND_DIR
if (kit) {
  for (const [name, hash] of Object.entries(JSON.parse(read(dir + 'brand-assets.json')))) {
    if (basename(name) !== name) throw Error('Invalid brand file')
    const bytes = read(resolve(kit, name))
    if (createHash('sha256').update(bytes).digest('hex') !== hash) throw Error('Review brand asset ' + name)
    files['/brand/' + name] = [
      name.endsWith('.png')
        ? 'image/png'
        : name.endsWith('.woff2')
          ? 'font/woff2'
          : 'text/plain; charset=utf-8',
      bytes.toString('base64'),
    ]
  }
}
const mimes = {
  pdf: 'application/pdf',
  zip: 'application/zip',
  jpg: 'image/jpeg',
  js: 'text/javascript',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  html: 'text/html',
  mjs: 'text/javascript',
  css: 'text/css',
  txt: 'text/plain',
}
function add(name, contents) {
  const type = name === 'explore' ? mimes.html : mimes[name.split('.').at(-1)]
  if (type === mimes.html && name !== 'explore') {
    if (['index.html', 'library.html', 'edition-story.html', 'wind.html'].includes(name))
      contents = contents.toString().replace('</head>', '<link rel="stylesheet" href="/bridge.css"></head>')
    if (kit)
      contents = contents
        .toString()
        .replace('<html ', '<html data-brand-kit ')
        .replace('</head>', '<link rel="stylesheet" href="/social.css"></head>')
    if (kit && name === 'index.html')
      contents = contents.toString().replace('</head>', '<link rel="stylesheet" href="/stories.css"></head>')
    contents = contents
      .toString()
      .replace(
        '</head>',
        '<link rel="stylesheet" href="/menu.css"><link rel="stylesheet" href="/journey.css"><script type="module" src="/menu.mjs"></script></head>',
      )
  }
  if (!type || !contents.length) throw Error(name)
  files['/' + name] = [
    type + (type.startsWith('text/') ? '; charset=utf-8' : ''),
    Buffer.from(contents).toString('base64'),
  ]
}
const library = Object.fromEntries(
  catalog.entries.map(
    ({ id, title, hold, href, lens, question, encounter, invitation, limit, references }) => [
      id,
      {
        title,
        hold,
        lens,
        question,
        encounter,
        invitation,
        limit,
        sources: references.filter((r) => r.url),
        href: href.replace('./#', 'library.html#'),
      },
    ],
  ),
)
for (let name of JSON.parse(read('config/reader-assets.json'))) {
  if (basename(name) !== name) throw Error('Unexpected path')
  let data = read('dist/deep/' + name)
  if (name === 'index.html') {
    name = 'library.html'
    data = data
      .toString()
      .replace('class="brand" href="#home"', 'class="brand" href="/"')
      .replace('<span class="edition">ฉบับทดลองอ่าน</span>', '<a class="edition" href="/#saved">โลกของฉัน</a>')
  } else if (name === 'reader.mjs') {
    data =
      "import './library.mjs'\n" +
      data
        .toString()
        .replace('สี่คำถามจากแผนที่ บ้าน พรมแดน และอาหารในจานเรา', 'หกเรื่องจากแผนที่ อาหาร พรมแดน และโลกที่เชื่อมถึงกัน')
        .replace('DEEP DISCOVERY   /   VOL. 02', 'WORLD DISCOVERY ENGINE')
  } else if (name === 'angles.mjs') {
    data = "import './client.mjs'\n" + data
  } else if (name === 'field-reader.mjs') {
    data = "import './library.mjs'\n" + data
  } else if (name === 'angle-data.mjs') {
    data = data.toString().replaceAll('./#', 'library.html#')
  }
  if (name.endsWith('.html')) {
    data = data
      .toString()
      .replaceAll('href="./">คลังเรื่อง', 'href="library.html">คลังเรื่อง')
      .replaceAll('href="./">เลือกเรื่อง', 'href="library.html">เลือกเรื่อง')
      .replace(
        'ใช้เฉพาะหน้านี้ รีโหลดแล้วเริ่มใหม่ · ไม่มีการส่งเข้า Story Bank หรือเผยแพร่',
        'กดบันทึกร่างในโต๊ะเขียนเพื่อเก็บข้ามเครื่อง · การเลือกมุมชั่วคราวจะหายเมื่อรีโหลด',
      )
      .replace('ทั้งหกเรื่องยังรอตรวจทาน', 'ยังรอตรวจทาน')
      .replace('เปิดใน Editorial Bridge', 'เปิดร่างโพสต์')
      .replace('โต๊ะบรรณาธิการ · ฉบับทดลอง', '<a href="/#saved">โลกของฉัน</a>')
  }
  if (['reader.mjs', 'angles.mjs'].includes(name) || name.endsWith('.html'))
    data = data.toString().replace(/[ ←→↗]*[←→↗] */g, '')
  add(name, data)
}
if (kit) {
  const artwork = [
    'logo.svg',
    'reverse.svg',
    'symbol.svg',
    'profile.svg',
    'word.svg',
    'kinderdijk.svg',
    'ice.svg',
  ]
  const connected = dir + 'connected/'
  for (const file of [...artwork, 'guide.pdf']) add('connected/' + file, read(connected + file))
  // Store the large raster versions once, inside the owner's download.
  const pack = execFileSync(
    'python3',
    [
      '-c',
      `
from pathlib import Path
import sys, io, zipfile
out = io.BytesIO()
with zipfile.ZipFile(out, 'w') as bundle:
    for name in sys.argv[1:]:
        bundle.writestr(zipfile.ZipInfo(name), Path(name).read_bytes(), zipfile.ZIP_DEFLATED)
sys.stdout.buffer.write(out.getvalue())
`,
      ...artwork,
      'profile.png',
      'logo.png',
      'reverse.png',
    ],
    { cwd: connected },
  )
  add('connected/identity.zip', pack)
  for (const file of readdirSync(dir + 'photographs/stories')) {
    if (!/^[a-z]+\.webp$/.test(file)) throw Error('Unexpected travel photo')
    const photo = 'photographs/stories/' + file
    add(photo, read(dir + photo))
  }
}
for (const scene of ['row', 'archive', 'path', 'canal']) {
  const photo = 'photographs/kinderdijk-' + scene + '.jpg'
  add(photo, read(dir + photo))
}
for (const name of ['mark.svg', 'third-party.txt']) add(name, read('public/' + name))
for (const dir of ['assets', 'images']) {
  for (const file of readdirSync('dist/' + dir, { withFileTypes: true })) {
    if (!file.isFile() || !/^[\w-]+\.(css|js|woff2|webp|jpg|svg)$/.test(file.name))
      throw Error('Unexpected asset')
    add(dir + '/' + file.name, read('dist/' + dir + '/' + file.name))
  }
}
add('explore', read('dist/index.html', 'utf8').replace('<html lang="th">', '<html lang="th" data-unified>'))

for (const name of [
  'index.html',
  'daily.css',
  'daily.mjs',
  'actions.mjs',
  'writing.mjs',
  'weekly.mjs',
  'social.mjs',
  'social.css',
  'stories.css',
  'rewrites.mjs',
  'calendar.css',
  'outline.mjs',
  'calendar-model.mjs',
  'paths.mjs',
  'feedback.mjs',
  'journey.mjs',
  'journey.css',
  'library.mjs',
  'client.mjs',
  'menu.mjs',
  'menu.css',
  'guide.txt',
])
  add(name, read(dir + name))
// Ship the same geography calculations and crossing prompts used by Explore.
const pair = await build({
  configFile: false,
  envFile: false,
  logLevel: 'error',
  publicDir: false,
  build: { write: false, lib: { entry: dir + 'pair.mjs', formats: ['es'] } },
})
const pairOutput = [pair].flat()[0].output
if (pairOutput.length !== 1 || pairOutput[0].imports.length) throw Error('Unexpected pair bundle')
add('pair.mjs', pairOutput[0].code)
const parts = await build({
  configFile: false,
  define: { __COPY_WINDOW__: JSON.stringify(process.argv.includes('--transfer')) },
  envFile: false,
  logLevel: 'error',
  publicDir: false,
  build: { write: false, minify: false, lib: { entry: dir + 'worker.mjs', formats: ['es'] } },
})
const result = [parts].flat()[0]
const code = result.output[0].code
if (!code.includes('function reader(') || result.output.length !== 1) throw Error('Unexpected bundle')
mkdirSync(output + '/dist/server', { recursive: true })
write(
  output + '/dist/server/index.js',
  code +
    '\nexport default reader(' +
    JSON.stringify(files) +
    ',' +
    JSON.stringify(library) +
    ',' +
    JSON.stringify(readingCopy(library)) +
    ')\n',
)
cpSync(dir + 'drizzle', output + '/drizzle', { recursive: true })
cpSync(dir + 'drizzle', output + '/dist/drizzle', { recursive: true })
if (manifest) {
  const { project_id, ...hosting } = JSON.parse(read(manifest))
  if (!project_id || hosting.d1 !== 'DB' || hosting.static)
    throw Error('Expected existing owner Site with binding DB')
  mkdirSync(output + '/dist/.openai', { recursive: true })
  cpSync(manifest, output + '/dist/.openai/hosting.json')
}
console.log(Object.keys(files).length + ' assets')
