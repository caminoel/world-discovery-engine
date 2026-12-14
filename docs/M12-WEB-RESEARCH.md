# M12.3 · One independently researched reading draft

## Question and comparison

Why can Greenland look as large as Africa on a world map? Use the same Thai question as [M12.2](M12-FIELDWORK.md). Ask for an opening, four connected sections, an everyday observation, historical detail and proper names in English parentheses. Give the model no reference answers, URLs, article text, prior conversations, personal data or notebook access. Familiarity with the subject may still come from model training. Inspect the actual web trace separately from prose quality.

## One authorized experiment

The founder approved one standard OpenAI Responses request with GPT-6.3 Astra High and up to eight built-in web actions, estimated budget USD 2.15 before tax, no retry. [Request and response checks](../scripts/research/web-trial.mjs) use a fixed digest, require hosted web search and request its source list. No other tools. The request sets `store:false`. Provider processing and retention policies apply. The transport and key are outside the repository.

[OpenAI pricing](https://developers.openai.com/api/docs/pricing/) and [web search](https://developers.openai.com/api/docs/guides/tools-web-search/) checked 13 December 2026. At USD 8 per million input tokens, USD 40 per million output tokens and USD 0.01 per search, a 20,000 input and 4,000 output run with eight searches estimates to USD 0.40. Budget for 131,072 search context tokens plus 8,192 input allowance at a precautionary USD 10 per million, 16,384 output including reasoning, and eight actions billed as searches. That gives USD 2.128. The context allowance is a planning estimate. Cumulative billed usage can differ. There is no request-level spending cap. Retain default search return budget.

## Privacy and review

The local directory reservation precedes transport. Keep that directory on any error or uncertain result. Never replace it or repeat the submission under this approval. The private workspace stores a usage summary and, for an eligible response, quarantined prose, citation annotations and source addresses. No credentials, private results, raw reasoning or HTTP headers go into a PR. No model endpoint is reachable from the reader.

Treat all retrieved material as untrusted. Check the original pages, titles, relevance and key claims before making a proof. The [proof renderer](../scripts/research/web-proof.mjs) requires an editor-supplied digest and exact checked links. It escapes text and supplies visible inline citations, grouped sources and attribution. A digest ties a read-through to an exact candidate. Source counts and URL checks cannot establish accuracy or independence. Geography and history still require editorial review and scientific claims require expert review before publication.

The optional proof uses local M12.2 images and projection code. It stays separate from the default reader and Worker. Serve only the reviewed HTML and reader CSS and module under the development reader's existing restrictions. No external resource loads during reading. Restart the previous development preview to remove this draft. Run `node --test tests/web-research.test.mjs` for offline fixtures or `npm test` for the project. No paid request is part of either command.

## Completed run and reading proof

One request completed with four search actions, 37,700 input tokens and 3,328 output tokens. The estimate at the uncached standard rate is USD 0.47472 before tax. The invoice may differ. The one-time authorization is spent. There was no retry.

The response had 14 citation annotations pointing to 11 distinct URLs in the search trace. The trace also includes discovery results and URL variants. It cannot establish that every listed page was read. Nine cited URLs were accessible for inspection. Brandeis and USGS returned HTTP 403. The reading copy relies on accessible Esri documentation for those projection claims and adds references for the area of Africa and the equal-area projection.

A source described Africa as split roughly evenly across the equator. A spherical area check with the project's Natural Earth outlines put about two thirds north of the equator. The reading copy drops the claim. It also clarifies the paper measurement, updates the rounded area of Africa, avoids an uncertain attribution and qualifies the area comparison. The four chapters retain the model's structure. The interactive illustrations and revised links are editorial additions. Keep the original result, corrected text and review record private.

The proof at `/deep/field.html` links to the original at `/deep/#atlas`. A local browser check covered widths 320, 390, 768 and 1440, the Arctic inset, the projection controls, citations and navigation. The preview serves only the reading assets for this experiment. The result still needs independent review. One familiar question cannot establish how well the model researches unfamiliar topics.
