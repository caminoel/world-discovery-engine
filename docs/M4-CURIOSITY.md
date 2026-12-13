# M4 · Curiosity Engine

Open **Curiosity Engine** from the sidebar or the Discover → Curiosity shortcut. On smaller screens expand **ปรับน้ำหนักคะแนน** to see the sliders. These are ten manually prepared research questions drawn from the [benchmark](../config/benchmark.json). The full library contains 16 leads. The original Madagascar language question and Tambora eruption question keep their notebook IDs. The eight additions have new IDs. Seven use illustrative icons where no suitable attributed photo exists.

## Founder review

[Desktop preview](screenshots/curiosity-1440.jpg) · [Mobile preview](screenshots/curiosity-390.jpg). Both captures use synthetic local data.

1. Open **ทำไมได้คะแนนนี้** under Madagascar. The five creative marks are 5/5. Evidence is 0/5, yielding 90/100. Read the reasons and next check, then open the question and follow a related lead. Returning restores the active ranking.
2. Set **การเชื่อมโยง** to 100%. The first result becomes the Suez question. Several questions now tie at 100. Their IDs determine order. Each remains research-only, including when the reliability weight is zero. A current credibility flag from the notebook is an additional warning.
3. Choose **บันทึกรอบนี้**, then **ค่าเริ่มต้น**. Reload, open **รอบที่บันทึก** and select the saved timestamp. Compare the arrows to the default order. Moving a slider creates an unsaved preview. Saving creates a separate immutable record. Delete an unwanted run with the trash button and confirm. A run contains no notebook choices. Deleting a run leaves bookmarks and feedback untouched.

## Reproducible baseline

The [manual rubric](../src/ranker.ts) records five editorial estimates per question and zero source reliability until reviewed support exists. These estimates are illustrative. No founder interest, factual accuracy or external verification is inferred. No AI provider, new subscription or paid data source is used.

The weights in [scoring v1](../config/discovery-scoring.json) apply in the order curiosity, connection, surprise, education, visuals, reliability. Multiply each mark by its weight and divide the sum by five. Missing ratings remain unscored. Distribute remaining whole percentages proportionally with largest remainders, using default proportions when moving down from 100%. Break score ties by stable discovery ID. Check repeated IDs and normalized titles in seed order, keeping the first occurrence. Normalization uses Unicode NFKC, lowercase and removal of spaces and punctuation. It cannot identify paraphrases.

| Rank | Seed | ID | Marks | Score |
| --- | --- | --- | --- | --- |
| 1 | Madagascar | language | 5 5 5 5 5 0 | 90 |
| 2 | Wallace Line | species | 5 4 5 5 5 0 | 85 |
| 3 | Tambora | eruption | 5 5 4 5 4 0 | 84 |
| 4 | Samarkand | motif | 5 4 5 4 5 0 | 82 |
| 5 | Suez Canal | detour | 4 5 4 5 4 0 | 80 |
| 6 | Patagonia | seasons | 4 4 5 5 4 0 | 78 |
| 7 | Potosí | silver | 4 5 5 4 3 0 | 77 |
| 8 | Aral Sea | shore | 4 4 3 5 5 0 | 75 |
| 9 | Singapore | ports | 4 5 3 5 3 0 | 74 |
| 10 | Andes | passes | 4 3 4 4 5 0 | 70 |

Coverage is 10/10, with zero repeated titles and zero eligible results. The gate always fails closed for this unverified corpus. Ranking cannot approve, publish or export. Personal feedback does not train or automatically alter the ranking.

## Storage and release

Only an explicit save sends weights. The authenticated Worker validates exactly six integer percentages totaling 100, rebuilds the run and stores the dated inputs, configuration versions, checks, marks, reasons, scores and blocks in the existing D1. The subject comes from the verified Access assertion. The API accepts no arbitrary text or client-supplied scores. History loads five snapshots at a time. Runs remain until explicitly deleted. Recovery copies can persist up to 30 days under the existing plan. Slider changes are calculated in the browser without D1 traffic. Saved runs use the existing shared storage and request allowances.

Use the [M3 release and recovery guide](M3-NOTEBOOK.md). Check a Time Travel bookmark before applying only the additive migration `0002_curiosity.sql`. Leave notebook_events intact. Verify Access on both APIs and the asset bundle. Roll back the Worker to the private M3 version if needed, keeping both tables intact. The local recovery script exercises the M3 upgrade with synthetic data. The browser walkthrough includes saved round trips, deletion and earlier navigation.
