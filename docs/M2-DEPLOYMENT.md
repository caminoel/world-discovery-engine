# M2 · Private Cloudflare deployment

## Scope and cost

One Worker named `world-discovery-engine` serves the M1 demo through its Static Assets binding. Use the account's existing workers.dev subdomain where available. Keep preview URLs off. No purchased domain, D1, R2, model, storage, CI deployment, external hosting or paid upgrade is needed by the code. The repository contains demo material and is separate from the protected runtime. Access cannot make a public source repository private.

Check the actual Cloudflare account and both Workers and Zero Trust subscriptions before making a deployment. Default to free capacity. If the account already uses Workers Paid, confirm approval for the shared allowance and overage rates before deployment. Stop and inform the founder before any unapproved spending, new subscription, metered add-on, new payment requirement or uncertain billing. Never opt into automatic upgrades. Review [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [asset billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) before changes.

With `run_worker_first` each asset request reaching the script counts as a Worker invocation. The published Free allowance is 100,000 requests per day across the account with 10 ms CPU per invocation. Over-limit requests can return 429. Accept unavailability over an unauthenticated fallback. Inspect account usage and CPU errors after a cold sign-in and a repeat visit. Reduce load or pause if close to limits.

Workers Standard has a shared monthly allowance of 10 million requests and 30 million CPU milliseconds. Overage is $0.30 per additional million requests and $0.02 per additional million CPU milliseconds. Check current rates before relying on them. The checked-in configuration sets a 20 ms CPU limit per invocation on Standard. For a Workers Free account, remove the custom limits block and use the enforced Free limit. This bounds CPU per request only. It does not cap total spend. Do not change [account-wide limits](https://developers.cloudflare.com/workers/platform/spend-management/) as they can interrupt unrelated Workers.

## Prepare and test in Codex Cloud

1. Use Node 24 and run `npm ci`, `npm audit`, `npm test` and `npm run check:worker`. The last command runs a deployment dry run. It does not publish anything.
2. Review the built files and the route allowlist. Vite serves the public-safe demo directly during development. It cannot test Access. Never put private data into the Vite bundle, public assets, source fixtures, screenshots or Git.
3. Run `npx wrangler dev --local --ip 127.0.0.1 --port 8787` without credentials. The root, assets and API paths must return 403 with empty bodies. The Node suite uses ephemeral signing keys and simulated Cloudflare certificates to test valid and invalid identities. There is no development bypass.
4. Keep Wrangler credentials outside Git. Use only the intended account and the permissions needed for this Worker. Check for an existing Worker of the same name and conflicting Access applications before creating anything. Never overwrite an unrelated deployment.

## First release

1. Verify account ownership and the exact founder sign-in email. Confirm Free Zero Trust and an appropriate login provider. Prefer one-time PIN for a single email. Preserve existing account-wide settings.
2. Configure a [self-hosted Access application](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) for the exact production hostname, all paths, before exposing app traffic. Alternatively use a deny-only Worker with no app assets to establish a Worker-level **All traffic** policy first. Allow exactly one email. Exclude domain-wide, account-wide, everyone, bypass and service-token rules. Check policy order, other applicable applications and the session lifetime. Use a short session, initially 8 hours.
3. Supply these four encrypted Worker bindings outside the repository. Do not pass them through Vite or commit real values.

| Binding | Value |
| --- | --- |
| APP_HOST | Exact lowercase hostname, without scheme, port, path or trailing slash |
| ACCESS_TEAM | Team slug only, before .cloudflareaccess.com |
| ACCESS_AUD | Application audience tag from Access |
| OWNER_EMAIL | Exact email used by the founder to sign in to Cloudflare |

4. Deploy the tested build with the pinned Wrangler and the selected account. For initial bindings use `npx wrangler deploy --secrets-file <protected-json-path>` with an ephemeral owner-readable JSON file outside the checkout. Prefer reusing existing encrypted bindings on subsequent deploys. Do not echo secrets or persist them in shell history. Remove temporary credentials after use.
5. Confirm only the intended production route is enabled, version previews remain disabled and no custom route or other service exposes the asset directory. Never deploy dist on its own.

## Verification and rollback

| Test | Required result |
| --- | --- |
| Fresh browser and unauthenticated HTTP requests to root, index, a real JS bundle, a photo and /api/check | Access login or denial. No original app content, assets or API data. Check redirect destinations without printing tokens. |
| Identity outside the allowlist | Access policy test denies the identity. An otherwise valid assertion for a different email must also fail the Worker test. |
| Approved identity | Founder signs in and sees Discover with images and fonts. Open a related question and Research Lab. Inspect the effective security headers and ensure no CSP errors. |
| Authenticated missing paths and unsupported methods | 404 for unknown files and API routes, 405 for writes. Only GET and HEAD serve assets. |
| Sign-out and alternate hosts | New anonymous requests cannot retrieve files. Confirm previews disabled and direct host protected. |
| Cost and recovery | Confirm Free status, record version ID privately, inspect errors and review the rollback target. |

For an unexpected public response, immediately disable the Worker route and revoke affected sessions. Keep Access in place. For a broken release, check the previous version's bindings and policy first. Use Workers deployment history or `npx wrangler rollback <known-private-version-id>`, then repeat the tests above. Access policies and routing require independent verification after rollback. If no known private version exists, leave the route disabled until a corrected release passes. Never fall back to serving the Vite preview as production.
