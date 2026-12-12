# Project status

**Current milestone — M2 · Private Cloudflare deployment live, awaiting merge review**

M0 merged in [PR #1](https://github.com/caminoel/world-discovery-engine/pull/1). The founder approved M1 and [PR #2](https://github.com/caminoel/world-discovery-engine/pull/2) merged at `17a7491`. [PR #3](https://github.com/caminoel/world-discovery-engine/pull/3) tracks M2 on `feat/m2-private-cloudflare`. The deployed build is from `a574e09`. Deployment is independent of the GitHub merge.

## Release evidence

- A deny-only version returned 403 before Access was enabled. The owner enabled Access before app files were uploaded. The founder then confirmed sign-in, images on Discover and opening a question on the live site.
- Anonymous checks after deployment returned redirects to the same Access login for the root, HTML, JavaScript bundle, photo and API path. Worker settings confirmed disabled previews, four secret bindings, a 20 ms CPU limit per invocation and observability disabled.
- Six automated tests cover valid and invalid assertions, including a different email. No second real identity was used. The deployment credential was logged out after verification.
- The [deployment guide](M2-DEPLOYMENT.md) covers quotas and recovery. No subscription or shared spending limit changed. Billing totals were outside the deployment credential's permissions. Deployment history retains the deny-only version for emergency closure. No live rollback was performed.
- [M1 demo content](M1-REVIEW.md) remains unverified and session-only. Reload still clears saves, feedback and assignments.

## Next task

Review M2 and decide whether to merge PR #3. Before M3, agree on owner isolation, retention, deletion and recovery for saved discoveries, Story Bank and feedback. Do not merge or start M3 without approval.
