# M13.6 · A single private entry point

The owner-only Site now serves the daily reader and the interactive explorer from one origin. The explorer loads on demand to keep the reading page light. It has its own navigation and a visible way back to Today. The reading menu opens each tool directly. The old Cloudflare Access installation retains its original access controls and database.

| Destination | Site route |
|---|---|
| Today and dated archive | `/` and `/#issue-YYYY-MM-DD` |
| Long reads | `/library.html` |
| My Library | `/#saved` |
| Discover and special editions | `/explore#discover` and `/explore#daily` |
| Explore Earth and Connections | `/explore#earth` and `/explore#connections` |
| Curiosity and Experience | `/explore#curiosity` and `/explore#experience` |
| Research Lab | `/explore#lab` |
| Brand writing from the reader | `/angles.html` |
| Story Bank and Editorial Bridge | `/explore#bank` and `/explore#editorial` |

The notebook joins the lists of saved stories, discovery bookmarks, research titles and brand drafts on demand. Each opens in its original editor with the right identity. Daily articles and curated research leads have distinct source and review models. No automatic promotion into an approved package is possible. Explicit preferences, reactions, credibility flags and history retain their respective semantics. The ranking tools expose saved sessions. Daily research and its existing schedule do not receive these private details.

## Data boundaries

Only use the Sites Worker behind authenticated Sites dispatch. The original Worker continues to verify Cloudflare Access independently. Never send its cookies, assertions or tokens to the Site. The Sites service credential cannot access owner routes. The recipient of an authorized transfer is the single confirmed Site owner. The first signed-in discovery request matches the verified Site email against the recipient digest, then binds the imported namespace to the stable visitor ID. An email mismatch fails closed. Keep the Site owner-only.

The approved one-time copy covers five tables, preserving sequence IDs, revision references, timestamps and serialized snapshots. Query one consistent snapshot from the named source, reject multiple source owners, omit Cloudflare identifiers and transfer only the allowlisted columns in sequence order. Never stage rows on disk, in logs, chat, Git or model input. Use direct HTTPS requests with redirects disabled. Keep the original database intact. Separate edits made later at the old URL do not synchronize.

The two additive schema migrations leave all reader tables untouched. On Sites, adding an active credibility flag and reopening the latest research revision are one conditional D1 batch. The old installation uses its existing database trigger. Replaying a flag never creates a second research revision.

## Release

Run `npm test` and `node scripts/personal/build.mjs dist/personal <existing-site-manifest>`. Run `node scripts/personal/check-build.mjs` to validate local asset routes, script syntax and reader navigation. The normal build excludes the temporary transfer handler and its secret. Preserve the existing D1 binding and immutable migration history. The artifact includes the Vite asset graph, the curated reader allowlist and the server module. Publish to the same Site without creating a new schedule. Check authenticated service access to the daily brief, the denial of notebook requests, the stored edition and Site audience after release.

The one-time copy build is for an approved cutover only. It disables the new workspace and requires Sites service access plus a separate ephemeral secret. Writes abort atomically on an existing receipt, any previously populated discovery table, or a failed constraint. Compare a SHA-256 digest of the canonical row arrays and intended recipient with a separate readback. After a connection failure, check the receipt before any further action. Do not retry an ambiguous write or overwrite newer work. Remove the temporary secret and publish the normal build after verification. Rollback uses the previous reader build with the same database, without dropping tables or replaying data.
