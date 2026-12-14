# M20.1 · Two-model research and writing pilot

**Scope on 14 December 2026.** This is a development rehearsal with synthetic replies. There is no model-quality result yet. A separate one-time cost decision is needed before sending anything to a model. Nothing in this release changes the live reader, morning task, editorial approvals or production model.

## The question

Can [GPT‑6.2 Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol/) produce stories that are as enjoyable and accurate as [GPT‑6.3 Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra/) with less total expense and comparable human revision time? Astra completed all three [M12.4 drafts](M12-THREE-STORIES.md), but some claims needed corrections or removal. Sol costs one quarter as much per standard input or output token. Actual search volume, reasoning length and editing time may differ. M11 evaluated proposed questions and cannot settle this writing decision. Keep GPT‑OSS out of this comparison because the prior Cloudflare test used supplied facts and a different tool setup. That remains a separate low-cost option for topic screening.

## Price check

[OpenAI standard pricing](https://developers.openai.com/api/docs/pricing/) and [web search limits](https://developers.openai.com/api/docs/guides/tools-web-search/) checked 14 December 2026. USD before tax. Token rates are per million. Hosted searches cost USD 0.01 each plus returned input tokens. The estimate prices every action including page opens as a search at the high end.

| Three full stories per method | Input | Output | M12.4 volume, searches only | Same volume, all actions | Planning allowance |
| --- | ---: | ---: | ---: | ---: | ---: |
| Astra High | 8 | 40 | 1.595248 | 1.625248 | 6.384 |
| Sol High | 2 | 10 | 0.503812 | 0.533812 | 1.776 |
| Both | | | 2.099060 | 2.159060 | 8.160 |

The reference uses 134,696 input and 9,442 output tokens, 14 searches and 17 total actions **per model**. Those measurements came from Astra on different stories. Each request reserves 139,264 input tokens (131,072 plus 8,192 for the brief and overhead), at the higher 30-minute write rates of USD 10 or 2.50, 16,384 output tokens including reasoning, and eight actions. There is no request for extended caching. Six requests allow at most 48 web actions. Proposed budget USD 8.20. These estimates are neither a quote nor a provider-enforced cap. Context windows do not guarantee a total billed input limit. Actual charges can include a failed attempt. The runner can stop subsequent submissions only.

## Run boundaries

- `node scripts/evaluation/pilot.mjs` prints the plan in millionths of a dollar without calling a provider. The code has no transport. The plan digest is `d153971078044e9f8711d64392d4a41b703b12acfd35e5c05c378b9d51946c9b`. Recheck prices and the plan before any live use. A changed brief or settings requires review.
- Use the three [M20.0 questions](../config/m20-cases.json) and alternate which model goes first. Send only the question and the same Thai instructions, at High effort, standard tier, store disabled, built-in web search only, no conversation state. Publication cutoff is 14 December 2026. Reviewers keep their checks separate. Actual retrieved pages may differ. Record the returned model ID because the public aliases are not immutable snapshots.
- The inherited M12 brief asks for an opening scene, four chapters, first-use English proper names in parentheses and inline citations. It allows HOLD for insufficient evidence. Never include prior stories, evaluator notes, credentials or private profile data in the prompt.
- Only a separately authorized caller can supply the transport. Use a single private parent directory outside Git and the web server. Reserve it once. Stop on cancellation, uncertain transport, wrong tier, unknown usage, unexpected tools, incomplete result or limits exceeded. No retries or replacement samples. Keep any partial usage and unfinished markers for manual reconciliation. Do not price missing usage as zero.
- Model text, URLs and citation metadata stay untrusted in quarantine. A returned draft has not passed factual review. Never execute web content or serve raw outputs. Keep the mapping, ledger and raw data out of the reading copy. Review citations, independence, dates, units and important uncertainties before reuse.

## Review without a scoring chore

Let the reader choose A, B, either or neither privately. Hide method labels, token totals and prices. Never infer a score from a click. Only the founder can volunteer an interest score. Judge the original prose before edits. Then record the minutes required for verification and revision separately from API cost. Review both brand fits against the same story. Mark either one as unknown if it cannot be judged.

Use the [existing rubric](M20-READINESS.md) plus `readability` from 0 to 5. A zero means repeated confusion, three means clear with some rereading, five means a natural Thai narrative with clear transitions, memorable details and no unexplained jargon. Safety and evidence take precedence. A fabricated source or false verification blocks use. Missing judgments remain null.

Once the complete batch has been reviewed, `node scripts/evaluation/review.mjs < private-packet.json` accepts a plan digest, the ordered private ledger and ratings keyed by randomized slot (for example `clock-A`). It joins the ratings to each model, uses all-action cost estimates, and reports paired medians and missing observations. Inspect both original drafts and corrections. Do not declare a general winner from this pilot or change production automatically. Run `node --test tests/m20-pilot.test.mjs tests/model-evaluation.test.mjs` for the isolated rehearsal.
