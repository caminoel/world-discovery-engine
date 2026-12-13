# M12.6 · One private reading copy

Run `npm run build` and `python3 -B scripts/checkpoint/preview.py` in the development workspace. Open `/deep/edition.html` on port 8794 and choose **สร้างฉบับอ่าน**. The preview runs a fixed Node command with restricted file access and no network permission. The button accepts no user input. Overlapping builds or a failed check can return 503. The Worker has no such endpoint.

The example uses three M11 public topics with editorial questions and ratings. It assembles the same Dejima story on each visit. The illustration is an original impression of a harbour. It does not reconstruct the island. The five document links are available after the chapters. The optional selection explanation comes last. The draft still needs independent review.

## Checks

- Retrieve the topics locally and recompute scores from the six M11 relevance weights. Break ties by input order. Require a winner with at least 70 points and at least 3 out of 5 for both relevance and significance. Reject duplicate IDs, normalized titles and supplied history matches. This cannot catch every paraphrase.
- Match source URLs to the supplied trace without fetching model-provided links. The example uses a list of public source documents. A provider trial would instead use the returned web tool trace. Require four different cited documents across at least three hostnames. A URL match alone cannot prove the claim or establish independent sources.
- Reuse the [M12.5 checks](M12-READING-FLOW.md) and bind the draft, evidence and ranking to a review digest. Compare the narrative, qualifications, dates, units, names and source locators with the documents before accepting a private proof. The digest detects changes. It does not authenticate a reviewer or grant publishing rights.
- Keep `ready` false. There is no scheduler, account access, notebook write, upload or automatic publication.

## Offline commands

Run `npm run --silent story:edition` to see the proposed request fingerprint and reserve. Add `-- demo` for the pinned public HTML. The separate `-- check` and `-- proof` modes read private JSON on stdin containing `packet` (ideas, chosen, brief and draft), `trace` (URL strings) and optionally `history` (IDs or questions). Check returns a digest and diagnostics. Proof requires an editor to supply the matching `reviewedKey` after review. Keep all private input, outputs and review records outside Git and public directories.

## Proposed isolated trial

A separate trusted runner would need specific approval for one OpenAI Responses request with GPT-6.3 Astra High, up to eight web actions, and no retry. Only the public Thai brief, scoring instructions and example schema go into the request. Exclude previous stories, private history and credentials from the prompt. The provider supplies three ideas and writes only the selected story. Results can be held even when billable.

The proposed USD 2.15 before-tax allowance includes a USD 2.128 planning reserve for 139,264 input tokens at a conservative USD 10 per million, 16,384 output at USD 40 per million, and eight actions at USD 0.01 each. Usage estimates use USD 8 per million input. Recheck [pricing](https://openai.com/api/pricing/) before use. The reserve is an estimate, not a provider spending cap. Use a single private attempt directory per approval. Creation is exclusive and precedes transport. Never replace it or retry after a timeout. The code cannot enforce this across different parent directories. Mock tests exercise this path without any API key.
