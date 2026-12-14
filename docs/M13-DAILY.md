# M13.3–M13.5 · Private Daily Discovery

## Reader

Use the existing owner-only ChatGPT Site. The main page lists five stories in a dated Bangkok edition. The archive links to the previous available date. A late or failed run leaves the last readable edition dated as originally issued. The six long reads remain under `/library.html`. Old story hashes redirect there. A story can be read without choosing a brand.

The notebook at `/#saved` lists favorites, stored drafts and their latest revision numbers. Explicit topic preferences reorder the five stories. No clickstream, reading profile or private writing goes to the researcher. A draft opens from the notebook in the selected brand. Save explicitly to append a revision. Reusing an earlier version creates an editable copy. Deletion removes all versions of the selected brand after confirmation. Favorites are independent. These records persist until removed, subject to hosting retention and recovery behavior.

## Boundaries

The Site runs on a Cloudflare Worker with a Sites-managed D1 binding named `DB`. Its identity comes from Sites. Do not expose the Worker outside that boundary, trust caller-supplied identity headers on an unprotected host or widen the audience. The existing full Worker's Access policy, database and offline reader are separate. No private records were imported. Earlier page-only drafts have no server copy.

The visitor API requires a trusted Site user ID, checks same-origin JSON writes and scopes book, favorite and preference queries to that ID. A per-topic version prevents stale saves or deletion across tabs, including concurrent edits across brands. Reload before editing a stale draft. Revision data is bounded to 1.5 MB per topic. A held item remains unavailable for drafting. Saving confers no verification, approval or permission to send to Planner.

## Research and delivery

A linked ChatGPT task starts at 06:00 Asia/Bangkok. It retrieves the hosted [instructions](../scripts/personal/guide.txt), checks delivery state, compares recent titles, researches public sources and writes original Thai stories. The task uses ChatGPT plan allowances. There is no external model key, metered API integration or social publishing. The work is scheduled research and writing, not continuous monitoring.

The service credential is retrieved via Sites for the current private origin only. It does not identify a visitor. The service can request the brief, submit an issue and handle [one explicitly selected article](M10-PLANNER.md#m107--selected-articles) per active Bangkok day. It cannot open the notebook. The post step takes place before the five stories and can run even when today's edition is already available. The brief covers the library and last 60 issues. The writer checks today's date, five complete stories, at least three lenses, different source hosts, new normalized titles, and plain text fields. Those checks cannot certify accuracy or eliminate all similar topics. The task has to open and compare the sources. Two hostnames alone do not establish editorial independence. Reading a source is optional for the reader.

An insert guarded by date, primary key and pause state commits all five together. Read back the edition after writing. Never replay an ambiguous write. A missed date is left empty. The notebook switch pauses research and delivery while preserving the schedule check. Disable the linked task to stop those checks entirely. No production scheduler runs in the legacy Worker.

## Build and validation

Run `npm test` with Node 24, then `node scripts/personal/build.mjs`. This produces an isolated module in `dist/personal/dist/server/index.js` with an explicit asset list. The separate Sites checkout supplies its existing manifest as the optional second argument after the output directory. Keep its identity outside this repository. Include the manifest, Worker and generated migrations in the Sites package. Publish to the same owner-only Site. Preserve the database binding.

The checked-in migration was generated from schema.cjs in an isolated tooling directory with drizzle-kit 0.31.10 and drizzle-orm 0.45.2 for SQLite. These tools generate migration SQL and snapshots only. No runtime dependency was added. Preserve applied migrations and append changes. Production data and issues are never build inputs.

Check a clean local D1 with synthetic identities before publication. Check the hosted writer by submitting one real edition, reading back its five titles and confirming a service request for the notebook is denied. Verify the Site still has exactly one enabled schedule. A successful initial insert does not establish that future research will succeed. The first scheduled run remains an operational check.
