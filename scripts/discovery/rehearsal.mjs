import { discover } from './inquiry.mjs'

// Authored examples simulate provider output. Never included in model inputs.
const examples = {
  arrival: 'ตอนเริ่มประกอบสะพานลอนดอนในแอริโซนา มีคลองอยู่ใต้สะพานแล้วหรือยัง?',
  shore: 'เกาะเดจิมะในนางาซากิหายไปไหน ทั้งที่วันนี้เรายังเดินไปดูอาคารบนเกาะเดิมได้?',
  center: 'เมื่อคิรูนามีใจกลางเมืองแห่งใหม่ โบสถ์ย้ายไปอยู่ข้างอะไร?',
  altar: 'ถ้ายืนหันหน้าเข้าแท่นบูชาในโบสถ์คิรูนาหลังย้ายทั้งหลัง คุณจะหันไปทิศเดิมไหม?',
}

export async function rehearsal(query = '', stopped = () => false) {
  const prompts = []
  const result = await discover({
    query,
    stopped,
    respond(stage, input) {
      prompts.push({ stage, input })
      const data = JSON.parse(input.split('\n').at(-1))
      if (stage === 'search') {
        // Rehearse with the highest-overlap pairs, independently of the example wording.
        const picked = []
        for (const option of data) {
          if (!picked.some((p) => p.place === option.place || p.angle === option.angle)) picked.push(option)
          if (picked.length === 3) break
        }
        return JSON.stringify({ choose: picked.map((p) => p.id) })
      }
      const evidence = data.evidence.map((item) => item.id)
      return JSON.stringify({ question: examples[evidence[1]], evidence })
    },
  })
  return { mode: 'offline_rehearsal', ...result, prompts }
}
