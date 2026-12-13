# M12.2 · เกาะที่ใหญ่เกือบเท่าทวีปบนแผนที่

เปิด `/deep/#atlas` แล้วลองทาบกรีนแลนด์ (Greenland) กับแอฟริกา (Africa) ในใจ ระหว่างทางสลับภาพ **แบบเดินเรือ** กับ **เทียบพื้นที่** แล้วลอง **นับเป็นเกาะ** คำตอบย่อและที่มาเปิดดูได้ตามต้องการ ชื่อภาษาอังกฤษในวงเล็บเลือกคัดลอกไปค้นต่อได้ ไม่มีการส่งคำค้นหรืออ่านคลิปบอร์ด

## How the draft was prepared

The [story and eight source links](../scripts/deep/atlas.mjs) are editorial work. No live inference was used. Public reference pages were consulted on 13 December 2026. Source numbering is local to the story.

- The [extractor](../scripts/research/fieldwork.mjs) uses short, manually selected factual fragments from documents 1–5 and 8. It reads two areas with explicit units, two years independently and one glacier name. Three statements about direction have hand-coded interpretations bound to their wording. Document 6 explains the equal-area view. Document 7 provides its geography. Neither is counted as independent confirmation of the area estimates.
- Nordic Co-operation gives 2,166,086 km² for Greenland. Britannica gives about 30,365,000 km² for Africa. The quotient is about 14.02. Definitions and inclusion of islands and water can vary, so compare rounded areas. A stack of paper represents area at the same paper weight per unit area. It does not predict how many actual island outlines fit in the continent.
- The [M12.1 comparison](M12-RESEARCH.md) uses separate expected values and reports conflicts, scope differences and gaps. The preview at `/deep/check.html#atlas` is for editorial work. Four demonstration cases now have 17 sampled questions and 36 evidence links. This is partial coverage. The figures have single sources and the scientific case still needs independent and expert review. No case passes the publication gate.
- The [projection](../scripts/deep/projection.mjs) uses spherical Mercator and Lambert azimuthal equal-area formulas. Each pair shares a radius. Recentring separates silhouettes for comparison. The Lambert view centres each landmass separately. Chart bars use the rounded documentary ratio. These are modern illustrative outlines with minor islands omitted. Never measure distances or navigate with them.

## Provenance

- [Ilulissat Icefjord](https://commons.wikimedia.org/wiki/File:Ilulissat_Icefjord.jpg) by Quintin Soloviev, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Commons thumbnail with responsive display cropping.
- [Mercator 1569 composite](https://commons.wikimedia.org/wiki/File:Mercator_1569_composite.jpg) by Gerardus Mercator, assembled from the French national library copy. [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/). Commons thumbnail.
- [Natural Earth geography regions](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-physical-labels/) 1:10m, version 5.0.0, [public domain](https://www.naturalearthdata.com/about/terms-of-use/). To regenerate the checked-in simplified rings with the existing GDAL Python bindings, run `python3 scripts/research/coasts.py path/to/ne_10m_geography_regions_polys.zip`. The converter checks the archive digest and region identifiers. No runtime requests for assets or maps.

## Rehearsal and proposed cost

Use Node 24. Run `npm run trial:research` to compare sources and `npm run trial:fieldwork` to estimate the fixed proposal offline. The commands have no network or write permission. Verify with `npm test`, `python -B tests/deep.py` and `python -B tests/research-workflow.py`. Stop with Ctrl+C. Restart the previous preview to roll back.

[One proposed request](../scripts/research/rehearsal.mjs) would use OpenAI Responses with GPT-6.3 Astra High and standard processing to extract values and write three paragraphs from public, paraphrased notes. No article body, founder data, tools, search, retries or application storage. The request sets `store:false`. Provider processing and retention policies would still apply. No credentials or transport are included in this change.

[Standard pricing](https://developers.openai.com/api/docs/pricing/) checked 13 December 2026, USD per million tokens. Input $8, output $40. Budget 8,192 tokens each including reasoning in output, with input guarded by UTF-8 byte count plus a 1,024 allowance. At those allowances the standard estimate is $0.393216. Reserving $20 per million for input as a precaution gives $0.49152. Proposed budget $0.50 before tax. This is an estimate, not a provider-enforced cap. Recheck pricing, request fingerprint and approval before any live experiment.

The synthetic test exercises the output screen for values, numbers, attribution and bilingual names. A plausible but misleading explanation can still pass. Hold even passing drafts for review of meaning, source independence, rights, tone and scientific accuracy. Never publish, retry or spend automatically.
