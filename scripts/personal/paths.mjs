// Shared by the reader and the worker. Scores express reading choices only.
export const themes = {
  sea: 'ทะเลและเส้นทางค้า',
  water: 'น้ำกับเมือง',
  food: 'อาหารและชีวิตผู้คน',
  borders: 'พรมแดนและเวลา',
  journeys: 'การเดินทางของผู้คน',
  nature: 'ธรรมชาติและภูมิอากาศ',
  heritage: 'เมืองและมรดก',
  maps: 'เรื่องที่แผนที่ซ่อนไว้',
}
export const isDaily = (id) => /^day-\d{8}-[1-5]$/.test(id)
export function dayOf(id) {
  return [id.slice(4, 8), id.slice(8, 10), id.slice(10, 12)].join('-')
}
export function interests(profile) {
  const scores = {}
  if (profile.mode === 'off') return scores
  for (const { kind, theme } of profile.signals) {
    scores[theme] = (scores[theme] || 0) + (kind === 'less' ? -2 : 1)
  }
  return scores
}
export function preference(s, profile) {
  const signal = profile.mode === 'off' ? undefined : profile.signals.find((v) => v.topic === s.id)
  return (
    (profile.lenses?.includes(s.lens) ? 2 : 0) +
    (signal?.kind === 'less' ? -10 : 0) +
    Math.max(-3, Math.min(3, interests(profile)[s.theme] || 0))
  )
}
export function related(story, all, profile) {
  const weight = (s) =>
    (story.parent === s.id || s.parent === story.id ? 100 : 0) +
    (story.links.includes(s.id) ? 30 - story.links.indexOf(s.id) : 0) +
    (s.links.includes(story.id) ? 12 : 0) +
    (story.theme === s.theme ? 7 : 0) +
    (s.lens === story.lens ? 1 : 0)
  return all
    .filter((s) => s.id !== story.id && weight(s) > 1)
    .sort((a, b) => weight(b) + preference(b, profile) - weight(a) - preference(a, profile))
    .slice(0, 5)
}
export function ranked(list, profile, kind, mix) {
  // The slider shifts from personal intent to available material for a next step.
  return list
    .map((s) => {
      const choice = profile.mode === 'off' ? undefined : profile.signals.find((r) => r.topic === s.id)?.kind
      const personal =
        (choice === kind ? 5 : choice === 'less' ? -5 : 0) + Math.max(-2, Math.min(2, preference(s, profile)))
      const depth =
        kind === 'visit'
          ? Number(!!s.encounter) * 2 + Number(!!s.limit) + Number(!!s.invitation)
          : Math.min(4, s.sources?.length || 0) + Math.min(4, s.links.length) / 2
      return { s, score: personal * (100 - mix) + depth * mix, choice, depth }
    })
    .sort((a, b) => b.score - a.score)
}
