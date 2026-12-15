# Decision log

**Confirmed** records founder direction from the original brief and subsequent approvals. **Proposed** is a working design choice, subject to review. **Open** needs evidence or a decision before the indicated step. No implementation follows automatically from this document.

## Confirmed constraints

| ID | Direction | Implication |
| --- | --- | --- |
| C1 | Discovery before Content | The founder may stop at a question. No posting or personal travel requirement. |
| C2 | One factual base, two perspectives | Independent scoring and assignments. Both, either or neither brand may apply. |
| C3 | Evidence outranks interest | Preserve uncertainty and provenance. No ranking override. Expert review for medical and scientific work. |
| C4 | Cloud-first within Codex Cloud, GitHub and Cloudflare | No extra SaaS without founder approval. No paid AI for the prototype. Configurable providers. |
| C5 | Separate planner | Only upstream research and editorial packages belong here. |
| C6 | M0 only | Documentation and configuration on a review branch. No Cloudflare connection, deployment or merge. |

## Proposed technical decisions

| ID | Choice and rationale | Tradeoff and revisit trigger |
| --- | --- | --- |
| D1 | Use the preferred React, TypeScript, Vite, Tailwind CSS and npm stack with in-memory fixtures in M1. Validate exploration before persistence. | Reload loses changes. Introduce private storage in M3. |
| D2 | One modular Worker and Static Assets behind Access from M2. Minimize deployment and security boundaries. | Shared release cycle. Reconsider job execution only after runtime limits are measured. |
| D3 | Cloudflare D1 relational joins for evidence and edges. Keep external graph infrastructure out of scope. | Bound traversal depth and profile queries at M8. Add optional Cloudflare capabilities only with measured need. |
| D4 | Versioned JSON and deterministic scoring before learning. Keep the mandatory gate independent. | Explicit weights need calibration with founder feedback. Retain baseline runs. |
| D5 | Require independent evidence origins for material facts, human approval and expert checks before export. | Sparse archives may leave good leads unresolved. Preserve them for research and review the threshold at M6. |
| D6 | One immutable handoff per brand and story revision. Validate manually before transport. | Corrections need explicit reconciliation with the planner. Resolve before external M10 testing. |

## Open decisions

| When | Decision owner and question | Working default |
| --- | --- | --- |
| M1 walkthrough | Founder — Does the Thai-first question trail feel rewarding? Which desktop or mobile flow deserves priority? | Thai examples and responsive parity |
| Before external brand use | Founder — Which spelling is official, Patourlogy or PATOURLLOGY? | Patourlogy in internal material |
| M4–M6 | Founder and research reviewer — Which ranking changes help, what independent evidence is sufficient, and who qualifies for expert review? | Proposed weights, two independent origins for material claims, hold unresolved work |
| Before any provider use | Engineering and founder — Which models, map sources, data terms and spending limits are acceptable? | Disabled pending cost and security review |
| Before external M10 testing | Planner owner and engineering — How will transport, versioning and withdrawals work? | Manual package review only |
| Before M11 | Founder — What quality and interest gains justify automation? | No automated rollout without benchmark review |

## Risks to track

A persuasive false link can travel through multiple stories. Recheck every dependent revision after a dispute. Repetitive ranking can narrow exploration. Compare against unfamiliar seeds and preserve manual browsing. Stock rights and imagery costs can block maps or handoff. Record licenses early and retain a text path. Public repositories can expose private research. Commit only safe fixtures and test access before storing personal data. Scope creep toward production tooling competes with exploration. Use the founder walkthrough as the first product test.

## M1 implementation record

M0 was approved for merge. Task 02 authorized the M1 prototype only. The open product and provider questions above remain for review.

- React and strict TypeScript render local fixtures. Hash routes and browser history keep navigation within the static preview. React state holds session actions. Removing a bookmark leaves independently selected research and editorial actions intact.
- Vite with its React plugin builds the app. Tailwind's Vite plugin provides layout utilities. React type definitions support strict checks. Lucide supplies consistent navigation and action icons. Fontsource bundles Noto Sans Thai and Source Serif 4 for Thai shaping and editorial headings without external font requests. See [bundled notices](../public/third-party.txt).
- A cropped Natural Earth relief raster and SVG overlay illustrate a research question. A list exposes the three locations without map services. All imagery is served from the repository. [Attribution and limits](M1-REVIEW.md) apply to the screenshots too.
- Browser checks use existing tools in the Codex Cloud image. No test framework was added to the npm build. The private Cloud preview is temporary. M2 access controls and deployment have not started.

## M2 implementation record

The founder approved M1 and authorized M2 with advance notice before incurring costs. Only the founder's Cloudflare sign-in email should have access. Keep the address out of source control.

- Use a single workers.dev production hostname and disable version previews. Limit the Access policy to this app. No change to other Workers or account-wide access.
- Verify Access at the edge and inside the Worker. [Cloudflare documents](https://developers.cloudflare.com/workers/configuration/cloudflare-access/#ctxaccess-limitations) that the Static Assets router does not forward ctx.access. Use jose to verify the signed application assertion against the team's rotating public keys, issuer, audience, expiry, user identity and owner email. A missing binding or unavailable verification fails closed.
- Run the Worker before all files to avoid an unauthenticated static route. This increases Free plan request usage. Keep assets and responses private and uncached by browsers. Wrangler packages the service and provides the local runtime. Cloudflare Workers types check the separate server build.
- No infrastructure change is implied by a build or merge. Follow the [deployment checks](M2-DEPLOYMENT.md) before marking M2 complete.

## M3 implementation record

The founder approved M2, one D1 database under the existing Workers Paid plan, the disclosed shared overage rates, and a single owner. Retain actions and reversals until the owner clears that discovery. Include recovery retention in the confirmation. Do not change account-wide limits or create other services.

The [notebook](M3-NOTEBOOK.md) stores a bounded snapshot with each action. This costs more storage than keeping only the latest choices, preserves the requested history and avoids separate writes for current and historical state. Use indexed lookups and conditional revisions to prevent accidental replacement from another session. Feedback cannot grant editorial approval. Research remains a queue until M6. No new package or AI provider was added.

## M4 implementation record

The founder confirmed live M3 and authorized M4. Reuse the existing private D1 and Access boundary. [M4](M4-CURIOSITY.md) uses curated manual ratings to keep runs reproducible without model or data-provider costs. These are initial editorial estimates for review. Founder reactions stay separate. The cost of normalized title checks is that paraphrases require manual review.

Preview weights in the browser and recompute on the Worker before saving. Store a frozen copy of each explicit run, trading bounded duplication per save for historical explanations that survive later changes to the catalog. Save no personal feedback in the snapshots. Keep the evidence gate closed for all unverified examples.

## M5 implementation record

The founder approved M4 and requested the next milestone. Keep the proposed Experience percentages open for calibration. Use one scoring implementation with distinct input keys and manual assessments. Each place connects the two questions while their bookmarks, choices and ranking histories remain independent. Separate run tables avoid rewriting existing Curiosity snapshots and allow rollback to M4 without data conversion.

The [Experience guide](M5-EXPERIENCE.md) records the research assumptions. Seasonality reflects how much timing changes the experience. Product opportunities remain reversible private research flags, with no automatic brand choice. Real access, dates, rights, safety and feasibility still need independent evidence. No new external service or dependency is needed.

## M6 implementation record

The founder confirmed the live M5 ranking and approved its merge. [Research Lab](M6-RESEARCH.md) uses a private case per catalog prompt and owner. This keeps example content and ranking history unverified. A free-standing case library and multi-user reviewer identities remain open questions. The owner records the results of external human checks. No service fetches references or verifies reviewers.

Apply the proposed two-origin default conservatively. Only reliable originals count. Normalizing references may collapse genuinely different documents, so use distinct archival identifiers where appropriate. This can leave valid single-origin leads pending. Require explicit resolution for conflicts, with separate checks for expert review, rights and credit.

Use bounded snapshots and one new table in the approved D1 database. More storage and review work buy traceability and simple invalidation. Invalidate the full case on any edit instead of attempting a partial dependency graph. A trigger also invalidates review in the same write as a credibility flag. Separate erasure controls preserve research when clearing notebook feedback. No new dependency, provider, AI, account setting, publication or export is needed.

## M7 implementation record

The founder confirmed the M6 owner walkthrough and asked to continue. [Explore Earth](M7-ATLAS.md) ships a small, versioned atlas from public domain and CC0 data. Serving two static layers through the existing Worker keeps private browsing within Access, avoids provider accounts and prevents external tracking of viewport changes. Existing Worker overage terms still apply. The tradeoffs are manual data refreshes, fixed detail and projection distortion. GDAL is an offline regeneration tool only. No runtime package, subscription, account-wide setting or D1 change was added.

Keep geographic context separate from evidence. Identify regional proxies, cluster close points at display scale and give the list the same discovery actions. Preserve map state in the current history entry instead of writing each movement to D1. Defer satellite, terrain, administrative boundaries and live data providers pending review of scope, rights and cost.

## M8 implementation record

The founder confirmed the M7 walkthrough and requested continued work. [Knowledge Connections](M8-CONNECTIONS.md) expands one question at a time and retains an inspectable path. Use only the catalog's directed suggestions. Following a cycle returns to the pre-existing node. This keeps the display compact on a phone and avoids presenting suggested readings as inferred facts.

Link private relationship claims to an optional outgoing destination within the source case. This reuses owner isolation, revisions and the independent check without copying evidence into a second store. Human selection is necessary. An existing case or a matching phrase cannot establish an edge. Private claim judgments remain separate from demonstration links and future editorial approval. No external graph service, AI, new database or new permission is needed.

## M9 implementation record

The founder approved merging M8 and starting [Editorial Bridge](M9-EDITORIAL.md). A single case supports one independent story line per discovery and brand. Save incomplete exploratory drafts without assignment. Bind approval to the exact draft, assignment event and reviewed case. Rechecking the whole case can suspend a package after an unrelated edit. This conservative rule avoids inferring which evidence changed. New editions link to the prior approved package.

Keep approval snapshots and their digests in the same private D1 database. This uses more storage than regenerating a story on demand and preserves correction history. Erasure is explicit per brand because the editorial copy can outlive its source case. Use one earliest stop date for all rights and require manual license evaluation. This can shorten a package's lifetime and keeps the rights decision reviewable. The first desk supports one image and one map per edition. More assets, simultaneous angles within a single brand, and the planner's handling of corrections remain open. There is no external delivery in M9.

## M10 development rehearsal

The founder approved a synthetic local test only. [Planner rehearsal](M10-PLANNER.md) uses the existing D1 emulator, one ephemeral key per scenario and an in-process receiver. Keeping its SQL outside production migrations and its adapter outside the application isolates the trial. This verifies failure handling without enabling a destination, exporting owner data or adding a service. It cannot establish the real planner's signature format, durability or retry guarantees.

Prefer explicit reconciliation to blind resubmission. Require a signed missing result tied to the same key before sending again. This can delay a handoff if the receiver cannot provide an authoritative lookup. Prior approvals with no matching correction remain flagged for human review. Retention, correction gaps and withdrawal acknowledgment require agreement with the planner owner before external testing.

## Strategic addendum · documentation review

**Confirmed direction.** The founder extended the [vision](LONG-TERM-VISION.md) through five strategic stages while preserving the original product, editorial rules, brand identities and technology constraints. M10 remains current. Stage 1 needs operational validation before substantial Stage 2 expansion. Daily discovery, feedback optimization and model evaluation have distinct places in the [future roadmap](FUTURE-ROADMAP.md). No new runtime, service, schedule or budget follows from this direction.

**Proposed approach.** Keep shared research traceable to specific revisions. Prefer modular interfaces and independent consumer decisions to centralized control of downstream operations. This preserves brand autonomy and makes correction coordination a real operational cost. Start with measured retrieval and ranking needs before considering fine-tuning or infrastructure.

**Open.** The founder and reviewers still need to agree on review samples, acceptable accuracy, workload and cost thresholds, and the evidence needed for a bounded trial. The [ecosystem strategy](ECOSYSTEM-STRATEGY.md#architecture-risks-and-decisions-for-founder-review) records assumptions, ownership questions, privacy risks and correction tradeoffs. Current planner acceptance remains a separate decision.

## Early discovery experiments

The founder approved refinement and two bounded prototypes ahead of automation. Keep M17 before M18 so every new route can be inspected and corrected. Delay personal preference modeling until voluntary choices provide enough signal and the founder approves its use. This tests whether following a question is rewarding before increasing the volume of suggestions. It leaves operational repeatability and M10 receiver acceptance unresolved. Keep milestone IDs stable for traceability. M19, M16 and automation each require a later decision.

## Prototype implementation choices

Keep current titles and incoming references derived from indexed owner revisions. A separate index would need its own correction and erasure logic. On-demand reads increase shared D1 usage and require a fresh view after concurrent changes. Revisit this tradeoff if the catalog grows. Explicit conflict choices preserve the current approval checks and avoid automatic overwrites. Grouped text and asset fields may still need manual reconciliation.

The [M17 and M18 prototypes](DISCOVERY-PROTOTYPES.md) reuse the private case as the authority for a relationship. Handwritten comparisons preserve an inspectable rationale without model calls. A fixed circuit is easy to test and will eventually be familiar. Whether the founder values the detours and wants to explore geographic context next remains open.

## M19 comparison experiment

Following the founder’s M17–M18 trial and request to continue, test the next proposed prototype with the existing atlas. Use day length to make one seasonal effect inspectable at every reference point. Keep historical questions anchored in proposed study periods and source checks. Using a typical year avoids live data, provider costs and tracking, at the expense of local terrain, atmospheric conditions and historical detail.

Allow free pairing to test alternatives without adding knowledge claims. Reuse exact direction when a catalog suggestion exists. Isolate the new chart and comparison controls in an on-demand module. This adds static asset requests only when the comparison is opened. Whether the new view improves research judgment remains an open founder question.

## M16 opt-in Curiosity Profile experiment

The founder authorized use of explicit notebook reactions only after activation in the app. The [trial](M16-PROFILE.md) starts with manual choices and a fixed example. Consent and selections expire with the page. The existing notebook remains independent. A persisted model or passive reading history would make it harder to withdraw consent and would retain more personal data.

Use a separate list with a catalog-order comparison so the founder can judge relevance without changing the two scoring engines. Count three distinct inputs as a practical minimum for the prototype. This threshold is uncalibrated. Hand-assigned categories keep each match inspectable but can miss subtler connections. Skip objections at question level because a weak claim says little about interest in a whole topic. Reserve a place for a new category where possible and test whether this preserves surprise. Keep durable learning, automation and any change to ranking outside this decision.

## Readiness review after M16–M19

Return to M10 and [operational assessment](OPERATIONAL-BASELINE.md) with synthetic data as requested. The local receiver used to allow a correction to reference an absent edition. For this rehearsal, hold a correction until the named predecessor has a confirmed receipt. A receipt lookup can recover missing evidence without resending superseded content. This conservative choice can stall a story after a rejected or deliberately skipped edition. Agree on first delivery and recovery semantics with the Planner owner before adoption. The receiver contract, external trial and live handoff remain open.

Measure tie sensitivity in a development script before changing recommendations. Stable selection among equally eligible detours increases catalog coverage in simulation but does not establish owner interest. Keep the deployed order unchanged and collect voluntary observations privately. No passive measurement or automated discovery.

## M11 manual demonstration after PR #17

The founder approved a manually invoked development simulation with zero external spend. Keep the production Worker, private feedback and Planner outside this exercise. Use the existing rankings and a fourteen-day horizon to expose exhaustion of the ten candidates per lens. Abstain once the pool is empty. This reveals the supply limit without generating unverifiable leads.

Use the built-in Node 24 SQLite module only for disposable rehearsal state. It exercises process restarts and transactional writes without another package or Cloudflare changes. A production scheduler would need its own concurrency, budget and operational review. The separate in-memory comparison reproduces the same frozen input without advancing the saved trial.

Prefer a different location for the second lens when possible. Compared with stepping down both rankings, this changes one day with a common location and adds no unique prompts. Whether variety is preferable to a paired exploration remains an owner decision. Keep the published app unchanged. External M10 acceptance, operational validation and any scheduled pilot remain separate decisions.

## M11 public questions in development

The founder authorized public-source discovery after PR #18 with security and prior cost notice. Use two fixed, unauthenticated public data feeds, local calculations and Thai question templates. This avoids arbitrary URL fetching and transmitting private queries. The [source review](M11-PUBLIC.md) records the attribution, known metadata limitations and selection rules. EONET is useful for forming questions about representations on a map. Its point records cannot establish a precise trajectory. The WDI series describes national shares. It cannot establish a local change or its cause.

Keep the previous zero-call simulation intact. The new manual command reserves at most two requests per UTC day and twelve per UTC month per local ledger, with a zero service-fee budget. Charge failures against the request limit and preserve the previous complete batch. A partial report would obscure comparisons across the two sources. Reconsider this tradeoff if one source proves unreliable. No automatic replenishment, scoring, personal feedback use or publication. A distinct prompt is only a candidate until the founder assesses its value and independent review addresses the evidence.

## M11 first reading issue after PR #19

Ship a small, explicitly dated copy of the eight public questions in a separate [reader](M11-DAILY.md). This gives the founder a way to compare two map cuts or three observation years and decide what warrants investigation. The existing ranked catalog drives search, recommendations and persistent notebook IDs. Adding unreviewed leads there would mix evidence states and require decisions about identity, expiry and corrections.

A fixed issue requires another reviewed change to refresh it. Tests compare every displayed observation and citation with the original report. Fetching feeds in the browser would expose requests to third parties and return changing observations. A scheduled Worker would require spend controls, failure recovery and approval. Neither runs here. Keep the existing owner gate and require separate review before live acquisition, saving new IDs, scoring or downstream use.

## M11 photo investigations

The initial data issue concentrated on two themes and several questions already gave away the observation. Test a short trail of five different places with an optional prediction, a source-based explanation, a limitation and a related question. The jump from fishing lights to river color is an editorial invitation. It does not assert a geographic or causal relationship.

Use eight same-origin NASA images for private informational reading with attribution. They add about 1 MB across the trail and remove the need for remote tiles or calls to an image provider in the app. The source links open only on request. The selected guess disappears on leaving the question. Avoid a score, behavioral profile, live feed, new persistence or automatic release. Additional visits use the existing Worker allowance.

## M11 reading order for geography and history

Lead with a place and a question a curious reader can picture. Use a voyage, local practice or surprising observation when supported by a source. Keep identifiers, methods, coordinates and research prompts one step away in expandable source notes. This preserves traceability at the cost of an extra click for specialists. Keep the dates and limits of each comparison visible in the story itself. A modern iceberg observation cannot establish a historical route. National forest shares cannot locate a local change. Check whether a reader can explain the connection unaided before expanding this format.

## M11 connections within a reading issue

Offer two directions after a story. Preserve the existing five-photo sequence and add a detour to it. Handwritten questions can connect people, geography or dates without claiming causation. A fixed set needs manual upkeep but makes the connection legible and testable without ranking, profiling or a new service. Check that each story can reach every other story. Use only browser history for chapter, branch and open-explanation flags. Store no quiz answer. A return restores the explanation, while controls such as the clock can reset. Check privately whether the choices create interest or feel repetitive.

## M11 historical comparisons

Use photographs with individual credits and a schematic to compare the two sites at Abu Simbel. A single before-and-after wipe would suggest that historical photographs share the same viewpoint. The diagram sacrifices physical scale so that both places stay readable on a phone. Label it as illustrative in the control and the caption. Keep the step, diagram position and selected side in the current browser entry when following a question. No reader state goes to the notebook. Recheck visual rights, engineering details and community accounts before any external use.

## M11 story map and reading order

Group the 15 issue entries into four short readings. A single view of all pins would put several polar stories under the same control on a small phone. Keep a fixed geographic dot, displace its numbered control when necessary and offer the same locations as buttons. Show an individual region on zoom. Keep each reference's meaning next to the question and avoid joining different centuries into an apparent travel route. Reuse the local M7 base layers and existing sources. Store the selected ID and zoom flag only in the current history entry when opening a story. Review whether the numbered order helps exploration without obscuring free choice.

## M11 calendar changes in Samoa

Pair the dates with accounts of shipping and working days. Use a fixed pair of seconds on either side of each change. Browser time zone coverage before 1970 can vary, and a live clock would hide the historical event. Test the four local times against Node’s time zone data. Display Bangkok only for the 2011 comparison. The 1892 clock represents a reconstruction. When following a question, keep just the year and side of midnight with the current history entry. Review the historical interpretation separately from the time conversion.

## M11 one call across the date line

Use Bangkok as the reader’s point of reference and compare two fixed New Year’s Eves. Freezing the offsets limits the supported dates but makes the effect of daylight saving visible without a live time service or a device clock. The 25-hour difference in 2011 does not apply to 2025. Show the towns on an inset, with an explicitly schematic divider. The world view alone cannot separate the islands at phone size. A failed map leaves the clocks and controls available. Carry only the year and selected minute in browser navigation history when following a story. Check whether the same-time comparison helps readers separate the calendar change from daylight saving.

## M11 Panama Canal cross section

Preserve the existing satellite direction quiz. Give the lock passage a separate route so readers can explore elevation without losing the map or the previous answer. Represent the original locks with equal visual steps and independent chambers. Each adjacent step either changes the ship’s level in one chamber or moves it horizontally at equal levels. Jump directly to the selected state on chapter changes. The diagram omits water accounting, tidal variation and real transit timing. Keep the selected frame only in the current history entry when following a question. Review whether the ship story makes the link between rainfall, trade and drinking water clear.

## M11 private question comparison

The founder approved one manual comparison under US$1, including a replacement batch after a failed TLS connection. See the [trial design and sources](M11-BLIND.md). The existing Cloudflare model offers a low-cost reference. Compare two OpenAI alternatives on the same short Thai briefs before committing to a provider. Interleave providers per place and balance display positions to limit order effects. A fixed set isolates question writing but cannot measure daily discovery, long-term novelty or retrieval. Keep authored practice separate. No provider receives the founder's ratings.

The UI loads a static survey before the answer key. The development runner uses an exclusive local reservation and never retries a model call on error. A failed request may still be billable. This trades recovery for cost control on a single Cloud workspace. A new checkout lacks the reservation. Any shared or scheduled integration would need durable cross-run accounting, security review and fresh approval. Nothing in this experiment turns on M12 or M20.

## M11 water stories after the model trial

The six displayable questions cover three places. An opening repeated across two places, and broad prompts about past life offered few clues about where to begin. Test concrete choices and two views of a place in a [separate editorial preview](M11-WATER.md). New sources change what a writer can ask. Mixing these drafts into the blind test would confound the model comparison. Keep the original review intact, require no guesses or scores, and leave the production reader unchanged. A missing model response cannot establish reader preference. Provider selection, independent claim checks and the time saved by any future automation remain open.

## M11 reader review

The founder requested editorial review, a Daily Discovery improvement and criteria before M12. Present the same issue as six manually switchable groups. A date-based rotation could imply fresh acquisition and hide some stories. Keep the full reader directly reachable. The private worksheet takes manual answers, so it can distinguish skipping from absence without click tracking. Optional file transfer leaves retention with the reader. The [review thresholds](M11-READINESS.md) are proposed, independent from AI evaluation and production approval.

## M11.4 · Separate story choice from question writing

The founder approved preparation after PR #28 and requested a cost notice before live requests. A shared shortlist gives all three models the same questions to tackle. Letting each write only its own picks would mix subject preference with writing quality. Pool nominations, retain individual ranks, allow abstentions, freeze both prompt variants and show their names only after the reader confirms. Extra writing calls increase the [proposed budget](M11-ROUND-TWO.md). Different format checks and clues complicate interpretation, so report omissions separately and inspect matched pairs. Keep the old paid run closed. No permanent model, schedule, infrastructure or M12 decision follows.

Keep the paired review for reproducibility. M11.4 accounts for nominations separately, while M11.5 already includes nominations in model totals. Keep both modes outside the production bundle.

## M11.5 editorial relevance

Use relevance and significance to filter the research queue before drafting. Clever phrasing alone leaves the topic unchanged. The [trial](M11-RELEVANCE.md) uses the proposed six weights and experimental minimum scores. Its eight examples and scores are editorial judgements. Showing multiple themes gives a broader first screen at the cost of strict score order. Keep choices ephemeral and visible to the reader. This precludes longitudinal measurement and protects private interests. Hold publication, model selection and automation pending separate evidence and approval.

## M11 evidence retrieval before writing

The founder approved the water-story direction. Separate the search decision from wording. Use a bounded public index with linked observations, stable topic keys, source locators, distinct publisher checks and an explicit option to abstain. A second publisher may provide only context. Require independent human review of the specific claim before any promotion.

The [rehearsal](M11-INQUIRY.md) uses deterministic selection and authored examples to test the same interface that accepts fresh model replies. It avoids a new paid run and preserves the prior experiment. The cost is limited coverage and no evidence yet of model improvement on unseen material. Continue to treat the two numeric feeds as research signals. Their future titles use ordinary language and their identifiers stay in the source trail. Do not attach local history to a live feed automatically.

## M11.5 · Shared shortlist for the relevance trial

Use the [same six new briefs](M11-RELEVANCE-TRIAL.md) across providers, pooling nominations before drafting. This caps the experiment at twelve requests and permits comparisons within a topic. It does not isolate prompt effects or measure internet search. Keep the original handwritten examples and the two earlier comparisons separate. The one-off budget confers no permanent access.

## M11.6 · Read three full stories before deciding on M12

The founder approved a private [three-story reading prototype](M11-DEEP.md). Use authored chapters, local attributed photographs and small interactive illustrations. This allows the founder to assess reading depth separately from the existing AI question trial. A simplified water section avoids unsupported flood predictions. The Partition chronology omits disputed map geometry. The Thai food piece keeps the missing local evidence visible. Use static source notes for this review, leaving any Research Lab write, automation or paid generation for a separate decision. No publication or deployment.

## M12.1 · Offline comparison before external research

The founder approved merging #33 and starting M12 with advance cost notice. Start with repeated comparisons across the three reviewed reading drafts. [The offline workflow](M12-RESEARCH.md) locates passages and compares structured observations, retains conflicting evidence, groups source checks and exercises the existing Research Lab policy in memory. Manual scope and source indexing costs time and limits coverage. Measure that work alongside any savings. No live extraction, paid call, production case, publication or scheduler is enabled. Revisit provider choices and costs before live work.

## M12.1 · Separate reading from editorial checks

The founder wants fluid reading on accurate information. Begin with the narrative, offer the brief answer on demand and collect citations and technical notes at the end. Preserve limitations that affect the answer in the text itself. The research tool stays separate with no reader checklist. Retain the original research controls and carry the displacement estimates into a locatable endnote. The three revised story snapshots were rechecked against the twelve indexed passages. Independent review remains pending.

## M12.2 · Searchable names and one grounded story

The founder approved merging #34 and starting M12.2 with advance cost notice. English names in parentheses help readers continue a search. Introduce them at first mention in the article, leave subsequent mentions short and keep the endnotes optional. The first experiment uses one authored story and [selected public evidence](M12-FIELDWORK.md). Local unit extraction and numerical comparison are repeatable, while the selection, interpretation and story remain editorial. This limits coverage but makes mismatches visible before trying a model. A one-call estimate is a proposal only. Live inference, a production provider choice and publication are open decisions.

## M12.2 · One short reading trial

The founder approved merging #35 and a single OpenAI Responses request for the Greenland story, budgeted at USD 0.50 before tax. Keep public notes separate from the existing article. A three-paragraph draft lets us assess a single opening, transition and ending without asking the reader to score anything. Sources remain optional. This scoped writing exercise cannot establish research independence, verify facts automatically or select a production provider. Never retry an uncertain request. Keep transport, reservations, provider output and reader impressions out of version control.

## M12.3 · Research a full article from the question alone

The founder approved merging #36 and a single GPT-6.3 Astra High trial with public web search, up to eight actions, estimated USD 2.15 before tax. Reuse the question for comparison but withhold previous drafts, suggested sources and extracted answers. This tests source selection and storytelling together. It cannot isolate the effect of length or establish a production provider. Show compact inline links in a private proof so readers can follow them without completing a review. Keep the earlier interactive illustration clearly attributed. No production integration, release or retry follows from this trial.

## M12.4 · Three independent research drafts

After approval of #37, keep the M12.3 writing method fixed for three editor-selected questions in one authorized batch. Isolate each context, reserve all attempts once and stop on uncertain transport. Comparing raw citations, editorial changes and reader enjoyment separately helps identify the work that an attractive finished page can hide. Keep the private reading copies outside the Worker and repository. The USD 6.40 trial is closed. Further inference needs a new decision.

## M12.5 · Reusable story preparation

After approval of #38, separate research selection from writing and rendering. Use public notes already available to build a repeatable offline path before considering further paid inference. Keep a paragraph trace behind the reader, group links after chapters and keep necessary qualifiers visible. A soft density warning preserves useful numbers. An exact draft fingerprint detects edits. Neither signal authorizes publication. Keep the original web trials frozen for comparison.

## M12.6 · A manual issue in the development reader

Exercise the whole path on one fixed, authored public example before enabling new model work. Reuse the M11 relevance weights and M12.5 paragraph checks. Keep selection reasons after the story so the reader can follow the narrative without grading it. For a proposed live evaluation, a single bounded request would combine discovery and writing. This reduces calls and also lets the writer influence the shortlist. Recalculate the scores locally and hold mismatches. An editor still needs to compare the prose with the actual sources. Keep the development compiler separate from any transport, the production Worker, the notebook and publication decisions. A new request requires explicit cost approval.

## M13 · Let the reader choose the angle

Following the merges of #39 and #40, skip the proposed paid M12.6 request and proceed with the M13 development comparison. Start with annotated public examples and transparent criteria. This keeps sources shared, avoids transmitting private drafts, and lets the reader reject the recommendation. It requires manual annotation for new subjects and leaves recommendation accuracy on unseen stories open. Keep the edit state in the page, accepting loss on reload to avoid writing into real assignments or altering approvals. Continuing to M13 does not validate the M12 automated workflow, enable scheduled work or authorize a deployment.

## M13.2 · Share the writing form and keep the development revisions separate

After approval and merge of #41, connect selected angles directly to the existing Editorial Bridge writing fields and Story type. The six development stories have no matching private lead IDs. A generic route would open an unrelated lead and risk edits to the wrong story. Use page-memory revisions keyed by story and brand, with explicit preview, save and opening replacement. This gives up persistence on reload and prevents the development reader from writing to private cases. Continue to require separate review of evidence, access, identifiers and cost before a live connection. No provider request or publishing decision is authorized by a draft.

## Online access after M13.2

Keep the reader and temporary writing desk separable from the authenticated owner notebook. Use an owner-only static edition for direct access through ChatGPT and retain the existing Cloudflare Access and JWT checks on the full application. The static edition is a snapshot and has no way to read, write or sync the private database. The Worker package uses a fixed allowlist, compiles the authored example offline and keeps the research comparison tooling in development. Neither publication changes a draft's review status.

## M13.3–M13.5 · One owner entry point, separate research and writing

Use the existing private Site for the library, daily issues and two-brand writing desk. Sites D1 allows cross-device drafts with no new account credentials. Keep the original Cloudflare application isolated because the two identity systems do not provide a verified data migration. The small per-topic revision book trades a bounded document size and conservative cross-brand conflicts for atomic saves and version checks.

Use a linked ChatGPT schedule for discovery, research and writing. This uses existing plan allowances and avoids new metered model calls. Initial timing is 06:00 Bangkok time, with five stories per edition. Explicit interests affect ordering only. A daily task cannot read private preferences or drafts. Research may finish late, skip a day or make mistakes. Preserve dated archives, source links and manual control of publication. Revisit the delivery window and acceptance rate after live operation.

## M13.6 · Keep a single owner Site and preserve the original data

Bring the interactive application and its existing handlers to the reader's origin. Separate the access adapter from the domain logic. A second login or a cross-origin proxy would keep two access sessions and expose more credentials. A single owner-approved, read-only copy of the old database preserves historical revision numbers without granting permanent Cloudflare access. The source remains a separate archive and later changes there can diverge. The reader and explorer share a shelf while retaining separate evidence and approval rules. No additional provider, model call, recurring transfer or public access is required.

## M13.7 through M13.10 · Connect reading by topic

Use the same stable IDs across five sections and retain older tools behind contextual links. A single reading index gives daily stories and prior questions the same entry points without rewriting historical records or equating the new lightweight comparisons with saved research runs. This adds a bounded working set of recent issues and a lookup for older requested topics. Keep place sources visible and distinguish reference points from exact routes.

Keep private research and morning requests as separate actions. Use the existing owner-only task with at most one requested continuation in a five-story issue. This avoids an additional model integration and limits disclosure, with a wait until the next successful edition. Store explicit interest responses only after opt-in and require separate consent to share a broad theme. Do not infer interests from browsing. Revisit the single-owner assignment model before any audience change.

## M14 · Monthly editorial suggestions

Use monthly shortlists under Studio and leave publication timing to the Social Media Planner. Four ideas keep the selection reversible and small, at the cost of coarse percentages. Compare against the existing per-channel targets without quotas. Apply transparent [timing and balance rules](M14-CALENDAR.md) to the catalog, with no paid inference or outside calendars. Retain the public topic ID and outline pillar only for each choice. A separate personal source-review date prompts a new look after 90 days or when the reference list changes. It cannot certify the underlying facts. Revisit the shortlist size and reminder interval after owner review.

## M15 · Private reading feedback

Reuse existing explicit reactions on the private Site and compare with a deterministic selection from the same catalog. Keep one place for a theme without votes when possible. A list sorted only by existing interests could narrow exploration. The tradeoff is a smaller set when themes run out. Show a route back to the source choice, support removal and keep social analytics with the Planner. This first version tests whether these suggestions help the reader. It neither measures audience performance nor changes the morning writer, consent defaults or monthly editorial plan.

## Stage 3 · Reader integration before model evaluation

Fix the documented M16 tie bias before attributing variety to a new model. Keep the existing two nearby recommendations and change only an equally ranked detour. Reusing the original M17 evidence view avoids copying private assessments into shared reading metadata. Selecting another pair or month changes the comparison only. Preserve the difference between curated questions, directional claims and geographic estimates.

Freeze three public prompts for an offline evaluation rehearsal. Keep individual missing scores visible in the paired sample counts. A weighted overall winner could conceal a fabricated source or an unreviewed answer, so the tool reports separate metrics and explicit blockers. [M20 readiness](M20-READINESS.md) does not authorize a paid request or training.

## M10 · Return to brand content

**Confirmed** — Pause at M20 and prioritize content for หมอๆ ตะลุยโลก and Patourlogy.

**Implementation** — Use the existing private book and the two channels already in the pillar mix. Share the master paragraphs with Facebook to avoid two drifting versions of the same text. Store the optional Instagram caption in the same brand revision. Saving and restoring act on both channels together. The owner can still use the reading library without choosing any brand.

A separate publication queue would require agreement on the external receiver and controls. Keep the simulated adapter outside the reader. A clipboard draft is explicitly marked internal and conveys no approval. Rights, source checks and an approved package remain prerequisites to external delivery.

### M10 · Start with the article

The founder asked for simpler navigation. Reuse the private writing dialog inside the reader so the owner can close it and keep reading. A click chooses one or both angles explicitly. Retain manual angle selection and block writing on held topics. Opening research or writing never queues a follow-up, stores a draft, calls a provider or sends a package. The cost of this choice is that reading pages load the shared angle catalog and editor styles. The editor code and saved revisions load only on demand.

## M10.3–M10.6 · One writing destination

Keep reading and writing separate while putting a direct editor at the end of each eligible story. The selected channel and preview state belong to the editor session. Switching brands changes the text and preserves the channel. Opening the editor afresh starts on Facebook. The owner can change title and angle under a disclosure.

Preserve the owner and topic key. Validate a proposed set of one or two drafts against the final peer versions before updating the book. The existing compare-and-swap write rejects stale edits for the whole set. This avoids partial saves and keeps old history accessible without schema changes. The 110,000-byte request limit applies to the pair as a whole. Large submissions can be edited individually. The existing single-brand request and explicit per-brand deletion remain supported. Reading and writing never submit work for publication.

## M10.7 · One selected story per morning

The founder wants four posts based solely on articles they choose. Reuse the existing ChatGPT task and its private guide. This preserves the current schedule and avoids a second inference service or API key. The tradeoff is waiting for an active morning and sharing the plan allowance with the daily edition. Pausing the edition pauses both. A once-per-day marker in delivery survives dismissal of a finished set.

Keep pending selections and results in a separate owner-scoped table. Repeated selection is idempotent. An opaque ticket binds the service reply to the pending selection even if the reader cancels and selects the same article again. Only the public article and source context pass to the writer. The application checks format and distinct openings, while the reader retains editorial judgment. Existing version checks and explicit saves protect prior work. No result conveys approval or initiates publication.

## M10 · Visual comparison before publication

The owner requested Single Post, Carousel and Album previews with Patourlogy's existing identity and a related, distinct identity for หมอๆ ตะลุยโลก. Use a side-by-side comparison with a shared layout selector and preserve the existing per-brand writing workflow. Store an optional channel layout map only on explicit draft save. Older revisions remain readable. No migration or new provider is needed.

Keep the original brand assets in the private Site. Reuse existing reading visuals with attribution and local photo previews in memory. This keeps the owner in control of image rights and avoids uploading files or generating synthetic destination photography. The tradeoff is that choosing photos again is necessary after reloading. Layout previews are private planning aids. Export, publication, Planner integration and M20 remain outside scope.

### Patourlogy feed references

Use the new examples to guide visual hierarchy, keeping the original brand palette and typography. Two square crops preserve one wide view across the Facebook album. Keep single-image and carousel covers portrait. Store the optional treatment only for a chosen Patourlogy layout on the same channel. Earlier layout revisions default to the original cover. Local photo previews remain transient. The examples do not authorize copying another brand's material or offering a trip.

### Travel Stories boards

Keep the supplied mock itinerary and fares in a labeled preview with a hide switch. Mapping them to arbitrary stories would risk showing an unverified offer. The board reuses the private brand kit and ships credited, licensed photo thumbnails. Its five-scene player uses browser timing and has no encoder or external service. This lets the owner assess pacing and crops before deciding whether to extend draft formats or build export. Real itinerary terms and publication rights remain separate review items.

### Portrait and square posters

Keep Single Post intact for existing drafts. Add Poster 4:5 and Square 1:1 as explicit single-image layout choices using the same versioned channel fields. Both use the first photo and their own text placement. This avoids migrating prior drafts or changing carousel and album crops. Travel Stories uses a temporary size switch shared by the board and its enlarged poster view. Patagonia uses editorial captions without a fare. The sample itinerary remains limited to the Madagascar and Réunion board.

### Mobile format selection

Opening every comparison in Album obscured the saved layout. On narrow screens the global selector also scrolled out of view before reaching the Patourlogy card. Use the saved brand and channel selection first, with a portrait poster for unset layouts. Provide local format controls within each card and keep the top selector for comparing both brands together. Preview changes stay in the tab until the owner applies and saves a draft. No existing layout records are rewritten.

### หมอๆ ตะลุยโลก identity proposal

Keep the confirmed Connected World concept and English line. Replace the provisional orbit icon with a question set into a globe so the curiosity lens is visible at avatar scale. Reuse the two-brand type system and keep a separate petrol and lime palette with mint and ivory support. The downloadable kit uses outlined lettering to preserve Thai shaping. Its covers are original vector illustrations for review, independent of live draft text. The design has no new image service, paid model, social account connection or external publication.

### M10 · One owner visit per week

Reuse the existing daily writer and FIFO queue. The owner can select several public articles in one sitting and review results together at the next visit. A rolling queue allows extra setup visits and missed weeks without resetting unfinished work. The three-story suggestion favors varied lenses and remains optional. Ranking alone never authorizes a rewrite.

Keep the review date on the private result and allow undo. Saved drafts, approval and delivery remain independent. A single guarded insert rejects the full proposed list when another tab creates a conflicting draft or fills the available slots. There is no new scheduler, provider, migration or telemetry. Whether three topics fit the owner's weekly time budget remains open.

### M10 · One daily story for หมอๆ ตะลุยโลก

The owner's daily goal supersedes the trial suggestion of three stories a week for this brand. Count one topic across its two channel variants. Keep the four-copy writer and existing Patourlogy workflow intact. Selecting seven topics requires explicit confirmation, uses the existing daily quota and may take a week to build the first set.

Use a rolling seven-day private plan beginning tomorrow in Bangkok. Store the optional date on the owner's completed result. A guarded update rejects an entire conflicting fill and never reuses a prior assignment. Dates do not indicate approval or publication. Removing the AI result removes the assignment, while removing only the future date preserves all writing. An unattended writer can skip a story or miss a day, so show gaps rather than promising seven completed posts. A reserve of reviewed results may help after the initial week.

### M10 · Seven-story reserve

One regular result per day cannot grow a buffer at the same rate as daily use. Keep the current morning task and add an independent, explicitly selected queue for up to one extra หมอๆ ตะลุยโลก story per active day. The extra request produces two channel texts without a Patourlogy requirement. Reuse the existing owner-scoped request and JSON result. A pending reserve has a pending marker, while the original queue continues to use a null result. This requires no migration or extra scheduled task.

Limit the combined reserve to seven places including unfinished requests. Require review and explicit date selection before using reserve copy. Keep reviewed items out of routine date fills until the owner explicitly draws from the reserve. Saving a date releases capacity atomically. Approval, external posting, paid calls and the selection of real stories remain separate decisions.
