# M5 · Experience Engine

## ทดลองในสามขั้นตอน

1. เปิด **Experience Engine** แล้วเลือก **ฤดูกาล ข้อจำกัด และแนวคิดทริป** ใต้ปาตาโกเนีย ลองดูว่าช่วงเวลาของแสงแรกอาจขัดกับเวลาเปิดทางเข้าจุดชมวิวอย่างไร ข้อความทั้งหมดเป็นโจทย์ค้นคว้า
2. กด **โอกาสพัฒนาทริป** แล้วเปิด Story Bank เรื่องที่ยังไม่ได้เลือกแบรนด์จะอยู่ที่นี่ได้ เปิดเรื่องเพื่อเลือก Patourlogy หรือทั้งสองแบรนด์ได้ตามต้องการ กดซ้ำเพื่อยกเลิก การเลือกนี้ไม่สร้างสินค้าและไม่อนุมัติการส่งออก
3. เลื่อน **บทบาทของฤดูกาล** ไปที่ 100% คำถามเรื่องเสียงนกสองเกาะจะขึ้นอันดับแรกด้วยเกณฑ์ตัดสินกรณีคะแนนเท่ากัน ลองบันทึกรอบ รีโหลด แล้วเปิดจาก **รอบที่บันทึก** สลับไป Curiosity เพื่อตรวจว่าคะแนนและประวัติเดิมยังอยู่

[เดสก์ท็อป](screenshots/experience-1440.jpg) · [มือถือ](screenshots/experience-390.jpg) · ภาพหน้าจอจากข้อมูลจำลอง ภาพประกอบส่วนหัวตัดกรอบและซ้อนสีจาก [Cuernos del Paine in Torres del Paine National Park](https://commons.wikimedia.org/wiki/File:Cuernos_del_Paine_in_Torres_del_Paine_National_Park.jpg) โดย Pedro Szekely ใช้ภายใต้ [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) ภาพที่ปรับใช้สัญญาอนุญาตเดียวกัน

## What a score means

The ten [benchmark places](../config/benchmark.json) have separate Experience questions. Three previously saved leads keep their IDs. Seven new questions bring the library to 23. Each has [seasonal research, access checks and an idea to investigate](../src/fieldwork.ts). The icon panels illustrate themes only. No itinerary, visit, confirmed date, commercial forecast or guaranteed sighting is implied.

[Proposed weights](../config/discovery-scoring.json) are 25% experiential uniqueness, 20% destination appeal, 10% seasonality, 20% alignment with Patourlogy, 15% visual potential and 10% commercial relevance. Seasonal importance measures how much timing matters. A high mark may indicate a narrow or uncertain window. Brand fit influences the research ranking only. The user controls routing.

| Seed | Lead | Initial score |
| --- | --- | --- |
| Patagonia | light | 98 |
| Samarkand | tile | 94 |
| Madagascar | trees | 91 |
| Wallace Line | birdsong | 90 |
| Tambora | ridge | 90 |
| Aral Sea | waterline | 88 |
| Andes | window | 88 |
| Potosí | mint | 74 |
| Singapore | harbour | 73 |
| Suez Canal | crossing | 72 |

The [manual assessments](../src/experience.ts) use the [M4 arithmetic and tie rule](M4-CURIOSITY.md). Every candidate remains research-only, including at 100/100. No AI, mapping integration, external lookup, booking or publication is enabled. Curiosity retains its separate ratings, weights, API and saved results. Navigating between lenses opens a related question at the same place. It does not copy selections or increase confidence.

## Operations

The verified Access subject scopes both run histories and the notebook. The Worker only accepts six valid weights for the selected engine or a run deletion. It builds the snapshot with its own catalog and rubric. An explicit save adds one snapshot to the corresponding table. A ranking preview makes no network requests. History returns five records at a time. Deleting a run does not erase feedback or other runs. Retention and restore limits follow the [notebook guide](M3-NOTEBOOK.md).

Use the existing private Worker and D1. Record a recovery bookmark and verify that only `0003_experience.sql` is pending. It adds a table and index. Confirm all three schemas and Access coverage of all three APIs. If needed, roll the Worker back to M4 while preserving the database. Never deploy the local test fixture. The synthetic recovery exercise tests the three migrations in order and checks all three restored tables.
