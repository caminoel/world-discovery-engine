import { feedback, leads, type Lead } from './catalog.ts'
import type { Entry } from './notebook.ts'

// Editorial labels describe what a question asks. They never assert a relationship.
export const themes = {
  routes: 'การเดินทางและการย้ายถิ่น',
  past: 'ประวัติศาสตร์และร่องรอย',
  exchange: 'การค้าและเมืองท่า',
  craft: 'ศิลปะและงานช่าง',
  land: 'ภูมิประเทศและแผนที่',
  climate: 'อากาศและฤดูกาล',
  life: 'ธรรมชาติและสิ่งมีชีวิต',
  senses: 'ภาพและเสียง',
}
export type Theme = keyof typeof themes
export const tags: Record<string, [Theme, Theme]> = {
  language: ['routes', 'past'],
  migration: ['past', 'routes'],
  trees: ['life', 'senses'],
  eruption: ['climate', 'land'],
  harvest: ['climate', 'exchange'],
  ridge: ['land', 'routes'],
  light: ['climate', 'senses'],
  lake: ['land', 'senses'],
  seasons: ['climate', 'senses'],
  silver: ['exchange', 'past'],
  mint: ['craft', 'past'],
  species: ['life', 'land'],
  birdsong: ['life', 'senses'],
  shore: ['land', 'climate'],
  waterline: ['senses', 'past'],
  ports: ['exchange', 'land'],
  harbour: ['exchange', 'senses'],
  motif: ['craft', 'past'],
  tile: ['craft', 'senses'],
  detour: ['routes', 'exchange'],
  crossing: ['routes', 'senses'],
  passes: ['land', 'routes'],
  window: ['land', 'senses'],
}
export const minimum = 3
export type Seed = { lead: Lead; reasons: string[] }
export type Suggestion = { lead: Lead; matches: Seed[]; fresh: Theme[] }
export type Trial = { owner: boolean; selected: string[]; muted: string[] }
export const initialTrial: Trial = { owner: false, selected: [], muted: [] }
export type Reader = (id: string) => Entry
const avoid = ['Not Credible', 'Too Obvious', 'Too Superficial', 'Weak Connection']
const positive = ['Fascinating', 'Explore Further']
const label = (action: string) => feedback.find(([k]) => k === action)![1]

// The owner may temporarily omit a choice without toggling the stored feedback.
export function profile(trial: Trial, read?: Reader) {
  if (trial.owner && !read) return null
  const seeds: Seed[] = []
  const omitted: Seed[] = []
  const paused: Seed[] = []
  const excluded = new Set<string>()
  for (const lead of leads) {
    const actions = trial.owner ? read!(lead.id).actions : []
    const blocked = avoid.filter((a) => actions.includes(a))
    const liked = positive.filter((a) => actions.includes(a))
    if (blocked.length) {
      omitted.push({ lead, reasons: blocked.map(label) })
      excluded.add(lead.id)
    } else if (liked.length && trial.muted.includes(lead.id)) {
      paused.push({ lead, reasons: liked.map(label) })
      excluded.add(lead.id)
    } else if (liked.length) {
      seeds.push({ lead, reasons: liked.map(label) })
    } else if (trial.selected.includes(lead.id)) {
      seeds.push({ lead, reasons: [] })
    }
  }
  return { seeds, omitted, paused, ...suggest(seeds, excluded) }
}

function suggest(seeds: Seed[], excluded: Set<string>) {
  const used = new Set(seeds.map((s) => s.lead.id))
  const pool = leads.filter((l) => !used.has(l.id) && !excluded.has(l.id))
  const baseline = pool.slice(0, 3)
  const suggestions: Suggestion[] = []
  if (used.size < minimum) return { baseline, suggestions, counts: [], detour: undefined }
  const counts = (Object.keys(themes) as Theme[])
    .map((theme) => ({
      theme,
      count: seeds.filter((s) => tags[s.lead.id].includes(theme)).length,
    }))
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count)
  const candidates = pool.map((lead) => {
    const labels = tags[lead.id]
    const matches = seeds.filter((s) => labels.some((tag) => tags[s.lead.id].includes(tag)))
    const fresh = labels.filter((tag) => !counts.some((t) => t.theme === tag))
    return { lead, matches, fresh }
  })
  // Preserve the two nearby slots. Rotate only equally good detours.
  const options = candidates
    .filter((c) => c.fresh.length)
    .sort((a, b) => b.fresh.length - a.fresh.length || a.matches.length - b.matches.length)
  const first = options[0]
  const near = candidates
    .filter((c) => c !== first && c.matches.length)
    .sort((a, b) => b.matches.length - a.matches.length)
  suggestions.push(...near.slice(0, 2))
  const tied = options.filter(
    (c) =>
      c.fresh.length === first.fresh.length &&
      c.matches.length === first.matches.length &&
      !suggestions.includes(c),
  )
  // The same selection produces the same result in any order, without storing a seed.
  let offset = 0
  for (const ch of [...used].sort().join('|')) offset = (Math.imul(offset, 31) + ch.charCodeAt(0)) >>> 0
  const detour = tied.length ? tied[offset % tied.length] : undefined
  if (detour) suggestions.push(detour)
  return { baseline, suggestions, counts, detour }
}
