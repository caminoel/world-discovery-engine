# Project status

**Current milestone — M4 · Curiosity Engine deployed for founder review**

M0 merged in [PR #1](https://github.com/caminoel/world-discovery-engine/pull/1) and M1 in [PR #2](https://github.com/caminoel/world-discovery-engine/pull/2). The founder verified the live M2 sign-in and approved [PR #3](https://github.com/caminoel/world-discovery-engine/pull/3), merged at `a30a5e5`. The founder confirmed M3 on the private site. [PR #4](https://github.com/caminoel/world-discovery-engine/pull/4) merged at `1797408`. A GitHub merge does not deploy the Worker.

## Verification

- The [Curiosity Engine](M4-CURIOSITY.md) ranks all ten seed questions. No duplicates or evidence-ready stories were found. The library has 16 questions. All remain unverified.
- Strict build, Worker dry run, npm audit and 16 tests passed. Desktop, tablet and mobile Chromium checks covered the existing notebook and saving, reopening, comparing and deleting runs. Local D1 upgrade and isolated restore preserved both types of synthetic record.
- [PR #5](https://github.com/caminoel/world-discovery-engine/pull/5) tracks M4. Build `83b6618` went live on 2026-12-13 using the existing private Worker, Access application and D1 database. The same shared allowances and potential overages apply. No new subscription or service was added.
- The pre-migration recovery point was recorded privately. Only `0002_curiosity.sql` was pending. After migration, both tables and their indexes were present. The live Worker binding, CPU limit, disabled previews and four secret bindings were checked.
- Anonymous requests to the root, HTML, JavaScript, stylesheet, representative image and both APIs (GET and POST) redirected to Access. Wrangler was logged out after verification.

## Next task

Review M4 with the founder. Wait for approval before merging or starting M5 Experience Engine.
