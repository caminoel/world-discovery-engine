import policy from '../config/editorial-rules.json' with { type: 'json' }

export const sourceTemplate = {
  id: '',
  title: '',
  author: '',
  publisher: '',
  issued: '',
  language: '',
  reference: '',
  accessed: '',
  origin: '',
  derivedFrom: '',
  kind: 'unknown',
  rights: '',
  credit: '',
  recheck: '',
}
export const evidenceTemplate = {
  id: '',
  source: '',
  locator: '',
  note: '',
  relevance: '',
  stance: 'context',
  rating: 'unknown',
  rationale: '',
}
export type Evidence = typeof evidenceTemplate
export const claimTemplate = {
  id: '',
  text: '',
  scope: '',
  kind: 'fact',
  label: 'unverified',
  material: true,
  importance: '',
  from: '',
  to: '',
  chronology: '',
  mechanism: '',
  alternatives: '',
  resolution: '',
  evidence: [] as Evidence[],
}
export type Claim = typeof claimTemplate & { targetId?: string }
export type Source = typeof sourceTemplate
export const emptyCase = {
  question: '',
  scope: '',
  hypothesis: '',
  alternative: '',
  summary: '',
  next: '',
  domain: 'general',
  real: false,
  timeSensitive: false,
  sources: [] as Source[],
  claims: [] as Claim[],
}
export type Draft = typeof emptyCase
export const emptyReview = {
  reviewer: '',
  method: '',
  limits: '',
  independent: false,
  rights: false,
  attribution: false,
  expert: '',
  qualification: '',
  expertDate: '',
  expertScope: '',
  expertDecision: 'pending',
  confirmed: [] as string[],
}
export type Review = typeof emptyReview
export const kinds = { fact: 'ข้อเท็จจริง', relationship: 'ความสัมพันธ์', causal: 'เหตุและผล' }
export const states = {
  unverified: 'ยังไม่ยืนยัน',
  hypothesis: 'สมมติฐาน',
  interpretation: 'การตีความ',
  disputed: 'มีข้อโต้แย้ง',
  verified: 'ยืนยันตามขอบเขต',
}
export const domains = { general: 'ทั่วไป', scientific: 'วิทยาศาสตร์', medical: 'การแพทย์' }
export const stances = { supports: 'สนับสนุน', contradicts: 'ขัดแย้ง', context: 'ให้บริบท' }
export const ratings = { unknown: 'ยังไม่ประเมิน', limited: 'มีข้อจำกัด', reliable: 'น่าเชื่อถือ' }
export const provenance = {
  unknown: 'ยังไม่ทราบ',
  original: 'ต้นฉบับ',
  copy: 'อ้างต่อจากแหล่งอื่น',
  wiki: 'วิกิพีเดีย / แหล่งนำทาง',
}
export const decisions = { pending: 'ยังไม่ตรวจ', approved: 'เห็นชอบตามขอบเขต', rejected: 'ต้องแก้ไข' }
export const policyVersion = policy.version
export const minOrigins = policy.evidenceGate.minimumIndependentOriginsPerMaterialClaim

// All source identifiers and excerpts are plain text. No URL is fetched.
function normalized(value: string) {
  return value.normalize('NFKC').trim().toLowerCase().replace(/\s+/gu, ' ')
}
function canonical(value: string) {
  const text = normalized(value)
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '')
  return text.replace(/^(?:doi:\s*|(?:dx\.)?doi\.org\/)/, '')
}
const wiki = /(^|[./\s])(?:wikipedia\.org|wikipedia|วิกิพีเดีย)(?:[/:\s]|$)/i
const complete = (...parts: string[]) => parts.every((v) => v.trim().length > 0)

export function evaluate(
  draft: Draft,
  review: Review | null,
  flagged: boolean,
  today: string,
  version: number,
) {
  const blocks: string[] = []
  const editorial: string[] = []
  const sources = new Map(draft.sources.map((s) => [s.id, s]))
  // Treat aliases as one origin even when a third record links two identifiers.
  const groups = new Map<string, string>()
  for (const source of draft.sources) {
    if (source.kind !== 'original') continue
    const origin = canonical(source.origin),
      ref = canonical(source.reference)
    if (!origin || !ref) continue
    const key = groups.get(origin) ?? origin,
      alias = groups.get(ref) ?? ref
    for (const [id, value] of groups) if (value === alias) groups.set(id, key)
    groups.set(origin, key)
    groups.set(ref, key)
  }
  const gate = policy.evidenceGate
  if (version !== policy.version || policy.version !== 1) blocks.push('ต้องตรวจตามนโยบายฉบับปัจจุบัน')
  if (!draft.real) blocks.push('ยังเป็นแฟ้มทดลอง')
  if (!complete(draft.question, draft.scope)) blocks.push('ระบุคำถามและขอบเขตของแฟ้ม')
  if (flagged) blocks.push('มีธงไม่น่าเชื่อถือในสมุดส่วนตัว')
  if (!review?.independent || !complete(review.reviewer, review.method, review.limits))
    blocks.push('ต้องมีบันทึกการตรวจอิสระโดยคน')
  const claims = draft.claims.map((c) => {
    const reasons: string[] = []
    const material = c.material || c.kind !== 'fact' || !c.importance.trim()
    const origins = new Set<string>()
    const links = c.evidence.map((e) => {
      const source = sources.get(e.source)
      if (!source) return 'ยังไม่ระบุแหล่ง'
      if (!complete(e.locator, e.note, e.relevance, e.rationale)) {
        reasons.push('หลักฐานรายการที่ ' + (c.evidence.indexOf(e) + 1) + ' ยังบันทึกไม่ครบ')
        return 'ขาดตำแหน่ง ข้อความ ความเกี่ยวข้อง หรือเหตุผล'
      }
      if (e.stance !== 'supports') return stances[e.stance as keyof typeof stances]
      if (e.rating !== gate.requiredSourceRating) return 'ยังไม่ผ่านเกณฑ์ความน่าเชื่อถือ'

      if (
        source.kind !== 'original' ||
        source.derivedFrom ||
        wiki.test(canonical(source.reference)) ||
        wiki.test(canonical(source.origin))
      )
        return 'ต้องตรวจต้นฉบับโดยตรง'
      if (
        !complete(
          source.title,
          source.author,
          source.publisher,
          source.issued,
          source.language,
          source.reference,
          source.accessed,
          source.origin,
        )
      )
        return 'ข้อมูลต้นฉบับไม่ครบ'
      if (
        source.accessed > today ||
        (draft.timeSensitive && !source.recheck) ||
        (source.recheck && source.recheck <= today)
      )
        return 'ต้องตรวจวันเข้าถึงหรือทบทวนข้อมูลใหม่'
      const origin = canonical(source.origin),
        ref = canonical(source.reference)
      if (!origin || !ref) return 'ต้องระบุรหัสต้นทาง'
      const key = groups.get(origin) ?? origin
      if (origins.has(key)) return 'ซ้ำกับต้นทางที่นับแล้ว'
      origins.add(key)
      return 'นับเป็นหลักฐานต้นทาง'
    })
    if (!complete(c.text, c.scope)) reasons.push('ขาดข้อความหรือขอบเขต')
    if (c.kind !== 'fact' && (!complete(c.from, c.to) || normalized(c.from) === normalized(c.to)))
      reasons.push('ระบุสองสิ่งที่แตกต่างกันสำหรับความสัมพันธ์นี้')
    if (c.kind === 'causal' && !complete(c.chronology, c.mechanism, c.alternatives))
      reasons.push('ต้องตรวจลำดับเวลา กลไก และสาเหตุทางเลือก')
    if (c.label === 'hypothesis' || c.label === 'interpretation')
      reasons.push('แยกข้อเท็จจริงออกจากสมมติฐานหรือการตีความ')
    if (origins.size < minOrigins) reasons.push('ขาดหลักฐานอิสระที่ตรวจสอบตำแหน่งได้')
    const conflict = c.label === 'disputed' || c.evidence.some((e) => e.stance === 'contradicts')
    const checked =
      review?.independent &&
      complete(review.reviewer, review.method, review.limits) &&
      review.confirmed.includes(c.id)
    if (!checked) reasons.push('ยังไม่ได้ยืนยันข้อความนี้ในการทบทวน')
    if (conflict && (!c.resolution.trim() || !checked)) reasons.push('ต้องบันทึกวิธีคลี่คลายข้อขัดแย้งและตรวจใหม่')
    const verified =
      !reasons.length && draft.real && !flagged && version === policy.version && policy.version === 1
    const state = verified ? 'verified' : conflict ? 'disputed' : (c.label as keyof typeof states)
    return { id: c.id, state, material, reasons, links, count: origins.size }
  })
  if (claims.filter((c) => c.material).length < gate.minimumMaterialClaims)
    blocks.push('เพิ่มข้อกล่าวอ้างสำคัญอย่างน้อยหนึ่งข้อ')
  claims.forEach((c, i) => {
    if (c.material && c.state !== 'verified')
      blocks.push('ข้อ ' + (i + 1) + ' · ' + (c.reasons[0] || 'ต้องตรวจใหม่'))
  })
  if (
    policy.handoff.expertReviewRequiredFor.includes(draft.domain) &&
    (!review ||
      review.expertDecision !== 'approved' ||
      !complete(review.expert, review.qualification, review.expertDate, review.expertScope) ||
      review.expertDate > today)
  )
    editorial.push('ต้องมีความเห็นชอบจากผู้เชี่ยวชาญที่เกี่ยวข้อง')
  if (!review?.rights || draft.sources.some((s) => !s.rights.trim()))
    editorial.push('ต้องตรวจสิทธิ์การใช้ทุกแหล่ง')
  if (!review?.attribution || draft.sources.some((s) => !s.credit.trim()))
    editorial.push('ต้องตรวจเครดิตทุกแหล่ง')
  if (!draft.summary.trim()) editorial.push('ยังไม่ได้สรุปผลและข้อจำกัด')
  const ready = !blocks.length
  return { claims, blocks, editorial, ready, checksComplete: ready && !editorial.length }
}

export type Assessment = ReturnType<typeof evaluate>
export type Revision = { seq: number; created: string; action: string; reason: string }
export type CaseRecord = Revision & {
  draft: Draft
  review: Review | null
  policy: number
  assessment: Assessment
  flagged: boolean
}
export type CaseResult = { record: CaseRecord; history: Revision[]; more: boolean }
export type CaseItem = { lead: string; seq: number; created: string; question: string; action: string }
