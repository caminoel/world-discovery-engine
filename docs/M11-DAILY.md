# Daily Discovery · ฉบับที่ 01

ฉบับวันที่ 13 ธันวาคม 2026 คัดจาก[ผลการทดลองค้นข้อมูลสาธารณะครั้งแรก](M11-PUBLIC-EXAMPLE.md) คำถามทั้งแปดข้อยังรอการตรวจจากแหล่งอิสระ ชื่อหน้าเป็นชื่อผลิตภัณฑ์ วันที่บนหน้าคือวันที่อ่านชุดข้อมูล ระบบยังไม่เปลี่ยนเรื่องตามวัน

## ลองอ่านสองเรื่อง

1. ใน Discover กด **Daily Discovery** หรือเปิด `#daily` เลือกหัวข้อหรือมุมมองเพื่อดูสี่คำถามในกลุ่ม เลือก **ทั้งหมด** เพื่อกลับมาดูแปดเรื่อง
2. เปิด B22F ที่ `#daily/ice/b22f` ดูตำแหน่งวันที่ 26 มีนาคมกับ 10 เมษายน แล้วกด **กึ่งกลางที่ 180°** สังเกตว่าจุดเดิมทั้งสองย้ายมาอยู่ใกล้กันเมื่อย้ายขอบแผนที่ ดูพิกัดในตารางประกอบเพราะจุดแทบซ้อนกันที่มาตราส่วนนี้ ตำแหน่งสองวันยังบอกไม่ได้ว่าก้อนน้ำแข็งผ่านที่ใดบ้าง
3. กด **กลับไปที่รายการ** เลือก **ป่าไม้** แล้วเปิดโปรตุเกสที่ `#daily/forest/prt` เทียบกับปี 2000 โดยแตะปี 2024 และ 2012 ผลต่างจะเปลี่ยนจากเพิ่มขึ้น 0.05 เป็นลดลง 0.83 จุดเปอร์เซ็นต์ ลองดูวิธีตรวจต่อก่อนสรุปว่าป่าเปลี่ยนในปีใด
4. ใช้ลิงก์ต้นทางเมื่อต้องการตรวจเอง รายการต้นทางอาจปรับข้อมูลหลังวันที่ระบุไว้ในฉบับนี้

![หน้าอ่านบนคอมพิวเตอร์](screenshots/daily-1440.jpg)

![เปลี่ยนแนวตัดแผนที่บนมือถือ](screenshots/daily-390.jpg)

## ขอบเขตข้อมูล

- แผนที่ใช้ Natural Earth และตำแหน่งโดยประมาณจาก NASA EONET / NATICE วันตาม UTC แสดงจุดสังเกตเท่านั้น ระยะทางเป็นค่าประมาณบนทรงกลม ผลรวมของ A84 ใช้ 33 ช่วงที่ปัดระยะแยกกัน ห้ามใช้เพื่อการเดินเรือ
- สัดส่วนป่าต่อพื้นที่ดินจาก FAOSTAT ผ่าน World Bank WDI ตัวชี้วัด `AG.LND.FRST.ZS` รุ่น 2026-11-11 ตาม [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) คัดสามปี ปัดเป็นทศนิยมสองตำแหน่งก่อนหาผลต่าง ยังสรุปชนิดป่าหรือตำแหน่งจากตัวเลขนี้ไม่ได้ ภาพหน้าปกเป็นภาพประกอบที่วาดสำหรับเว็บ
- เนื้อหาอ่านอย่างเดียว แยกจากการค้นหาและสุ่มในคลังเดิม ไม่มีการให้คะแนน บันทึกลงสมุด ปรับคำแนะนำ ส่งเข้า Planner หรือเผยแพร่
- แอปหลักยังโหลดสมุดตามปกติเมื่อเปิดหรือกลับเข้าแท็บ หน้าอ่านไม่ได้ใช้เนื้อหาสมุดหรือเพิ่มคำขอ API ข้อมูลการเลือกหน้าอาจอยู่ในประวัติเบราว์เซอร์ การเปิดแหล่งอ้างอิงด้วยตนเองจะไปยังเว็บภายนอกในแท็บใหม่โดยไม่ส่ง referrer

## Verification and recovery

The [curated data](../src/daily.ts) ships in a lazy chunk with no live feed access. Its [parity tests](../tests/daily.test.mjs) compare source URLs, observations, questions and checks against the frozen report. Run `npm test` and `npm run check:worker`. Run `python tests/daily.py` against the isolated local Worker on port 8790 with the build and local migrations in place. Chromium checks four widths, both map centers, percentage points, deep links, navigation and CSP. Tests substitute an empty notebook and block all external requests.

No new subscription, scheduler, AI, schema or binding. Loading the page uses existing Workers and asset allowances. The [manual trial](M11-PUBLIC.md) stays in development. Running or rolling it back cannot change the page. For corrections, review a new snapshot and its evidence before release. To withdraw this reader, restore the previous approved Worker and assets together and recheck anonymous Access redirects. No database rollback is needed.
