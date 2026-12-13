# M11 · ทดลองคัดคำถามรายวันในพื้นที่พัฒนา

[อ่านคำถามทั้ง 14 วันจำลอง](M11-EXAMPLE.md) · [ดูผลประเมินก่อนทดลอง](OPERATIONAL-BASELINE.md)

**ผลสำคัญ** คำถามที่มีคะแนนในคลังเดิมเพียงพอสำหรับ 10 วันเมื่อเสนอวันละสองเรื่อง การคัดซ้ำช่วยกระจายเรื่องเดิม แต่ระบบยังเพิ่มคำถามใหม่ให้คลังไม่ได้ แบบจำลองนี้ให้คนสั่งรันครั้งเดียวต่อวันจำลอง ไม่มีการรอให้วันจริงผ่านไป และยังไม่มีข้อมูลว่าผู้ใช้จะเปิดอ่านต่อหรือไม่

## เทียบสามวิธีด้วยคำถามชุดเดียวกัน

| วิธีจำลอง | รายการที่เสนอ | คำถามไม่ซ้ำ | วันที่ทั้งคู่เป็นสถานที่เดียวกัน | วันที่งดเสนอทั้งคู่ |
| --- | ---: | ---: | ---: | ---: |
| เลือกอันดับหนึ่งของแต่ละ Engine ทุกวัน | 28 | 2 | 0 | 0 |
| ไล่ตามอันดับแต่ละ Engine จนหมด | 20 | 20 | 1 | 4 |
| คัดรหัสและชื่อซ้ำ เลี่ยงสถานที่เดียวกันในวันเดียว | 20 | 20 | 0 | 4 |

การเทียบแบบที่สองให้ผลใกล้เคียงกับแบบทดลองที่สุด วันที่ 9 ทั้งสองมุมมองจะชวนดูสิงคโปร์พร้อมกัน แบบทดลองคงคำถามเรื่องทำเลท่าเรือไว้ แล้วเลือกการข้ามคลองสุเอซแทนการสังเกตเรือที่สิงคโปร์ คำถามสิงคโปร์เรื่องที่สองเลื่อนไปวันที่ 10 การสำรวจสถานที่เดียวจากสองมุมอาจมีประโยชน์เช่นกัน จึงควรให้เจ้าของประเมินก่อนเปลี่ยนวิธีที่แอปใช้อยู่

## ขอบเขตและเกณฑ์ตรวจ

- ตรึงข้อมูลที่ `b8c6669` วันที่ 2026-12-13 น้ำหนักเริ่มต้นของ `manual-v1` และ `experience-manual-v1` อย่างละ 10 รายการ คำถามอีก 3 เรื่องในคลังไม่มีคะแนนในสองรายการนี้ จึงเว้นไว้ การเปรียบเทียบทั้งสามวิธีเป็นสถานการณ์จำลองทั้งหมด
- ทดลอง 14 วันเพื่อให้เห็นทั้งช่วงที่มีเรื่องให้เลือกและช่วงที่หมดคลัง นับวันด้วยเลขลำดับ 1–14 ภายในชุดเดียว ไม่เปิดการตั้งเวลา
- เลือก Curiosity ก่อน แล้วเลือก Experience จากรายการแยกกัน ใช้อันดับเดิมของแต่ละมุมมอง งดเสนอเมื่อไม่เหลือเรื่องที่เข้าเกณฑ์ คำถามทุกข้อเป็น `research_only` พร้อมข้อจำกัดและวิธีตรวจ คะแนนยังให้สิทธิ์ยืนยันข้อเท็จจริงหรืออนุมัติการเดินทางไม่ได้
- เว้นรหัสหรือชื่อที่เสนอแล้วในรอบที่ยังมีผลทั้งสองมุมมอง ปรับชื่อด้วย Unicode NFKC ตัวพิมพ์เล็ก และตัดวรรคตอน ช่องว่างกับอักขระจัดรูปแบบ ระบบยังแยกคำถามที่สะกดต่างกันแต่ความหมายซ้ำไม่ได้
- งบเรียกบริการภายนอก 0 บาทและจำนวนการเรียก 0 ครั้ง หากไม่ระบุงบภายในตัวรันหรือเปลี่ยนเป็นค่าอื่นให้หยุด ไม่มีการเชื่อม AI, Cloudflare, Planner, สมุดส่วนตัว หรือระบบเผยแพร่
- หยุดทดสอบหากพบรายการซ้ำ ข้อมูลเดิมเปลี่ยน สถานะหลักฐานผิด หรือกู้ผลเดิมไม่ได้ สถานะเริ่มต้นของรอบทดลองนี้ยังไม่มีคำตัดสินจากเจ้าของ

## Reproduce in Codex Cloud

Use the project's Node 24 runtime. The [manual command](../scripts/discovery/cli.mjs) imports only the existing demonstration rankings and Node built-ins. It has no application entry point. The npm command restricts filesystem permissions to the module, checked-in source and configuration, and the disposable rehearsal directory. Only the rehearsal directory is writable. No new package or remote database is needed.

```sh
npm run --silent trial:discovery -- compare
npm run --silent trial:discovery -- status
npm run --silent trial:discovery -- run 1
npm run --silent trial:discovery -- stop
npm run --silent trial:discovery -- resume
npm run --silent trial:discovery -- run 2
npm run --silent trial:discovery -- rollback 2
npm run --silent trial:discovery -- run 2
node --test tests/discovery-trial.test.mjs
```

- `compare` produces the [Thai report](M11-EXAMPLE.md) from scratch in memory. A saved stop blocks a new comparison. The command leaves the saved day unchanged.
- `run N` advances one day or replays an existing day. The [trial](../scripts/discovery/trial.mjs) uses Node's built-in SQLite in the ignored `.m11-trial/` directory to exercise restart, locking and failure recovery in development. Keep only synthetic data there. Each command has a single transaction. A competing writer can receive a busy error. Check status and retry the same day explicitly.
- `stop` prevents subsequent runs until `resume`. A stop does not cancel a committed day. `rollback N` deactivates only the latest day, preserves earlier rounds and allows that day to be recomputed. No production data is involved.
- The SHA-256 fingerprint covers the method identifier, horizon, budget and both full ranked snapshots. A changed baseline or an inconsistent saved result blocks continuation. Every active result is recomputed and compared before replay or advancement. This is a local consistency check. It provides no production authentication guarantee.
- To revert the experiment, stop invoking the command. There is no deployment, job or Worker migration to reverse.

## ก่อนพิจารณารอบต่อไป

ระหว่าง[การใช้งานตามความสนใจจริง](OPERATIONAL-BASELINE.md) ให้สังเกตว่าอะไรทำให้กลับมาสำรวจและจุดใดที่ทำให้หยุด ถ้าลองอ่านตารางรายวัน ให้แยกเป็นการทดสอบตามโจทย์ ลองเทียบว่าชอบตามสถานที่เดิมให้ลึกขึ้นหรือเปลี่ยนสถานที่ และเก็บคำตอบไว้ส่วนตัว ยังไม่มีหลักฐานว่าควรเริ่มระบบอัตโนมัติ

M10 ยังต้องตรวจรับกับ Planner ที่ได้รับอนุญาต การเพิ่มแหล่งคำถาม การเริ่มตั้งเวลา และการใช้บริการที่มีค่าใช้จ่ายต้องประเมินคุณภาพ สิทธิ์ ต้นทุนและการหยุดระบบร่วมกับเจ้าของก่อน
