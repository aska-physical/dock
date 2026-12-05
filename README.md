# HQ

Central hub for work, research, projects, etc. 

Not a standalone project or repo.

Site: https://dock.askaconsult.com/ (also https://aska-physical.github.io/dock/)

## How the site is laid out

One static page (`index.html`, plain HTML/CSS/JS, no build step, no framework). It answers a buyer's questions in the order they ask them:

1. **Overview (`#/`)**
   - **Hero.** What this is, plus a tally of how far each project has been proven.
   - **Workflow map.** Where each project sits, from raw material to a running building.
   - **Project list.** Filter by industry or by what a project improves (cost, efficiency, quality, carbon, fit). Each row shows the two headline numbers, a 5-step proof meter, and a "Try the model" diagram you can drag.
   - **How we rate proof.** The proof ladder, and the questions every project answers.
2. **Project page (`#/<slug>`)**, in this order:
   - **Title band:** the name, a plain summary, and a title block (as on a drawing) with the proof level, latest record, industry and workflow stage.
   - **At a glance:** the headline numbers next to what has *not* been tested and the limits of use.
   - **How it works:** a plain explanation, an interactive diagram and a step-through.
   - **Run your numbers:** a live sizer with a pass, warn or fail verdict.
   - **On the floor:** the crew method, with a hold point at each step.
   - **Evidence:** sourced figures, what software proposed, what tests verified, sign-off status, and the comparison table.
   - **Spec file:** a downloadable shop ticket.

**View toggle.** Plain language or Engineering, saved per visitor.
**Light/dark theme.** Also saved per visitor. The header, hero, project title band, results panel, spec file and footer stay dark in both.
**Look.** Wide heavy capitals for titles, monospace for labels and numbers, square edges and hairlines, one signal colour (safety orange, with black text on it).
**Proof meter.** The more segments filled, the further the project is proven. Each level has its own colour: grey = concept, yellow = modeled only, teal = lab-tested, blue = full-scale pilot, green = in daily use.

### Adding a project (plugin contract, unchanged)

A `*-dock.js` file loaded after the main script does four things:
- pushes one project object into `CORE_PROJECTS` and `state.projects`;
- calls `initProjectDefaults(p)`;
- wraps `window.evaluateSubpageCalculator`, returning `{ outputs, statusBadge: { cls, text }, specText }` for its own slug;
- wraps `window.renderPhysicsEngine` for its own `visualType`.

Field names follow the existing plugins (`builderSummary`, `plainExplain`, `kpis`, `calcConfig`, `walkthrough`, `verification`, `tableRows`, `untested`, ...). Diagrams may read the CSS colour variables `--bg-canvas`, `--fg`, `--fg-muted`, `--accent`, `--blueprint`, `--verified` and `--grid-line`. A `statusBadge.cls` containing `verified`, `amber` or `accent` is shown as pass, warn or fail.

## Subpages / Routes

Org repo subpages (one per aska-physical repo, kept current with each repo's main + merged work):

- `#/funi-floors` (`funi-floors-dock.js`), 6-domain SIP funicular floor cassette & 313 psf flush collar sizer (v0.1.0 + exact-Q checkerboard/end-interlock study)
- `#/funi-frame` (`funi-frame-dock.js`), whole-building vibro-thermal funicular data-center shell, 3-tier TES & W45 silica-gel sorption sizer (v0.1.1: IT-power unlocked compute, 41.46 °C re-cooling limit)
- `#/optifab` (`optifab-dock.js`), whole-campus model, plant gate & 64-byte frame sizer (optifab v0.3.2, pins funi-frame v0.1.1; mirror at optifab.askaconsult.com)
- `#/venturi-collars` (`venturi-collars-dock.js`), battery-free aeroelastic Venturi collar harvester & pressure-loss sizer (v0.1.0 + cascaded-choke study)
- `#/impedence-analyzers` (`impedence-analyzers-dock.js`), guarded 7-frequency artifact-rejecting Cole EIS sweep sizer (dock#8 P5 identifiability)
- `#/cfrp-truss` (`cfrp-truss-dock.js`), NSM + 45° truss retrofit kit: anchor group, serviceability & epoxy sizer (v0.3.0 + Volkersen study)
- `#/cfrp-strengthening` (`cfrp-strengthening-dock.js`), open re-runnable ACI 440.2R Track 1 beam checks (result VERIFIED vs worked example; service FAIL disclosed)
- `#/fibral-rigidity` (`fibral-rigidity-dock.js`), cross-polytope CFRP homogenization sizer: α → Cauchy–Maxwell saturation, uniaxial optimum (PROVEN/VERIFIED n=2..7)
- `#/cfrp-masts` (`cfrp-masts-dock.js`), snap-locked deployable CFRP boom/mast sizer: mass, specific EI, thermal drift (v0.1.0, -O-safe)
- `#/graph-fab` (`graph-fab-dock.js`), graphene holding pen: README only, no checker, no claims (dock#8 P6)

Each subpage carries plain-language copy first (`plainExplain` = first-principles explanation, `builderSummary` = plain headline, `kpis` = decision-maker KPIs tagged Cost / Efficiency / Quality / Carbon / Integration) alongside the engineering specs (`engineerSummary`, live sizer, spec packet, verification ledger).

Plus the 5 core shop modules in `index.html` (taper-lock-node, kerf-box-beam, rapid-geobinder, mill-eye-dock, pooled-cut-nest). Repos without a bespoke file get a live fallback card from the GitHub org sync.
