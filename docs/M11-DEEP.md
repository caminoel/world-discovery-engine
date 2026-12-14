# M11.6 · โลกในรายละเอียด

Private reading prototype. The three Thai features are authored for this review. The earlier live nominations and blind test responses stay separate. The founder can try any chapter, explain the surprise in their own words, point out where interest waned and follow another question voluntarily. Reading times are rough editorial estimates. Do not infer completion from scrolling.

## Review in development

Run `npm run build`, then `python -B scripts/checkpoint/preview.py` and use `http://127.0.0.1:8794/deep/`. Routes are `#water`, `#border` and `#chilli`. The local server allowlists files, reuses the Thai font and denies outbound connections from the reader. Only an explicit external source link leaves the preview. No Worker route, remote content loader, notebook, analytics, model call or database. History entries use random keys. The current document retains positions, open notes and interactive steps in memory for Back. A reload clears that memory.

Run `npm test` for build and editorial structure. With the existing Cloud Playwright and Chromium setup, `python -B tests/deep.py` exercises the allowlisted server, chapters, steps, notes, external-link isolation, viewport fit, deep links, Back and reload. Follow up with Thai copy review and independent source checks. Topic approval and successful UI checks cannot authorize publication, scoring, promotion to the research database or M12.

## Working source ledger

[Story data](../scripts/deep/stories.mjs) stores section references as one-based indices into each feature's source list. Each entry gives the institution or author, title or search term, locator and URL where linked. Consulted 2026-12-13. English except Bangkok's Thai monitoring page. Prose is paraphrased. Publication dates missing from the records remain open. All material claims and connections are pending human review under the [research protocol](RESEARCH-PROTOCOL.md). The observations below describe the scope of each origin.

| Feature | Sources | What to check and limits |
| --- | --- | --- |
| Water | 1, 2 | Britannica provides national scale and foundation examples. UNESCO lists the heritage components, dates and construction types. A national percentage cannot specify a particular garden's elevation. |
| Water | 3, 4, 6 | One operating heritage organization describes the local sequence, dry periods and mill placement. A site operator has firsthand knowledge and a tourism interest. Check local authority records before modeling flows. The garden is imagined and the cross-section has invented illustrative levels. |
| Water | 5 | Bangkok reports separate readings. No readings imported, hydraulic equivalence or inundation prediction. |
| Border | 1 | Partition Museum, Amritsar & Delhi, Delhi collection, Ration Card donated by Yash Vir Datta. Record locator `www.partitionmuseum.org/`. Withheld the live link because unrelated gambling text appeared on the page. Confirm independently with the museum before reuse. No claim about his route, transport, migration date or today's display location. |
| Border | 2, 3, 4, 5 | The enacted text establishes the appointed day and provisional rules. Secondary accounts cover publication of the award, displacement and subsequent statehood. Preserve the two accounts' distinct population terms and figures. Avoid averaging them or attributing violence to the publication delay alone. The schematic omits most territory. |
| Chilli | 1, 2, 5, 6, 7 | Botanical overviews, a university account of Mexican domestication research and a historical essay on trade have different scopes. The naming anecdote is a lead. None identifies the first shipment to Siam. |
| Chilli | 4 | Wang et al., Science Advances 9 (2023), doi 10.1126/sciadv.adh5517, Fig. 6, table S1 and results. The charcoal dates context. The finds support regional spice processing. A particular recipe, Thai household or meal is unestablished. |
| Chilli | 3, 8 | The authors document their own contemporary recipes. Commercial food sites have limited scope as historical evidence. Check local dated Thai culinary or archaeological evidence before stronger wording. |

## Photographs and rights

Local files are unmodified downloads, with a Wikimedia-served size for the museum. Display crops use CSS. Each photo retains its own license including applicable attribution and share-alike terms. Credits and license links also appear in the reader. The interactive diagrams are original conceptual illustrations.

| File | Work and author | License |
| --- | --- | --- |
| mills.jpg | [Kinderdijk windmills with reflections](https://commons.wikimedia.org/wiki/File:Kinderdijk_windmills_with_reflections.jpg), Travelinho, 2017 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| museum.jpg | [Partition Museum 26 September 2018](https://commons.wikimedia.org/wiki/File:Partition_Museum_26_September_2018.jpg), Amritpal Singh Mann, 1280 px version | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| spices.jpg | [Green curry ingredients](https://commons.wikimedia.org/wiki/File:Green_curry_ingredients.jpg), FotoosVanRobin, 2007 | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| stone.jpg | [The large footed grinding slab](https://pmc.ncbi.nlm.nih.gov/articles/PMC10361603/#F6), Khanh Trung Kien Nguyen in Wang et al., 2023 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| curry.jpg | [Thai green chicken curry and roti](https://commons.wikimedia.org/wiki/File:Thai_green_chicken_curry_and_roti.jpg), Takeaway, 2010 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
