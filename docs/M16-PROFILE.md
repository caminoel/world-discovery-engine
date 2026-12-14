# M16 · Curiosity Profile trial

## ลองโดยไม่ใช้สมุด

1. เปิด Discover → แนะนำตามความสนใจ หรือ `#taste` แล้วกด **ลองชุดตัวอย่าง** หรือเลือกเองอย่างน้อย 3 เรื่อง
2. กด **ดูคำแนะนำ** แล้วเปิด **ทำไมถึงแนะนำ** เพื่อตรวจว่าเรื่องใดกับหมวดใดทำให้สองคำถามเกี่ยวข้องกัน ดู **ลองต่างแนว** เพื่อหาหมวดที่ยังไม่มีในชุดนี้ ทุกเรื่องยังเป็นคำถามสาธิต
3. สลับ **ลำดับเดิม** เพื่อเทียบกับเรื่องแรก ๆ ในคลังที่ยังเลือกได้ ลองเปิดคำถามแล้วย้อนกลับ หรือกด **เริ่มใหม่** เพื่อล้างตัวเลือก
4. หากต้องการใช้ความคิดเห็นที่เคยกด ให้เลือก **เปิดใช้ความคิดเห็นจากสมุด** ระบบจะเริ่มชุดใหม่ กดที่เรื่องเพื่อพักหรือใช้ต่อ และเลือกเรื่องเพิ่มได้ชั่วคราว กด **ปิดและล้างการทดลอง** หรือรีโหลดเพื่อกลับสู่โหมดทดลอง ตัวเลือกในหน้านี้ไม่แก้สมุดเดิม

## How to read a result

- The example is a fixed selection of three demonstration questions. The manual trial uses only the current picks. The notebook mode starts with active Fascinating and Explore Further reactions. Each distinct question counts once. Too Obvious, Too Superficial, Weak Connection or Not Credible takes precedence and excludes that question from both lists. Paused entries also stay out of both lists.
- The start threshold of three distinct questions is a trial setting. Fewer choices produce no category summary or recommendations. The owner can supplement the notebook with temporary picks. The screen distinguishes both sources.
- Each of 23 prompts has two hand-assigned labels from eight categories in [the rule table](../src/taste.ts). Count how many selected questions share at least one label with each eligible candidate. Reserve one place for a candidate with the most unseen categories, breaking ties by fewest matching questions. Preserve up to two nearby slots in the same order as before. Among equally good remaining detours use a stable offset from the sorted selected IDs. See the [coverage comparison](M20-READINESS.md#measured-coverage). Show the reserved choice last. An unseen category may still be familiar to the reader. When all categories have appeared, omit the reserved choice.
- The comparison shows up to the first three eligible questions in catalog order. Both lists exclude selected items. Category overlap has no evidentiary weight. Existing discovery rankings, saved runs, graph, source reviews and editorial states stay independent.

## Data boundary and rollback

The app continues its ordinary same-origin notebook sync on load and return to the tab. Only explicit activation supplies a reader to this trial. Missing, pending or failed sync hides notebook-based results until ready. The trial reads current actions only. No event history, reading time, click collection, brand assignment, notes, AI calls or new API. The trial renders text cards without fetching images for suggested items. Opening a question follows the ordinary topic URL and its normal access rules. Edits there still use the existing notebook controls.

The app keeps choices and consent in memory during internal navigation. No profile goes into D1, browser storage, history state or URL. Reset on page exit or reload. No schema change, paid service or new dependency. Ordinary Worker traffic and the existing notebook sync remain subject to shared account quotas. To roll back the trial, restore the previous M19 Worker and matching assets, then recheck Access. No database rollback is needed.

## Evaluation

Run `npm test` and `python tests/taste.py` with the [loopback fixture](M3-NOTEBOOK.md#rehearse-in-codex-cloud) and synthetic data. Verify mobile and desktop, opt-in, one vote per question, explanations, comparison, pause, recovery and reset. The exhaustive triple test measures coverage only.

During the [private review](STAGE-1-REVIEW.md), compare both lists on the same inputs. Which question would you actually open next? Did the unfamiliar category change that choice? Was any interest inferred incorrectly? Keep any observations private. Neither the walkthrough nor synthetic coverage establishes a benefit or readiness for automation.
