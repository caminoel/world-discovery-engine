# World Discovery Engine

**Discovery before Content.** Follow a map, ask a question and trace the evidence behind an unexpected connection. A discovery can stay private forever.

Try the [M11.5 topic selection preview](docs/M11-RELEVANCE.md) at `/focus/` on the development review server. It includes eight illustrated drafts and a title-only view.

The [M11 reading checkpoint](docs/M11-READINESS.md) covers six sets of three stories, the editorial audit and an optional private seven-day worksheet. The original full issue remains at `#daily/all`.

Open **Daily Discovery** from Discover or use `#daily` for the [first reading issue](docs/M11-DAILY.md). Select **แผนที่เรื่องเล่า** or open `#daily/atlas` to choose one of four themes and locate a story. Zoom to a pin, open the story and return to the same selection. Try raising a ship to Lake Gatun and lowering it again at `#daily/locks`. Try a simulated call at `#daily/midnight` and compare the dates in Bangkok, Apia and Pago Pago on New Year’s Eve in 2011 and 2025. Open `#daily/samoa` and advance one second at midnight to compare a missing Friday with a repeated Monday. Explore the relocation of Abu Simbel and try a schematic water level at `#daily/nile`. Open `#daily/south` to follow Cook and Shackleton across 141 years on South Georgia. Each of the 18 stories offers two ways to continue. Explore five photo stories or choose **อ่านเรื่องประวัติศาสตร์** for historical journeys. Eight map stories open with places and people. Expand the sources for the original observations and research questions. All remain open for review. This is a fixed snapshot with no automatic updates.

Run `npm run --silent trial:round-two -- plan` or `npm run --silent trial:round-two -- rehearse` for the [second M11 comparison](docs/M11-ROUND-TWO.md). Both commands run offline.

Run `npm run --silent trial:discovery -- find` for the [M11 evidence search and question rehearsal](docs/M11-INQUIRY.md). Search locally with a Thai term such as `เกาะ`. The model instructions now separate finding a telling detail from writing a question. The rehearsal uses authored responses and has no paid connection.

Try [รอยน้ำ](docs/M11-WATER.md), a separate M11 editorial preview of three water stories. After building, run `python tests/water.py` for browser checks or add `--serve` to review at `http://127.0.0.1:8794/water/`. The preview uses public sources and original diagrams. The fixed 18-story issue and model review stay separate.

The [M11 blind review](docs/M11-BLIND.md) compares Thai questions from three public history and geography briefs in development. Run `npm run --silent trial:blind -- demo` for authored practice cards. Practice, tests and viewing the results make no model calls. Keep private choices and generated packets out of Git and the production build.

The [M11 public-source trial](docs/M11-PUBLIC.md) turns selected measurements from NASA EONET and World Bank WDI into [eight Thai research questions](docs/M11-PUBLIC-EXAMPLE.md). This separate development command requires an explicit request and keeps the questions unscored.

The [M11 manual trial](docs/M11-TRIAL.md) compares 14 simulated days using existing demonstration questions. Read the [Thai sample](docs/M11-EXAMPLE.md) or run `npm run --silent trial:discovery -- compare` in development. No scheduler is active.

The [operational baseline](docs/OPERATIONAL-BASELINE.md) compares exploration, research effort and the synthetic Planner handoff after M16–M19. Run `node tests/readiness.mjs` to reproduce the catalog measurements without a notebook.

The [M16 Curiosity Profile trial](docs/M16-PROFILE.md) offers explainable recommendations and a different theme at `#taste`. Choose three questions or use the example. Notebook reactions require opt-in each visit after reload.

The [M19 geographic comparison prototype](docs/M19-COMPARISON.md) compares question pairs, study scales and daylight by month. Open `#earth/compare/light/waterline` or choose a pair in Connections.

The [Stage 1 refinement and M17–M18 prototypes](docs/DISCOVERY-PROTOTYPES.md) add owner-only search, conflict comparison, incoming evidence and cross-disciplinary exploration. Start with `#connections/cross/language`.

The [M10 Planner rehearsal](docs/M10-PLANNER.md) tests signed receipts, retries and corrections with synthetic records in development. Run `npm run test:planner` to repeat it.

The [M9 Editorial Bridge](docs/M9-EDITORIAL.md) creates separate story drafts from a shared case. Review the evidence, rights and approval for each brand privately. No planner connection is active.

The [M8 Connections graph](docs/M8-CONNECTIONS.md) lets you follow questions, inspect the reasons and evidence for each step and return to the starting point.

The [M7 Interactive Atlas](docs/M7-ATLAS.md) connects ten places to 23 demonstration questions. Explore Earth supports zoom, touch, keyboard controls and a place list. Returning from a discovery restores the map view.

The [M6 Research Lab](docs/M6-RESEARCH.md) links claims to original sources and locators. Record private reviews, reopen disputes and inspect prior revisions.

The [M5 Experience Engine](docs/M5-EXPERIENCE.md) explores ten places through a second ranking with seasonal questions, access constraints and potential travel experiences. Its weights and saved runs are independent of Curiosity.

The [M4 Curiosity Engine](docs/M4-CURIOSITY.md) ranks ten research questions with six adjustable weights, per-score explanations and private saved runs.

The **M3 private notebook** saves bookmarks, research queue membership, feedback history and independent brand assignments in Cloudflare D1. The Thai-first sample questions and connections are unverified. [Try the walkthrough, run the tests or review recovery](docs/M3-NOTEBOOK.md). The [M1 screenshots](docs/M1-REVIEW.md) show the earlier session-only prototype.

## Cloud development

Use Node 24 in Codex Cloud. Run `npm ci`, `npm test`, `npm run check:worker` and `bash tests/recovery.sh`. Use the [isolated D1 fixture](docs/M3-NOTEBOOK.md#rehearse-in-codex-cloud) for the browser walkthrough. Vite alone serves static development assets without the notebook API. Never publish the fixture or the Vite build separately. The [private Worker](docs/M2-DEPLOYMENT.md) verifies Access before serving the application and API.

See [current status](docs/PROJECT-STATUS.md) and the [decision log](docs/DECISIONS.md). **Confirmed** records founder requirements. **Proposed** identifies design defaults for review. **Open** identifies decisions still pending.

## Review guide

| Question | Read |
| --- | --- |
| What makes a discovery worthwhile? | [Product vision and MVP](docs/PRODUCT-VISION.md) · [Founder DNA](docs/FOUNDER-DNA.md) |
| Which perspective fits? | [Brand DNA](docs/BRAND-DNA.md) · [Content pillars](docs/CONTENT-PILLARS.md) · [Editorial rules](docs/EDITORIAL-RULES.md) |
| How do we rank and verify a lead? | [Discovery engine and benchmark](docs/DISCOVERY-ENGINE.md) · [Research protocol](docs/RESEARCH-PROTOCOL.md) |
| How will it work? | [Architecture and data](docs/ARCHITECTURE.md) · [Atlas UX and M1 plan](docs/UX-UI-DESIGN.md) · [Planner contract](docs/INTEGRATION-CONTRACT.md) |
| What counts as done? | [Milestones and acceptance](docs/ROADMAP.md) · [Contributor instructions](AGENTS.md) |

## Strategic planning

The [implementation roadmap](docs/ROADMAP.md) covers BUILD through M10. Consult the [long-term vision](docs/LONG-TERM-VISION.md), [future roadmap](docs/FUTURE-ROADMAP.md) and [ecosystem strategy](docs/ECOSYSTEM-STRATEGY.md) for later directions, review criteria and open decisions.

## Configuration

[Brands](config/brands.json), [pillars](config/content-pillars.json), [scoring](config/discovery-scoring.json), [editorial policy](config/editorial-rules.json) and [benchmark seeds](config/benchmark.json) are reviewable data. Both engines use the benchmark seeds. Experience weights are provisional. Only private cases support human evidence review. All demo leads stay unverified and publishing remains disabled. IDs link records across files. Percentages are whole points out of 100. Keep each brand/channel distribution and each engine weight set at 100 independently. Change the configuration and its document together. Resolve conflicts against confirmed requirements before use.
