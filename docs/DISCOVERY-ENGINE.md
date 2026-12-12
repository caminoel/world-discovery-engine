# Discovery engine

## Confirmed exploration method

**Observe → Question → Geography → History → Connection → Consequence → Today.** Skip irrelevant steps. A question can lead to more questions. Favor surprising, educational, visually explainable connections across disciplines with reliable support. Reject generic trivia, recycled lists, fabricated links, unsupported causal leaps and misleading hooks.

| Lens | Look for | Ask before investing |
| --- | --- | --- |
| Curiosity | Unexpected links across regions, strange borders, names, migration, historical effects, physical geography, satellite observations and scientific explanations | What would change our understanding? What else could explain this pattern? |
| Experience | Extraordinary places, seasonal phenomena, wildlife, culture, stays, transport, expeditions, possible routes and product opportunities | What can someone experience here specifically? When, under what constraints and with what evidence? |

## Proposed workflow

1. Accept a seed, map observation or saved question. Normalize aliases, place and period. Check prior questions and dismissals. Offer a new angle on a repeated entity only when the question differs materially.
2. Draft one focused question per useful lens. Keep both optional. Suggest a related entity, why it matters, a visual test and a way to disprove the proposed connection. Label every unsupported edge.
3. Save as a lead, optionally score for research priority and open a [research case](RESEARCH-PROTOCOL.md). Keep incomplete leads browsable. Display missing evidence and the next check.
4. Recompute the mandatory gate on every evidence change. Separate research-only results from evidence-ready results before ordering either list. Preserve the reasons and input version.
5. Let the founder follow a detour, save, respond, route to one or both brand queues, or stop. Routing does not approve a story. Check the gate again at handoff.

**Walkthrough · unverified seed.** Observe the name Tambora. Ask whether an eruption could affect a distant harvest. Identify candidate regions and dates to check. Compare climate records, local accounts and other possible drivers. Ask what evidence could connect them. Leave consequences and today's relevance blank until supported. A missing chronology blocks a causal assertion.

## Scoring

[Configuration](../config/discovery-scoring.json) is adjustable. **Confirmed Curiosity weights** are curiosity 20%, connection 25%, surprise 15%, educational value 15%, visual potential 15% and source reliability 10%. **Proposed Experience weights** are experiential uniqueness 25%, destination appeal 20%, seasonality 10%, brand alignment 20%, visual potential 15% and commercial relevance 10%. Score each lens independently. Commercial relevance cannot establish feasibility or evidence.

**Proposed calculation** — Record each input from 0 (absent or poor) through 3 (specific and useful) to 5 (exceptional), with a short reason. Missing inputs produce “unscored”. Validate bounds and nonnegative weights totaling 100 per lens. Compute `sum(weight × rating) / 5` out of 100. Round only for display. Break ties by stable discovery ID. Store raw inputs, config version, result and gate reasons. Rerank on config changes without rewriting past evaluations.

For reliability use the weakest material claim's reviewed support. Missing support earns 0, limited support 2, reliable support 5. A lead with five perfect creative ratings and zero support scores 90 for Curiosity and stays research-only. Even an Experience score of 100 cannot pass without evidence. Gate rules live in [editorial policy](../config/editorial-rules.json). Never infer trust from popularity, founder interest or the model's confidence.

## Founder feedback

**Confirmed actions, proposed effects.** Append an event with actor, discovery, optional brand, action, timestamp, reason and ranking version. Allow reversal by referencing the earlier event. Keep research history.

| Action | Immediate effect |
| --- | --- |
| Fascinating | Mark strong interest |
| Explore Further | Offer another branch or research question |
| Too Obvious | Record prior familiarity |
| Too Superficial | Request depth and a mechanism |
| Weak Connection | Flag the edge for review |
| Not Credible | Suspend eligibility pending evidence review |
| Save for Research | Save and queue a case |
| Send to หมอๆ ตะลุยโลก | Add only that brand to review |
| Send to Patourlogy | Add only that brand to review |
| Product Opportunity | Flag feasibility research without creating a product |

Start with explicit filters and duplicate suppression. Later compare the baseline with a simple preference tie-break among equally scored eligible items by topic and lens. Show the reason, support reset and retain unfamiliar topics. Evaluate on fresh sessions before applying automatically. Credibility flags trigger review independent of preference. No fine-tuning before validating simpler ranking.

## Benchmark design

The [ten seeds](../config/benchmark.json) contain questions only. **Proposed protocol** — Freeze seed, configuration, model or manual method, corpus date and output per run. Generate comparable leads per lens, preserving abstentions. Review blind to method where practical. Record reviewer, dimension, reason and source checks. Only the founder rates interest. Leave unavailable judgments null.

| Dimension | 0 | 3 | 5 |
| --- | --- | --- | --- |
| Discovery quality | Generic | Focused | Opens a compelling new question |
| Connection quality | Arbitrary | Plausible and labeled | Specific mechanism with independent support |
| Research depth | No plan | Locates useful evidence | Tests rival explanations |
| Factual accuracy | False or invented | Claims checked with stated limits | All material details independently corroborated |
| Visual potential | Decorative | Useful comparison | A feasible visual tests the central question |
| Founder interest | Dismiss | Save | Voluntarily pursue a detour |

Use intermediate scores between anchors. Compare per-dimension medians, coverage, duplicate counts, gate failures and founder choices against the previous run. A question with no assertions has no accuracy score. Report any fabrication or false verification separately as a release blocker. Open decisions include pass targets and benchmark expansion after founder review.
