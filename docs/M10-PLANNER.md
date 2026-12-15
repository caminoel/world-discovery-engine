# M10 · Planner delivery rehearsal

**Scope approved for this stage** — Synthetic records in the development workspace only. The rehearsal stays outside the live release. This exercise establishes sender behavior against a local test double. Compatibility with the external Social Media Planner remains open.

## Private content preparation

### M10.3 and M10.4 · Read

The owner reader started with four primary destinations. **วันนี้** opens the latest available edition. The magazine lead follows the existing preference order and locates the story on the local Natural Earth layer. The other four stories remain visible. **สำรวจโลก** includes the map, long reads and research files. **โลกของฉัน** leads with favorites and retains opt-in settings. Existing research, calendar and explorer URLs remain valid.

At the end of a morning article or library story, choose **เก็บไว้อ่าน**, **อยากรู้ลึกกว่านี้** or a brand. Research opens a file and requires a separate action to queue a request. A held story still blocks writing. **เลือกมุมเล่าเอง** retains manual selection.

### M10.5 and M10.6 · Write

Open **งานเขียน** at `/#studio`. Resume one brand or both under **ร่างของฉัน**. **เริ่มเรื่องใหม่** offers the current edition and available library stories. The month plan, idea bank and M9 research drafts retain their own routes. Prior work opens first, including older daily issues. The two authored starting sets remain available through these links.

| Story | หมอๆ ตะลุยโลก | Patourlogy |
| --- | --- | --- |
| `/angles.html?posts=both#water` | Water moving uphill and the dry season | Why two rows of eight mills look different |
| `/angles.html?posts=both#dejima` | How overseas news reached Edo | Read a former island in the modern city |

Select the brand and channel. A previously saved revision takes precedence. Open **เปิดดูร่างตั้งต้น** to compare the authored starter and optionally replace only the visible channel after confirmation. Other readings and morning stories start with the existing master text and a blank Instagram field unless previously saved. No inference runs.

Facebook edits the master paragraphs. A blank line separates paragraphs. Instagram has its own optional caption of up to 2,200 UTF-16 units. The editor retains the current channel while switching brands. **ดูตัวอย่าง** shows the selected text. **แก้ข้อความ** returns to editing. The save button names the pending brand or offers **บันทึกทั้ง 2 แบรนด์** when both are new or edited. Both channels save in the same brand revision. Untouched saved versions stay unchanged. Closing a changed draft asks before discard. Earlier revisions without a caption still open. Restoring an older revision includes its caption state. The owner book checks its version before writing. No automatic saves, new tables or backfills.

Internal copy includes the brand, channel, draft warning and visible text only. The optional three-frame briefs contain no licensed assets. Keep access, authenticity and image rights under review. None of these drafts enter the M9 approval store, delivery ledger, planner or social channels. The rehearsal below remains synthetic.

### Source notes for these drafts

- [Kinderdijk water management](https://kinderdijk.nl/en/water-management/) describes seasonal operation. [Mills and pumping stations](https://kinderdijk.nl/en/windmills-pumping-stations/) describes the Nederwaard basin and the two alignments. [UNESCO](https://whc.unesco.org/en/list/818/) gives the landscape context. The flooded garden is an imagined situation.
- [Dejima history](https://nagasakidejima.jp/english/history/) covers the fan shape, reclamation timeline and Dutch Report on World Events. [National Diet Library](https://www.ndl.go.jp/nichiran/e/s1/s1_2.html) section 3 describes translation and transmission to Edo. [Japan Guide](https://www.japan-guide.com/e/e4408.html) describes the present setting and reconstructions. The phone alert and alternate narrator are thought experiments.

### M10.7 · Selected articles

At the end of an eligible daily or library article, or under **งานเขียน**, confirm **ให้ AI เขียน 4 โพสต์**. Reading, starring, asking for further research, creating a calendar entry and opening a draft never select a story. When paused, resume the morning issue in **โลกของฉัน** to resume the queue. The linked task starts at 06:00 Bangkok time and takes one pending regular story in order per active day, plus one separately requested reserve story when available. The five-story edition and the four-post set have separate readbacks. This uses the existing ChatGPT allowance and no metered AI API.

**งานเขียน** shows pending, ready or insufficient material. Choose **เช็กคิว** for updates. Open **อ่านและแก้ 4 โพสต์** to preview Facebook and Instagram for each brand. The editor preserves local title and angle metadata and loads proposed channel text into unsaved copies. Check accuracy and attribution before use. Saving appends changed brand revisions together. Normal draft opening still shows the saved copy. The result remains until explicitly removed, including after saving or deleting a book. Removing the result leaves saved revisions untouched. A canceled request can no longer accept a reply, although work already started may finish. Re-selecting creates a new ticket.

The [hosted guide](../scripts/personal/guide.txt) defines the service contract. GET `/api/rewrite-task` returns a random ticket and one public reading copy with source notes, or no job. It excludes private notes, drafts, identity and the rest of the queue. POST accepts a complete set of distinct Thai texts or an explicit skip. It checks the head ticket, pause and Bangkok day at commit. GET with that ticket verifies status without returning the text. Invalid or interrupted writes leave the request pending for another morning. Avoid retries within the run. Reader access to the queue and results requires owner identity. Keep the Site owner-only and its service authorization at the trusted edge. Migration 0005 adds only the separate request table and unique ticket index.

### Social Media previews

The private reader adds **Social Media** at `/#social`. The default Kinderdijk comparison uses the saved drafts or the two authored starting sets. Choose an eligible library story, current edition, or older daily draft from the selector. Opening **ดูรูปแบบโพสต์** on a reading takes the same story to the comparison. Unsaved suggestions have their own preview in the existing editor.

The top format bar applies a preview to both brands. Each comparison card also has **โปสเตอร์ 4:5**, **จัตุรัส 1:1** and an additional format menu. The Patourlogy controls below these change the heading treatment. Each channel starts with its saved layout on that card, falling back to Poster 4:5. Changing one card leaves the other card in place. To keep a change when reopening, use the editor’s format action and save the draft.

- Single Post shows a 4:5 cover and the selected caption.
- Poster 4:5 and Square 1:1 each show a single picture with a centered masthead and a title near the foot. Use the format in the editor and save the draft to keep that choice per brand and channel. Pixel dimensions indicate the design target only. No export is generated.
- Carousel adds three navigable detail cards. The preview excerpts the opening, middle and ending where possible. A missing caption stays blank.
- Album shows one wide cover and three details that can be opened individually. For Patourlogy choose **ชื่อสถานที่**, **ชวนสงสัย** or **ปกเดิม**. The first two use a split panorama on Facebook. Its two panels open separately. The Kinderdijk example includes a sixth frame. Instagram uses a swipe sequence for the set. The grid is a planning aid.

The preview reuses the credited reading image, close crops and an illustrative Natural Earth map. Review accuracy, attribution and rights separately. Up to four local images replace the previews until navigation or reload. The files stay in the page and never enter the saved book, AI or outbound packages.

Open a brand editor, select **ใช้…กับร่าง** then save the draft. The new revision records the selected layout by channel, plus the cover choice for Patourlogy. Older saved layouts reopen with the original cover. Comparing layouts alone does not save. The approved brand kit is required for the hosted build. See [visual identities](BRAND-DNA.md#social-media-visual-identities).

### Patourlogy Travel Stories

Open **Patourlogy · Travel Stories** from a selected Social Media story. Return to the same story with the back link. Select **Poster 4:5** or **Square 1:1** on the board or inside an enlarged poster. Only posters change shape. The boards are fixed examples, independent of its post text and photos. Local, unsaved photo selections are cleared when leaving the comparison.

- `/#social/travel/madagascar` shows a seven-panel album, two poster designs and a silent vertical storyboard. Toggle the reference offer off for editorial use. Select a still to play from its scene or start from the first frame. Each scene lasts three seconds.
- `/#social/travel/patagonia` compares two eight-panel albums and two full-photo posters. Choose a square to enlarge it. Use the controls or arrow keys to move across both halves and the rest of the album.

Each board includes photographer, original file and license links from [the scene catalog](../scripts/matching/storyScenes.ts). Local WebP thumbnails have been resized and are cropped and overlaid in CSS. Adapted photographs retain their indicated licenses. The comparison creates no files, messages, orders or approved offers.

## ผลทดสอบในพื้นที่พัฒนา

| สถานการณ์จำลอง | ผลที่ตรวจได้ |
| --- | --- |
| ส่งฉบับของสองแบรนด์จากแฟ้มเดียวกัน | แต่ละแบรนด์ได้ใบรับแยกกัน ข้อความภาษาไทยครบ ไม่มีบันทึกตรวจส่วนตัวในชุดงาน |
| ส่งฉบับเดิมซ้ำ | ได้ใบรับเดิม ตัวรับเก็บเพียงรายการเดียว ถ้าใช้รหัสเดิมกับเนื้อหาที่เปลี่ยนจะถูกปฏิเสธ |
| ตัวรับบันทึกแล้วแต่ใบรับหาย | ส่ง 1 ครั้ง ค้นใบรับ 1 ครั้ง ได้ใบรับเดิม |
| ค้นใบรับไม่ได้ | หยุดส่ง ตรวจสถานะอีกครั้งเมื่อเรียกใหม่ ไม่ถือว่าการส่งล้มเหลวหรือสำเร็จ |
| หมดเวลาแล้วพบข้อจำกัดอัตราการใช้งาน | ส่งซ้ำเมื่อยืนยันได้ว่ายังไม่มีรายการ ใช้รหัสและเนื้อหาเดิมทุกครั้ง |
| ตัวรับขัดข้องต่อเนื่อง | หยุดหลังลองส่งครบ 3 ครั้ง แม้สร้างตัวส่งใหม่ในรอบทดสอบเดียวกัน |
| ไม่มีสิทธิ์ ข้อมูลผิด ใบรับผิดชุด หรือใหญ่เกินกำหนด | หยุดและคงฉบับเดิมไว้ให้ตรวจ |
| ถอนการตรวจระหว่างรอส่งซ้ำ | ไม่ส่งต่อ หากเคยรับแล้วจะแสดงว่าต้องทบทวน |
| อนุมัติฉบับแก้ไข | ออกใบรับใหม่ เชื่อมกลับไปยังชุดเดิม เก็บประวัติทั้งสองรุ่น |
| อ้างถึงฉบับที่ยังไม่เคยส่ง ถูกปฏิเสธ หรือค้นใบรับไม่พบ | พักฉบับแก้ไขไว้ ตัวรับจำลองปฏิเสธการข้ามฉบับ แบรนด์อื่นส่งแยกได้ |
| ใบรับเดิมหายก่อนอนุมัติฉบับใหม่ | ตรวจเฉพาะใบรับเดิม ถ้าตรงกันจึงตรวจอนุมัติปัจจุบันอีกครั้งแล้วส่งฉบับใหม่ ถ้าถอนการตรวจให้หยุด |
| ฉบับก่อนหน้ากำลังส่งอยู่ | รอให้รอบเดิมจบก่อนยืนยันฉบับใหม่อีกครั้ง |

ใบรับยืนยันเพียงว่าตัวรับจำลองได้รับข้อมูล การถอนจากระบบภายนอก การตั้งเวลา และการเผยแพร่ยังไม่เกิดขึ้น

## Reproduce in Codex Cloud

With the repository dependencies installed and Node 24, run `npm run test:planner`. Run `npm test` for the full suite and `npm run check:worker` for the Worker dry run. No Wrangler login, external account, production database or API key is required.

The [test harness](../tests/planner/lab.mjs) uses the existing Workers runtime with persistence disabled. It creates synthetic research and brand decisions through the M3, M6 and M9 handlers. It loads the [test ledger](../tests/planner/ledger.sql) only into this disposable database. Each scenario has a separate generated owner and ephemeral signing key. The API calls below are Request and Response objects passed directly to a [test receiver](../tests/planner/receiver.mjs). There is no network listener, external request, browser control or deployed endpoint. The application never imports this code.

## Proposed protocol under test

The [sender](../planner/rehearsal.ts) accepts an explicit confirmation bound to the owner context, discovery, brand, sequence, package ID and digest. It reloads the [M9 approval](M9-EDITORIAL.md) before dispatch and after any retry delay. The rehearsal additionally requires a `TEST-` title. Synthetic test fixtures exercise the approval path without changing the production evidence policy.

| Operation | Proposed behavior |
| --- | --- |
| Submit | `POST /v1/packages` with the exact frozen UTF-8 JSON bytes from M9. The proposed cap is 256 KiB. |
| Lookup | `GET /v1/receipts/{key}` carries no story. An authenticated 404 with exactly `outcome=missing` and the same key permits retry. A generic 404 stops the sender. |
| Successful receipt | Authenticated HTTP 200 JSON with exactly `key`, `packageId`, `revision`, `digest`, `receiptId`, `receivedAt` and `outcome=accepted`. Limit the body to 4 KiB. Match every known identifier. |
| Duplicate or conflict | Identical bytes under the same key return the original receipt. Different bytes under that key return 409. |
| Temporary failure | A timeout, 408, 429 or server error triggers reconciliation before any further submission. If lookup is inconclusive, stop. Resume via lookup on the next explicit attempt. |
| Correction | A new approved edition uses a fresh key and `previousPackageId`. Preserve both receipts. Flag older accepted packages requiring review when the current approval changes. |

The [protocol](../planner/protocol.ts) uses the reserved target `https://planner.invalid/v1`. The key is the lowercase SHA-256 hex digest of the compact UTF-8 JSON array `[target, storyId, revision]`. Story IDs are distinct by brand. For this exercise, HMAC-SHA-256 signs the compact JSON array `[method, url, timestamp, nonce, key, sha256(body)]`. Headers carry the idempotency key, UTC time, nonce and signature. The receiver checks the signature, a 60-second clock window and nonce uniqueness. Responses sign `[nonce, status, sha256(body)]`. The sender rejects redirects, oversized replies, unexpected fields and mismatched receipts. This is a proposed contract for discussion with the planner owner.

An append-only local ledger reserves each submission with a conditional insert. A competing confirmation returns busy while a recent attempt is pending. After ten seconds an abandoned reservation requires lookup. The test sender allows three submissions per key with proposed 250 and 500 ms delays and a three-second exchange deadline. Tests inject a shorter deadline and record the delay schedule. Sender state survives re-creating the adapter within a test. All rehearsal state is discarded on teardown.

## Correction rehearsal

The [readiness review](OPERATIONAL-BASELINE.md) found that the earlier double accepted a correction even when the previous approval had never been delivered. In this exercise the sender requires a receipt for the immediately preceding package named in the immutable snapshot. For an ambiguous previous attempt, only an authenticated lookup of its existing key can recover that receipt. An active attempt returns busy. No earlier edition is submitted on a later confirmation. The receiver independently checks that the reference matches its latest accepted package for the story. Replaying the same key still returns the same receipt.

A never-sent, rejected or permanently unconfirmed predecessor can leave a correction on hold indefinitely in this exercise. Agree on how to distinguish a first delivery from a correction, resolve skipped approvals and authorize recovery before a real test. Never rewrite the approved bytes to work around missing history.

## Before a real test

Agree on the receiver's sandbox address and owner, allowed data and schema versions, authentication and rotation, timeouts and rate limits, receipt lookup consistency and retention, skipped revisions, corrections and withdrawal acknowledgment. Review field-level privacy, redaction, erasure, costs and failure recovery before connecting. A flag here cannot withdraw an accepted package from a separate system. Obtain authorization for the specific sandbox before testing outside this workspace. Live export requires its own explicit approval and review controls.

## Weekly writing desk

Open งานเขียน → รอบสัปดาห์ (`/#studio/week`). This is a rolling queue with a weekly review routine. The owner chooses the day of the week.

1. For หมอๆ ตะลุยโลก, plan one distinct story each day. เลือกให้ครบ 7 วัน fills the available queue slots, preferring different lenses before recent order. Selecting fewer stories is fine. The pool combines seven Bangkok dates of editions and the existing eligible library. Topics with a saved book or an existing request stay out of this list.
2. Adjust the selections and check the numbered order before ยืนยันเข้าคิว. Unconfirmed choices are local to the page. One confirmation adds the whole selection or none. There is room for at most seven pending stories through the weekly desk, including prior requests.
3. Each active morning the regular queue can handle one article. It prepares Facebook and Instagram copy for each of the two brands, or records a skip for inadequate material. There is no deadline guarantee. Pause in โลกของฉัน or withdraw individual pending choices from the desk.
4. At the next visit, open อ่านและแก้ 4 โพสต์, check the facts and tone, and save the drafts worth keeping. ตรวจแล้ว moves the suggestion into a collapsible group on both writing screens. ย้ายกลับ on the weekly desk restores it for review. Neither action edits a draft or grants approval. Use จัด … เรื่องลงวันว่าง to preview a dated list of written stories, starting with the latest. Confirm once or select a specific story for each empty day. Then select the next set for the writer in the same visit.

The date strip covers tomorrow through seven days ahead in Bangkok. Today’s existing pick stays visible separately. A story counts once whether the owner uses the Facebook copy or the Instagram copy. Only completed AI results, including reviewed ones, enter this plan. Pending or skipped stories leave gaps. เปิดโพสต์ shows the latest saved draft for this brand when one exists. Removing a future assignment preserves the AI result and drafts. Deleting the AI result also removes its assignment.

Patourlogy has no daily requirement. Its variations remain available separately. The monthly outline still holds four highlights per brand and channel, independently of these daily choices.

During setup, an optional midweek look after the first result can catch tone issues. Once the rhythm works, reserve one weekly sitting. If reviews spill over, choose fewer next time. The desk never schedules or publishes social posts. A handoff to external tools remains separate.

## Seven-story reserve

Under งานเขียน → รอบสัปดาห์ → คลังสำรอง, count one story across its Facebook and Instagram versions. The owner controls which stories enter the reserve.

- Use เก็บสำรอง on any unplanned regular result, including previously reviewed items. Patourlogy copy and saved drafts stay intact. Use ย้ายออกจากคลัง to return it to ordinary results.
- Alternatively use เลือกเรื่องสำรอง, check the titles and confirm ยืนยันคิวสำรอง. The two selection lists are separate. Pending requests, results awaiting review and reviewed reserves together occupy at most seven slots. A cancelled or skipped request frees its slot.
- Open the work, save any edits and mark ตรวจแล้ว. Only these reviewed stories count as พร้อมใช้. The ordinary automatic arrangement excludes the reserve. Choose เติม … วันจากคลังสำรอง to preview the oldest ready results on unfilled dates, or choose an individual one for a specific date. Confirm to move them out of the reserve. Removing a planned date later returns that story to the ordinary undated pool.
- Refill available places at the next weekly visit. There is no automatic selection or social publishing.

The existing 06:00 Asia/Bangkok task reads guide v4. After the regular job, the same authenticated service can check `/api/rewrite-task?reserve=1` once. It receives only a ticket and public article. A valid result contains only the two connected-world variants, or an explicit skip. The regular and reserve limits are independent. Both honor daily pause. The extra work uses the existing ChatGPT allowance. Seven successful mornings can build a full set from scratch. Missed runs, skips and pending owner reviews extend that time.
