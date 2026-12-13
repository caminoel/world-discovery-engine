# M9 · Editorial Bridge

[Desktop](screenshots/editorial-1440.jpg) · [Phone](screenshots/editorial-390.jpg) · [Package contract](INTEGRATION-CONTRACT.md)

## ทดลองเขียนโดยไม่ส่งออก

1. เปิด Editorial Bridge เลือกคำถามและแบรนด์ ใส่ชื่อเรื่องทดลองแล้วกด **บันทึกร่าง** คำถามที่มีร่างของแบรนด์นั้นจะมีเครื่องหมาย ✓
2. สลับไปอีกแบรนด์ ตรวจว่าชื่อเรื่องแยกกัน กลับมาที่แบรนด์แรกแล้วรีโหลด ดู **ตรวจชุดงาน** เพื่ออ่านสิ่งที่ต้องตรวจเพิ่ม เก็บงานทดสอบไว้ในโหมดทดลอง
3. หากต้องการลบงานทดลอง กด **ลบชุดงานแบรนด์นี้** เฉพาะเรื่องที่ใช้ทดลอง การลบรวมทุกรุ่นของเรื่องและแบรนด์ที่เลือก

## From a question to a package

Open the desk from the menu, a topic or Research Lab. The desk defaults to the first catalog prompt and the connected-world lens. Drafting is optional. It neither assigns a brand nor changes the research or bookmark. Each brand has an independent story, angle, pillar, revision and decision. Baseline scores describe the place in the selected lens and cannot satisfy a review.

- Assign the intended brand under Story Bank on the topic. Review the shared case in [Research Lab](M6-RESEARCH.md). A real case requires independent review, verified material claims, rights, attribution and scope. A credibility flag reopens it. Sample prompts do not become evidence.
- Write Thai sections and tie every assertion to a verified claim in the current case. Link visuals to evidence too. Keep interpretations and unresolved points separate. Review the title, question, angle and wording against [brand guidance](BRAND-DNA.md). The server compares normalized angles with the other brand's latest signed edition. Meaningful differentiation remains a human judgment.
- Record the visual purpose even when no image is needed. This first version accepts up to 30 paragraphs, one optional image reference and one optional map brief. No file, link or geodata is fetched. Check the [visual checklist](EDITORIAL-RULES.md) including evidence for actual photography, AI labels, scale, geographic data and credit. Enter permission references for every use and one conservative stop date for the entire package. Use the earliest expiry or earlier review deadline. Leave it blank for unknown rights. The date is exclusive from midnight UTC.
- Save a new revision after any change to assignment or research. A saved correction replaces the current approval and carries the prior package ID forward. Inspect the preview and exact evidence before signing. Medical and scientific cases require expert approval in the case and a separate attestation specific to this story revision. Record the expert reference, qualifications, scope, approval and review date on or after the draft date. The travel science pillar requires an expert-reviewed case.
- The owner attests to the content and permissions. Software checks completeness, dates and references. Only a human can validate actual licenses, qualifications, factual support, rights scope and absence of sensitive text. An attestation is a private record of a decision. There is no separate expert login.

## Data and failure handling

The private Worker verifies Access and derives the owner from the signed identity. POST requests to `/api/editorial` require same-origin JSON with an allowlisted shape and a 96 KiB limit. The Worker loads the latest case, active assignment and both brand states in a single D1 batch. The conditional insert checks all revisions again in SQL. A stale write returns 409. Reload and reconcile changes before saving. No background writes or retries run.

The additive [migration](../migrations/0005_editorial.sql) keeps drafts and decisions as separate append-only rows in the existing D1 database. Each approval freezes UTF-8 JSON and its SHA-256 digest. Inspection rebuilds the current content and checks the original bytes and digest. Suspended packages are withheld. The desk hides an open approval after a minute, at the stop date or on tab visibility change. Reload the desk for a fresh decision. Prior rows are retained for correction traceability. The UI inspects the current edition only.

The package includes explicitly selected fields such as summary, open questions, methods and limitations. It omits reviewer identities, raw evidence notes, notebook history and private proof references. Review free text carefully. Never enter secrets, restricted files or sensitive URLs. All text remains private to this app. There is no planner adapter, transmission, receipt, publishing or AI request.

The notebook, research case and each brand's editorial history have separate erase controls. Clearing a case or assignment suspends dependent approvals. It leaves existing story text and frozen copies in D1. To remove these, erase each affected brand separately. Recovery copies can persist through the D1 recovery window of up to 30 days.

## Verification and release

Run `npm test`, `npm run check:worker`, `npm audit` and `bash tests/recovery.sh`. Run `python tests/editorial.py` against the [loopback-only fixture](M3-NOTEBOOK.md#rehearse-in-codex-cloud) with an empty synthetic database. The walkthrough uses opaque test tokens, switches brands, reloads, signs and suspends a synthetic package, and erases its data. Never run it against production.

Use the existing Worker, Access policy and D1 binding. Record a recovery bookmark outside Git, confirm the sole pending migration and apply it before the Worker release. Check the active version, binding and anonymous access, then close the Wrangler session. A Worker rollback to M8 can leave the additive table intact. Restoring the whole database affects other features and needs separate authorization. More history increases shared D1 usage. No new service, subscription, dependency or account-level change is needed.
