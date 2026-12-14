export const understand = 'connected-world'
export const experience = 'patourlogy'
const lenses = { landscape: 'geography', history: 'history', exchange: 'connections', map: 'maps' }
const normalize = (value) =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\p{C}\s]/gu, '')
// A match is a proposal for an angle only. A single shared source list serves both.
export function match(topic, brands, pillars) {
  const shared =
    topic.hold ||
    (new Set(topic.references.map((r) => r.url).filter(Boolean)).size < 2 ? 'รอที่มาเพิ่มเติมก่อนเลือกมุมเล่า' : '')
  const angles = [understand, experience].map((id) => {
    const why = id === understand ? topic.connection : topic.encounter
    const gap = id === understand ? 'ยังไม่มีความเชื่อมโยงที่อธิบายได้' : topic.limit
    const enough =
      id === understand
        ? Boolean(why && Object.hasOwn(lenses, topic.lens))
        : Boolean(why && topic.place && topic.limit)
    const pillar =
      id === understand ? lenses[topic.lens] : topic.lens === 'history' ? 'nature-culture' : 'experiences'
    const category = pillars[id].find((item) => item.id === pillar)
    const brand = brands.find((b) => b.id === id)
    if (!brand || !category) throw Error('Unknown brand or pillar')
    return {
      id,
      name: brand.name,
      pillar: category.id,
      category: category.name,
      hook: id === understand ? topic.question : topic.invitation,
      reason: enough ? why : gap,
      suggested: !shared && enough,
    }
  })
  return { ...topic, angles, hold: shared }
}

export function fresh(story) {
  return { choices: [], personal: false, hooks: Object.fromEntries(story.angles.map((a) => [a.id, a.hook])) }
}
export function decide(story, state, action) {
  const ids = story.angles.map((a) => a.id)
  if (action === 'personal') return { ...state, choices: [], personal: true }
  if (action === 'reset') return fresh(story)
  if (action === 'suggestion')
    return { ...state, personal: false, choices: story.angles.filter((a) => a.suggested).map((a) => a.id) }
  if (!ids.includes(action)) throw Error('Unknown brand')
  const choices = ids.filter((id) => state.choices.includes(id) !== (id === action))
  return { ...state, personal: false, choices }
}
export function issue(state) {
  const words = state.choices.map((id) => normalize(state.hooks[id]))
  if (words.some((w) => !w)) return 'เติมประโยคเปิดให้มุมที่เลือก'
  if (new Set(words).size !== words.length) return 'สองแบรนด์ใช้ประโยคเปิดซ้ำกัน ลองเปลี่ยนมุมเล่าของแบรนด์หนึ่ง'
  return ''
}

// Opening an editor is an explicit choice, independent of favorites or the morning queue.
export function postChoices(topic) {
  if (topic.hold) return []
  const picks = topic.angles.map(({ id, name }) => ({ name, pick: decide(topic, fresh(topic), id) }))
  const pair = topic.angles.reduce((pick, angle) => decide(topic, pick, angle.id), fresh(topic))
  if (pair.choices.length === 2) picks.push({ name: 'ทั้งสองแบรนด์', pick: pair })
  return picks.filter(({ pick }) => !issue(pick))
}
