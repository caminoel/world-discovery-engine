# M12.4 · Three full-length stories

## Purpose and limits

Test whether the [M12.3](M12-WEB-RESEARCH.md) method works beyond the atlas question. The editor chose three new public questions. The model selected the sources, narrative and initial wording independently for each one. No prior article, source list, account data or notebook context was supplied. Subject choice and reader enjoyment are separate from research quality. This small sample does not qualify a provider for unattended use.

## Run and cost

The founder authorized one batch with a planning budget of USD 6.40 before tax. [The series plan](../scripts/research/three-stories.mjs) pins the three prompts, uses the M12.3 settings and reserves the batch before the first request. Each standard GPT-6.3 Astra High request permits up to eight web actions and 16,384 output tokens. The total planning reserve is USD 6.384. There is no provider-enforced limit at that amount. An interrupted request ends the run. The approval is consumed.

[OpenAI rates](https://developers.openai.com/api/docs/pricing/) checked 13 December 2026. Estimates use USD 8 per million input tokens and USD 40 per million output tokens. The first estimate adds USD 0.01 per search. The second prices every web action as a search. These are estimates before tax. Billing may differ.

| Subject | Input | Output | Searches / actions | USD by searches | USD by all actions |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mekong crossing | 55,100 | 3,292 | 7 / 8 | 0.642480 | 0.652480 |
| Boston ice trade | 41,513 | 3,138 | 3 / 5 | 0.487624 | 0.507624 |
| Sahara and Amazon | 38,083 | 3,012 | 4 / 4 | 0.465144 | 0.465144 |
| Total | 134,696 | 9,442 | 14 / 17 | 1.595248 | 1.625248 |

Three submissions, three complete four-part drafts, zero retries. Mean estimated model cost was USD 0.53–0.54 per draft. Editorial verification, design and independent review are separate costs in time. The private trial used no additional paid service.

## Reading and editorial findings

| Story | Original citation markers / distinct URLs | Sources in reading copy | Main intervention |
| --- | ---: | ---: | --- |
| Crossing | 13 / 10 | 6 | Most revision. Retained the 1875 law and a 1962 dispatch. Reworked the history around accessible sources. Dropped unverifiable cargo figures and claims of a single origin for traffic rules. |
| Ice | 18 / 9 | 7 | Kept the contemporary loading and storage estimates in their original units. Dropped the first voyage profit claim and an unsupported comparison of freight rates. |
| Dust | 15 / 10 | 8 | Corrected the study's wet season to January–April. Distinguished phosphorus estimates from plant growth and removed unsupported ratios. |

Inaccessible citations are a reproducibility problem. A count of sources does not establish independence. The ice story kept its narrative with the least intervention. Cross-border history needed the most rewriting. The dust story still needs scientific review, particularly for the scope of the field experiment and the limits of extrapolation. All three remain drafts. Reader preference is still unknown.

## Private preview and verification

The static collection starts at `/deep/series.html`. Each story has a table of contents, compact inline citations, an optional editorial note and another story to follow. The original SVG covers are illustrations. [compileSeries](../scripts/research/series-proof.mjs) accepts an editor-prepared packet per story with the story ID, candidate, reviewed digest, checked destinations and note. Serve the four returned HTML pages with the three SVG covers, series.css and the existing M12.3 reader assets. The preview allows no automatic external requests. No private output, raw responses, transport, keys or review material are included in Git. Restart the previous preview to remove the series.

Run `npm test` offline. Synthetic packets test the reservation, limits, refusal, timeout, digest and reading links. Chromium checks on the private packet at 320, 390, 768 and 1440 pixels covered all four pages, chapter links, references, navigation, the earlier atlas and exclusion of private files. No publication, deployment, production data changes or scheduled inference.
