import { createHash } from 'node:crypto'
import {
  emptyCase,
  sourceTemplate,
  claimTemplate,
  evidenceTemplate,
  evaluate,
  policyVersion,
} from '../../src/research.ts'
import { validDraft } from '../../worker/research.ts'
import { stories } from '../deep/stories.mjs'
import { cases } from './notes.mjs'

const accessed = '2026-12-13'
const digests = {
atlas: '0aa65a074a64fc3d12dd627fd6460b015b2115915cbcbf31989d085f9aabb96a',
water: 'cfc316be3bbe2fb4e5d3233db44d9626ab6150108a5045d9cf913b60470354f8',
border: 'fb45e240b3fbd551125ed3d41071eb10116272b655db30c76a3d7c60051f26c0',
chilli: '9ef1998afee0fe8f00dbb7e53c55a0eb554bd2bd8935160735f9a745c4bdf635',
}
function check(condition, reason) {
  if (!condition) throw new Error('Research stopped: ' + reason)
}
const present = (...strings) => strings.every((v) => typeof v === 'string' && v.trim().length > 0)
const norm = (s) => s.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase()

// Publisher families are conservative review groups, never a finding of independence.
function register(story, entries) {
  const registry = new Map()
  const identities = new Set()
  for (const { number, reference, origin, issued } of entries) {
    const found = story.sources[number - 1]
    check(
      Number.isInteger(number) && found && found[2] === reference && !registry.has(number) && present(origin),
      'source mismatch',
    )
    if (reference !== null) {
      const url = new URL(reference)
      check(url.protocol === 'https:' && !url.username && !url.password, 'unsafe link')
      const identity = norm(url.hostname.replace(/^www\./, '') + url.pathname.replace(/\/+$/, ''))
      check(!identities.has(identity), 'duplicate document')
      identities.add(identity)
    }
    const [title, where] = found
    check(present(title, where), 'missing source detail')
    registry.set(number, {
      ...sourceTemplate,
      id: 's' + number,
      title,
      issued,
      reference: reference ?? '',
      origin: norm(origin),
      accessed,
      language: 'en',
    })
  }
  return registry
}

export function compile(batch, story, { signal } = {}) {
  signal?.throwIfAborted()
  check(
    batch.id === story.id &&
      createHash('sha256').update(JSON.stringify(story)).digest('hex') === digests[story.id],
    'review changed story',
  )
  check(
    batch.questions.length > 0 &&
      batch.questions.length <= 30 &&
      batch.notes.length <= 90 &&
      batch.sources.length <= 30,
    'volume',
  )
  const registry = register(story, batch.sources)
  const byTopic = new Map()
  for (const n of batch.notes) {
    check(
      registry.has(n.source) && present(n.topic, n.scope, n.value, n.locator, n.summary),
      'missing evidence',
    )
    if (!byTopic.has(n.topic)) byTopic.set(n.topic, [])
    byTopic.get(n.topic).push(n)
  }
  const used = new Map()
  const claims = []
  const rows = batch.questions.map((q) => {
    signal?.throwIfAborted()
    check(present(q.id, q.prompt, q.anchor, q.topic, q.value, q.scope, q.next), 'missing question')
    const hits = story.sections.flatMap(([heading, refs, ...ps]) =>
      ps.filter((text) => text.includes(q.anchor)).map((text) => ({ heading, text, refs })),
    )
    if (story.endnote?.text.includes(q.anchor)) hits.push(story.endnote)
    check(hits.length === 1, 'ambiguous or missing passage')
    const [{ heading, text, refs }] = hits
    const evidence = []
    const comparisons = []
    const supportingGroups = new Set()
    const seen = new Set()
    for (const n of byTopic.get(q.topic) ?? []) {
      const source = registry.get(n.source)
      const sameScope = norm(n.scope) === norm(q.scope)
      const stance = !sameScope ? 'context' : norm(n.value) === norm(q.value) ? 'supports' : 'contradicts'
      const key = JSON.stringify([source.id, n.locator, n.scope, n.value, n.summary])
      if (seen.has(key)) continue
      seen.add(key)
      if (!used.has(source.id)) used.set(source.id, new Set())
      used.get(source.id).add(q.id)
      if (stance === 'supports') supportingGroups.add(source.origin)
      const id = 'ev-' + q.id + '-' + evidence.length
      evidence.push({
        ...evidenceTemplate,
        id,
        source: source.id,
        locator: n.locator,
        note: n.summary,
        stance,
        relevance: n.scope + ' · ' + n.value,
        rationale: 'เทียบคำและขอบเขตจากบันทึก ยังไม่ได้ประเมินความน่าเชื่อถือโดยคน',
      })
      comparisons.push({
        id,
        source: source.id,
        scope: n.scope,
        value: n.value,
        stance,
        locator: n.locator,
        note: n.summary,
        fromSection: refs.includes(n.source),
      })
    }
    const conflict = comparisons.some((c) => c.stance === 'contradicts')
    const groups = supportingGroups.size
    const result = conflict
      ? 'conflict'
      : !groups
        ? 'missing'
        : comparisons.some((c) => c.stance === 'context')
          ? 'scope'
          : groups === 1
            ? 'single'
            : 'compare'
    claims.push({ ...claimTemplate, id: q.id, text: q.scope + ' · ' + q.value, scope: batch.scope, evidence })
    return {
      id: q.id,
      heading,
      text,
      anchor: q.anchor,
      prompt: q.prompt,
      scope: q.scope,
      value: q.value,
      next: q.next,
      comparisons,
      groups,
      result,
    }
  })
  const sources = [...registry.values()]
  check(
    sources.length === used.size &&
      [...byTopic.keys()].every((t) => batch.questions.some((q) => q.topic === t)),
    'orphan notes',
  )
  const draft = {
    ...emptyCase,
    question: story.title,
    scope: batch.scope,
    domain: batch.domain,
    sources,
    claims,
    next: story.lab,
  }
  check(validDraft(draft, accessed) && Buffer.byteLength(JSON.stringify(draft)) <= 88000, 'M6 draft rejected')
  const assessment = evaluate(draft, null, false, accessed, policyVersion)
  check(
    !draft.real &&
      !assessment.ready &&
      !assessment.checksComplete &&
      !assessment.claims.some((c) => c.state === 'verified'),
    'unexpected approval',
  )
  signal?.throwIfAborted()
  const tasks = sources.map((s) => ({ ...s, questions: [...used.get(s.id)] }))
  const report = {
    id: story.id,
    title: story.title,
    place: story.place,
    cover: story.cover,
    rows,
    tasks,
    links: rows.reduce((total, r) => total + r.comparisons.length, 0),
    editorial: assessment.editorial,
    groups: new Set(tasks.map((s) => s.origin)).size,
  }
  return { draft, assessment, report }
}

export function run({ signal } = {}) {
  const packets = cases.map((c) =>
    compile(
      c,
      stories.find((s) => s.id === c.id),
      { signal },
    ),
  )
  check(new Set(packets.map((p) => p.report.id)).size === stories.length, 'incomplete batch')
  return packets
}
