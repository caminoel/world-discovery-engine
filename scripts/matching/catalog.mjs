import { stories } from '../deep/stories.mjs'
import { brief as dust } from '../research/desk/dust.mjs'
import { demo } from '../research/edition/example.mjs'
import { inspect } from '../research/edition/run.mjs'
import { topics } from './topics.mjs'
import config from '../../config/brands.json' with { type: 'json' }
import pillars from '../../config/content-pillars.json' with { type: 'json' }

const { packet, trace } = demo()
const { brief: dejima } = inspect(packet, trace)
const extra = {
  dejima: [dejima, 'edition-story.html', 'harbor.svg', 'ภาพวาดประกอบเมืองท่า'],
  dust: [dust, 'wind.html', 'dust.svg', 'ภาพประกอบการเดินทางของฝุ่น'],
}
function record(id, topic) {
  const article = stories.find((s) => s.id === id)
  const [brief, href, image, alt] = extra[id] || []
  const references = topic.clues.map((key) => {
    const source = article ? article.sources[key - 1] : brief.sources[key]
    const [title, locator, url] = article ? source : [source.title, source.locator, source.url]
    if (!title || !locator || (url !== null && !url.startsWith('https://')))
      throw Error('Invalid article source')
    return { title, locator, url }
  })
  const [photo, caption, author, file, v, license = 'by-sa'] = article?.cover || []
  return {
    id,
    ...topic,
    title: article?.title ?? brief.question,
    href: href ?? './#' + id,
    references,
    image: image ?? photo + '.jpg',
    alt: alt ?? caption,
    credit: article ? { author, file, v, license } : null,
  }
}
export const catalog = {
  brands: config.brands.map(({ id, name }) => ({ id, name })),
  pillars: Object.fromEntries(
    Object.entries(pillars.byBrand).map(([id, items]) => [id, items.map(({ id, name }) => ({ id, name }))]),
  ),
  entries: Object.entries(topics).map(([id, topic]) => record(id, topic)),
}
