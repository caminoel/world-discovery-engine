import { checkedCovers, type Covers } from './travel.ts'
import { checkedLayouts, type Layouts } from './formats.ts'
import { story, pillars, type Story, type Brand } from '../../src/editorial.ts'
import { brands } from '../../src/catalog.ts'

// Local writing prompts. They add no evidence, clearance or verified claims.
const copy: Record<string, Record<Brand, [string, string]>> = {
  water: {
    'connected-world': [
      'เมื่อฝนต้องไหลขึ้นที่สูง',
      'ลองนึกว่าคุณยืนอยู่ริมคลอง เห็นเรือแล่นผ่านไปในระดับสูงกว่าสนามหญ้าหลังบ้าน คืนนี้ถ้าฝนตกหนัก น้ำในสนามจะข้ามคันดินออกไปได้อย่างไร?',
    ],
    patourlogy: [
      'ตามทางน้ำที่คินเดอร์ไดก์ (Kinderdijk)',
      'ลองละสายตาจากใบกังหันสักครู่ แล้วมองหาคูเล็ก ๆ ข้างทุ่ง คันดิน และคลองกว้าง ถ้าเห็นทั้งสามอย่างในสายตาเดียวกัน คุณคิดว่าน้ำผืนไหนอยู่สูงที่สุด?',
    ],
  },
  dejima: {
    'connected-world': [
      'ข่าวที่มากับเรือดัตช์',
      'ก่อนโทรศัพท์จะปลุกเราด้วยข่าวจากอีกซีกโลก ใครเป็นคนถามข่าวจากเรือที่เพิ่งเข้าอ่าวนางาซากิ (Nagasaki) แล้วใครได้อ่านคำแปลก่อน?',
    ],
    patourlogy: [
      'เกาะที่เดินไปถึงได้ในนางาซากิ (Nagasaki)',
      'ลองวางแผนผังเกาะในอดีตทาบกับแผนที่เมืองวันนี้ ถ้าเดินตามเส้นที่เคยเป็นขอบเกาะ คุณคิดว่าจะเจออะไรอยู่ตรงที่เคยเป็นน้ำ?',
    ],
  },
  chilli: {
    'connected-world': [
      'สองความเผ็ดในครกเดียว',
      'ลองแยกพริกสดกับพริกไทยออกจากพริกแกงสักสูตร ทั้งคู่ให้รสเผ็ด แต่ถ้าย้อนตามทางที่พืชสองชนิดนี้เดินทางมา เราจะไปถึงที่เดียวกันไหม?',
    ],
    patourlogy: [
      'เผ็ดแบบไหนในตลาดเช้า',
      'ถ้าได้คุยกับคนตำเครื่องแกง ลองถามว่าเวลาอยากให้แกงหอมขึ้นโดยไม่เพิ่มความเผ็ด เขาจะเลือกหยิบอะไรลงครก?',
    ],
  },
  atlas: {
    'connected-world': [
      'เกาะที่ดูใหญ่เกือบเท่าทวีป',
      'ลองตัดรูปกรีนแลนด์ (Greenland) บนแผนที่โลกในใจ แล้วเลื่อนมันลงมาที่เส้นศูนย์สูตร ถ้ารูปเกาะหดลงต่อหน้าเรา อะไรกันแน่ที่เปลี่ยนไป?',
    ],
    patourlogy: [
      'กรีนแลนด์ (Greenland) ในระยะสายตา',
      'ลองนึกถึงเรือลำเล็กในรูปถ่ายภูเขาน้ำแข็ง ถ้าเรือลำนั้นหายไป คุณจะยังเดาได้ไหมว่าผาน้ำแข็งสูงแค่ไหน?',
    ],
  },
  dust: {
    'connected-world': [
      'เมื่อทะเลทรายส่งของไปถึงป่าฝน',
      'น้ำฝนที่ตกลงบนใบไม้พาอะไรลงมาถึงพื้นดินบ้าง? ลองตามฝุ่นเม็ดหนึ่งย้อนทางลมออกไปไกลกว่าชายฝั่งอเมริกาใต้ (South America)',
    ],
    patourlogy: [
      'มองหาฝุ่นเหนือทะเล',
      'สมมติว่าขอบฟ้าข้างหน้าเราเป็นสีหม่น แค่มองด้วยตาจะพอไหม หรือต้องเปิดแผนที่ลมกับภาพจากดาวเทียมช่วยกันถามว่ามันมาจากไหน?',
    ],
  },
}

export interface Topic {
  id: string
  image?: string
  alt?: string
  place?: string
  label?: string
  credit?: { author: string; file: string; v: string; license: string } | null
  title: string
  paragraphs?: string[]
  encounter?: string
  hold?: string
  care?: string
  limit: string
  angles: { id: Brand; name: string; pillar: string; reason: string; suggested: boolean }[]
  references: { title: string; url: string | null; locator: string }[]
}
type PickState = { choices: Brand[]; personal: boolean; hooks: Record<Brand, string> }
export type Proposal = { brand: Brand; name: string; draft: Story; warning: string }
const norm = (v: string) =>
  v
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\p{C}\s]/gu, '')
const daily = (id: string) => /^day-\d{8}-[1-5]$/.test(id)
export function propose(topic: Topic, pick: PickState): Proposal[] {
  if (pick.personal || !pick.choices.length || topic.hold) return []
  if (
    (!Object.hasOwn(copy, topic.id) && !(daily(topic.id) && topic.paragraphs?.length && topic.encounter)) ||
    pick.choices.length > 2 ||
    new Set(pick.choices).size !== pick.choices.length
  )
    throw Error('Unknown story or selection')
  const seen = new Set<string>()
  return pick.choices.map((brand) => {
    const angle = topic.angles.find((a) => a.id === brand)
    const name = brands.find((b) => b.id === brand)?.name
    const hook = pick.hooks[brand]?.trim()
    if (
      !name ||
      !angle ||
      !pillars[brand].some((p) => p.id === angle.pillar) ||
      !hook ||
      hook.length > 200 ||
      !norm(hook) ||
      seen.has(norm(hook))
    )
      throw Error('Invalid selection')
    seen.add(norm(hook))
    const [title, ...body] = daily(topic.id)
      ? [
          topic.title,
          ...(brand === 'connected-world' ? topic.paragraphs! : [topic.encounter!, ...topic.paragraphs!]),
        ]
      : copy[topic.id][brand]
    const draft = {
      ...structuredClone(story),
      title,
      question: topic.title,
      angle: angle.suggested ? angle.reason : hook,
      pillar: angle.pillar,
      sections: [hook, ...body].map((text) => ({ text, claimIds: [] })),
    }
    return {
      name,
      brand,
      draft,
      warning: [topic.care, brand === 'patourlogy' ? topic.limit : ''].filter(Boolean).join(' · '),
    }
  })
}

export type WritingDraft = Story & { instagram?: string; layouts?: Layouts; covers?: Covers }
export type Revision = { revision: number; draft: WritingDraft }
export function revisionBook(seed: [string, Revision[]][] = []) {
  const editions = new Map<string, Revision[]>(structuredClone(seed))
  function history(id: string, brand: Brand) {
    return structuredClone(editions.get(id + '/' + brand) ?? [])
  }
  function save(id: string, brand: Brand, revision: number, value: WritingDraft) {
    const rows = history(id, brand)
    if (rows.length !== revision) throw Error('ร่างเปลี่ยนไปแล้ว โปรดเปิดใหม่')
    if (
      (!Object.hasOwn(copy, id) && !daily(id)) ||
      !Object.hasOwn(pillars, brand) ||
      value.real ||
      !pillars[brand].some((p) => p.id === value.pillar) ||
      value.sections.length < 1 ||
      value.sections.length > 30 ||
      value.sections.some((s) => s.claimIds.length)
    )
      throw Error('ตรวจหมวดเนื้อหาและย่อหน้าของร่างทดลอง')
    const { title, question, angle, pillar, sections, instagram } = value
    const layouts = checkedLayouts(value.layouts)
    const covers = checkedCovers(value.covers, brand, layouts)
    if (
      instagram !== undefined &&
      (typeof instagram !== 'string' || instagram.length > 2200 || (instagram && !norm(instagram)))
    )
      throw Error('ตรวจคำบรรยาย Instagram และจำกัดความยาวไว้ที่ 2,200 ตัวอักษร')
    if (
      ![title, question, angle, ...sections.map((s) => s.text)].every(
        (t) => typeof t === 'string' && norm(t) && t.length <= 3000,
      )
    )
      throw Error('เติมชื่อเรื่อง คำถาม มุมเล่า และทุกย่อหน้าก่อนบันทึก')
    const draft = {
      ...structuredClone(story),
      title,
      question,
      angle,
      pillar,
      ...(instagram ? { instagram } : {}),
      ...(layouts ? { layouts } : {}),
      ...(covers ? { covers } : {}),
      sections: sections.map(({ text }) => ({ text, claimIds: [] })),
    }
    const peer = history(id, brand === 'connected-world' ? 'patourlogy' : 'connected-world').at(-1)
    if (peer && norm(peer.draft.sections[0].text) === norm(draft.sections[0].text))
      throw Error('ประโยคเปิดซ้ำกับร่างที่บันทึกของอีกแบรนด์')
    if (peer?.draft.instagram && instagram && norm(peer.draft.instagram) === norm(instagram))
      throw Error('คำบรรยาย Instagram ซ้ำกับร่างที่บันทึกของอีกแบรนด์')
    editions.set(id + '/' + brand, [...rows, { revision: revision + 1, draft }])
    return history(id, brand)
  }
  return { history, save }
}

export type DraftChange = { brand: Brand; draft: WritingDraft }
export type History = [string, Revision[]][]

// Construct a replacement for one versioned book. No side effects until both drafts pass.
// Compare two incoming drafts against each other, not against the editions being replaced.
export function stageDrafts(id: string, history: History, changes: DraftChange[]): History {
  if (
    !Array.isArray(changes) ||
    changes.length < 1 ||
    changes.length > 2 ||
    !changes.every((c) => c && typeof c.brand === 'string' && Object.hasOwn(pillars, c.brand) && c.draft) ||
    new Set(changes.map((c) => c.brand)).size !== changes.length
  )
    throw Error('เลือกหนึ่งหรือสองแบรนด์ที่ต่างกัน')
  const next = history.filter(([key]) => !changes.some((c) => key === id + '/' + c.brand))
  for (const { brand, draft } of changes) {
    const key = id + '/' + brand
    const old = history.find(([k]) => k === key)?.[1] ?? []
    const candidate = revisionBook([...next, [key, old]])
    try {
      const rows = candidate.save(id, brand, old.length, draft)
      next.push([key, rows])
    } catch (error) {
      const name = brands.find((b) => b.id === brand)?.name
      throw Error(name + ' · ' + (error instanceof Error ? error.message : 'ตรวจร่างอีกครั้ง'))
    }
  }
  return next
}
