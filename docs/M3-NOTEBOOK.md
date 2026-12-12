# M3 · Private notebook

## Founder walkthrough

Sign in through the existing Access application. In Discover open a question and select the bookmark, then **เก็บไว้ค้นคว้า**. Choose either brand, both or neither. Open a fresh authorized browser and check Saved Discoveries, Research Lab, Story Bank and each brand. Research status here means queued or outside the queue. All questions remain unverified. The editorial gate stays closed.

Select a response again to reverse it. Entering the research queue also bookmarks the question. Removing a bookmark leaves the queue and brand choices intact. Product Opportunity or either brand puts a question in Story Bank. Removing the last of these removes the question from that view. M2 browser-only choices cannot be recovered.

Open the question from Knowledge Library and choose **ดูประวัติและจัดการข้อมูล**. Review actions and reversals in local time, newest first. **ล้างข้อมูลเรื่องนี้** requires confirmation. It deletes this owner's entire history for this one question, including all snapshots. The original demo question stays in the library. Close old tabs on shared devices. [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) on Workers Paid can retain previous database states for up to 30 days.

## Boundaries

- Access and Worker verification cover every file and API call. The configured email selects the founder. The signed subject scopes every query. An identity change requires an explicit review before moving any data. Never accept ownership from the browser.
- GET /api/notebook reads the current notebook. Same-origin JSON POST requests specify a known discovery, an allowed action and a revision. History uses a cursor with 20 entries per page. No free text, user email, JWT or ranking is stored. Brand keys reference configuration IDs. Preserve discovery and action keys across catalog changes.
- Each toggle appends a small snapshot and a UTC event in a single conditional statement. The greatest sequence per owner and discovery is current. This duplicates small action arrays in return for atomic history and simple indexed reads. Reassess before expanding the eight-lead catalog. One batch looks up the latest record per lead. There is no background polling. A returned tab refreshes its view.
- A stale write or clear returns 409. Refresh and review before choosing again. If connectivity fails, reload to verify whether a write committed. The client never retries a toggle automatically. Private responses use no-store. Keep this database, exports, tokens, screenshots of live use and personal feedback out of Git and logs.

## Rehearse in Codex Cloud

Use Node 24 and npm ci. Run npm audit, npm test, npm run check:worker and bash tests/recovery.sh. The recovery script migrates an empty local D1, inserts synthetic actions, exports to a temporary directory, imports into a second local database and checks both revisions. The authorization tests use temporary signing keys and isolated local D1.

Use an empty persistence directory for the browser walkthrough. Run these commands from the repository, then run python tests/walkthrough.py in another shell. The separate fixture entry point is loopback-only. Never deploy it, forward its port or use it with real data.

```sh
fixture=$(mktemp -d)
npx wrangler d1 migrations apply DB --config tests/local.json --local --persist-to "$fixture"
npx wrangler dev --config tests/local.json --local --ip 127.0.0.1 --port 8790 --persist-to "$fixture"
```

## Production and recovery

Follow the [M2 Access checks](M2-DEPLOYMENT.md) first. Confirm the account, existing Worker version, four secrets, disabled previews, CPU limit and Access redirects. Check [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) against the founder's approval. Workers Paid includes 25 billion rows read and 50 million rows written per month, 5 GB storage and 100,000 databases across the account. Overages cost $0.001 per million rows read, $1 per million rows written, $0.75 per GB-month and $0.10 per extra database-month. Index updates count too. No hard cost cap is implied.

The checked-in database ID is a dummy. For an authorized release, resolve the existing world-discovery-engine-m3 database by exact account and name. Create it only once. Copy wrangler.jsonc to the ignored wrangler.production.jsonc and replace only database_id with its actual UUID. Verify the binding before every release. Use --config wrangler.production.jsonc for all remote commands. Check pending migrations, review recovery points before schema changes, apply migrations with wrangler d1 migrations apply DB --remote, then use wrangler deploy. Verify the live binding, disabled previews, anonymous denial on assets and API, and owner save after a reload. Revoke temporary deployment access.

For an application regression, stop writes by rolling back the Worker to the known private M2 release. Keep the D1 database intact. M2 only supports temporary selections. For suspected exposure, restore the deny-only version and review Access first. For data damage, stop writes, record a D1 recovery bookmark and identify a known good point. Database restore affects all rows, can lose later choices and can resurrect cleared history. Obtain founder approval before restoring, reconcile intervening changes and deletions privately, and verify ownership, queue and brand isolation before reopening. Never test recovery against production.
