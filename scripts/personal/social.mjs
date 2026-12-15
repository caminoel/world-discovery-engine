import catalog from './angle-data.mjs'
import { match, postChoices } from './model.mjs'
import { request, dateOf } from './client.mjs'
import { isDaily } from './paths.mjs'

export async function social(id) {
  const [section, place, source] = id.split('/')
  if (section === 'identity') {
    const { renderIdentity } = await import('./bridge.mjs')
    return (main) => renderIdentity(main, place)
  }
  if (section === 'travel') {
    const { renderStories } = await import('./bridge.mjs')
    return (main) => renderStories(main, place, source)
  }
  const [{ renderSocial, openBridge }, daily, shelf] = await Promise.all([
    import('./bridge.mjs'),
    request('daily').catch(() => null),
    request('shelf'),
  ])
  const options = new Map()
  for (const entry of catalog.entries.filter((s) => !s.hold)) options.set(entry.id, entry.title)
  for (const s of daily?.stories ?? []) options.set(s.id, s.title)
  for (const row of shelf.drafts)
    if (isDaily(row.topic)) options.set(row.topic, shelf.titles[row.topic]?.title || row.title)
  let entry
  if (isDaily(id)) {
    const issue = daily?.stories.some((s) => s.id === id) ? daily : await request('daily?day=' + dateOf(id))
    entry = issue.stories.find((s) => s.id === id)
  } else entry = catalog.entries.find((s) => s.id === id)
  if (!entry || entry.hold) throw Error('Unavailable')
  options.set(id, entry.title)
  const topic = match(entry, catalog.brands, catalog.pillars)
  const choices = postChoices(topic)
  const pair = choices.find((c) => c.pick.choices.length === 2)
  if (!pair) throw Error('No pair')
  const read = async () => (await request('book?topic=' + encodeURIComponent(id))).history
  const history = await read()
  // Read-only comparison never changes readerShelf's optimistic write version.
  return (main) =>
    renderSocial(
      main,
      topic,
      [...options],
      pair.pick,
      history,
      async (brand, channel, layout, photos, cover, trigger, replace) => {
        const pick = choices.find((c) => c.pick.choices.length === 1 && c.pick.choices[0] === brand)?.pick
        if (!pick) throw Error('No angle')
        await openBridge(
          topic,
          pick,
          async (saved) => {
            if (!trigger.isConnected) return
            trigger.focus({ preventScroll: true })
            if (saved) replace(await read().catch(() => null))
          },
          true,
          trigger,
          undefined,
          { channel, layout, photos, cover },
        )
      },
    )
}
