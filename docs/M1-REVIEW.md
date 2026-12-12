# M1 · ทดลองสำรวจโลก

ข้อมูลทั้งหมดเป็นคำถามสาธิต เส้นประบนแผนที่แสดงความเชื่อมโยงที่กำลังตั้งคำถาม ยังไม่มีหลักฐานยืนยันเส้นทางการอพยพ การบันทึกและความคิดเห็นอยู่ในหน่วยความจำของแท็บนี้เท่านั้น รีโหลดแล้วข้อมูลจะหาย

## ลองใช้ใน 3 นาที

1. กด **เริ่มสำรวจ** ที่มาดากัสการ์ อ่านคำถามเรื่องภาษา แล้วตามไปยังคำถามเรื่องการข้ามมหาสมุทร
2. เปิด **Research Lab** ดูว่ายังขาดหลักฐานอะไร กด **ย้อนกลับ** สองครั้ง ลองเก็บเรื่องแรกไว้โดยไม่เลือกแบรนด์
3. เปิด **Discover → Experience** เลือกเรื่องแสงแรกที่ปาตาโกเนีย กด **เก็บไว้ค้นคว้า** และลองเลือก **ส่งไปที่ Patourlogy** ระบบจะจัดเข้าคิวสาธิตเท่านั้น
4. ตรวจ **Saved Discoveries**, **Research Lab** และ **Story Bank** ลองเอาที่คั่นหน้าออกแล้วทบทวนคิววิจัย เปิดเรื่องเดิมแล้วกดตัวเลือกซ้ำเพื่อถอนความคิดเห็น
5. ลองค้นหา “ธัญพืช” เพื่อดูตัวอย่างที่ยังไม่มีแผนตรวจสอบ

**อยากฟังจากผู้ทดลอง** คำถามไหนทำให้อยากกดต่อ? ตอนไหนหาทางกลับไม่เจอ? ถ้ายังไม่มีงานคอนเทนต์ พรุ่งนี้อยากกลับมาเปิดเรื่องไหน?

## Screenshots and checks

[Desktop](screenshots/discover-1440.jpg) · [Tablet](screenshots/discover-768.jpg) · [Mobile](screenshots/discover-390.jpg) · [Question detail](screenshots/question.jpg)

Fresh npm install, TypeScript, production build and npm audit passed. [Chromium walkthrough](../tests/walkthrough.py) passed at 1440, 768 and 390 px. Smaller viewports used touch emulation. Checks cover keyboard entry, return focus on desktop, scroll and filter restoration, first-save cancellation and confirmation, ten reversible actions, separate brand views, search misses, empty research, invalid links, session reset and no external resource requests. Physical devices and assistive technologies still need human evaluation.

Explore Earth is a place list. Connections follows labeled questions. Research Lab shows gaps and a queue. System panels explain deferred capabilities. No active model, live graph, authentication, persistent data, integrations or publishing.

## Sources and rights

The prototype and screenshots use the assets below. Photograph files are Wikimedia Commons renditions, shown with responsive framing. The linked licenses apply to the respective photos and any crops. These credits cover the demonstration. Reassess rights and context before any future editorial use.

- [Natural Earth I, 1:10m](https://www.naturalearthdata.com/downloads/10m-raster-data/10m-natural-earth-1/) · public domain. NE1_HR_LC_SR_W_DR, equirectangular crop 43°W–139°E, 40°S–26°N. Recolored terrain and bathymetry, resampled to WebP. Region markers and arc are schematic. Do not use for navigation.
- [Mount Tambora Volcano, Sumbawa Island, Indonesia](https://commons.wikimedia.org/wiki/File:Mount_Tambora_Volcano,_Sumbawa_Island,_Indonesia.jpg) · NASA Expedition 20, public domain.
- [Cuernos del Paine in Torres del Paine National Park](https://commons.wikimedia.org/wiki/File:Cuernos_del_Paine_in_Torres_del_Paine_National_Park.jpg) · Pedro Szekely, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- [Avenue of the Baobabs at Sunset](https://commons.wikimedia.org/wiki/File:Avenue_of_the_Baobabs_at_Sunset.jpg) and [Walking the Avenue of the Baobabs](https://commons.wikimedia.org/wiki/File:Walking_the_Avenue_of_the_Baobabs.jpg) · Gavinevans, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Patagonia-62](https://commons.wikimedia.org/wiki/File:Patagonia-62_%2826027075260%29.jpg) · Ajay Suresh, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- [Caldera Mt Tambora Sumbawa Indonesia](https://commons.wikimedia.org/wiki/File:Caldera_Mt_Tambora_Sumbawa_Indonesia.jpg) · Jialiang Gao (peace-on-earth.org), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
