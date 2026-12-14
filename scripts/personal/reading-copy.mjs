// Build-time extraction from the same public manuscripts that supply the reading pages.
import { stories } from '../deep/stories.mjs'
import { draft as dust } from '../research/desk/dust.mjs'
import { demo } from '../research/edition/example.mjs'

const prose = ({ lead, chapters }) => [lead.text, ...chapters.flatMap((c) => c.paragraphs.map((p) => p.text))]
const texts = {
  ...Object.fromEntries(
    stories.map((s) => [s.id, [s.intro, ...s.sections.flatMap((section) => section.slice(2))]]),
  ),
  dejima: prose(demo().packet.draft),
  dust: prose(dust),
}
export function readingCopy(library) {
  const result = {}
  for (const [id, entry] of Object.entries(library)) {
    if (entry.hold) continue
    const body = texts[id]
    if (!body?.length || !body.every((p) => typeof p === 'string' && p.trim()))
      throw Error('Missing article ' + id)
    result[id] = body
  }
  return result
}
