# Daily Discovery · โลกจากวงโคจรและเรื่องเล่าจากแผนที่

ฉบับวันที่ 13 ธันวาคม 2026 มีเรื่องพิเศษ 5 เรื่อง เรื่องจากภาพถ่าย 5 เรื่อง และเรื่องเล่าจากแผนที่ 8 เรื่องที่ต่อยอดจาก[คำถามเดิม](M11-PUBLIC-EXAMPLE.md) คัดโดยคน ทุกเรื่องยังรอการตรวจอิสระ ไม่มีการอัปเดตอัตโนมัติ

## แผนที่เรื่องเล่า

เปิด **แผนที่เรื่องเล่า** ใน Daily Discovery หรือไปที่ `#daily/atlas` เลือกหัวข้อแล้วกดหมายเลขบนแผนที่หรือชื่อใต้ภาพ หากใช้แป้นพิมพ์ ให้กด Tab ไปที่หมุดแล้วกด Enter หรือแป้นเว้นวรรค เลือกอ่านข้ามลำดับได้

| หัวข้อ | คำถามระหว่างทาง |
| --- | --- |
| คนกับสายน้ำ | ทำไมต้องย้ายวิหารหนีน้ำที่อียิปต์ ขณะที่ทะเลอารัลหดลงเมื่อคนผันน้ำไปทำไร่? |
| เรื่องของเรือ | ปีที่คลองปานามาเปิดทางให้เรือข้ามมหาสมุทร เรือของแช็กเคิลตันกำลังมุ่งหน้าไปไหน? |
| เส้นแบ่งโลก | ขอบแผนที่ เส้นแบ่งวัน พรมแดน และมหาสมุทร แบ่งโลกต่างกันอย่างไร? |
| ตามรอยอาหาร | น้ำมันในครัว หมึกกลางอ่าวไทย และสัตว์ใต้ผืนน้ำแข็งมีแหล่งอาหารมาจากไหน? |

ลองเลือก **คนกับสายน้ำ** แล้วกด **ลุ่มไนล์** → **ขยายบริเวณนี้** → **เปิดเรื่องนี้** เมื่อกด **กลับไปที่แผนที่เรื่องเล่า** จะเห็นหมุดกับมุมเดิม ลองเลือกทะเลอารัลต่อ หากแผนที่โหลดไม่ได้ ยังเลือกอ่านผ่านรายชื่อได้ การเปิดเรื่องเก็บรหัสหมุดและมุมมองไว้กับหน้าก่อนหน้าในประวัติของเบราว์เซอร์ ไม่มีการเขียนข้อมูลลงสมุด

![แผนที่เรื่องเล่าทั้งสี่หัวข้อ](screenshots/story-atlas.jpg)

![บริเวณทะเลสาบนัสเซอร์เมื่อขยายแผนที่บนมือถือ](screenshots/story-atlas-mobile.jpg)

### จุดบนแผนที่หมายถึงอะไร

จุดเล็กคือตำแหน่งอ้างอิง ตัวเลขที่โยงกับจุดคือลำดับการอ่าน ผู้เรียบเรียงจัดกลุ่มเพื่อชวนเปรียบเทียบ เหตุการณ์อาจห่างกันหลายศตวรรษ แผนที่ไม่ได้ระบุเส้นทางเดินเรือ ขนาดจริงของพื้นที่ หรือพิกัดนำทาง แผนที่ฐานลดทอนรายละเอียดของชายฝั่งและเกาะเล็ก ขอบน้ำอาจต่างจากวันที่เล่าในเรื่อง

ตรวจแหล่งอ้างอิงวันที่ 2026-12-13 รายละเอียดพิกัด ชื่อแหล่ง และลิงก์อยู่ใน [รายการหมุด](../src/journeys.ts) เนื้อหาแต่ละเรื่องยังรอการตรวจอิสระ

- ใช้[แผนที่ฐานและวิธีคำนวณของ Explore Earth](M7-ATLAS.md) จาก Natural Earth และ[รายการชุดข้อมูล](../src/geography.json) เลือกจุดบนพื้นที่หรือเส้นตามรหัส NE ด้วย `PointOnSurface` ก่อนปัดเป็นทศนิยมสองตำแหน่ง ใช้จุดเดิมของมาดากัสการ์และตรวจอีกสิบสองจุดกับข้อมูลต้นฉบับ ได้แก่ เกาะมาเดรา ทะเลสาบนัสเซอร์ ทะเลอารัลใต้ เมืองห้วยทราย เทือกเขาอันนัม กรุงอาปีอา เมืองปาโกปาโก ทะเลสาบกาตูน คลองปานามา ทะเลเวดเดลล์ อ่าวไทย และทะเลเบลลิงส์เฮาเซน
- ใช้จุดอ้างอิงใน [U.S. Census Bureau, Alaska 2024](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_gaz_place_02.txt) แถว Diomede city รหัส 0219060 และจุดที่ [UNESCO](https://www.unesco.org/en/mab/arganeraie) ระบุในข้อมูลพื้นที่สงวนชีวมณฑลอาร์กาเนอเร
- ใช้[ตำแหน่งสถานีคิงเอ็ดเวิร์ดพอยต์](https://www.bas.ac.uk/polar-operations/sites-and-facilities/facility/king-edward-point/) เพื่อบอกตำแหน่งเกาะเซาท์จอร์เจีย ส่วนหมุดนอกฝั่งเกาะใช้จุดสังเกตภูเขาน้ำแข็งวันที่ 11 ธ.ค. 2026 หมุดแปซิฟิกใต้ใช้จุดวันที่ 26 มี.ค. 2026 ทั้งสองจุดมาจาก [NASA EONET ในฉบับเดิม](M11-PUBLIC-EXAMPLE.md)

## จากทะเลไปทะเล ทำไมเรือต้องไต่ขึ้นไปสูง 26 เมตร?

เปิด `#daily/locks` หรือทายทิศทางเดินเรือที่ `#daily/sky/panama` แล้วเลือก **ลองพาเรือขึ้นบันไดน้ำ** ใต้เฉลย เลือก **เข้าประตูน้ำกาตูน** แล้ว **เติมน้ำยกเรือ** ดูว่าเรือขยับไปข้างหน้าตอนไหน ลองเลื่อนแถบหรือข้ามไป **บนทะเลสาบ** และ **ขาลง** ก่อนออกสู่มหาสมุทรแปซิฟิก

![แบบจำลองเรือที่ระดับทะเลสาบกาตูน](screenshots/locks-lake.jpg)

![ออกจากฝั่งแคริบเบียนบนมือถือ](screenshots/locks-mobile.jpg)

ตรวจแหล่งข้อมูลวันที่ 2026-12-13 เรื่องและภาพยังรอการตรวจอิสระ เรือในผังเป็นภาพสมมติ ใช้เปรียบเทียบการเปลี่ยนระดับกับการเดินหน้า ผังย่อระยะทาง เวลา และความสูงของแต่ละขั้น ไม่แสดงการไหลทั้งหมดหรือปริมาตรน้ำ เส้นตั้งแสดงส่วนที่ต่างระดับ เส้นทางเป็นชุดประตูน้ำดั้งเดิม

- การคลองปานามา [End of the Construction](https://pancanal.com/en/end-of-the-construction/) แยกการเดินทางผ่านคลองของเรือเครนในเดือนมกราคมกับพิธีเปิดวันที่ 15 สิงหาคม 1914 และเล่าถึงคนที่ติดตามจากรถไฟ [Design of the Locks](https://pancanal.com/en/design-of-the-locks/) ระบุบทบาทของเรือ Ancon ในการขนปูนซีเมนต์ เล่าถึงทางน้ำที่แยกออกใต้พื้นห้องและน้ำขึ้นน้ำลงที่มิราฟลอเรส
- [How it Works](https://pancanal.com/en/history-of-the-panama-canal/) อธิบายแรงโน้มถ่วง ความสูงประมาณ 26 เมตร และช่องเขาคูเลบรา เทียบ[คำอธิบายเส้นทางของ Britannica](https://www.britannica.com/topic/Panama-Canal) ย่อหน้า In passing from the Atlantic to the Pacific ซึ่งแจกแจงสามขั้นที่กาตูน หนึ่งขั้นที่เปโดร มิเกล และสองขั้นที่มิราฟลอเรส
- [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/panama-canal-3257/) เชื่อมฝนและน้ำในคลอง [การคลองปานามา](https://pancanal.com/en/water-the-challenges-that-come-with-the-dry-season/) อธิบายการแบ่งน้ำในฤดูแล้งระหว่างประปากับการเดินเรือ บทความหลายชิ้นจากการคลองปานามานับเป็นแหล่งเดียว
- หมุดทะเลสาบใช้ Natural Earth Lakes 5.0.0 รหัส 1159123579 เป็นจุดอ้างอิงในทะเลสาบ ไม่ระบุตำแหน่งเรือจริง

## สายเดียว สามวัน สองปี

เปิด `#daily/midnight` หรือเลือก **เส้นแบ่งโลก → อเมริกันซามัว** สมมติว่าคุณโทรจากกรุงเทพฯ หาเพื่อนที่อาปีอาและปาโกปาโกพร้อมกันในวันสิ้นปี เลื่อนเวลาไทยจาก 16:59 ไป 17:00 แล้วลองกด **ลองโทรเวลาเดิมในปี 2025** กด 18:00 เพื่อดูว่าทั้งสองเมืองเปลี่ยนวันที่พร้อมกันหรือเปล่า

![สามวันที่ปรากฏพร้อมกันตอนห้าโมงเย็นในไทย](screenshots/three-days.jpg)

![ลองโทรเวลาเดิมหลังซามัวเลิกปรับเวลาในฤดูร้อน](screenshots/three-days-mobile.jpg)

ตรวจแหล่งข้อมูลวันที่ 2026-12-13 การโทรเป็นตัวอย่างสมมติ ไม่มีการโทรจริง เวลาเป็นข้อมูลย้อนหลังเฉพาะวันที่ 31 ธันวาคมในกรุงเทพฯ ของสองปีนี้ ทุกข้อยังรอการตรวจอิสระ

- [IANA · Pacific/Apia, Rule WS และ Pacific/Pago_Pago](https://data.iana.org/time-zones/tzdb/australasia) และ [Asia/Bangkok](https://data.iana.org/time-zones/tzdb/asia) ใช้คำนวณเวลาไทยช่วง 16:00–19:00 น. อาปีอาใช้ UTC+14 ในช่วงที่จำลองปี 2011 และ UTC+13 ในปี 2025 ปาโกปาโกใช้ UTC−11 และกรุงเทพฯ ใช้ UTC+7 ทั้งสองครั้ง ตรวจเทียบทุกนาทีกับฐานเขตเวลาของ Node ซึ่งใช้ข้อมูลตระกูลเดียวกัน
- [timeanddate · การเปลี่ยนเส้นแบ่งวัน](https://www.timeanddate.com/news/time/samoa-dateline.html) ยืนยันว่าอเมริกันซามัวยังอยู่ฝั่งเดิม บทความก่อนเหตุการณ์กล่าวถึงความต่างหนึ่งวัน เวลาจริงต้องคำนึงถึงเวลาฤดูร้อนด้วย ดู[ตารางเวลาอาปีอาปี 2011](https://www.timeanddate.com/time/zone/samoa/apia?year=2011) และ[ปาโกปาโกปีเดียวกัน](https://www.timeanddate.com/time/zone/american-samoa/pago-pago?year=2011)
- [Anne Buckle และ Mathew Gundersen, timeanddate · 20 ก.ย. 2021](https://www.timeanddate.com/news/time/samoa-removes-dst.html) รายงานมติยุติการปรับเวลาฤดูร้อน [NOAA](https://oceanservice.noaa.gov/facts/international-date-line.html) อธิบายการเลือกวันของแต่ละพื้นที่ เส้นประในภาพใช้แบ่งสองฝั่งเพื่อช่วยอ่านเท่านั้น
- [Britannica · อาปีอา](https://www.britannica.com/place/Apia) และ[ปาโกปาโก](https://www.britannica.com/place/Pago-Pago) ระบุเกาะที่ตั้ง จุดเมืองจาก Natural Earth รุ่น 5.1.2 รหัส 1159151197 และ 1159150429 ห่างกันประมาณ 124 กม. บนทรงกลมรัศมี 6,371 กม. แสดงตัวเลขกลม ๆ 125 กม. ในเรื่อง
- [Natural Earth Land 1:10m รุ่น 5.1.1](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/) เป็นข้อมูลสาธารณสมบัติ เก็บเฉพาะโครงร่างเกาะหลักสามเกาะ สร้างไฟล์ซ้ำได้ด้วย `python scripts/samoa.py /path/to/ne_10m_land.zip` โดยใช้ GDAL เช่นเดียวกับ M7 [สคริปต์](../scripts/samoa.py) ตรวจลายนิ้วมือของไฟล์ต้นทางก่อนอ่าน ระบบจริงใช้เฉพาะ SVG ภายในเว็บที่ผ่านการตรวจสิทธิ์เจ้าของ

## ซามัวข้ามวันศุกร์ไปได้อย่างไร

เปิด `#daily/samoa` หรือเลือก **เส้นแบ่งโลก → ซามัว** ลองนัดเพื่อนที่ซามัวเช้าวันศุกร์ที่ 30 ธันวาคม 2011 แล้วกด **เดินหน้า 1 วินาที** เทียบกับเวลาที่กรุงเทพฯ จากนั้นลองเขียนจดหมายก่อนและหลังเที่ยงคืนของวันที่ 4 กรกฎาคม 1892 วันที่บนจดหมายทั้งสองฉบับจะเหมือนกันได้อย่างไร?

![ปฏิทินซามัวหลังข้ามวันศุกร์ เทียบกับนาฬิกาที่กรุงเทพฯ](screenshots/samoa-friday.jpg)

![วันจันทร์ครั้งที่สองในจดหมายจากซามัว](screenshots/samoa-monday.jpg)

ตรวจแหล่งข้อมูลเมื่อ 2026-12-13 ยังรอการตรวจอิสระ ตัวอย่างใช้ปี ค.ศ. เวลาเป็นภาพจำลอง ณ สองเหตุการณ์

- [R. H. van Gent](https://webspace.science.uu.nl/~gent0113/idl/idl_alaska_samoa.htm) หัวข้อ The Samoa Adjustment of 1892 มีข่าวจากซิดนีย์และข้อความคัดจาก *Letters from Samoa* ของ Margaret Stevenson ใช้เล่าถึงเรือจากซานฟรานซิสโกและวันจันทร์สองครั้ง เรียบเรียงใหม่โดยไม่ได้คัดลอกภาพข่าวหรือจดหมาย
- [BBC](https://www.bbc.com/news/world-asia-16351377) รายงานหลังเที่ยงคืน กล่าวถึงเสียงแตรที่ Rico Tupai ได้ยิน และเหตุผลที่รัฐบาลต้องการให้วันทำงานตรงกับคู่ค้า ผลทางเศรษฐกิจจริงยังไม่ได้ประเมิน
- [IANA · Pacific/Apia](https://data.iana.org/time-zones/tzdb/australasia) และ [Asia/Bangkok](https://data.iana.org/time-zones/tzdb/asia) ใช้จำลองวินาทีก่อนและหลัง 1892-07-04 11:26:56 UTC และ 2011-12-30 10:00:00 UTC เทียบกรุงเทพฯ เฉพาะปี 2011 เวลาในปี 1892 เป็นการสร้างลำดับเวลาย้อนหลัง การทดสอบกับฐานเขตเวลาของ Node ใช้ตรวจการถอดข้อมูลเท่านั้น
- [Britannica](https://www.britannica.com/place/Apia) ระบุตำแหน่งอาปีอาบนเกาะอูโปลู ใช้จุดเมืองจาก Natural Earth เป็นหมุดแทนซามัวในแผนที่เรื่องเล่า

## ถ้าวิหารแกะอยู่ในภูเขา จะย้ายหนีน้ำได้อย่างไร?

เปิดการ์ดอาบูซิมเบลใน `#daily` หรือไปที่ `#daily/nile` มองหาคนงานใต้ใบหน้าหินปี 1967 ย้อนดูหน้าผาปี 1857 แล้วเลือก **น้ำขึ้น** เลื่อนระดับน้ำหรือแตะ **น้ำสูง** ลองเปรียบเทียบตำแหน่งวิหาร จากนั้นกด **หลังย้าย** และ **ดูด้านหลัง** เพื่อดูว่าเนินที่เห็นจากลานหน้าวิหารมีลักษณะอย่างไรเมื่อมองจากอีกด้าน

![คนงานกับใบหน้าหินปี 1967](screenshots/nile-lift.jpg)

![ผังเปรียบเทียบตำแหน่งบนมือถือ](screenshots/nile-water.jpg)

จากมาเดราเลือกไปอาบูซิมเบลได้ จากอียิปต์เลือกสำรวจทะเลอารัลหรือคลองปานามาต่อได้ การเชื่อมเรื่องชวนเปรียบเทียบวิธีจัดการน้ำ แต่ละแห่งมีประวัติและผลกระทบต่างกัน กดย้อนกลับจากเรื่องที่เลือกเพื่อกลับสู่ตอน ระดับน้ำจำลอง หรือด้านของเนินที่เพิ่งดู

### ที่มาของเรื่องอาบูซิมเบล

อ่านแหล่งภาษาอังกฤษเมื่อ 2026-12-13 สรุปเป็นภาษาไทยสำหรับศึกษาส่วนตัว เนื้อหาและสิทธิ์ยังรอตรวจอิสระก่อนนำไปใช้ภายนอก

- [UNESCO โครงการรักษาโบราณสถานแห่งนูเบีย](https://whc.unesco.org/en/activities/172/) ย่อหน้าเริ่มปี 1959 และ[รายชื่อมรดกโลก](https://whc.unesco.org/en/list/88/) ส่วน Authenticity ยืนยันการแยกชิ้นส่วนและย้ายขึ้นที่สูง ทั้งสองหน้ามาจากหน่วยงานเดียวกัน
- [Britannica เรื่อง Abu Simbel](https://www.britannica.com/place/Abu-Simbel) ส่วนที่อธิบายรูปสลักรามเสสที่ 2 และห้องโถงรองรับความสูงราว 20 เมตรและความลึกราว 56 เมตร ย่อหน้าโครงการย้ายและคำอธิบายโดมรองรับส่วนต่างความสูงกว่า 60 เมตรและเนินที่สร้างขึ้น ผังวาดประกอบขึ้นใหม่เพื่อเปรียบเทียบตำแหน่งก่อนและหลัง ไม่มีมาตราส่วน ระดับน้ำจริง หรือการจำลองลำดับงานก่อสร้าง
- [Britannica เรื่อง Aswan High Dam](https://www.britannica.com/topic/Aswan-High-Dam) ย่อหน้าอธิบายประโยชน์ของเขื่อน อ่างเก็บน้ำ และการย้ายถิ่นในอียิปต์และซูดาน ใช้เป็นบริบท ผลกระทบต่อแต่ละครอบครัวต้องตรวจจากหลักฐานท้องถิ่นเพิ่มเติม

ใช้ไฟล์ย่อความกว้าง 960 พิกเซลจาก Wikimedia Commons โดยตรง ป้ายในเรื่องระบุแหล่งภาพ ลิงก์ในตารางนำไปที่ข้อมูลผู้ถ่ายและสิทธิ์ ภาพมาจากคนละมุมและต่างช่วงเวลา

| ภาพ | เครดิตและสิทธิ์ตามหน้าต้นทาง |
| --- | --- |
| [ใบหน้าหิน](https://commons.wikimedia.org/wiki/File:Abusimbel.jpg) | Per-Olow Anderson, Forskning & Framsteg 1967 ฉบับ 3 หน้า 16 ตามคำบรรยายไฟล์ ระบุเป็นสาธารณสมบัติในสวีเดนและสหรัฐฯ |
| [ภาพวิหารปี 1857](https://commons.wikimedia.org/wiki/File:Abou_Simbel,_Nubia_MET_DP116347.jpg) | Francis Frith, [Abou Simbel, Nubia, The Metropolitan Museum of Art](https://www.metmuseum.org/art/collection/search/271099) ระบุ CC0 |
| [ด้านหน้า](https://commons.wikimedia.org/wiki/File:Ramsis,_Aswan_Governorate,_Egypt_-_panoramio.jpg) | Ramsis, Aswan Governorate, Egypt โดย youssef_alam ผ่าน Panoramio ภายใต้ [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) วันที่อัปโหลดเดิมไม่ใช้แทนวันที่ถ่าย |
| [ด้านหลัง](https://commons.wikimedia.org/wiki/File:Abu_Simbel_temples_behind.jpg) | Peyerk, 27 ธ.ค. 2009 ผู้ถ่ายระบุสาธารณสมบัติ |

## เกาะเดียวกัน สองเสียงที่ห่างกัน 141 ปี

เปิดการ์ดเกาะเซาท์จอร์เจียที่ `#daily` หรือไปที่ `#daily/south` เลือกปี 1775 ดูอ่าวจากด้านบน แล้วกด **ข้ามไปปี 1916** ลองหาว่าอะไรขวางคนที่จะเดินจากฝั่งหนึ่งไปอีกฝั่ง กด **รอถึง 07:00 น.** เพื่ออ่านว่าแช็กเคิลตันได้ยินอะไร

![มุมมองภูเขาบนเกาะเซาท์จอร์เจีย](screenshots/south-ridge.jpg)

![เรื่องพิเศษบนมือถือ](screenshots/south-coast.jpg)

ท้ายเรื่องลองตามแช็กเคิลตันย้อนไปที่เรือเอนดูแรนซ์ หรือไปดูทางส่งน้ำบนเกาะมาเดรา กด **ย้อนกลับไปเรื่องก่อนหน้า** เพื่อกลับมายังช่วงเวลาเดิม ทั้ง 18 เรื่องมีทางอ่านต่อสองทาง เรื่องจากภาพถ่ายให้เลือกเมื่อเปิดคำอธิบายแล้ว ข้ามการทายได้เสมอ

### หลักฐานเรื่องพิเศษ

ตรวจเอกสารภาษาอังกฤษเมื่อ 2026-12-13 เรียบเรียงเป็นภาษาไทยเพื่ออ่านส่วนตัว การนำสองเหตุการณ์มาเล่าคู่กันเป็นการเลือกของผู้เรียบเรียง ความเชื่อมโยงคือเกาะเดียวกัน เรื่องยังรอตรวจอิสระ

- [NASA Earth Observatory, Savage South Georgia](https://science.nasa.gov/earth/earth-observatory/savage-south-georgia-144476/) โดย Kasha Patel ย่อหน้าบันทึกเสียงน้ำแข็งและย่อหน้าสุดท้ายเรื่อง Cape Disappointment เทียบปี 1775 กับ[ประวัติเกาะใน Britannica](https://www.britannica.com/place/South-Georgia) การเปรียบเทียบเสียงมาจากบันทึกที่ NASA ยกมา
- [Ernest Shackleton, South](https://www.gutenberg.org/cache/epub/5199/pg5199-images.html#chap10) ฉบับ Project Gutenberg เลข 5199 ปรับปรุง 2021-07-18 บท IX เล่าการเดินทางด้วยเรือเล็กและการตัดสินใจขึ้นเขา บท X ย่อหน้าที่คณะผ่านช่องเขาตอนหกโมงเช้าให้เวลา 06:30 และ 07:00 น. ตามคำบอกเล่าของผู้เดินทาง บท XI และ XII กล่าวถึงการช่วยเหลือในปี 1916 เทียบระยะทางโดยประมาณและผู้รอดชีวิตของเรือเอนดูแรนซ์กับ[ชีวประวัติใน Britannica](https://www.britannica.com/biography/Ernest-Henry-Shackleton) เวลาของเสียงยังอาศัยเรื่องเล่าจากแหล่งเดียว
- ภาพสองมุมจาก NASA Earth Observatory โดย Joshua Stevens ใช้ข้อมูล Landsat 8 จาก USGS วันที่ 25 ธ.ค. 2018 ภาพแรกมองจากด้านบน ภาพที่สองใช้ข้อมูลความสูง SRTM ด้วย ไฟล์ต้นทาง `southgeorgia_oli_2018359.jpg` และ `southgeorgia_oli_2018359_oblique_lrg.jpg` ใช้ขนาดย่อจาก NASA ที่ความกว้าง 720 และ 1080 พิกเซล แสดงภูมิประเทศโดยรวม ไม่มีการระบุจุดยืนหรือเส้นทางจริงของนักสำรวจ

## ลองมองก่อนเปิดคำอธิบาย

1. เปิด `#daily` ซูมวงกลมสีทองกลางอ่าวไทย สลับดูแสงกรุงเทพฯ แล้วลองเดาว่าใครเปิดไฟสีเขียว คุณข้ามไปอ่านคำอธิบายได้เลย ไม่มีคะแนน
2. กด **สำรวจต่อ** เพื่อไปแม่น้ำโขง ลากเส้นตรงกลางภาพเพื่อดูว่าสีเปลี่ยนตรงไหน ลองกดปีเพื่อดูภาพเต็ม จากนั้นไปดูทะเลอารัล เลือกคำตอบแล้วสลับปี 2014 กับ 2018
3. เปิด `#daily/sky/islands` ลองตอบแล้วเลื่อนเวลาฝั่งอะแลสกาจากตีหนึ่งไปตีสาม มองดูว่าวันที่ฝั่งรัสเซียเปลี่ยนตอนไหน
4. ลองทายทิศของคลองปานามาแล้วสลับผังกับภาพจริง ทุกเรื่องมีแหล่งอ้างอิง ข้อจำกัด และคำถามให้ตามต่อใต้ภาพ

![ภาพอ่าวไทยจากสถานีอวกาศ](screenshots/orbit-gulf.jpg)

![เทียบสีแม่น้ำโขง](screenshots/orbit-mekong.jpg) ![นาฬิกาสองเกาะ](screenshots/orbit-clock.jpg)

## ที่มาและข้อจำกัดของชุดภาพ

ตรวจหน้าต้นทางภาษาอังกฤษวันที่ 2026-12-13 สรุปคำบรรยายเป็นภาษาไทยสำหรับศึกษาส่วนตัว ภาพเก็บไว้กับเว็บตาม[แนวทางการใช้สื่อ NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/) ภาพย่อแสดงเพียงบางส่วน วงซูม เส้นแบ่งภาพ นาฬิกา และผังทิศเป็นส่วนประกอบที่เพิ่มในเว็บ สื่อไม่แสดงการรับรองจากเจ้าของภาพ ต้องทบทวนสิทธิ์และหลักฐานอีกครั้งก่อนใช้ภายนอก

| เรื่อง | แหล่งข้อมูลและตำแหน่งที่ตรวจ | ขอบเขต |
| --- | --- | --- |
| อ่าวไทย | NASA Earth Observatory, Laura Phoebus, [One Night in Bangkok](https://science.nasa.gov/earth/earth-observatory/one-night-in-bangkok-148346/) (2021-05-25) ย่อหน้าจุดสีเขียว ภาพ ISS064-E-37842 ของ NASA JSC และ [Fishing in Green, Living in Yellow](https://science.nasa.gov/earth/earth-observatory/fishing-in-green-living-in-yellow-92152/) (2018-05-14) ย่อหน้าห่วงโซ่อาหาร | คนละภาพจากองค์กรเดียวกัน ยังระบุเรือหรือปลายทางของสัตว์น้ำในภาพไม่ได้ |
| แม่น้ำโขง | NASA Earth Observatory, Kasha Patel, [Mekong Turns from Brown to Blue-Green](https://science.nasa.gov/earth/earth-observatory/mekong-turns-from-brown-to-blue-green-146209/) (2020-01-28) ย่อหน้าห้วยทรายและคำอธิบายของ MRC ภาพ Landsat 8 โดย Lauren Dauphin จากข้อมูล USGS | เทียบ 27 ม.ค. 2015 กับ 25 ม.ค. 2020 คำอธิบายการตกตะกอนมาจากรายงานที่ NASA อ้างถึง ยังไม่ได้ยืนยันจากสถานีวัด |
| ทะเลอารัล | NASA Earth Observatory, [World of Change](https://science.nasa.gov/earth/earth-observatory/world-of-change/aral-sea/) ชุดภาพ Terra MODIS ปี 2000, 2014 และ 2018 และย่อหน้าโครงการชลประทาน แอ่งตะวันออกและเขื่อน เทียบกับ [The Aral Sea Loses Its Eastern Lobe](https://science.nasa.gov/earth/earth-observatory/the-aral-sea-loses-its-eastern-lobe-84437/) (2014-09-26) | ภาพจากชุดเดียวกัน แอ่งตะวันออกที่แห้งในปี 2014 เป็นส่วนหนึ่งของทะเลอารัลใต้ ยังสรุปการฟื้นตัวระยะยาวไม่ได้ |
| ไดโอมีด | NASA Earth Observatory, Kathryn Hansen, [Yesterday and Tomorrow Islands](https://science.nasa.gov/earth/earth-observatory/yesterday-and-tomorrow-islands-91638/) (2018-01-27) ภาพ Landsat 8 วันที่ 6 มิ.ย. 2017 โดย Joshua Stevens จากข้อมูล USGS และย่อหน้าเส้นแบ่งวัน เทียบ [Britannica](https://www.britannica.com/place/Diomede-Islands) ที่ปัดระยะเป็น 4 กม. | จำลองวันที่ 1 ม.ค. 2026 ตาม IANA [America/Nome](https://data.iana.org/time-zones/tzdb/northamerica) และ [Asia/Anadyr](https://data.iana.org/time-zones/tzdb/europe) เท่านั้น เวลาในภาพถ่ายกับเวลาจำลองเป็นคนละวัน |
| ปานามา | NASA Earth Observatory, [Panama Canal](https://science.nasa.gov/earth/earth-observatory/panama-canal-3257/) (2003-03-02) ภาพ ISS006-E-23743 โดย NASA JSC และย่อหน้าแรก เทียบ [Britannica](https://www.britannica.com/topic/Panama-Canal) ย่อหน้าว่าด้วยทิศจากโกลอนไปบัลบัว | 40 กม. เป็นองค์ประกอบระยะตามแกนตะวันออกเท่านั้น ผังไม่มีมาตราส่วน ห้ามใช้เดินเรือ |

## ลองอ่านเรื่องเล่าจากแผนที่

1. เปิด `#daily` แล้วกด **อ่านเรื่องประวัติศาสตร์** ลองอ่านเรื่องเรือเอนดูแรนซ์ กัปตันคุก ทางน้ำบนเกาะมาเดรา หรือพรมแดนกลางทะเลระหว่างสองเกาะ
2. เลือก **ภูเขาน้ำแข็ง** เปิดเรื่องแปซิฟิกใต้ที่ `#daily/ice/b22f` แล้วกด **แปซิฟิกอยู่กลางแผนที่** จุดวันที่ 26 มีนาคมกับ 10 เมษายนจะมาอยู่ใกล้กัน พิกัดเดิมทั้งสองจุดยังบอกไม่ได้ว่าระหว่างนั้นน้ำแข็งลอยผ่านที่ใดบ้าง
3. กด **กลับไปที่รายการ** เลือก **ป่าไม้** เปิดเรื่องมาเดราที่ `#daily/forest/prt` ลองเทียบปี 2024 และ 2012 กับปี 2000 ตัวเลขเปรียบเทียบเป็นของโปรตุเกสทั้งประเทศ จึงยังใช้ระบุความเปลี่ยนแปลงบนเกาะไม่ได้
4. เปิด **แหล่งข้อมูลและวิธีตรวจสอบ** เพื่อดูรหัส ตาราง คำถามเดิม และลิงก์ต้นทาง ข้อมูลต้นทางอาจเปลี่ยนหลังวันคัดเรื่อง

![เรื่องประวัติศาสตร์บนคอมพิวเตอร์](screenshots/daily-1440.jpg)

![การ์ดเรื่องรอบแอนตาร์กติกา](screenshots/daily-cards-390.jpg) ![เรือเอนดูแรนซ์กับทะเลเวดเดลล์](screenshots/daily-390.jpg)

## หลักฐานประกอบเรื่องเล่า

ตรวจหน้าต้นทางภาษาอังกฤษวันที่ 2026-12-13 เก็บลิงก์รายเรื่องไว้ใน `src/dailyStories.ts` ข้อมูลแผนที่และตัวเลขเดิมยังแยกไว้ใน `src/daily.ts` ทุกเรื่องรอการตรวจอิสระก่อนนำไปใช้ภายนอก

- [ศูนย์น้ำแข็งแห่งชาติสหรัฐฯ](https://usicecenter.gov/Resources/AntarcticIcebergs) หัวข้อ Naming Convention อธิบายตัวอักษรแรกตามเขตที่พบ ลำดับในเขตนั้น และตัวอักษรท้ายสำหรับชิ้นที่แยกออกมา
- [แช็กเคิลตัน](https://www.britannica.com/biography/Ernest-Henry-Shackleton) ช่วงการเดินทางด้วยเรือเอนดูแรนซ์ และ[ทะเลเวดเดลล์](https://www.britannica.com/place/Weddell-Sea) ให้บริบทของสถานที่ จุดบนแผนที่เป็นตำแหน่งภูเขาน้ำแข็งปี 2024 เส้นทางของเรืออยู่นอกขอบเขตข้อมูลนี้
- [Schmidt Ocean Institute](https://schmidtocean.org/thriving-antarctic-ecosystems-found-in-wake-of-recently-detached-iceberg/) ข่าววันที่ 20 มี.ค. 2025 ระบุวันที่น้ำแข็งแยกตัว ขนาด วันที่ทีมไปถึง และสิ่งมีชีวิตที่พบ กลไกส่งอาหารยังเป็นคำถาม
- [NASA](https://science.nasa.gov/earth/earth-observatory/savage-south-georgia-144476/) ยกบันทึกของคุก เทียบปีเดินทางกับ[ประวัติเกาะ](https://www.britannica.com/place/South-Georgia) ส่วนจุดเดือน ธ.ค. 2026 อยู่ห่างจาก[สถานีบนเกาะ](https://www.bas.ac.uk/polar-operations/sites-and-facilities/facility/king-edward-point/) ราว 494 กม. เมื่อคิดบนทรงกลม ยังสรุปไม่ได้ว่าก้อนนี้ไปถึงเกาะ
- เรื่องขอบแผนที่เชื่อมไปยังเรื่องเกาะไดโอมีดด้านบนผ่านคำถามเรื่องเส้นแบ่งบนแผนที่ เส้นแบ่งวันจริงมีช่วงที่เบี่ยงจากเส้น 180 องศา
- คำบรรยายพื้นที่ของ UNESCO ครอบคลุม[ป่าชายแดนเวียดนาม–ลาว](https://whc.unesco.org/en/list/951/) [ป่าฝนมาดากัสการ์](https://whc.unesco.org/en/list/1257/) [ป่าและทางน้ำบนมาเดรา](https://whc.unesco.org/en/list/934/) และ[การผลิตน้ำมันอาร์แกนในโมร็อกโก](https://www.unesco.org/en/mab/arganeraie) แยกตัวอย่างท้องถิ่นออกจากสถิติระดับประเทศทุกครั้ง

## ขอบเขตข้อมูล

- แผนที่ใช้ Natural Earth และตำแหน่งโดยประมาณจาก NASA EONET / NATICE วันตาม UTC แสดงจุดสังเกตเท่านั้น ระยะทางเป็นค่าประมาณบนทรงกลม ผลรวมของ A84 ใช้ 33 ช่วงที่ปัดระยะแยกกัน ห้ามใช้เพื่อการเดินเรือ
- สัดส่วนป่าต่อพื้นที่ดินจาก FAOSTAT ผ่าน World Bank WDI ตัวชี้วัด `AG.LND.FRST.ZS` รุ่น 2026-11-11 ตาม [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) คัดสามปี ปัดเป็นทศนิยมสองตำแหน่งก่อนหาผลต่าง ยังสรุปชนิดป่าหรือตำแหน่งจากตัวเลขนี้ไม่ได้ ภาพหน้าปกเป็นภาพประกอบที่วาดสำหรับเว็บ
- เนื้อหาอ่านอย่างเดียว แยกจากการค้นหาและสุ่มในคลังเดิม ไม่มีการให้คะแนน บันทึกลงสมุด ปรับคำแนะนำ ส่งเข้า Planner หรือเผยแพร่
- แอปหลักยังโหลดสมุดตามปกติเมื่อเปิดหรือกลับเข้าแท็บ หน้าอ่านไม่ได้ใช้เนื้อหาสมุดหรือเพิ่มคำขอ API ข้อมูลการเลือกหน้าอาจอยู่ในประวัติเบราว์เซอร์ การเปิดแหล่งอ้างอิงด้วยตนเองจะไปยังเว็บภายนอกในแท็บใหม่โดยไม่ส่ง referrer

## Verification and recovery

The [photo series](../src/orbit.ts) uses eight local JPEGs from NASA. The app holds the current guess and controls only in React while its question is open. [Tests](../tests/orbit.test.mjs) check the five routes, links and winter clock offsets. The [curated data](../src/daily.ts) ships in a lazy chunk with no live feed access. Its [parity tests](../tests/daily.test.mjs) compare source URLs, observations, questions and checks against the frozen report. Run `npm test` and `npm run check:worker`. Run `python tests/daily.py` against the isolated local Worker on port 8790 with the build and local migrations in place. Chromium checks four widths, both map centers, percentage points, deep links, navigation and CSP. Tests substitute an empty notebook and block all external requests.

No new subscription, scheduler, AI, schema or binding. Loading the page uses existing Workers and asset allowances. The [manual trial](M11-PUBLIC.md) stays in development. Running or rolling it back cannot change the page. For corrections, review a new snapshot and its evidence before release. To withdraw this reader, restore the previous approved Worker and assets together and recheck anonymous Access redirects. No database rollback is needed.
