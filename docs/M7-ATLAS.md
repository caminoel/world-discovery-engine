# M7 · Interactive Atlas

## ทดลองในสามขั้นตอน

1. เปิด **Explore Earth** เลือกหมุดมาดากัสการ์หรือเลือกชื่อจากรายการใต้แผนที่ ลองกดกลุ่มตัวเลขเพื่อแยกสถานที่ที่อยู่ใกล้กัน
2. ลากเพื่อเลื่อน บีบหรือกางสองนิ้วเพื่อซูม หรือใช้ปุ่ม + และ − ลองปิดเส้นพิกัดและเปิดชั้นทะเลสาบ เมื่อซูมตั้งแต่ 1.6 เท่าจะเริ่มเห็นชื่อเมืองบางแห่ง หากใช้คีย์บอร์ดให้กด Tab จนถึงแผนที่ ใช้ลูกศรเลื่อนและกด Home เพื่อคืนมุมมองเริ่มต้น
3. กด **ดู 3 คำถาม** เปิดเรื่อง แล้วกด **ย้อนกลับ** แผนที่จะจำหมุด มุมมอง และชั้นข้อมูลของหน้านั้น เลือก **ทุกสถานที่** เพื่อกลับไปดูคำถามทั้งหมด

[ภาพจอคอมพิวเตอร์](screenshots/atlas-1440.jpg) · [ภาพมือถือ](screenshots/atlas-390.jpg) จากระบบจำลอง

## What the map means

Explore Earth links ten places to all 23 demonstration questions. A numbered circle groups nearby places in screen space. A location can represent an area or line. Select it to inspect the source record and the scope of that point. The equirectangular projection stretches high latitudes. Display precision of 0.01° does not imply measured accuracy. Zoom enlarges the same generalized shapes. Small islands and lakes may be absent, and shorelines can have changed. Use the map for orientation only. No geographic association verifies a claim or route.

| Catalog entries | Source and scope |
| --- | --- |
| Madagascar, Patagonia, Andes | Natural Earth Geographic Regions, a point within the feature |
| Potosí, Singapore, Samarkand | Natural Earth Populated Places, a city reference |
| Aral Sea | Natural Earth North Aral Sea polygon only |
| Wallace Line | Makassar Strait as an area to investigate. No biogeographic boundary is drawn |
| Suez Canal | A point on the named river layer segment, NE 1159113931 |
| Tambora | Smithsonian GVP volcano 264040, Coordinates field, 8.25°S 118°E |

## Provenance and rights

Reviewed 2026-12-13. [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) provides public domain data. Credits include Tom Patterson, Nathaniel Vaughn Kelso and contributors. Land at 1:50 million uses version 4.1.0. Layers at 1:10 million include lakes 5.0.0, geographic regions 5.0.0, marine polygons 5.1.0, rivers and lake centerlines 5.0.0 and populated places 5.1.2. [Manifest](../src/geography.json) includes source URLs, version numbers, feature IDs and reference coordinates. City labels retain rank, NE ID, name, longitude and latitude in [cities.json](../src/cities.json). Labels are selected for orientation and thinned to fit the viewport.

[Tambora](https://volcano.si.edu/volcano.cfm?vn=264040) uses only the numerical position from Smithsonian Institution, Global Volcanism Program under the [GVP terms](https://volcano.si.edu/gvp_termsofuse.cfm) and [CC0](https://creativecommons.org/publicdomain/zero/1.0/). No photographs, maps or reports from GVP are copied.

The checked-in SVG layers use WGS 84, longitude first, with the origin at 180°W 90°N. [The generator](../scripts/atlas.py) simplifies polygons at 0.035°, omits small lake components below 0.03 square degrees and rounds coordinates to hundredths. Representative points use PointOnSurface on the source geometry before simplification. To reproduce in Codex Cloud, download the six ZIP archives named in the manifest into an isolated directory, keeping the original filenames. Run `/usr/bin/python3 scripts/atlas.py /path/to/archives` with GDAL 3.10.3. Review changed versions, licenses, identifiers and coordinates before accepting new SHA-256 digests. GDAL is used only for rebuilding the assets.

## Privacy, tests and release

The Worker serves both SVG files behind the existing Access and owner checks. No map service, third-party request during exploration, geolocation permission, external SDK, database migration or subscription is needed. Opening an explicit source link contacts its publisher. Place selection, zoom, center and layer switches live in the current browser history entry. Query text and private evidence stay out of the atlas state. Tile requests are unnecessary. The two SVG requests still count against the shared Worker allowance.

Use `npm test`, `npm run check:worker`, `npm audit` and the [local fixture](M3-NOTEBOOK.md#rehearse-in-codex-cloud). Run `python tests/atlas.py`, `python tests/walkthrough.py` and `python tests/research.py`. Exercise touch, pointer and keyboard navigation. Check that a failed lake layer leaves the base intact and that a failed base hides the pins while preserving the list and cards. Both errors provide a retry.

For an authorized release verify the live Worker, binding and security settings against M6. Deploy the Worker and static assets together. Check anonymous access to both SVG files as well as the application and APIs. Verify a round trip with the owner. Roll back the Worker and matching assets to M6 if needed. No D1 restore is required. Terrain, satellite imagery and new map providers need later review.
