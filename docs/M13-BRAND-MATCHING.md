# M13 · Editorial Intelligence and Brand Matching

Open `/deep/angles.html` in the development preview after building and running `python3 -B scripts/checkpoint/preview.py`. The reader links to each story’s comparison after the narrative. Opening the original in a separate tab keeps the choices in view.

## Editorial decisions

Six authored public cases draw their titles, cover credits and source locators from the [deep reader](M11-DEEP.md), [dust story](M12-READING-FLOW.md) and [manual edition](M12-MANUAL-EDITION.md). Each uses one shared reference list and two independently editable opening lines. The public annotations in `scripts/matching/topics.mjs` describe potential story angles. These annotations require editorial judgment when adding another case.

- หมอๆ ตะลุยโลก asks how a mechanism, historical event, exchange or map connects familiar observations. Its topic selects a configured pillar.
- Patourlogy needs a particular place, something a traveller can experience there and a condition to check. It suggests a cultural or experience pillar. Confirm access, dates, current operations and photography rights separately.
- A shared concern or fewer than two distinct linked sources withholds both suggestions. That link threshold is an experimental minimum for this preview. It cannot establish source independence, factual accuracy or legal permission. The Partition Museum catalogue locator remains visible without an invented link. The dust example retains its expert review warning.
- Try the windmills for two suggestions, Greenland for one, and the border story for a hold. No suggestion selects a brand until the reader acts. The reader can override a suggestion, withdraw either angle, choose personal reading or reset one story. Normalized duplicate openings and blank selections prompt a warning. Meaningful differentiation still needs an editor.

## M13.2 · Drafts in Editorial Bridge

Choose **กังหันลม**, **เลือกตามคำแนะนำ** and **เปิดใน Editorial Bridge**. Both selected brands get a preview. Switch to **มุมเล่า** or **ต้นฉบับ** to edit. Save each brand separately. Reopen the same selection to see its last saved revision. Changing the proposed opening leaves the saved draft in place until the writer explicitly brings the new first paragraph into the working copy. The remaining paragraphs stay intact. Reverting a revision creates a working copy and requires another save.

The development reader bundles the same [writing form](../src/EditorialWriting.tsx) and [Story model](../src/editorial.ts) as M9 using the existing Vite build tools. Only a title, configured pillar, article question, angle and unverified paragraphs enter the temporary draft. The first paragraph comes from the selected opening. The second is an authored starter for that topic and brand. The shared source list is reference material only. Personal reading, no selection, a shared hold, and invalid or duplicate openings do not open the editor. Five of the six examples allow drafting. The border case remains on hold.

The M13 IDs are outside the M9 lead catalog. The adapter keeps versions in memory by story and brand. No story can fall back to the first M9 question. Revision checks prevent a stale save. Clearing an angle selection leaves its drafts accessible by selecting that brand again. Reloading or closing the page discards everything. No revisions are sent to the Worker. A persistent link would require explicit article identities and a decision about research and assignment handling before enabling private storage.

## Boundaries

The comparison uses rules and authored questions. It makes no inference calls and learns nothing from the session. All choices and edits live in page memory. Reloading clears them. The only navigation out is voluntary reading or attribution. The preview uses no notebook data, stores no drafts outside page memory, and cannot assign a brand, approve a claim, export, schedule or publish. [M9 checks](M9-EDITORIAL.md) remain independent. The example images are reader assets, with the original credits or illustration labels, and grant no further clearance.

Run `node --test tests/brand-matching.test.mjs tests/editorial-bridge.test.mjs` for local rule, override and configuration checks.

## Private reader release

The owner-only static reading edition can be opened through ChatGPT sign-in. It contains only the six authored examples, illustrations, library, reader, matching desk, writing form and local attributions. No notebook or production endpoint is connected. Keep the owner link and provider identifiers outside the repository. The two releases are independent. Updating GitHub or Workers does not refresh an existing static edition.

For the existing protected Worker, run `npm run build` with Node 24 and Python 3. The offline step stages the explicit [manifest](../config/reader-assets.json) under `dist/deep`. It builds the fixed Dejima demonstration once and omits all research reports, previous provider responses, private comparisons, review forms and development fixtures. A missing or extra asset stops the build. Never deploy the development preview server or upload the entire application as an unprotected static site.

The existing Access and owner checks apply before the Worker serves any reader path. The reader cannot call APIs under its content security policy. Check `/deep/`, `/deep/angles.html`, the imported modules and the existing private app separately. Follow the [release and rollback checks](M2-DEPLOYMENT.md) and preserve all four secrets, the D1 binding and disabled preview URLs. The reader needs no new database or migration. Each additional Worker request counts toward the existing plan.
