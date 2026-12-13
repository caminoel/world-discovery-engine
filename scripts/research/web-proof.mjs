import { atlas } from '../deep/atlas.mjs'
import { digest, topic } from './web-trial.mjs'

export const esc = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const link = (url, label) =>
  '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>'
const en = (text) => esc(text).replace(/\((\p{Script=Latin}[^()]+)\)/gu, '(<span lang="en">$1</span>)')
function credit([, caption, author, file, version, license]) {
  const rights =
    license === 'public'
      ? link('https://creativecommons.org/publicdomain/mark/1.0/', 'Public Domain Mark 1.0')
      : link('https://creativecommons.org/licenses/by/' + version + '/', 'CC BY ' + version)
  return (
    esc(caption) + ' · ' + link('https://commons.wikimedia.org/wiki/File:' + file, author) + ' · ' + rights
  )
}
function scene() {
  const { heading, steps, note } = atlas.explore
  const buttons = steps.map(
    ([name, , caption]) => '<button data-caption="' + esc(caption) + '">' + esc(name) + '</button>',
  )
  return [
    '<section class="interactive" hidden><span class="kicker">ลองสำรวจ · ภาพประกอบจากกองบรรณาธิการ</span>',
    '<h3>' +
      esc(heading) +
      '</h3><div class="tabs" role="group" aria-label="' +
      esc(heading) +
      '">' +
      buttons.join('') +
      '</div>',
    '<div class="scene"><svg class="atlas-map" viewBox="0 0 580 325" role="img"></svg></div>',
    '<div class="info" aria-live="polite"></div><p class="fine">' +
      esc(note) +
      ' · ' +
      link(atlas.sources[6][2], 'Natural Earth') +
      '</p></section>',
  ].join('')
}
function page({ intro, sections, refs }) {
  const nav = sections.map(
    ({ heading }, i) => '<a href="#part-' + i + '"><span>0' + (i + 1) + '</span>' + esc(heading) + '</a>',
  )
  const [photo, alt] = atlas.cover
  const chart = atlas.images[1]
  const contents = sections.map(({ heading, paragraphs }, i) =>
    [
      '<section class="chapter" id="part-' + i + '"><h2>' + esc(heading) + '</h2>',
      ...paragraphs.map((p) => '<p>' + p + '</p>'),
      i === 1
        ? '<figure><button class="polar" aria-pressed="false" aria-label="ขยายแผนที่ขั้วโลกเหนือที่มุมซ้ายล่าง"><img src="chart.jpg" alt="' +
          esc(chart[1]) +
          '"><span>ขยายมุมซ้ายล่าง</span></button><figcaption>' +
          credit(chart) +
          '</figcaption></figure>'
        : '',
      i === 2 ? scene() : '',
      '</section>',
    ].join(''),
  )
  const sources = refs.map(
    ({ url, title }) => '<li>' + link(url, title) + '<div>' + esc(new URL(url).hostname) + '</div></li>',
  )
  return [
    '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">',
    '<title>' +
      esc(topic) +
      ' · World Discovery</title><link rel="icon" href="chart.jpg"><link rel="stylesheet" href="reader.css"><link rel="stylesheet" href="field-reader.css"><script type="module" src="field-reader.mjs"></script></head>',
    '<body><header><div class="wrap mast"><a class="brand" href="./">World Discovery</a><a class="back" href="./#atlas">ฉบับเดิม →</a></div><progress aria-label="ความคืบหน้าการอ่าน" value="0" max="100"></progress></header>',
    '<main><article class="field"><div class="hero"><img src="chart.jpg" alt="' +
      esc(chart[1]) +
      '"><div class="wrap"><div class="place">กรีนแลนด์ · แอฟริกา</div><h1>' +
      esc(topic) +
      '</h1></div></div>',
    '<div class="layout wrap"><aside><nav aria-label="สารบัญบทอ่าน"><div class="kicker">ในเรื่องนี้</div>' +
      nav.join('') +
      '</nav></aside>',
    '<div class="reading"><div class="kicker">AI ค้นคว้าและเขียน · ฉบับทดลองหลังตรวจทาน</div>',
    ...intro.map((p) => '<p class="intro">' + p + '</p>'),
    ...contents,
    '<figure><img src="' +
      photo +
      '.jpg" alt="' +
      esc(alt) +
      '"><figcaption>' +
      credit(atlas.cover) +
      '</figcaption></figure>',
    '<details class="cite"><summary>แหล่งอ้างอิงและบันทึกการตรวจทาน</summary><p>ร่างทดลอง ยังรอการตรวจทานโดยอิสระ ภาพและแผนที่โต้ตอบมาจากฉบับเดิม</p><p>ปรับคำอธิบายการวัด ระบุชนิดแผนที่ให้ชัด ปรับตัวเลขพื้นที่แอฟริกา และตัดคำกล่าวว่าทวีปแบ่งเท่า ๆ กันระหว่างสองซีกโลก รวมทั้งปรับที่มารายย่อหน้า โดยใช้เอกสารของเอสรี (Esri) แทนสองลิงก์ที่เปิดตรวจไม่ได้</p><ol class="sources">',
    ...sources,
    '</ol></details>',
    '<div class="related"><a class="visit" href="./#atlas">อ่านเรื่องเดียวกันในฉบับเดิม →</a></div></div></div></article></main></body></html>',
  ].join('\n')
}

function requireProof(condition, reason) {
  if (!condition) throw Error('Hold for review: ' + reason)
}
function reference(value) {
  requireProof(typeof value === 'string' && value.startsWith('https://') && !/[\s\\<>"]/u.test(value), 'URL')
  const url = new URL(value)
  requireProof(
    !url.username &&
      !url.password &&
      !url.port &&
      /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) &&
      !/\.(?:internal|localhost|local)$/i.test(url.hostname),
    'public source',
  )
  url.searchParams.delete('utm_source')
  return url.href
}

// An explicit editor-provided list of checked destinations is independent of the response.
// No remote HTML or Markdown is interpreted, and no link is automatically fetched.
export function webProof(candidate, reviewedDigest, checked) {
  return page(checkedChapters(candidate, reviewedDigest, checked))
}

export function checkedChapters(candidate, reviewedDigest, checked, { groupLinks = false } = {}) {
  requireProof(reviewedDigest === digest(candidate), 'draft changed')
  const { text, cited } = candidate
  const reviewed = new Map(checked.map(({ url, title }) => [reference(url), title]))
  requireProof(
    typeof text === 'string' && text.length <= 50000 && Array.isArray(cited) && cited.length <= 100,
    'volume',
  )
  const refs = []
  const points = Array.from(text)
  let plain = '',
    offset = 0
  for (const { start_index: start, end_index: end, url: value } of cited) {
    const url = reference(value)
    requireProof(reviewed.get(url)?.trim(), 'unreviewed destination')
    requireProof(
      Number.isInteger(start) &&
        Number.isInteger(end) &&
        offset <= start &&
        start < end &&
        end <= points.length,
      'offset',
    )
    const marker = points.slice(start, end).join('')
    requireProof(
      !marker.includes('\n') &&
        !/[ก-๙]/u.test(marker) &&
        (/^\[.+\]\(.+\)$/u.test(marker) || /^\[\d+\]$/u.test(marker)),
      'citation span',
    )
    if (!refs.some((r) => r.url === url)) refs.push({ url, title: reviewed.get(url) })
    plain +=
      points.slice(offset, start).join('') + '\x01' + (refs.findIndex((r) => r.url === url) + 1) + '\x02'
    offset = end
  }
  plain += points.slice(offset).join('')
  requireProof(
    !/[\x01\x02]/u.test(text) && !/[<>]|https?:|[\u202a-\u202e\u2066-\u2069]/iu.test(plain),
    'unexpected markup',
  )
  requireProof(
    refs.length >= 4 && new Set(refs.map((r) => new URL(r.url).hostname.replace(/^www\./, ''))).size >= 3,
    'source diversity',
  )
  const intro = [],
    sections = []
  let target = intro
  const leadRefs = new Set()
  let chapterRefs = leadRefs
  for (const line of plain
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)) {
    if (line.startsWith('## ')) {
      const heading = line.slice(3).trim()
      requireProof(heading && !heading.includes('\x01'), 'heading')
      target = []
      chapterRefs = new Set()
      sections.push({ heading, paragraphs: target, references: chapterRefs })
    } else {
      requireProof(!line.startsWith('#'), 'extra headings')
      target.push(
        en(line).replace(/\x01(\d+)\x02/g, (_, n) => {
          chapterRefs.add(Number(n))
          if (groupLinks) return ''
          return (
            '<a class="ref" href="' +
            esc(refs[n - 1].url) +
            '" aria-label="แหล่งที่มา ' +
            n +
            ' ' +
            esc(refs[n - 1].title) +
            '" target="_blank" rel="noopener noreferrer">[' +
            n +
            ']</a>'
          )
        }),
      )
    }
  }
  requireProof(
    intro.length &&
      sections.length === 4 &&
      sections.every((s) => s.paragraphs.length >= 2 && s.references.size > 0),
    'chapter coverage',
  )
  for (const n of leadRefs) sections[0].references.add(n)
  return { intro, sections, refs }
}
