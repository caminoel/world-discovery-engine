# M8 · Knowledge Connections

This page records M8 at release. See the [early prototypes](DISCOVERY-PROTOTYPES.md) for the expanded graph, incoming evidence and current rollback requirements.


## ทดลองตามคำถาม

1. เปิด **Connections** เริ่มที่คำถามเรื่องภาษาบนเกาะมาดากัสการ์ หรือเลือก **สำรวจจากคำถามนี้ใน Connections** ในหน้าเรื่องที่สนใจ
2. เลือกคำถามปลายทางเพื่อดูเหตุผลและหลักฐาน กด **ตามไปคำถามนี้** สองครั้งจากจุดเริ่มต้นเดิม จะมาถึงคำถามเรื่องต้นเบาบับ ลองกาง **ทบทวนเส้นที่ผ่าน** เพื่อดูแต่ละช่วงโดยยังอยู่ที่คำถามปัจจุบัน
3. เลือกคำถามที่มีป้าย **เคยผ่าน** เพื่อย้อนถึงจุดนั้น หรือกด **กลับคำถามแรก** หากต้องการเริ่มใหม่ เส้นประแสดงทางสำรวจ ลำดับการอ่านไม่พิสูจน์เหตุและผล

[ภาพหน้าจอคอมพิวเตอร์](screenshots/connections-1440.jpg) · [ภาพมือถือ](screenshots/connections-390.jpg) จากระบบจำลอง

## ผูกหลักฐานกับเส้นที่เลือก

เลือก **เปิดแฟ้มต้นทาง** แล้วไปที่ **ข้อกล่าวอ้าง** เพิ่มหรือแก้ไขข้อความชนิด **ความสัมพันธ์** หรือ **เหตุและผล** ระบุสิ่งที่เชื่อมโยงทั้งสองด้านตามหลักฐาน เลือกคำถามปลายทางและเชื่อมเอกสารที่ตรวจจริง บันทึกแฟ้มแล้วกลับไปเปิดรายละเอียดใน **หลักฐานของเส้นนี้** เว้นช่องปลายทางว่างได้หากต้องการเก็บข้อความไว้ในแฟ้มอย่างเดียว

ตรวจทิศทาง ขอบเขต เอกสารและตำแหน่งในต้นฉบับด้วยตนเอง การย้ายข้อกล่าวอ้างไปอีกเส้นต้องตรวจรุ่นใหม่ การทบทวนเส้นที่ผ่านจะแสดงข้อมูลแฟ้มล่าสุด ดูผลเก่าได้ในประวัติของ Research Lab

## Graph and evidence

The [catalog](../src/catalog.ts) supplies 23 stable question IDs and 33 directed reading suggestions. Each edge has a source, a destination and a reason. [Traversal](../src/connections.ts) validates the complete path, follows only explicit outgoing suggestions and truncates to the existing prefix on a cycle. No reverse, transitive or causal relationship is generated. Up to two outgoing options appear at a time in this catalog. All questions can serve as a starting point. The URL fragment contains catalog IDs only. Browser history retains the chosen branch and expanded step. The graph does not save paths in D1.

The optional targetId on a relationship or causal claim refers to an outgoing destination from the case's catalog ID. The Worker rejects unrelated destinations, self-links, facts with a target and forged verification states. Existing M6 drafts without targetId are valid. Nothing is associated by text similarity. A new association is a versioned draft edit under the [M6 review rules](M6-RESEARCH.md). Existing evidence, reviewer identity, methods, limitations and causal reasoning remain in the source case.

Only the latest owner-scoped case supplies claim states. Any unresolved linked dispute takes precedence, then an active credibility flag. The reviewed indicator requires at least one explicitly attached claim and all attached claims verified in a real reviewed case. It applies to the scoped claims only. Demo questions stay unverified. An unavailable case shows unknown status and permits browsing and retry. Each hop loads the source case once. Earlier steps load on demand. Revisiting the tab refreshes the case. The owner can reload manually. No source or claim is sent to a third party.

## Checks and operations

Run npm test, npm run check:worker and npm audit. With the [loopback fixture](M3-NOTEBOOK.md#rehearse-in-codex-cloud), run python tests/connections.py, python tests/walkthrough.py, python tests/atlas.py and python tests/research.py. Use only synthetic data. Exercise cycles, invalid paths, return navigation, history, conflicting evidence, isolated owners, optional target validation and unavailable research.

No package, migration, external provider or new plan is required. Each case lookup uses the existing shared Worker and D1 allowances. Deploy the matching Worker and assets together behind Access. Check the binding and anonymous redirects before and after release. Use an owner walkthrough for authenticated traversal. If rollback is necessary, retain the M8 validation of optional targetId when reverting UI code. A complete M7 rollback would reject edits retaining this field. Preserve existing revisions and never strip associations to force a save.
