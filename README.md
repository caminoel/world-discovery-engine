# World Discovery Engine

**Discovery before Content.** Follow a map, ask a question and trace the evidence behind an unexpected connection. A discovery can stay private forever.

This repository contains the M0 product and architecture foundation. There is no app to run, infrastructure to connect or dependency to install. Start with [current status](docs/PROJECT-STATUS.md) and the [decision log](docs/DECISIONS.md). **Confirmed** records founder requirements. **Proposed** identifies design defaults for review. **Open** identifies decisions still pending.

## Review guide

| Question | Read |
| --- | --- |
| What makes a discovery worthwhile? | [Product vision and MVP](docs/PRODUCT-VISION.md) · [Founder DNA](docs/FOUNDER-DNA.md) |
| Which perspective fits? | [Brand DNA](docs/BRAND-DNA.md) · [Content pillars](docs/CONTENT-PILLARS.md) · [Editorial rules](docs/EDITORIAL-RULES.md) |
| How do we rank and verify a lead? | [Discovery engine and benchmark](docs/DISCOVERY-ENGINE.md) · [Research protocol](docs/RESEARCH-PROTOCOL.md) |
| How will it work? | [Architecture and data](docs/ARCHITECTURE.md) · [Atlas UX and M1 plan](docs/UX-UI-DESIGN.md) · [Planner contract](docs/INTEGRATION-CONTRACT.md) |
| What counts as done? | [Milestones and acceptance](docs/ROADMAP.md) · [Contributor instructions](AGENTS.md) |

## Configuration

[Brands](config/brands.json), [pillars](config/content-pillars.json), [scoring](config/discovery-scoring.json), [editorial policy](config/editorial-rules.json) and [benchmark seeds](config/benchmark.json) are reviewable data. No rules execute yet. IDs link records across files. Percentages are whole points out of 100. Keep each brand/channel distribution and each engine weight set at 100 independently. Change the configuration and its document together. Resolve conflicts against confirmed requirements before use.
