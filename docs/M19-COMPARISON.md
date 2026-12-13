# M19 · Geographic Knowledge Intelligence prototype

## ลองเทียบสองคำถาม

1. เปิด Explore Earth แล้วเลือก “เทียบพื้นที่และเวลา” โดยยังไม่เลือกหมุด หรือเปิด `#earth/compare/light/waterline` จากเว็บส่วนตัว กราฟเริ่มที่เดือนมิถุนายน ลองแตะเดือนธันวาคม แล้วสังเกตว่าหมุดใดมีกลางวันยาวกว่า
2. เลือก “ดูทั้งโลก” แล้วลองสลับ A กับ B ดูระยะระหว่างหมุดและดูว่าเส้นทางแนะนำจาก A ไป B ยังมีอยู่ไหม การจับคู่เองไม่เพิ่มเส้นลงใน Connections
3. ลอง `#earth/compare/eruption/harvest` คำถามทั้งสองใช้หมุดตัมโบราร่วมกัน แต่ถ้าจะตรวจราคาธัญพืช ต้องหาแหล่งเพาะปลูก ตลาด และปีที่จะเปรียบเทียบเพิ่ม
4. ใน Connections เลือกคำถามปลายทางแล้วกด “เทียบพื้นที่และเวลา” เปิดเรื่อง A หรือ B แล้วกด “ย้อนกลับ” เพื่อตรวจว่าเดือนและมุมมองยังอยู่ เลือกดูแหล่งที่มาของหมุดได้ใต้คำถามแต่ละข้อ

## Boundaries

This early experiment asks whether geography changes what the founder wants to check next. Choose two different questions from the 23 prompts. Selecting a place in the atlas starts with its first question and the curated comparison for that question. Entering from Connections uses the selected directed pair. Swapping or picking another question never creates an edge. A link back to the graph appears only for an existing suggestion in that direction. Inspect the last step there for evidence.

Each prompt has a proposed study area and a time comparison. Historical dates, weather, seasonal access, travel times, migration routes and specific observation sites remain unknown unless independently established. The calendar models daylight at the two catalog pins. The map is static. Moving the month leaves the geography and claim states unchanged.

## Inputs and limits

- The [atlas manifest](../src/geography.json) and [M7 provenance](M7-ATLAS.md) cover all ten pins, projections and layer rights. Regional pins are proxies. The Wallace Line example uses Makassar Strait. The Aral Sea example uses the northern water body. Common pins can represent different research areas. Overlapping markers group in world view. Zoom enlarges the same generalized geometry.
- [Calculations](../src/comparison.ts) use the haversine formula on a sphere with assumed radius 6,371 km. Round to the nearest ten km. This is a distance between reference points. It cannot establish a historical connection, route length or distance to a field site.
- NOAA Global Monitoring Division, [General Solar Position Calculations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF), pp. 1–2, accessed 2026-12-13. Use the fractional year and declination at noon on the fifteenth of each month of a 365-day year. At the standard sunrise zenith of 90.833°, twice the hour angle in degrees times four gives minutes between sunrise and sunset. Round each estimate to a minute. Terrain, clouds, elevation, historical changes and actual atmospheric conditions are outside this model. The estimate cannot predict when light reaches a summit. Scientific publication requires the existing independent review and expert checks.

## Privacy and verification

The fragment uses public catalog IDs. Month and map scale stay in the tab history. The comparison module loads on demand from the same private Worker. The existing notebook still loads as part of the app. Comparing makes no additional database request and asks for no device location. Only an explicit source link contacts a publisher. No dependency, migration, tracker, model, external map service or new subscription. Asset loads count against the shared Worker quota.

Run `npm test`, `npm run check:worker` and `npm audit`. Use the [isolated fixture](M3-NOTEBOOK.md#rehearse-in-codex-cloud) for `python tests/comparison.py`, `python tests/atlas.py`, `python tests/connections.py` and `python tests/walkthrough.py`. Check both entry points, invalid pairs, common and nearby pins, keyboard and touch, failure and retry of the two layers, and returning from a story. Verify Access redirects for the extra JavaScript and stylesheet as well as existing private paths. Roll back to the matching M17–M18 Worker and assets if necessary. No database rollback is needed.
