import { findLead, leads, type Lead } from './catalog.ts'
import type { CaseRecord } from './research.ts'

// The public catalog defines directed reading suggestions. No inferred reverse or transitive edges.
export function linked(source: string, target: string) {
  return (
    source !== target && !!findLead(target) && !!findLead(source)?.related.some(([id]) => id === target)
  )
}

export function pathFor(route: string): Lead[] | null {
  if (route === 'connections') return [leads[0]]
  if (!route.startsWith('connections/') || route.length > 1024) return null
  const ids = route.split('/').slice(1)
  if (ids.length > leads.length || new Set(ids).size !== ids.length) return null
  const path: Lead[] = []
  for (const id of ids) {
    const entry = findLead(id)
    if (!entry || (path.length && !linked(path.at(-1)!.id, id))) return null
    path.push(entry)
  }
  return path
}

export function step(path: Lead[], target: string) {
  if (!path.length || !linked(path.at(-1)!.id, target)) return null
  const visited = path.findIndex((item) => item.id === target)
  return visited < 0 ? [...path, findLead(target)!] : path.slice(0, visited + 1)
}

export function branches(current: Lead) {
  return current.related.flatMap(([id, why]) => {
    const target = findLead(id)
    return target && linked(current.id, id) ? [{ target, why }] : []
  })
}

// Server assessment applies only to an explicitly attached claim and the current case revision.
export function inspect(
  source: string,
  target: string,
  snapshot: { ownerLead: string; record: CaseRecord } | undefined,
) {
  if (!snapshot || snapshot.ownerLead !== source || !linked(source, target)) return null
  const { record } = snapshot
  const claims = record.draft.claims.flatMap((claim, i) => {
    const assessment = record.assessment.claims[i]
    if (
      assessment?.id !== claim.id ||
      claim.targetId !== target ||
      !['relationship', 'causal'].includes(claim.kind)
    )
      return []
    return [{ claim, assessment }]
  })
  const disputed = claims.some(({ assessment }) => assessment.state === 'disputed')
  const reviewed =
    !!claims.length &&
    record.draft.real &&
    !!record.review &&
    !record.flagged &&
    claims.every(({ assessment }) => assessment.state === 'verified')
  const status = disputed ? 'disputed' : record.flagged ? 'flagged' : reviewed ? 'reviewed' : 'unverified'
  return { claims, status } as const
}
export const signals = {
  unverified: 'ยังไม่ยืนยัน',
  disputed: 'มีข้อโต้แย้ง',
  flagged: 'รอตรวจความน่าเชื่อถือ',
  reviewed: 'ตรวจข้อกล่าวอ้างแล้ว',
  unavailable: 'ยังไม่ทราบผลตรวจ',
}
