# M11 · ค้นประเด็นใหม่จากข้อมูลสาธารณะ

คำถามชุดแรกเก็บตามต้นฉบับ สำหรับรอบถัดไป รหัสก้อนน้ำแข็งอยู่ที่ข้อมูลอ้างอิงแทนชื่อเรื่อง ส่วน[การคัดเบาะแสและตั้งคำถาม](M11-INQUIRY.md) ทดลองแยกกับบันทึกสาธารณะในพื้นที่พัฒนา

[เปิดอ่านคำถามรอบแรกทั้งแปดเรื่อง](M11-PUBLIC-EXAMPLE.md) · [เทียบกับรอบคลังเดิม](M11-TRIAL.md)

**13 ธันวาคม 2026** ทดสอบในพื้นที่พัฒนาเพียงรอบเดียวด้วยคำสั่งของคน ตรวจพบชุดตำแหน่งภูเขาน้ำแข็งที่ใช้ได้ 22 ชุด และข้อมูลพื้นที่ป่าครบสามปีใน 20 ประเทศที่กำหนด ได้คำถามใหม่ 4 เรื่องต่อมุมมอง ทุกเรื่องรอตรวจ คำสั่งนี้ไม่ส่งข้อมูลเข้าเว็บ สมุดส่วนตัว หรือ Planner

[Daily Discovery](M11-DAILY.md) นำสำเนาคำถามรอบแรกไปแสดงแยกต่างหาก การสั่งค้นเพิ่มจะไม่เปลี่ยนหน้าอ่าน

ตัวอย่างที่ชวนตามต่อคือภูเขาน้ำแข็ง B22F ตำแหน่งสองวันอยู่คนละด้านของเส้นลองจิจูด 180° บนแผนที่แบบตัดขอบที่เส้นนี้ จุดอาจดูไกลกันมาก แต่ระยะสั้นระหว่างสองจุดบนทรงกลมอยู่ที่ประมาณ 60 กม. ข้อมูลนี้ยังบอกเส้นทางจริงระหว่างสองวันไม่ได้

อีกตัวอย่างคือโปรตุเกส สัดส่วนป่าในปี 2000 กับ 2024 ใกล้กันมาก แต่ปี 2012 มีค่าต่ำกว่าทั้งคู่ จึงควรตรวจว่าตัวเลขปีใดมาจากการสำรวจจริงและปีใดมาจากการประมาณค่า

## วิธีอ่านผล

- ชุดเดิมมีคำถามที่จัดอันดับแล้ว 20 เรื่อง ใช้ครบใน 10 วันจำลอง ชุดใหม่แยกไว้ให้คนอ่านและคัดก่อน ยังไม่มีสิทธิ์เติมวันที่ 11–14 อัตโนมัติ
- ยืนยันได้เพียงว่าชื่อคำถามทั้งแปดไม่ซ้ำกับชื่อในคลังสาธิต 23 เรื่องตามกติกาเทียบข้อความ การเปลี่ยนคำหรือสถานที่อาจซ่อนประเด็นซ้ำได้ ยังไม่ได้วัดว่าพรุ่งนี้จะพบอะไรใหม่
- เริ่มตรวจจากรหัสรายการ วันที่ และตัวเลขที่แนบไว้ในแต่ละคำถาม หาแหล่งอิสระมาทวนข้อเท็จจริง ตรวจความคลาดเคลื่อน วิธีเก็บข้อมูล สิทธิ์ และข้อโต้แย้งตาม[ขั้นตอนการวิจัย](RESEARCH-PROTOCOL.md) ก่อนใช้ต่อ งานวิทยาศาสตร์ยังต้องผ่านการตรวจของผู้เชี่ยวชาญตามนโยบาย
- ถ้าต้องการประเมินคุณค่า ให้แยกการอ่านชุดทดสอบนี้จากการกลับมาใช้เอง จดเป็นการส่วนตัวว่าเรื่องไหนเปิดคำถามที่ต่างจากเดิมและควรตรวจหลักฐานใดต่อ

## Data sources and limits

Reviewed on 2026-12-13. Both are public HTTPS reads without an account or paid key. The two feeds describe different subjects. They do not corroborate each other.

| Source | Use in this trial | Limits |
| --- | --- | --- |
| [NASA EONET v3](https://eonet.gsfc.nasa.gov/docs/v3) · seaLakeIce · NATICE | Up to 30 event records. Accept only named icebergs with at least two dated point observations. Preserve NASA identifiers, selected dates and approximate coordinates. | [NASA disclaimer](https://eonet.gsfc.nasa.gov/what-is-eonet) limits interpretation to visualization and general information. Extents are approximate. No navigation, current location, trip feasibility, image reuse or claim of endorsement. NATICE is an upstream source, not independent confirmation of EONET. |
| [FAOSTAT via World Bank WDI](https://data.worldbank.org/indicator/AG.LND.FRST.ZS) · AG.LND.FRST.ZS | [World Bank Indicators API](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation), 20 fixed countries, 2000–2024. Extract 2000, 2012 and 2024 for comparison. State the dataset update date, country and indicator. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected, compared and rounded values. A national percentage does not identify tree cover at a site or distinguish natural and planted forests. Recheck each series against its methodology. |

The [selection rules](../scripts/discovery/questions.mjs) compare candidates within each angle. In the order below, take the strongest eligible candidate whose subject has not been picked this round. Resolve equal values by ID. Curiosity and Experience are editorial views. Neither confers a ranking or evidence status.

| Angle | Signal, strongest first |
| --- | --- |
| Map seam | Largest absolute raw longitude difference over 180° between consecutive points separated by at least 10 km after rounding. |
| Forest gain | Largest increase of at least two percentage points from 2000 to 2024. |
| Missing interval | Longest gap of at least 28 full days between adjacent records at least 10 km apart after rounding. |
| Forest loss | Largest decline of at least two percentage points from 2000 to 2024. |
| Path shape | Largest ratio above 1.5 between summed segment lengths and endpoint separation. Require four or more segments and endpoints at least 100 km apart. |
| Change of direction | Opposing changes on either side of 2012. Maximize the smaller absolute change, at least 0.25 percentage points. |
| Latitude | Widest observed latitude range of at least three degrees. |
| Similar endpoints | Smallest absolute change within 0.5 percentage points between 2000 and 2024. |

Distances use the [M19 spherical calculation](../src/comparison.ts) rounded to tens of kilometres for each pair. Summing rounded segments compounds rounding error. Sparse points cannot establish how far the iceberg travelled. Percentages are compared before rendering to two decimal places. These cutoffs serve exploration only.

Suppress normalized catalog titles and previously proposed titles, event IDs, iceberg labels and country codes from active batches. Do this after selection so an unchanged response cannot keep yielding weaker alternatives. A country may be held even when the indicator changes. The system does not decide semantic novelty. The static sample records selected measurements at retrieval. Public APIs can change, and the command does not archive the entire upstream response.

## Run and control in Codex Cloud

Use Node 24. Only the explicit `fetch` action makes public requests. Review the local status before requesting a new batch. Reading the sample and running the tests are offline alternatives.

```sh
npm run --silent trial:public -- status
npm run --silent trial:public -- fetch
npm run --silent trial:public -- show
npm run --silent trial:public -- show 1
node --test tests/public-discovery.test.mjs
```

- **Stop.** Use `npm run --silent trial:discovery -- stop`. The shared switch is checked before reservation, between requests and before committing. An in-flight read can finish. Resume explicitly with `npm run --silent trial:discovery -- resume`.
- **Budget.** Zero baht for external service fees. Reserve both requests atomically before starting, at most two per UTC day and twelve per UTC month per local ledger. No retries or paid fallback. A failed or interrupted run consumes its reservation. These limits govern this command in this workspace. They do not meter independent endpoint checks, other machines or a deleted ledger. Reassess terms and obtain approval before any paid step.
- **Network.** [Two fixed URLs](../scripts/discovery/sources.mjs) only. No arbitrary URL, credential, request body, user preference or redirect. Standard network metadata such as IP address and request times may be logged by hosts or the environment proxy. Twelve seconds and 512 KiB of decoded body per request. Strict UTF-8 JSON only. EONET sometimes sends JSON labeled as RSS. Only the pinned EONET feed may use that label. XML is never interpreted. No fetched descriptions, links, markup or instructions are executed or forwarded.
- **Recovery.** The [local ledger](../scripts/discovery/public-trial.mjs) shares the ignored M11 SQLite file with the manual simulation and uses distinct tables. Only a completed batch becomes visible. A failed run preserves the last good batch and its date. A successful run with no new leads records an empty batch. Read any earlier active batch by number. A checksum detects accidental edits, with no claim of tamper-proof storage. To retire the latest public batch, use `npm run --silent trial:public -- rollback N` with its numeric ID. Earlier results stay active. Retirement preserves the stored record and does not refund requests.
- **Release.** This command has no deployed endpoint, scheduler, AI call, production database access or publishing path. No provider account, subscription or package has been added. Review data handling, quality, rights, retention, provider terms and spend controls again before considering a live integration.
