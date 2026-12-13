# M12.5 · From public evidence to a Thai reading draft

## What changed

The [story desk](../scripts/research/desk/desk.mjs) separates the writing instructions, notes, article and source presentation. It prepares input for a writer and accepts structured drafts from a person or a model. This development workflow has no provider transport, API key, network lookup, publishing step or tracking. Model cost in this iteration was zero. No previous trial approval carries forward.

Read the [new demonstration](../scripts/research/desk/dust.mjs) at `/deep/wind.html` from the existing checkpoint preview. This is a new editorial example based on public documents. No live model produced it. The personal comparison preview has a link to the earlier reading draft. The ordinary repository preview links to the library and does not depend on a private packet.

## Writing standard

- Start with a detail readers can picture and give an early answer. Let the next question emerge from something unexpected. Follow a person, object or event across a place and a moment in history. Bring the last paragraph back to the opening image.
- Explain the action before naming the process. Keep useful measurements, especially when size, time or distance drives the story. Offer methods and secondary figures behind a disclosure. Keep limits that change the conclusion in the body.
- Use the selected Thai spelling throughout. Add the English search term at the first occurrence in body text. Keep the title and headings uncluttered.
- Record source IDs for each paragraph. The reading copy groups links at chapter ends, with those for the lead in the first group. The original trial pages keep their inline citations. Check the attribution terms of any future provider before adapting live output.

## Repeatable development workflow

Run from the repository root. The commands use Node with restricted file access. They print to standard output. Keep work files outside the checkout. Start the development preview with `npm run build` and `python -B scripts/checkpoint/preview.py`.

1. Select public notes and reliable original sources under the [research protocol](RESEARCH-PROTOCOL.md). Use the example's brief shape. Give each note a stable ID and source key. Set required IDs and attach any necessary scope qualifier as a caveat. Optional detail blocks specify the chapter number, label, body and supporting IDs. Include their evidence in the prose as well.
2. Inspect `npm run --silent story:desk -- brief` for the example. For another topic, pipe a JSON object containing `brief` to `npm run --silent story:desk -- brief --stdin`. The export selects the question, Thai name list, notes, caveats, required IDs and draft shape. Manually check that every selected field is public before sharing. A live request needs a separate cost decision.
3. Write one lead and four chapters with headings. Each paragraph contains Thai text and an array of supporting note IDs. Keep links and English name expansions out of the prose input. A writer can decline with HOLD.
4. Pipe an object containing `brief` and `draft` to `npm run --silent story:desk -- check --stdin`. Inspect the paragraph trace and the original documents, including locators, names, numbers and uncertainty. The report flags more than one numeric value or over 240 Unicode code points in a paragraph as a prompt to reread it. These are provisional hints. They never certify quality.
5. After checking that exact packet, include the returned key as `reviewedKey` in the same input and pipe it to `npm run --silent story:desk -- proof --stdin`. The HTML uses the development reader's relative assets. Serve only the proof and its static assets under the same private preview restrictions. Changing the draft, names, notes, sources or disclosure invalidates the key. The key detects changes and provides no identity or publication approval.

## Limits and verification

Numeric checks compare literal tokens against the selected notes. They cannot detect swapped units, changed meaning, numbers written as words, faulty causation or misattribution. Name expansion is a dictionary match. Editors still need to check ambiguous substrings, missing names and the resulting prose. Several documents may describe the same study. NASA's public article and research summary here cover related work and should not be treated as independent replication. The directional map uses the existing Natural Earth land layer with a schematic arrow.

The draft stays ineligible for publication. Independent review and scientific review are pending. Test with `npm test`. Compare the new and earlier versions for comprehension and motivation to read on. Check whether the reader can distinguish dust carrying a nutrient from the separate experiment adding phosphorus to soil. A fresh provider test would assess the writing instructions independently.
