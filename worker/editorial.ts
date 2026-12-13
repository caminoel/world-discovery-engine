import { findLead, leads } from '../src/catalog.ts'
import {
  asset,
  mapBrief,
  section,
  story,
  decision,
  checks,
  content,
  pillars,
  signed,
  needsExpert,
  type Story,
  type Desk,
  type Brand,
} from '../src/editorial.ts'
import {
  emptyCase,
  evaluate,
  policyVersion,
  type CaseRecord,
  type Draft,
  type Review,
} from '../src/research.ts'
import { readPost } from './notebook.ts'
import { matches } from './research.ts'

function links(item: typeof section | typeof asset | typeof mapBrief) {
  const ids = item.claimIds
  return (
    ids.length <= 30 &&
    new Set(ids).size === ids.length &&
    ids.every((id) => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(id))
  )
}
function valid(d: unknown): d is Story {
  return (
    matches(d, story) &&
    d.sections.length >= 1 &&
    d.sections.length <= 30 &&
    d.sections.every((s) => matches(s, section) && links(s)) &&
    d.assets.length <= 1 &&
    d.assets.every(
      (a) => matches(a, asset) && links(a) && ['photo', 'illustration', 'ai'].includes(a.kind),
    ) &&
    d.maps.length <= 1 &&
    d.maps.every((m) => matches(m, mapBrief) && links(m))
  )
}
async function hash(snapshot: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(snapshot))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}
type Row = {
  seq: number
  story: string
  revision: number
  research: number
  assignment: number
  created: string
  draft: string
  decision: string | null
  previous: string | null
  package_id: string | null
  snapshot: string | null
  digest: string | null
}
const latest = 'FROM editorial_revisions WHERE owner=? AND lead=? AND brand=? ORDER BY seq DESC LIMIT 1'
const research = 'FROM research_revisions WHERE owner=? AND lead=? ORDER BY seq DESC LIMIT 1'
const assignment = 'FROM notebook_events WHERE owner=? AND lead=? AND action=? ORDER BY seq DESC LIMIT 1'
const same = (sql: string) => 'COALESCE((SELECT seq ' + sql + '),0)=?'

export async function editorial(request: Request, db: D1Database, owner: string, headers: HeadersInit) {
  const reject = (status: number) => new Response(null, { status, headers })
  if (new URL(request.url).search) return reject(400)
  const input = await readPost(request, headers, 98304)
  if (input instanceof Response) return input
  // On demand only. Titles from the latest indexed revision of each owner-scoped key.
  if (input.op === 'titles' && Object.keys(input).length === 1) {
    const ids = JSON.stringify(leads.map((l) => l.id))
    const rows = await db
      .prepare(
        `
      SELECT lead,NULL AS brand,json_extract(draft,'$.question') AS title
      FROM research_revisions WHERE owner=? AND seq IN (
        SELECT (SELECT seq FROM research_revisions WHERE owner=? AND lead=item.value ORDER BY seq DESC LIMIT 1)
        FROM json_each(?) item
      )
      UNION ALL
      SELECT lead,brand,json_extract(draft,'$.title') AS title
      FROM editorial_revisions WHERE owner=? AND seq IN (
        SELECT (SELECT seq FROM editorial_revisions WHERE owner=? AND lead=item.value AND brand=b.value ORDER BY seq DESC LIMIT 1)
        FROM json_each(?) item CROSS JOIN json_each(?) b
      )`,
      )
      .bind(owner, owner, ids, owner, owner, ids, JSON.stringify(Object.keys(pillars)))
      .all()
    return Response.json(rows.results, { headers })
  }
  const { id, brand, op, seq } = input
  if (
    typeof id !== 'string' ||
    !findLead(id) ||
    typeof brand !== 'string' ||
    !Object.hasOwn(pillars, brand)
  )
    return reject(400)
  const key = [owner, id, brand]
  const other = brand === 'connected-world' ? 'patourlogy' : 'connected-world'
  const action = 'brand:' + brand
  const keys = (...extra: string[]) =>
    Object.keys(input).every((k) => ['id', 'brand', 'op', ...extra].includes(k))
  const load = async () => {
    const [own, peer, lab, event, book, saved] = await db.batch<Record<string, unknown>>([
      db.prepare('SELECT * ' + latest).bind(...key),
      db
        .prepare("SELECT seq,package_id,json_extract(draft,'$.angle') AS angle " + latest)
        .bind(owner, id, other),
      db.prepare('SELECT seq,created,action,reason,policy,draft,review ' + research).bind(owner, id),
      db.prepare('SELECT seq,active ' + assignment).bind(owner, id, action),
      db
        .prepare('SELECT actions FROM notebook_events WHERE owner=? AND lead=? ORDER BY seq DESC LIMIT 1')
        .bind(owner, id),
      db
        .prepare(
          `SELECT item.value AS lead FROM json_each(?) AS item WHERE EXISTS
        (SELECT 1 FROM editorial_revisions WHERE owner=? AND lead=item.value AND brand=?)`,
        )
        .bind(JSON.stringify(leads.map((l) => l.id)), owner, brand),
    ])
    const row = own.results[0] as Row | undefined
    const otherRow = peer.results[0]
    const source = lab.results[0]
    const selected = event.results[0]
    const draft: Draft = source ? JSON.parse(String(source.draft)) : emptyCase
    const review: Review | null = source?.review ? JSON.parse(String(source.review)) : null
    const flagged = JSON.parse(String(book.results[0]?.actions ?? '[]')).includes('Not Credible')
    const today = new Date().toISOString().slice(0, 10)
    const policy = Number(source?.policy ?? policyVersion)
    const record: CaseRecord = {
      seq: Number(source?.seq ?? 0),
      created: String(source?.created ?? ''),
      action: String(source?.action ?? ''),
      reason: '',
      policy,
      draft,
      review,
      flagged,
      assessment: evaluate(draft, review, flagged, today, policy),
    }
    const d: Story = row ? JSON.parse(row.draft) : story
    const assigned = !!selected?.active
    const link = Number(selected?.seq ?? 0)
    const checked = checks(
      d,
      brand as Brand,
      record,
      today,
      otherRow?.package_id ? String(otherRow.angle) : undefined,
    )
    const issues = checked.issues
    if (!assigned) issues.unshift('เลือกแบรนด์นี้ใน Story Bank')
    if (!row || row.research !== record.seq || row.assignment !== link)
      issues.unshift(row ? 'แฟ้มหรือการเลือกแบรนด์เปลี่ยนแล้ว ตรวจและบันทึกรุ่นใหม่' : 'บันทึกร่างก่อนตรวจ')
    const preview = issues.length ? null : content(d, brand as Brand, link, record, checked)
    const header = {
      schemaVersion: '1.0',
      storyId: row?.story,
      revision: row?.revision,
      previousPackageId: row?.previous,
    }
    const expertRequired = needsExpert(record)
    const approvedAt = row?.snapshot ? String(JSON.parse(row.snapshot).createdAt) : null
    if (
      row?.snapshot &&
      (!row.decision ||
        !signed(JSON.parse(row.decision), expertRequired, row.created, today) ||
        row.digest !== (await hash(row.snapshot)) ||
        row.snapshot !==
          JSON.stringify({ ...header, packageId: row.package_id, createdAt: approvedAt, ...preview }))
    )
      issues.push('ชุดงานเดิมใช้ไม่ได้ ต้องตรวจรุ่นใหม่')
    const status = row?.snapshot ? (issues.length ? 'suspended' : 'approved') : 'draft'
    const desk: Desk = {
      savedLeads: saved.results.map((item) => String(item.lead)),
      seq: row?.seq ?? 0,
      revision: row?.revision ?? 0,
      assigned,
      assignment: link,
      research: record.seq,
      draft: d,
      issues,
      expertRequired,
      claims: draft.claims.map(({ id, text, scope }, i) => ({
        id,
        text,
        scope,
        verified: record.assessment.claims[i].state === 'verified',
      })),
      status,
      snapshot: status === 'approved' ? row!.snapshot : null,
      digest: status === 'approved' ? row!.digest : null,
      preview: preview && !row?.snapshot ? JSON.stringify(preview) : null,
      approvedAt,
      previous: row?.previous ?? null,
    }
    return { desk, header, row, peerSeq: Number(otherRow?.seq ?? 0), preview, today }
  }
  if (op === 'read') return keys() ? Response.json((await load()).desk, { headers }) : reject(400)
  if (typeof seq !== 'number' || !Number.isSafeInteger(seq) || seq < 0) return reject(400)
  if (op === 'erase') {
    if (!seq || !keys('seq')) return reject(400)
    const result = await db
      .prepare('DELETE FROM editorial_revisions WHERE owner=? AND lead=? AND brand=? AND ' + same(latest))
      .bind(...key, ...key, seq)
      .run()
    if (!result.meta.changes) return reject(409)
  } else {
    if (op !== 'save' && op !== 'approve') return reject(400)
    const { desk, row, header, peerSeq, preview, today } = await load()
    if (seq !== desk.seq || input.research !== desk.research || input.assignment !== desk.assignment)
      return reject(409)
    const now = new Date().toISOString()
    const approving = op === 'approve'
    let snapshot = null,
      packageId = null,
      review = null
    if (approving) {
      if (!keys('seq', 'assignment', 'research', 'decision') || !matches(input.decision, decision))
        return reject(400)
      if (
        !row ||
        row.snapshot ||
        !preview ||
        !signed(input.decision, desk.expertRequired, row.created, today)
      )
        return reject(409)
      packageId = crypto.randomUUID()
      snapshot = JSON.stringify({ ...header, packageId, createdAt: now, ...preview })
      review = JSON.stringify(input.decision)
    } else if (!keys('seq', 'assignment', 'research', 'draft') || !valid(input.draft)) return reject(400)
    // Compare all inputs in the same statement, including the competing brand and UTC rights boundary.
    const result = await db
      .prepare(
        `INSERT INTO editorial_revisions(owner,lead,brand,story,revision,research,assignment,created,draft,decision,previous,package_id,snapshot,digest)
 SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE ${same(latest)} AND ${same(research)} AND ${same(assignment)} AND ${same(latest)} AND date('now')=?`,
      )
      .bind(
        ...key,
        row?.story ?? crypto.randomUUID(),
        desk.revision + (approving ? 0 : 1),
        desk.research,
        desk.assignment,
        approving ? row!.created : now,
        approving ? row!.draft : JSON.stringify(input.draft),
        review,
        row?.package_id ?? row?.previous ?? null,
        packageId,
        snapshot,
        snapshot ? await hash(snapshot) : null,
        ...key,
        seq,
        owner,
        id,
        desk.research,
        owner,
        id,
        action,
        desk.assignment,
        owner,
        id,
        other,
        peerSeq,
        today,
      )
      .run()
    if (!result.meta.changes) return reject(409)
  }
  return Response.json((await load()).desk, { headers })
}
