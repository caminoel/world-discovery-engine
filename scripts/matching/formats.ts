export const posterSizes = ['Poster 4:5', 'Square 1:1'] as const
export type PosterSize = (typeof posterSizes)[number]
export const formats = ['Single Post', 'Carousel', 'Album', ...posterSizes] as const
export type Layout = (typeof formats)[number]
export type Channel = 'Facebook' | 'Instagram'
export type Layouts = Partial<Record<Channel, Layout>>

// Only an explicit preview choice overrides a channel's saved draft.
export function previewLayout(channel: Channel, saved?: Layouts, preview?: Layouts): Layout {
  return preview?.[channel] ?? saved?.[channel] ?? posterSizes[0]
}

export function checkedLayouts(value: unknown): Layouts | undefined {
  if (value === undefined) return
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('ตรวจรูปแบบโพสต์')
  const entries = Object.entries(value)
  for (const [channel, layout] of entries)
    if (!['Facebook', 'Instagram'].includes(channel) || !formats.includes(layout))
      throw Error('ตรวจรูปแบบโพสต์')
  return entries.length ? Object.fromEntries(entries) : undefined
}

// The cover and three short excerpts illustrate the layout. The caption stays verbatim.
export function excerpts(value: string) {
  const lines = value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
  const samples =
    lines.length > 3 ? [lines[0], lines[Math.floor(lines.length / 2)], lines[lines.length - 1]] : lines
  return samples.map((s) => {
    if (s.length <= 118) return s
    const words = new Intl.Segmenter('th', { granularity: 'word' }).segment(s)
    let copy = ''
    for (const { segment } of words) {
      if (copy.length + segment.length > 112) break
      copy += segment
    }
    return (copy.trimEnd() || Array.from(s).slice(0, 92).join('')) + '…'
  })
}
