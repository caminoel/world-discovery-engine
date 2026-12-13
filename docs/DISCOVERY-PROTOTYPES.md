# Stage 1 refinement and M17–M18 prototypes

## ลองสำรวจโดยไม่ต้องสร้างงาน

1. เปิด Discover แล้วเลือก “สำรวจข้ามศาสตร์” ใต้เรื่องเด่น หรือเปิด `#connections/cross/language` จากเว็บส่วนตัว
2. ลองตามจากภาษาบนเกาะมาดากัสการ์ไปดูลวดลายที่ซามาร์คันด์ แล้วไปรอยบนเหรียญที่โปโตซี ดู “ลองตรวจอย่างไร” ก่อนเลือก “ตามไปคำถามนี้” การเปรียบเทียบวิธีสังเกตยังไม่ยืนยันว่าคนหรือสถานที่เกี่ยวข้องกัน
3. ปิด “เน้นข้ามศาสตร์” เพื่อกลับไปใช้ลำดับปกติ หรือเลือกคำถามอื่นเองได้ตลอด ลองย้อนหนึ่งทอดแล้วเลือกอีกทาง
4. เปิด “ตรวจเส้นที่ชี้มาที่คำถามนี้” เลือกต้นทาง ดูข้อกล่าวอ้าง ข้อคัดค้าน และตำแหน่งอ้างอิง ถ้าไม่มีแฟ้ม จะเห็นเพียงคำถามสาธิต ตรวจและแก้ไขที่แฟ้มต้นทางเท่านั้น
5. ลองตอบตัวเองว่าอยากเปิดคำถามไหนต่อโดยไม่ต้องทำโพสต์ และตรงไหนที่อยากหยุด ใช้ [แบบทบทวนส่วนตัว](STAGE-1-REVIEW.md) เมื่อสะดวก

## Stage 1

- Search starts with the demonstration catalog. Latin accent matching preserves Thai tone and vowel marks. “งานของฉัน” requests the current owner’s latest question or title per case and per brand. Each result opens that work. The search string stays in the dialog. Only the chosen catalog ID and brand go into the route.
- The shared Research Lab remembers the originating brand on a direct return to Editorial Bridge. The mobile save panel comes before the form and lists missing draft requirements. Evidence requirements still apply separately.
- A conflicting draft save loads the current desk for comparison while retaining the local edits. Choose each differing field explicitly. Paragraphs, images and maps are each selected as a group. Applying choices resets signoff and yields an unsaved draft. Saving checks revisions again. A deleted server draft is never silently recreated. Closing the tab can still lose unsaved work.

## M17 and M18 boundaries

The M17 prototype indexes incoming claims on demand through the existing owner-authenticated research endpoint. An indexed lookup per eligible source checks only its latest revision. Expanding a source reads its current assessment, locators, contrary evidence and review limits. Correct a claim through its source case and review the new revision. Earlier decisions remain in that case's history until erasure. Refresh the view after changes elsewhere. The lookup creates no copy, inverse assertion or transitive inference.

The [M8 catalog](M8-CONNECTIONS.md) retains 33 suggestions. [M18](../src/crossings.ts) adds 23 authored comparisons with proposed checks. Each question now offers two or three paths. The same [directed rules](../src/connections.ts) govern route validation and optional relationship claim targets in Research Lab. A question, a path or a visit cannot confer verification. There are no newly verified facts in the shipped catalog.

| Structural measure across all 23 starts | Stage 1 baseline | Prototype |
| --- | ---: | ---: |
| Directed suggestions | 33 | 56 |
| Questions with no incoming suggestion | 7 | 0 |
| Median reachable questions including start | 8 | 23 |
| Median new hops following defaults | 3 | 9 |
| Starts with at most two new default hops | 10 | 0 |

Count fresh questions until the first repeat. Default selection retains original order and skips visited destinations where possible. Guided mode prioritizes the curated comparison and can visit the other 22 questions from any start before repeating. It is a fixed circuit. Users can branch manually. These figures describe navigation capacity. Interest, surprise, accuracy and voluntary return still need founder assessment.

## Verification and release

Run `npm test`, `npm run check:worker` and `npm audit`. Use the [loopback fixture](M3-NOTEBOOK.md#rehearse-in-codex-cloud) for `tests/refinement.py`, `tests/connections.py` and the existing Chromium suites. Never deploy the fixture. No migration, new dependency, AI service, analytics, background job or planner connection is needed. Owner searches and incoming lookups use the existing Worker and D1 quotas. Review usage before expanding the catalog.

Deploy the matching Worker and assets behind Access. Check all anonymous API and asset redirects. If reverting UI changes after a new association has been saved, retain the expanded target validation and display support. An old Worker would reject edits retaining new targets. Never discard associations to force a rollback.
