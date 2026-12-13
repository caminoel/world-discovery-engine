import { journeys } from './journeys.ts'
import { destination, type Destination } from './readingLinks.ts'

// A fixed issue, not a recommendation system. Three different journeys per spread.
export const spreads = [
  ['nile', 'samoa', 'd33c'],
  ['gulf', 'b22f', 'locks'],
  ['islands', 'prt', 'a84'],
  ['panama', 'mdg', 'mekong'],
  ['aral', 'a85', 'midnight'],
  ['south', 'vnm', 'mar'],
] as const satisfies readonly (readonly [Destination, Destination, Destination])[]

export const leads = {
  nile: 'มองหาคนงานใต้คางฟาโรห์ในภาพปี 1967 แล้วลองยกระดับน้ำในแม่น้ำไนล์ดู',
  gulf: 'กรุงเทพฯ สว่างเป็นสีทอง แต่กลางน้ำกลับมีแสงอีกสีหนึ่ง ลองซูมเข้าไปใกล้ ๆ',
  islands: 'จากเกาะหนึ่งมองเห็นอีกเกาะได้ด้วยตาเปล่า ลองหมุนนาฬิกาดูวันที่ของคนบนสองฝั่ง',
  panama: 'ลองเดาทิศที่หัวเรือจะชี้เมื่อพ้นคลอง แล้วเปิดภาพจากอวกาศดูเส้นทางจริง',
  aral: 'ลองเลื่อนภาพเทียบชายฝั่งคนละปี แล้วตามหาน้ำในไร่ฝ้ายที่อยู่ไกลออกไป',
  south: 'ย้อนจากการเดินทางของแช็กเคิลตันไปอีก 141 ปี กัปตันคุกเคยได้ยินอีกเสียงหนึ่งที่เกาะนี้',
}

export const index = journeys.flatMap((journey, theme) =>
  journey.stops.map(({ id }) => ({ id, theme, ...destination(id) })),
)

export function shelf(page: unknown, filter: unknown) {
  const number =
    typeof page === 'number' && Number.isInteger(page) && page >= 0 && page < spreads.length ? page : 0
  const theme =
    typeof filter === 'number' && Number.isInteger(filter) && filter >= 0 && filter < journeys.length
      ? filter
      : -1
  const picks: readonly Destination[] = spreads[number]
  return {
    number,
    theme,
    rest: index.filter((row) => (theme === -1 ? !picks.includes(row.id) : row.theme === theme)),
  }
}
