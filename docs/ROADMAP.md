# Implementation roadmap

This table covers Stage 1 — BUILD, M0–M10. The sequence is confirmed and the detailed acceptance tests are proposed. The original M3 private notebook remains the proposed [MVP checkpoint](PRODUCT-VISION.md#proposed-mvp-boundary). Later capabilities add separate acceptance checks. Verify earlier paths still work. An unmet safety check blocks the affected capability.

See [project status](PROJECT-STATUS.md) for live and development results. The [long-term vision](LONG-TERM-VISION.md), [future roadmap](FUTURE-ROADMAP.md) and [ecosystem strategy](ECOSYSTEM-STRATEGY.md) guide later decisions. Future milestones and product versions carry no implementation authorization.

| Milestone | Deliverable | Acceptance test |
| --- | --- | --- |
| M0 — Product Foundation | Product, architecture, policy, machine-readable settings and review plan | All 15 requested Markdown paths exist, links resolve, JSON parses, distributions and weights total correctly, ten seeds remain unverified. Record decisions, next task and review status. No runtime or deployment. |
| M1 — Interactive UI Prototype | [Session-only exploration](UX-UI-DESIGN.md) | Build and type checks pass. On desktop, tablet and mobile, follow a related question and return, inspect evidence gaps, save, give feedback and route independently. Reload resets with warning. No external integration. |
| M2 — Cloudflare deployment and private access | Approved private Worker and Static Assets deployment behind Access | Authorized founder opens the build. Anonymous and unauthorized users cannot retrieve private assets or API data via any host. Check direct URLs, secret exposure, usage limits and rollback. |
| M3 — Persistent discoveries, Story Bank, and founder feedback | Private MVP with D1-backed records | Save, reload from another authorized session, retrieve research status, reverse feedback and preserve separate brand assignments. Test all ten actions, owner isolation, migration and recovery. |
| M4 — Curiosity Engine | Adjustable curiosity ranking and explanations | Run all ten seeds, record inputs, reasons and duplicate checks. A 90-point lead with no support remains research-only. A weight change produces a reproducible new run. |
| M5 — Experience Engine | Independent destination and experience ranking | Reuse seeds, explain seasonality and constraints, identify a product opportunity and test zero, one and two brand paths. A perfect score cannot override the gate or change Curiosity ratings. |
| M6 — Research and Evidence System | Full cases, traceability and review | Trace claim to locator and independent check, reject circular sourcing and unsupported causation, reopen a disputed case and invalidate affected approvals. Test expert review and missing rights. |
| M7 — Interactive Atlas | Licensed geographic exploration | Select a place, open a related discovery and return to the same viewport. Verify real data, precision, credits, accessible list and behavior when layers fail. Add terrain or satellite only after review. |
| M8 — Knowledge Connections | Evidence-aware graph traversal | Follow a multi-hop path and inspect each edge. Distinguish disputed links, avoid inferred causality, handle cycles and return to the original question. |
| M9 — Editorial Bridge | Reviewed story packages | Produce separate valid packages from shared research. Reject missing sources, invalid pillars, expired rights and stale approvals. Inspect locally within the cloud workspace without sending. |
| M10 — External Social Media Planner Integration | Agreed authenticated adapter | Verify accepted receipt, replay without duplication, rejection, timeout recovery and correction against an authorized test receiver. No scheduling or publishing in this product. |

## Dependencies and sequencing

M1–M5 keep unsupported work in research-only status. Before M6, use manual checks or block eligibility if required evidence cannot be represented. M4 and M5 can use curated candidates without paid providers. Full expert and rights controls precede any handoff. Evaluate discovery quality before considering orchestration and validate simple ranking before fine-tuning.

## Founder-approved prototype sequence

Keep the strategic milestone IDs. The founder approved steps 1–3 for early testing and asked to continue after trying the prototypes. After M19 the founder authorized an opt-in M16 trial. M10 acceptance remains open. This changes the order of experiments. Completion of a prototype leaves the corresponding full milestone open.

1. **Stage 1 refinement.** Reproduce the [review findings](STAGE-1-REVIEW.md) with synthetic records. Preserve brand when returning from research, retrieve current private work, surface missing save fields on mobile and compare concurrent edits before discarding any work.
2. **M17 prototype.** Inspect a directed relationship from either endpoint. Trace the current source revision, contradictory evidence and review limits. Confirm correction or erasure changes what the destination can see. Never infer the reverse claim.
3. **M18 prototype.** Offer a cross-disciplinary question and a concrete check from each starting point. Compare reach and repeated paths against the Stage 1 baseline. Test whether a founder chooses to follow a surprising lead without a brand.
4. **[M19 prototype](M19-COMPARISON.md).** Compare a directed pair and a manually chosen pair. Switch month, inspect the scale and time limits, and return to the selected view. A shared pin cannot stand in for both study locations.
5. **[M16 prototype](M16-PROFILE.md).** Try three distinct choices, inspect reasons and compare catalog order. Reserve room for a new theme when available. Use current notebook reactions only after activation in this tab. Check that stopping or reloading leaves the notebook intact.
6. **Operational validation.** Use the [synthetic baseline](OPERATIONAL-BASELINE.md) to prepare for review. Evaluate voluntary use, evidence quality, friction and cost after BUILD. Assess Planner acceptance separately. The suggested review intervals remain flexible.
7. **M11–M15.** The founder authorized a [manually invoked M11 simulation](M11-TRIAL.md) in development with demonstration questions and zero external spend. After that rehearsal, the founder approved [manual public-source discovery](M11-PUBLIC.md) in development with notice before any costs. The [Daily Discovery reader](M11-DAILY.md) links five hand-picked photo investigations, eight map stories and two historical features. Check that readers can use the map or the location list to open all 15 stories, return to the same place and distinguish geographic anchors from travel routes. Check that readers can follow either question and return to the previous chapter. Check whether the place and story make sense without specialist codes or methods. Check whether the reader can inspect an image, question an explanation and follow a connection without giving feedback. Keep newly proposed questions separate from ranked prompts pending review. M10 acceptance and operational validation stay open. Seek separate approval to automate only workflows with demonstrated value and agreed cost and safety limits.

## Boundary after M10

M10 external acceptance remains open. The [development rehearsal](M10-PLANNER.md) uses synthetic data. External acceptance still requires an agreed contract and an authorized test receiver. After BUILD is complete, use the [operational review](LONG-TERM-VISION.md#operational-validation-between-build-and-operate) to assess readiness for substantial Stage 2 work.

The original M11 — Automated Discovery and Optimization is retained here for traceability. The [future roadmap](FUTURE-ROADMAP.md) separates daily discovery (M11), performance feedback (M15) and model evaluation (M20). Preserve the original proposed checks for any later automation trial. Compare bounded runs against a frozen baseline and founder judgments. Confirm measurable benefit against agreed targets. Exercise spend caps, stop control, duplicate prevention, failure recovery and rollback. No automatic publication.
