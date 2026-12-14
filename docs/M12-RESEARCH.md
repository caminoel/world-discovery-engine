# M12.1 · ตามรอยหลักฐาน

ต้นแบบแรกของ [Automated Research Workflows](FUTURE-ROADMAP.md) ใช้บทอ่าน [M11.6](M11-DEEP.md) ที่เจ้าของโครงการทดลองแล้วเป็นชุดอ้างอิงคงที่ ทดสอบการเทียบและจัดคิวตรวจซ้ำในพื้นที่พัฒนา ค่าเรียกบริการค้นคว้าและโมเดล US$0 ไม่มีงานตามเวลา การเชื่อมสมุดจริง หรือการเผยแพร่

## ประสบการณ์ของผู้อ่าน

เปิด `/deep/` แล้วอ่านได้ทันที สรุปสั้นเป็นตัวเลือก ที่มาและบันทึกท้ายเรื่องรวมไว้ในจุดเดียว ผู้อ่านไปเรื่องถัดไปได้โดยไม่ต้องเปิดหลักฐานหรือตอบคำถาม ข้อจำกัดที่เปลี่ยนความหมายของเรื่องยังต้องอยู่ในเนื้อหา เช่น ตำแหน่งที่พบแผ่นหินในเวียดนามกับขอบเขตการตีความเกี่ยวกับสุโขทัย

## เครื่องมือสำหรับผู้ตรวจต้นฉบับ

1. เปิด `/deep/check.html#border` โดยตรงในพื้นที่พัฒนา เลือก **ทีละคำถาม** แล้วเทียบผู้ลี้ภัย 10 ล้านคนกับผู้พลัดถิ่นราว 15 ล้านคน เปิดย่อหน้าต้นฉบับและตรวจนิยามกับหลักฐานก่อนตัดสินใจใช้ตัวเลข
2. เลือก **ทีละแหล่ง** เพื่อรวมข้อที่อาศัยเอกสารเดียวกันไว้ด้วยกัน ลองดูคำถามข้อสามของเนเธอร์แลนด์ในมุมมองแรก แล้วสลับไปดูเอกสารสามหน้าจากองค์กรเดียวกัน แหล่งต่างหน้ากันอาจใช้ข้อมูลต้นทางเดียวกัน
3. ลองคำถามสุโขทัยในเรื่องพริก หลักฐานจากเวียดนามยังตอบแทนครัวสุโขทัยไม่ได้ กด **ค้นเพิ่ม** เพื่อเก็บรายการตรวจต่อชั่วคราวในมุมมองนั้น กดซ้ำเพื่อเอาออก ปุ่มนี้ไม่มีการค้นภายนอก การกด **อ่านแล้ว** ไม่เปลี่ยนสถานะการยืนยัน
4. ถ้าต้องการวัดเวลา กด **เริ่มจับเวลา** ก่อนตรวจ แล้วกดหยุดเมื่ออ่านต้นฉบับครบ นาฬิกาเดินต่อขณะเปิดแหล่งอ้างอิงในแท็บใหม่ การสลับมุมมองหรือเรื่องหยุดเวลาของชุดเดิม ปุ่มเริ่มใหม่ล้างเฉพาะมุมมองของเรื่องปัจจุบัน รีโหลดล้างทุกชุด ไม่มีการส่งผลกลับ

## ขอบเขตที่วัดได้

| เรื่อง | คำถามตัวอย่าง | คู่คำถามกับบันทึก | เอกสาร | กลุ่มต้นทางในเรื่อง |
| --- | ---: | ---: | ---: | ---: |
| แบ่งอินเดีย | 4 | 11 | 4 | 4 |
| คินเดอร์ไดก์ | 4 | 12 | 4 | 2 |
| พริกกับครัวไทย | 4 | 5 | 4 | 4 |

คู่ที่เกิดจากบันทึกเดียวกันใช้ซ้ำได้ในหลายคำถาม 28 คู่จึงรวมข้อมูลประกอบและคำอธิบายต่างขอบเขตด้วย เอกสารที่ไม่มีลิงก์คือบัตรปันส่วนในบันทึกของ Partition Museum ดูเหตุผลและสิทธิ์รูปที่ [สมุดแหล่งข้อมูลเดิม](M11-DEEP.md) ทุกแฟ้มยังรอตรวจอิสระ

ก่อนสรุปว่าประหยัดเวลา ให้เปรียบเทียบการเปิดที่มาในบทอ่านเดิมกับการใช้หน้าใหม่ โดยให้ผู้ตรวจทำงานปริมาณใกล้กัน สลับลำดับวิธีในแต่ละเรื่อง และจดเวลาเปิดต้นฉบับซ้ำ การตกหล่นของข้อโต้แย้ง ตลอดจนเวลาที่ใช้จัดเตรียมบันทึกด้วย ความคุ้นกับเนื้อหาอาจทำให้รอบหลังเร็วขึ้น ยังไม่มีผลเวลาจากผู้ตรวจจริง

## Implementation and limits

Run `npm run trial:research` with the existing Node 24 runtime. Run `npm run build` and `python -B scripts/checkpoint/preview.py` for the loopback reader. Verify with `npm test`, `python -B tests/research-workflow.py` and `python -B tests/deep.py`. No new dependencies.

- An editor selects passages and supplies normalized subjects, scopes, values, source families, paraphrases, locators and next checks in [notes](../scripts/research/notes.mjs). These sampled questions cover only part of the articles. The frozen record uses the original access date. No live page is downloaded or monitored.
- The [compiler](../scripts/research/compile.mjs) checks the exact story digest and source references, locates each excerpt once and joins all observations about the subject. Matching scope and value gives a provisional textual match. Another scope gives context even for identical values. Different values in the same scope raise a conflict for human review. Spelling differences, units and changing definitions require manual normalization. Topic labels and publisher groups cannot establish independence.
- Each run builds fresh in-memory [M6](M6-RESEARCH.md) drafts, validates them with the existing Worker schema and evaluates the current policy without a review. Sources retain unknown provenance and unknown reliability. Missing publication dates and permissions stay blank. All cases are demonstrations. The archaeology case also needs an expert. No production case IDs or review decisions are created.
- Node runs with limited file reads, no network permission and no write permission. Stop the foreground trial with Ctrl+C. Preview compilation has a ten-second timeout. Invalid input, changed text or a missing compiler blocks the complete report while leaving M11 available. Reconcile changed passages, locators and scope before updating digest pins. To roll back the preview, restart the previous version. There is no remote state to undo.
- Next decision is whether to test collection or extraction against a fresh source set. Specify the service, public inputs, request limits, cost estimate and stop conditions for approval before any live call. The prior model trial budget is closed. Continue to require independent review, expert decisions and rights clearance.
