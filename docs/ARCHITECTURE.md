# Architecture and domain model

## Confirmed constraints

Develop in Codex Cloud, review in GitHub and target Cloudflare. The application must run without a founder computer or local service. No Vercel, Supabase, Railway, Firebase, external databases, production Docker, unnecessary microservices or additional SaaS without founder approval. Keep model providers configurable. No paid AI during the initial prototype. Evaluate cost and security before AI or map integrations. M0 connects nothing.

## Proposed deployment path

Use one TypeScript codebase with feature modules and narrow interfaces. Begin with a browser-only demonstration. Keep the rules testable without React, network calls or Cloudflare bindings.

| Phase | Runtime and responsibility |
| --- | --- |
| M1 | npm, Vite, React, TypeScript and Tailwind CSS in Codex Cloud. Bundle only labeled fixtures and public-safe config. In-memory repositories and deterministic suggestions. |
| M2 | Cloudflare Access protects the entire site. Workers Static Assets serves the build. One Worker handles protected API routes and rejects unknown API paths. No unprotected fallback host. |
| M3 onward | Worker authenticates requests, enforces ownership and runs use cases. D1 stores relational records behind repository interfaces. Browser receives only authorized views. |
| If justified later | R2 for permitted large objects, Queues for buffered work, Workflows for resumable investigations, Cron Triggers for approved periodic jobs, Vectorize for semantic recall after measuring ordinary search. |

Proposed request path after M3 is browser → Access → Worker → use case → domain checks → repository → D1. Serve assets behind the same access policy. Keep writes, approval checks and outbound calls server-side. Worker APIs return typed data and explicit errors. Keep private sources out of static files. No service above needs provisioning for M0 or M1.

## Module ownership

| Module | Owns | Interface to others |
| --- | --- | --- |
| Shared World Intelligence | Canonical places, periods, people, cultures, species, events, shared sources, claims and links across geography, history, culture and natural history | Resolve IDs and aliases, expose scoped facts with provenance |
| Curiosity Engine | Question generation and connection ranking | Read shared context, propose leads with reasons, never certify claims |
| Experience Engine | Destination, seasonal and journey opportunities | Produce independent experience assessments and feasibility questions |
| Research Laboratory | Cases, collection, hypotheses, evidence links, conflicting accounts and summaries | Submit candidate records to shared knowledge for review |
| Evidence and Fact Checking | Reliability assessment, independent checks, causal tests and gate decisions | Issue or revoke scoped judgments through the shared record interface |
| Interactive World Atlas | Spatial selection, layers and viewport | Query by location, open discoveries and preserve context. Terrain and satellite layers come later. |
| Knowledge Connections | Traversal, paths and edge explanations | Read canonical relationships with their own evidence and uncertainty |
| Story Bank | Discovery lifecycle, saved items, editorial potential, feedback and assignments | Retain research links and separate brand queues, expose founder decisions |
| Editorial Bridge | Angles, story revisions, briefs, approvals and export receipts | Assemble reviewed snapshots through a planner adapter. No scheduling or publishing. |

The discovery use case calls either engine, saves candidates through Story Bank and opens cases through Research Laboratory. Knowledge Library and Saved Discoveries are views over these records. Engines cannot write verification states. Planner responses cannot change research. Start with function calls. Separate processes only after measured need.

## Proposed data model

M1 fixtures mirror these concepts selectively. M3 introduces only the records needed for persistence. Add research, graph and export records with their milestones. Use stable opaque IDs, UTC audit timestamps, foreign keys and revision numbers. Scope private records to the authenticated owner. Keep historical event dates separate from audit dates, including approximate intervals and uncertainty.

| Record | Fields and constraints |
| --- | --- |
| Entity, Alias | Kind, canonical name, alternate name, language, period. Optional sourced geometry reference, precision and license. Never default unknown coordinates to zero. |
| Discovery, DiscoveryEntity | Owner, seed, question, observation, lens, next question, lifecycle, demo flag. Many entities per discovery with roles. |
| SavedDiscovery, Feedback | Unique owner/discovery save. Append-only action, reason, brand if applicable, ranking version, reversal reference. |
| Assessment | Discovery, engine, input ratings, reasons, weights version, score or null, gate result and evaluation time. Preserve past runs. |
| Case, CaseClaim | Discovery, research question, status, summary, alternatives, next check. Many claims per case with materiality and rationale. |
| Claim, Source, Evidence | Atomic scoped assertion, state and revision. Source metadata, origin group and rights. Evidence joins claim and source with stance, locator, reliability and rationale. |
| Relationship, RelationshipClaim | From/to entity, type, direction, period and state. Join supporting or challenging claims. A causal edge requires a causal review. |
| Review | Subject type, ID, revision, review kind, reviewer, qualifications where required, verdict, limits and date. Invalidate on relevant change. |
| Assignment, StoryRevision | Unique discovery/brand pair, optional pillar until handoff, potential, angle, status. Immutable story text and claim revision references per approved version. |
| Asset, StoryAsset | Provenance, rights, credits, restrictions and review linked to each use. Store references before adopting object storage. |
| Export | Assignment, story revision, target, package version, digest, unique idempotency key, outcome, receipt and superseded revision |

A discovery may have zero assignments. Saving is independent of research status. Proposed case progression is queued → investigating → reviewed, with reopening on conflict. An assignment progresses from proposed to drafting to approved, then records export separately. A declined angle leaves the underlying discovery intact. Check current evidence at use time even if a cached assessment passed.

Index saves by owner and time, links by both endpoints, evidence by claim and source, and assignments by brand/status. Use parameterized queries, transactional writes for related changes, revision checks for competing edits and migrations tested on disposable data. Verify recovery before relying on private persistence. Start graph traversal with bounded relational queries.

## AI and provider boundary

A provider interface accepts a task, minimal authorized context, output schema and budget. Return candidates, input references, provider/model version, usage and errors. Default to a deterministic fixture adapter. Keep geodata behind a separate interface returning provenance, license, attribution and freshness. If disabled or unavailable, retain manual research, show the gap and never fabricate a result.

Treat retrieved text and model output as untrusted. Isolate source text from instructions, validate structure and reference IDs, and require human inspection of originals. Models cannot invoke privileged actions, mark facts verified or export. No multi-agent orchestration before quality validation.

## Security, privacy and cost controls

- Deny access by default. Verify Access identity, issuer, audience and expiry for APIs. Restrict direct Worker URLs, previews and assets. Test anonymous and wrong-user requests. Never cache private responses publicly.
- Validate input size and type, enforce same-origin writes and output escaping, restrict content sources and rate-limit expensive operations. Allow only reviewed outbound destinations and check redirects. Do not fetch arbitrary submitted URLs automatically.
- Store secrets in Worker secret bindings. Keep credentials, private notes, raw prompts and licensed material out of Git and logs. Use separate test and production bindings, least privilege and redacted audit events. Review retention, deletion and restoration before storing personal data.
- Default outbound paid calls and automation to disabled. Before enablement record provider terms, data retention, region, usage units, price, license and founder-approved ceiling. Enforce per-run and monthly caps, bounded retries, concurrency limits, alerts and a kill switch. Fail closed on missing budget data. Monitor storage, reads, compute, tiles and egress too. No assumption of free capacity.
- Require a reason and measured benefit for each new library or service. Review dependency licenses, lockfile changes and security advisories. See [decisions](DECISIONS.md) for pending approvals.
