# Project status

**Current milestone — M3 · Private notebook deployed, awaiting founder review**

M0 merged in [PR #1](https://github.com/caminoel/world-discovery-engine/pull/1) and M1 in [PR #2](https://github.com/caminoel/world-discovery-engine/pull/2). The founder verified the live M2 sign-in and approved [PR #3](https://github.com/caminoel/world-discovery-engine/pull/3), merged at `a30a5e5`. [PR #4](https://github.com/caminoel/world-discovery-engine/pull/4) tracks M3 on `feat/m3-persistent-notebook`. A GitHub merge does not deploy the Worker.

## Verification

- The [M3 walkthrough and recovery guide](M3-NOTEBOOK.md) covers owner-scoped D1 persistence, research queue membership, separate brand assignments, reversible choices and confirmed per-question erasure. All eight sample questions remain unverified. No ranking, AI calls, publishing or exports are enabled.
- Strict build, Worker dry run, npm audit and 11 tests passed. Local D1 exercised all ten actions, stale revisions, different subjects, invalid requests, email checks and erasure. A synthetic database was exported and restored into a second local instance. No production rollback or live restore was performed.
- Chromium passed at 1440, 768 and 390 pixels with an independent browser context on a synthetic owner. No second real identity was used.
- On 2026-12-13, commit `7f08238` was deployed to the existing private Worker. Migration `0001_notebook.sql` ran against a new, empty APAC D1 database. The table, owner index and live binding were verified.
- Anonymous requests to the root, HTML, script, stylesheet, photo and notebook API (GET and POST) redirected to Access. Version previews remain off. The four security secrets and 20 ms CPU limit are present. Wrangler was logged out after verification.
- The founder approved one D1 database and shared allowance overage risk. No subscription or account-wide limit was changed. Billing totals remain unknown.

## Next task

Confirm that a research selection survives a fresh tab in both Saved Discoveries and Research Lab. Wait for explicit approval before merging M3 or beginning M4 Curiosity Engine.
