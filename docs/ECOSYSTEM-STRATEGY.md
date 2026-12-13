# Ecosystem strategy

World Discovery Engine could supply reusable research to independent products. Its responsibilities are discovery, evidence, provenance, review and controlled handoff. The [current architecture](ARCHITECTURE.md) and [M9 package](INTEGRATION-CONTRACT.md) are the starting point. The practices below describe future design choices for review. They add no production interfaces or infrastructure.

## Knowledge that can compound

| Material to retain where permitted | Context needed for reuse |
| --- | --- |
| Geographic entities, locations, people, civilizations, historical events, natural phenomena and scientific concepts | Stable identities, alternative names, language, period, place and unresolved ambiguity. |
| Trade routes, migration routes and other evidence-backed relationships | Direction, time span, mechanism where claimed, alternative interpretations and a separate verification decision for each link. |
| Research sources, verified claims and counterevidence | Exact locator, origin, scope, uncertainty, access date, usage rights, reviewer decision, revision and next review date where applicable. |
| Maps and geographic datasets | Edition, license, attribution, scale, precision, projection, limitations and permitted uses. |
| Travel experiences and product opportunities | Season, access assumptions, evidence date and unresolved operational checks. |
| Master Stories, founder feedback and editorial performance data | Separate brand editions, approvals and source revisions. Keep private judgments and any permitted performance summaries under separate access and retention rules. |

### Proposed lifecycle

1. **Identify.** Match candidate aliases by period, location and context. Surface possible duplicates for review. Preserve distinct places with the same name and record why a merge or split was made.
2. **Verify.** Attach each factual relationship to supporting and conflicting evidence with provenance, uncertainty and the [research protocol's status](RESEARCH-PROTOCOL.md#claim-and-relationship-labels). A suggested connection stays a lead until reviewed. Two verified endpoints cannot establish a relationship by themselves.
3. **Reuse.** Retrieve only permitted records and bind every use to a specific revision. A claim may support several investigations. Each brand still chooses its own angle, pillar, rights assessment and approval. A privately saved lead can have no brand.
4. **Correct.** Record a new revision and reason, preserve permitted history and recheck dependent uses. Suspend stale approvals and flag prior receipts for reconciliation. A correction within the engine cannot establish that another system withdrew a copy.
5. **Retire.** Respect deletion, licensing and retention rules. Keep only what is authorized. Explain separate copies and recovery windows before erasure. The [current desk](M9-EDITORIAL.md#data-and-failure-handling) keeps research and brand histories separately.

Today, Research Lab stores private cases and the Editorial Bridge checks the current case as a whole. A cross-case registry, automatic entity resolution and downstream correction service remain future possibilities. Revisit them only when repeated work or missed corrections establish a need.

## Potential consumers

These are candidates from the strategic addendum. Only the two existing [brand configurations](BRAND-DNA.md) define current editorial behavior.

| Candidate | Possible use | Responsibility retained by the consumer |
| --- | --- | --- |
| หมอๆ ตะลุยโลก | Trace a geographic or historical connection through accessible Thai storytelling | Curiosity-led voice and editorial choices |
| Patourlogy | Evaluate exceptional travel experiences and seasonal constraints | Experience-led voice and commercial review |
| Guide of Africa and Polar Expedition | Retrieve permitted destination research | Independent identities, expertise and operating policies |
| Social Media Planner | Receive a specifically approved story package | Accounts, production, calendar, scheduling, publishing and social analytics |
| SEO Master | Consult rights-cleared topic and source context | Search strategy and its own workflows |
| Travel Product Development | Investigate prospective experiences and routes | Suppliers, operations, safety, pricing and launch decisions |
| Destination Knowledge Libraries and Digital World Atlas | Reuse geographic references and reviewed claims | Presentation, audience access and layer licenses |
| Interactive Educational Experiences and Documentary and Multimedia Production | Build learning paths or research a narrative | Adaptation, production, releases and final clearances |

A future consumer should receive the smallest permitted, versioned research package through a modular API. Agree on purpose, fields, identity, access, retention, compatibility, cost and corrections per consumer. Keep credentials, private notes, founder feedback and restricted assets outside shared packages. Preserve separate systems and avoid a central application that absorbs their operations. The [M10 test contract](M10-PLANNER.md) concerns one simulated receiver only.

## Travel research and operational feasibility

**Inspiration** records what could be exceptional, where, when and why. Mark sources, seasonality, uncertainty and missing facts. An Experience score or a saved opportunity can justify further investigation.

**Operational validation** belongs to the travel business. Before launch, a responsible reviewer should confirm dated supplier availability, prices and terms, permits, safety and contingency arrangements, route and transfer logistics, seasonal access and commercial feasibility. Record outstanding checks, the evidence date and who can make the launch decision. Reassess when conditions change. A verified historical fact or editorial approval cannot guarantee access, availability or a wildlife sighting.

## Architecture, risks and decisions for founder review

Keep development cloud-first in Codex Cloud, GitHub as the single source of truth for code, configuration and reviewed decisions, and deployment Cloudflare-native. Private research and secrets stay outside Git. Keep providers configurable and retain a manual path. No Vercel, Supabase, Railway or additional platform without founder approval. A possible future use alone provides no reason to provision services.

| Working assumption | Risk and proposed response | Open decision |
| --- | --- | --- |
| Existing modules can support early reuse | Premature services increase cost and access boundaries. Measure duplicate research, lookup latency and correction effort first. | Which measured problem justifies a schema change, search index or separate service? |
| Reviewers can distinguish similar entities | A mistaken merge spreads a false link. Retain provenance, versioned changes and a way to reverse the merge. | Who may resolve contested identities and reopen dependent claims? |
| A consumer can honor restrictions | Copies may outlive licenses or deletions. Minimize fields, document retention and require correction acknowledgment. | Who owns withdrawal, deadlines and proof of completion for each recipient? |
| Feedback can improve selection | Personal data may leak and popular themes may crowd out novelty. Restrict access, allow reset and compare against unfamiliar leads. | Which feedback may be retained or reused, for how long and with whose consent? |
| Automation may reduce workload | Errors and costs can grow together. Require quality checks, approved per-run and monthly budgets, stop controls and fallback. | What measured gain and cost ceiling justify a trial after [operational review](LONG-TERM-VISION.md#operational-validation-between-build-and-operate)? |
