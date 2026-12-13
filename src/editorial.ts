import config from '../config/content-pillars.json' with { type: 'json' }
import policy from '../config/editorial-rules.json' with { type: 'json' }
import type { CaseRecord } from './research.ts'

export const pillars = config.byBrand
export type Brand = keyof typeof pillars
export const section = { text: '', claimIds: [] as string[] }
const material = {
  reference: '',
  creator: '',
  edition: '',
  license: '',
  restrictions: '',
  credit: '',
  claimIds: [] as string[],
}
export const asset = { ...material, kind: 'photo', authentic: false, aiLabel: '' }
export const mapBrief = {
  ...material,
  question: '',
  extent: '',
  layers: '',
  time: '',
  precision: '',
  realData: false,
}
export const story = {
  title: '',
  pillar: '',
  question: '',
  angle: '',
  sections: [section],
  purpose: '',
  assets: [] as (typeof asset)[],
  maps: [] as (typeof mapBrief)[],
  proof: '',
  expires: '',
  real: false,
}
export type Story = typeof story
export const decision = {
  confirmed: false,
  expert: '',
  qualification: '',
  scope: '',
  date: '',
  approved: false,
}
export type Decision = typeof decision
export type Desk = {
  savedLeads: string[]
  seq: number
  revision: number
  assigned: boolean
  assignment: number
  research: number
  draft: Story
  issues: string[]
  expertRequired: boolean
  claims: { id: string; text: string; scope: string; verified: boolean }[]
  status: 'draft' | 'approved' | 'suspended'
  snapshot: string | null
  digest: string | null
  preview: string | null
  approvedAt: string | null
  previous: string | null
}

const full = (...items: string[]) => items.every((s) => s.trim())
export function validDate(day: string) {
  return (
    /^\d{4}-\d\d-\d\d$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day
  )
}
const normalize = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\p{Cf}\s]/gu, '')
export function needsExpert(record: CaseRecord) {
  return policy.handoff.expertReviewRequiredFor.includes(record.draft.domain)
}
export function signed(d: Decision, required: boolean, created: string, today: string) {
  return (
    d.confirmed &&
    (!required ||
      (d.approved &&
        full(d.expert, d.qualification, d.scope) &&
        validDate(d.date) &&
        d.date >= created.slice(0, 10) &&
        d.date <= today))
  )
}

export function checks(d: Story, brand: Brand, r: CaseRecord, today: string, otherAngle?: string) {
  const issues = new Set<string>()
  if (!d.real) issues.add('ฉบับทดลอง ใช้ฝึกเขียนเท่านั้น')
  if (!full(d.title, d.question, normalize(d.angle))) issues.add('เติมชื่อเรื่อง คำถามผู้อ่าน และมุมเล่า')
  if (!pillars[brand].some((p) => p.id === d.pillar)) issues.add('เลือกหมวดเนื้อหาของแบรนด์นี้')
  if (otherAngle && normalize(otherAngle) === normalize(d.angle)) issues.add('มุมเล่าซ้ำกับอีกแบรนด์ที่อนุมัติแล้ว')
  if (d.pillar === 'travel-science' && !needsExpert(r))
    issues.add('หมวดวิทยาศาสตร์การเดินทางต้องผ่านการตรวจแฟ้มวิทยาศาสตร์หรือการแพทย์')
  if (!r.seq) issues.add('ยังไม่มีแฟ้มวิจัยใน Research Lab')
  else for (const message of [...r.assessment.blocks, ...r.assessment.editorial]) issues.add(message)
  const verified = new Set(r.assessment.claims.filter((c) => c.state === 'verified').map((c) => c.id))
  const ids = new Set<string>()
  for (const item of [...d.sections, ...d.assets, ...d.maps]) {
    if (!item.claimIds.length || item.claimIds.some((id) => !verified.has(id)))
      issues.add('เชื่อมทุกย่อหน้า ภาพ และแผนที่กับข้อยืนยันที่ผ่านการตรวจ')
    item.claimIds.forEach((id) => ids.add(id))
  }
  if (!d.sections.length || d.sections.some((s) => !s.text.trim())) issues.add('เขียนเนื้อหาให้ครบทุกย่อหน้า')
  const claims = r.draft.claims.filter((c) => ids.has(c.id))
  const refs = new Set(claims.flatMap((c) => c.evidence.map((e) => e.source)))
  const sources = r.draft.sources.filter((s) => refs.has(s.id))
  if (
    !claims.length ||
    claims.length !== ids.size ||
    !refs.size ||
    refs.size !== sources.length ||
    claims.some((c) => !c.evidence.length || c.evidence.some((e) => !full(e.locator))) ||
    sources.some(
      (s) =>
        !full(s.reference, s.title, s.author, s.publisher, s.issued, s.accessed, s.rights, s.credit) ||
        s.accessed > today ||
        (r.draft.timeSensitive && !s.recheck) ||
        (s.recheck && s.recheck <= today),
    )
  )
    issues.add('ตรวจแหล่งอ้างอิง ตำแหน่งหลักฐาน วันที่ สิทธิ์ และเครดิต')
  if (!d.purpose.trim()) issues.add('ระบุจุดประสงค์ของภาพหรือเหตุผลที่ไม่ใช้ภาพ')
  if (!d.proof.trim() || !validDate(d.expires) || d.expires <= today)
    issues.add('ระบุหลักฐานสิทธิ์ทั้งหมดและวันหยุดใช้ในอนาคต')
  for (const a of [...d.assets, ...d.maps])
    if (!full(a.reference, a.creator, a.edition, a.license, a.restrictions, a.credit))
      issues.add('ข้อมูลที่มาและสิทธิ์ของภาพหรือแผนที่ยังไม่ครบ')
  for (const a of d.assets) {
    if (a.kind === 'photo' && !a.authentic) issues.add('ยืนยันที่มาและสถานที่ของภาพถ่ายจริง')
    if (a.kind === 'ai' && !a.aiLabel.trim()) issues.add('ระบุคำกำกับภาพประกอบ AI')
  }
  for (const m of d.maps)
    if (!m.realData || !full(m.question, m.extent, m.layers, m.time, m.precision))
      issues.add('ใช้ข้อมูลภูมิศาสตร์จริงและกรอกข้อกำหนดแผนที่ให้ครบ')
  return { issues: Array.from(issues), claims, sources }
}

export function content(
  d: Story,
  brand: Brand,
  assignment: number,
  r: CaseRecord,
  checked: ReturnType<typeof checks>,
) {
  if (checked.issues.length || !assignment || !r.review || !r.assessment.checksComplete)
    throw new Error('Review required')
  const reviewRef = 'research-' + r.seq
  return {
    masterStory: { title: d.title, language: 'th', sections: d.sections },
    brandAssignment: { assignmentId: 'assignment-' + assignment, brandId: brand },
    contentPillar: d.pillar,
    editorialAngle: { question: d.question, perspective: d.angle },
    researchPackage: {
      summary: r.draft.summary,
      scope: r.draft.scope,
      methods: r.review.method,
      limitations: r.review.limits,
      openQuestions: r.draft.next.trim() ? [r.draft.next] : [],
      reviewReferences: [reviewRef],
    },
    verifiedClaims: checked.claims.map((c) => ({
      id: c.id,
      revision: r.seq,
      statement: c.text,
      scope: c.scope,
      reviewRef,
      evidence: c.evidence.map((e) => ({ sourceId: e.source, locator: e.locator, stance: e.stance })),
    })),
    sourceReferences: checked.sources.map(
      ({ id, title, author, publisher, issued, reference, accessed, rights, credit }) => ({
        id,
        title,
        author,
        publisher,
        issued,
        reference,
        accessed,
        rights,
        credit,
      }),
    ),
    visualBrief: { purpose: d.purpose, assets: d.assets },
    mapRequirements: d.maps,
    rightsStopAt: d.expires,
  }
}
