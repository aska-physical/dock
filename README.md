# HQ

Central hub for work, research, projects, etc. 

Not a standalone project or repo.

Site: https://dock.askaconsult.com/ (also https://aska-physical.github.io/dock/)

## How the site is laid out

One static page (`index.html`, plain HTML/CSS/JS, no build step, no framework), plus `worksite.js` for the site drawing and one `*-dock.js` file per org repo.

1. **The work site (`#/`, or `#/site/<slug>` with one station picked)**
   - **The site.** One made-up work site, drawn in code, with every written-up project placed where it does its job: receiving dock, materials yard, retrofit bay, fab shop, new build, data hall, site compound. The visitor walks it as the foreman would. Each project is a numbered marker; clicking one (or the thing it points at) moves the view there, and the foreman walks over along the site's paths and crossings. Drag to look around, pinch on a trackpad or use + and − to zoom.
   - **The foreman's clipboard.** For the chosen station: what you are looking at, how it is shown (as it runs today, as piloted, or only as designed), the two headline numbers, what has not been tested yet, the interactive model, and a link to the full page. With nothing chosen it shows the site briefing: how many stations, and how far each has been proven.
   - **The walk order.** Every station as a button, in the order of the walk. This is also the keyboard and phone route through the site. With the drawing focused, the arrow keys walk from station to station.
   - **Honesty on the drawing.** The site is a composite, not a real job, and says so. A solid marker ring means physically tested, a dashed ring means on paper or in software only, and the ring colour is the proof level. A tick marks stations the visitor has already inspected (kept in their browser).
   - **The site office.** The last stop. Repositories with no Dock write-up are filed here, with no claims drawn for them.
   - **The site register.** The same projects on one sheet. Filter by industry or by what a project improves (cost, efficiency, quality, carbon, fit). Each row shows the two headline numbers, a 5-step proof meter, and a "Try the model" diagram you can drag.
   - **How we rate proof.** The proof ladder, and the questions every project answers.
2. **Project page (`#/<slug>`)**, in this order:
   - **Title band:** the name, a plain summary, and a title block (as on a drawing) with the proof level, latest record, industry and where it stands on the site.
   - **At a glance:** the headline numbers next to what has *not* been tested and the limits of use.
   - **How it works:** a plain explanation, an interactive diagram and a step-through.
   - **Run your numbers:** a live sizer with a pass, warn or fail verdict.
   - **On the floor:** the crew method, with a hold point at each step.
   - **Evidence:** sourced figures, what software proposed, what tests verified, sign-off status, and the comparison table.
   - **Spec file:** a downloadable shop ticket.

**View toggle.** Plain language or Engineering, saved per visitor.
**Light/dark theme.** Also saved per visitor. The header, the work site, project title band, results panel, spec file and footer stay dark in both.
**Look.** Wide heavy capitals for titles, monospace for labels and numbers, square edges and hairlines, one signal colour (safety orange, with black text on it). On the site drawing, orange marks the thing each project adds.
**Proof meter.** The more segments filled, the further the project is proven. Each level has its own colour: grey = concept, yellow = modeled only, teal = lab-tested, blue = full-scale pilot, green = in daily use.

### Placing a project on the site (`worksite.js`)

The drawing is a 2:1 isometric projection built from a few helpers: `box` (a solid that casts a shadow), `solid` (the same without a shadow), `bar` (a steel member), `face` (one lit face), `seg` (a line), `person`, `wheel`, `tree`. Ground units are roughly metres; each zone has its own `draw…()` function, drawn back to front. Colours come from the `MATS` table; keep `acc` (orange) for the thing a project adds. Line widths in the CSS are in ground units too.

It is two sheets. The site itself is one large SVG that the camera only moves and scales with a CSS transform, so nothing in it is redrawn during a move, and its looping details pause until the camera settles. The markers and the foreman are on a second SVG above it, in screen pixels. Keep anything that must stay the same size on screen on the second one.

To give a project a station, add an entry to `SPOTS` in `worksite.js`:
- `zone`: which zone it belongs to (and optionally `place`, a few words for the exact spot);
- `anchor`: `[x, y, z]`, the foot of its marker, and `lift`, how high the marker floats above it;
- `stand`: `[x, y]`, where the foreman stands;
- `way` (optional): the corners he turns on his way out to the road, so he goes round things instead of through them. Stations with the same `row` have open ground between them;
- `scene`: one or two plain sentences about what the visitor is looking at.

Then draw the thing itself in that zone's function. A written-up project with no `SPOTS` entry still gets a station: it is parked on the laydown pad in the site compound until someone draws it. The order of `SPOTS` is the order of the walk.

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

Plus the 5 core shop modules in `index.html` (taper-lock-node, kerf-box-beam, rapid-geobinder, mill-eye-dock, pooled-cut-nest). Repos without a bespoke file get a live fallback card from the GitHub org sync; on the work site they are filed in the site office.
