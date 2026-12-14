# M16–M19 review and M20 offline preparation

## Try the reader

- **สำรวจ → ลองเลือก 3 คำถามในแท็บนี้** opens `/explore#taste`. Manual selections and separate notebook consent expire with the tab session. M15 responses remain separate. No silent import of private history.
- **สำรวจ → มองสองเรื่องพร้อมกัน** opens `/#pair`. The default compares pumping water out of low land in the Netherlands with storing water for the Panama Canal. Choose two different titles, swap them, change the month or continue from the second title. The URL carries public IDs and the selected month. Reopening an old pair can include an additional archived issue through the existing signed-in paths request. Held titles are omitted.
- Try `/#pair/lead-language/lead-motif/7`. The comparison asks whether similar words or patterns could have alternative explanations. Open **ลองหาคำตอบจากอะไรได้บ้าง?** to inspect the proposed check. The evidence link opens the existing source case for the exact directed edge. It retrieves the assessment only on navigation. Review the opposing evidence, limits and version there. Reopen after correction or erasure. Selecting the reverse order does not reverse a claim. If neither direction exists, no evidence shortcut is offered.
- For the original 23 leads, the comparison reuses the authored study limits, disciplinary questions, independent checks and detailed map. For other stories, the source drawer exposes the recorded geographic reference and available reading citations. A reading link outside the research graph is a prompt only. Missing scope and uncertain location remain limitations. Pairing creates no graph record, research note or publication.
- The same [calendar calculation](M19-COMPARISON.md) estimates daylight for the 15th at each representative latitude. The great-circle distance is rounded to tens of kilometres. A shared pin gets a warning. Never infer a route, historical weather, accessibility or causal link from these measurements.

## Measured coverage

The pre-change reference is Git commit `ed2d214`. Run `node tests/readiness.mjs` for the catalog audit. Of 1,771 triples, 1,513 had multiple best detours. The old first-in-catalog rule surfaced 14 of 23 eligible topics. The revised rule surfaced 23. It retains the two nearby choices and breaks only final equal ties using the sorted selected IDs. Identical selections give identical results. The first choice matched the neutral order in 239 triples both times. Mere coverage says nothing about enjoyment.

The demonstration graph retains 56 directed suggestions, including 23 interdisciplinary checks. The isolated reader build with the first five-story issue had 51 eligible starts and 2,550 distinct ordered pairs. These numbers measure view coverage, not verified relationships. Only a subset has directed case links. Source revisions, objections and erasure remain in the Research Lab. User judgments, visual QA and the live Planner handoff remain separate.

## M20.0 · Freeze the comparison before any paid run

The [three public questions](../config/m20-cases.json) cover railway clocks, submarine cables and fruit transport. These are new prompts for this pilot. They have not been submitted to a model as part of this work. The web bundle contains neither the test questions nor review data.

Use the same question, source cutoff, research allowance, writing brief and output limits for both methods. Keep the check field with the reviewer. Record exact model snapshots, settings, source retrievals, refusals, cost and revisions privately. Mask both methods until the reader has made any voluntary choice. Verify material claims and source locators independently. Apply the [benchmark anchors](DISCOVERY-ENGINE.md#benchmark-design), score each brand separately and time review work. A three-case pilot cannot establish a general winner.

Run `node scripts/evaluation/paired.mjs < /path/outside/repository/review.json` on local private measurements. The command reads standard input only. Use keys `baseline` and `candidate`, each with a `fingerprint` and `rows`. The SHA-256 of the serialized versioned cases is `a700e355c900d3e493f9db1bae7e1d6fec87347108e54fd873808c91dbb6e3df`. Keep raw responses, evidence notes, personal judgments and any keys outside Git.

- Supply one row per ID. Use `status` of `answered`, `abstained` or `failed` and `evidence` of `unchecked`, `checked`, `fabricated` or `false-verification`. A fabrication or false verification blocks release regardless of median scores.
- Use 0–5 integers for `novelty`, `accuracy`, `connectedWorldFit`, `patourlogyFit` and `founderInterest`. Only independently checked assertions with `hasAssertions: true` can receive accuracy. Only the founder can supply interest with `founderRated: true`. Leave missing judgments null.
- Provide `reviewMinutes` and `costUSD` where known, including paid failures. The comparator reports sample sizes and paired median differences per metric. Unknown costs leave the total unknown. No automatic selection, training, model call, publishing or disclosure of reader data.

Before any live run, identify the baseline and challenger, check current prices and capabilities, provide a total estimate including search and reasoning costs, and agree on the run budget. No earlier one-time authorization carries over.

## Release checks

Run `npm test`, `node tests/readiness.mjs`, `node scripts/personal/build.mjs` and `node scripts/personal/check-build.mjs`. The owner-only Site uses its existing database and schedule. No new migration or dependency. Roll back the reader and its bundled explorer together. No database rollback is required.
