# M6 · Research Lab

## ทดลองโดยไม่ต้องใช้ข้อมูลจริง

1. เปิด **Research Lab** แล้วเลือกคำถามที่ยังไม่มีแฟ้ม พิมพ์คำถามทดสอบใน **ขอบเขต** คงโหมดทดลองไว้ กด **บันทึกแฟ้ม** จากนั้นรีโหลดแล้วเปิดจาก **แฟ้มวิจัยส่วนตัว** ได้เลย
2. เมื่อมีเอกสารจริง ให้ลงทะเบียนใน **แหล่งข้อมูล** แล้วเพิ่มข้อความใน **ข้อกล่าวอ้าง** กด **เชื่อมหลักฐาน** เพื่อใส่ตำแหน่ง สาระที่พบ ความเกี่ยวข้อง และเหตุผลที่เชื่อถือได้หรือยังมีข้อจำกัด หลายบทความที่อ้างงานเดียวกันให้ใช้รหัสต้นทางร่วมกัน
3. เปิด **ทบทวน** เพื่อดูว่าแต่ละข้อยังขาดอะไร บันทึกผลตรวจตามที่ทำจริงเท่านั้น หากพบข้อโต้แย้งหลังตรวจ ให้ระบุเหตุผลแล้วกด **เปิดทบทวนใหม่** ดูฉบับเก่าหรือลบแฟ้มทั้งหมดได้ใน **ประวัติ**

[เดสก์ท็อป](screenshots/research-1440.jpg) · [มือถือ](screenshots/research-390.jpg) · ภาพจากแฟ้มเปล่าบนระบบจำลอง

## Scope and trust

Each of the 23 demo prompts can anchor one independent owner case. The question and sources start empty. The catalog, scores, saved runs and Story Bank keep their demo status. No case can approve or export a story. The review belongs to a specific case revision.

Follow the [research protocol](RESEARCH-PROTOCOL.md) and [editorial rules](EDITORIAL-RULES.md). The Worker applies [policy v1](../config/editorial-rules.json) on read. A real case needs scope, at least one material claim and a recorded human check. All relationships count as material. A fact needs a recorded reason to be treated as supplementary. Hypotheses and interpretations stay separate. Each verified claim needs two reliable, directly checked original sources with distinct origins, exact locators, paraphrases, relevance and rating reasons. A source can have a different rating for every claim. Record a future recheck date for time-sensitive evidence. Dates are checked against UTC.

Repeated identifiers and normalized links (including common DOI forms) are grouped conservatively. Derived works and Wikipedia provide leads only. Dangling and circular references are rejected. Contradictions require a documented resolution and another human check. For causal claims reviewers must examine direction, chronology, mechanism and alternative explanations. Keep disconfirming evidence visible in the case.

The owner records human judgments, method and limits. The app cannot read a source, detect every alias, authenticate reviewers, establish causality, or validate permissions. Check original records manually. Medical and scientific cases require a separate qualified expert decision. Rights, attribution and the summary are checked separately from evidence. Any new draft, reopening or active notebook credibility flag invalidates all review decisions for this case. Removing the flag cannot restore them. History retains prior decisions and shows the evidence assessment under current date and flag conditions. Recheck the latest revision before acting.

## Private data and operations

The existing Access application, Worker owner check and D1 binding cover /api/research. GET lists the latest cases. Same-origin JSON POST handles reads, drafts, reviews, reopening, older history and erasure. The Worker validates input, derives state, checks the expected revision in the write and rejects stale writes. Inputs stay plain text. No external request fetches a reference. Use reviewer codes and permitted paraphrases. Keep credentials, personal records and restricted originals out of the case.

Each explicit save adds a snapshot. The request limit is 96 KiB, the draft limit is 88,000 UTF-8 bytes and individual text fields allow up to 3,000 UTF-16 code units. Cases support up to 30 sources and 30 claims with at most 30 links each within the byte limit. Unsaved changes stay in the page. Deleting a case erases all its revisions from the live table. Clearing notebook activity and deleting a research case are separate actions. D1 recovery history can retain deleted data for up to 30 days.

Use the [local fixture and release procedure](M3-NOTEBOOK.md#rehearse-in-codex-cloud). Run npm test, npm run check:worker, npm audit and bash tests/recovery.sh. With the isolated local Worker on port 8790, run python tests/research.py and python tests/walkthrough.py. Use synthetic data only. The recovery test flags a reviewed case after restoring it into a second local database.

Migration 0004_research.sql adds the revision table, owner index and a trigger on new notebook events. Verify the existing deployment, database, pending migration and recovery point before release. Check all four APIs and assets anonymously after deployment. Ask the owner to save and reopen a test case privately. The existing shared Worker and D1 allowances apply. More revisions increase storage and indexed writes. A Worker rollback to M5 leaves the table and trigger intact. A database restore affects every feature and needs separate approval.
