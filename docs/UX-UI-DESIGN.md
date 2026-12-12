# Modern Digital Atlas

## Confirmed experience

Open into exploration. Give geography, questions, evidence and the route back more space than metrics. Use deep navy, graphite, amber or terracotta, editorial typography, grids and contours. Maps and satellite imagery must respect data and asset rights. Support desktop, tablet and mobile. A session may end with a better question.

| Navigation group | Destinations |
| --- | --- |
| DISCOVERY | Discover · Explore Earth · Connections · Research Lab |
| KNOWLEDGE | Knowledge Library · Saved Discoveries · Story Bank |
| BRANDS | หมอๆ ตะลุยโลก · Patourlogy |
| SYSTEM | AI Configuration · Editorial Rules · Settings |

## Proposed M1 walkthrough

**Discover** opens with a specific question, a place index and a short list of related leads. The main reading area shows an observation, the question and why it might matter. A context panel holds a labeled relationship, next check and save action. Keep the current place and trail visible. Hide technical scores until requested.

1. Choose Madagascar. Mark the whole view “ข้อมูลสาธิต” and the possible link “ยังไม่ยืนยัน”. Open a language question, then follow a research question about migration. Show why the questions are related without implying a proven route.
2. Inspect “หลักฐานที่ยังขาด” in Research Lab. Show missing sources, a proposed check and a blocked editorial state. Return through the trail with filters and focus restored.
3. Switch to an experience question about seasonal access. Save it, choose Explore Further, find it in Saved Discoveries and optionally route it to Patourlogy. Confirm the curiosity queue is unchanged. Remove the save without deleting the lead.
4. Repeat with a different seed. Allow an unassigned idea and a dual assignment. End without producing content. Explain that reloading clears the demo before the first save.

## Proposed layout and interaction

- **Desktop** — Left navigation, central reading canvas and contextual right panel. Use a restrained grid and fine decorative contours outside the data view. Reserve amber for active controls and pair color with text and icons.
- **Tablet** — Collapse navigation, keep the reading column and move details into a dismissible panel. Preserve the selected question across rotation.
- **Mobile** — One column, compact group menu, breadcrumb and inline disclosure for evidence. Place the next lead after the answer. Keep save actions reachable without obscuring text.
- Use Thai-capable fonts with comfortable line spacing and wrapping. Use semantic landmarks, visible focus, clear button names, keyboard navigation, reduced motion, text equivalents for diagrams and WCAG AA contrast. Provide a list alternative to any spatial interaction.
- Show empty, no-match, missing-evidence, unavailable and recoverable error states. Label unavailable features with their milestone. Preserve the trail when data is incomplete. No simulated success messages for future integrations.

## Proposed implementation order for Task 02

| Step | Deliverable | Check |
| --- | --- | --- |
| 1 | Scaffold Vite, React, strict TypeScript, Tailwind CSS and npm lockfile in Codex Cloud. Define tokens, Thai text styles, shell and routes. | Fresh install, type check and production build pass without secrets |
| 2 | Define minimal fixture types and an in-memory repository. Select Madagascar, Tambora and Patagonia from the benchmark. Include both lenses, an unresolved link and an empty case. | All fixtures labeled, no invented facts, citations or coordinates |
| 3 | Build Discover, question detail, linked detours and a research preview. Use a schematic question trail and place list. | Forward/back works and no terrain, tile or AI service is called |
| 4 | Add session saves, feedback, reversible routing and minimal Saved Discoveries, Story Bank and brand views. | No assignment by default, one or two on request, no approval or export |
| 5 | Test keyboard and touch flow at proposed widths 390, 768 and 1440 px, long Thai labels, empty states, reload and blocked evidence. | Record checks, screenshots and founder walkthrough questions in the M1 PR |

Keep remaining navigation visibly deferred. Do not build a live atlas, full graph, persistent storage, authentication, research automation, publishing tools or a deployment in M1. Use [roadmap acceptance](ROADMAP.md) to assess the prototype.
