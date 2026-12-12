# World Discovery Engine

**Discovery before Content.** Follow a map, ask a question and trace the evidence behind an unexpected connection. A discovery can stay private forever.

The **M1 Interactive UI Prototype** runs in Codex Cloud with Thai-first demo questions. [Try the walkthrough and see screenshots](docs/M1-REVIEW.md). Start at Discover, follow a linked question and return to your trail. All claims and relationships are unverified. Refreshing clears saves, feedback and assignments.

## M2 private deployment

[Deployment, verification and rollback](docs/M2-DEPLOYMENT.md) cover the Worker and Cloudflare Access. Run `npm test` for the build and authorization tests. Run `npm run check:worker` to package without deploying. Never publish the Vite output separately.

## Cloud development

Use Node 24 and npm in the cloud workspace. Run `npm ci` and `npm run dev` for development. Run `npm run build` for strict type checking and the Vite build. For an owner-only Cloud preview, bind `npm run preview -- --host 0.0.0.0 --port 3000 --strictPort` to the configured preview port. Set `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` to the exact hostname of that environment's HTTP portal if needed. This demo preview has no Cloudflare access controls. Keep it limited to the test environment and public-safe fixtures.

With the preview running on port 3000, run `python tests/walkthrough.py` in Codex Cloud using its existing Playwright and Chromium. Pass `--screenshots docs/screenshots` only to refresh the tracked captures. These browser tools are independent of the app runtime.

See [current status](docs/PROJECT-STATUS.md) and the [decision log](docs/DECISIONS.md). **Confirmed** records founder requirements. **Proposed** identifies design defaults for review. **Open** identifies decisions still pending.

## Review guide

| Question | Read |
| --- | --- |
| What makes a discovery worthwhile? | [Product vision and MVP](docs/PRODUCT-VISION.md) · [Founder DNA](docs/FOUNDER-DNA.md) |
| Which perspective fits? | [Brand DNA](docs/BRAND-DNA.md) · [Content pillars](docs/CONTENT-PILLARS.md) · [Editorial rules](docs/EDITORIAL-RULES.md) |
| How do we rank and verify a lead? | [Discovery engine and benchmark](docs/DISCOVERY-ENGINE.md) · [Research protocol](docs/RESEARCH-PROTOCOL.md) |
| How will it work? | [Architecture and data](docs/ARCHITECTURE.md) · [Atlas UX and M1 plan](docs/UX-UI-DESIGN.md) · [Planner contract](docs/INTEGRATION-CONTRACT.md) |
| What counts as done? | [Milestones and acceptance](docs/ROADMAP.md) · [Contributor instructions](AGENTS.md) |

## Configuration

[Brands](config/brands.json), [pillars](config/content-pillars.json), [scoring](config/discovery-scoring.json), [editorial policy](config/editorial-rules.json) and [benchmark seeds](config/benchmark.json) are reviewable data. M1 uses the brand names and lenses. Scoring, verification and publishing remain disabled. IDs link records across files. Percentages are whole points out of 100. Keep each brand/channel distribution and each engine weight set at 100 independently. Change the configuration and its document together. Resolve conflicts against confirmed requirements before use.
