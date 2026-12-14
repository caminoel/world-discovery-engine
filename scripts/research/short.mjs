import { atlas } from '../deep/atlas.mjs'
import { inspect } from './rehearsal.mjs'
import { createHash } from 'node:crypto'

const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const prose = (text) => escape(text).replace(/\((\p{Script=Latin}[^()]+)\)/gu, '(<span lang="en">$1</span>)')

// Keep this optional review separate from the regular issue and the Worker.
// A changed candidate must be reread before a private proof is rendered.
export function proof(candidate, reviewedDigest, breaks = []) {
  inspect(candidate)
  const digest = createHash('sha256').update(JSON.stringify(candidate)).digest('hex')
  if (reviewedDigest !== digest) throw Error('Review the exact draft first')
  const { paragraphs } = candidate
  // Optional editorial breaks start at a space in the reviewed text. No HTML from the caller.
  function paragraph({ text }, index) {
    const points = breaks[index] ?? []
    let start = 0
    const lines = []
    for (const cut of points) {
      if (
        !Number.isInteger(cut) ||
        cut <= start ||
        text[cut] !== ' ' ||
        text.lastIndexOf('(', cut) > text.lastIndexOf(')', cut)
      )
        throw Error('Invalid line break')
      lines.push(prose(text.slice(start, cut)))
      start = cut
    }
    lines.push(prose(text.slice(start)))
    return '<p>' + lines.join('<span class="pause" aria-hidden="true"></span>') + '</p>'
  }
  const ids = [...new Set(paragraphs.flatMap((p) => p.sources))]
  const sources = ids.map((id) => {
    const [title, note, url] = atlas.sources[id - 1]
    return (
      '<li value="' +
      id +
      '"><a target="_blank" rel="noopener noreferrer" href="' +
      escape(url) +
      '">' +
      escape(title) +
      '</a><div>' +
      escape(note) +
      '</div></li>'
    )
  })
  const title = escape(atlas.title)
  const [photo, alt, author, file] = atlas.cover
  return [
    '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>' +
      title +
      '</title>',
    '<link rel="stylesheet" href="reader.css"><link rel="stylesheet" href="short.css"><link rel="icon" href="' +
      photo +
      '.jpg"></head>',
    '<body><header><div class="wrap mast"><a class="brand" href="./">World Discovery</a><a class="back" href="./#atlas">เรื่องเต็ม →</a></div></header>',
    '<main><article class="short"><div class="hero"><img src="' +
      photo +
      '.jpg" alt="' +
      escape(alt) +
      '"><div class="wrap"><div class="place">กรีนแลนด์ · แอฟริกา</div><h1>' +
      title +
      '</h1></div></div>',
    '<div class="wrap reading chapter"><div class="kicker">ฉบับสั้น · ร่างทดลองจาก AI</div>',
    ...paragraphs.map(paragraph),
    '<a class="visit" href="./#atlas">ลองเทียบขนาดบนแผนที่ในเรื่องเต็ม →</a>',
    '<details class="cite"><summary>ที่มาและบันทึกท้ายเรื่อง</summary><p>ร่างทดลองจากบันทึกสาธารณะ ยังรอการทบทวนโดยอิสระ</p><ol class="sources">',
    ...sources,
    '</ol></details><div class="credit">' +
      escape(alt) +
      ' · <a href="https://commons.wikimedia.org/wiki/File:' +
      escape(file) +
      '" rel="noopener noreferrer">' +
      escape(author) +
      '</a> · <a rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></div>',
    '</div></article></main></body></html>',
  ].join('\n')
}
