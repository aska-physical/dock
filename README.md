# The Dock

[The Dock](https://dock.askaconsult.com/) presents ASKA Physical’s construction, manufacturing and physics work. Readers can try an example on a cutaway drawing, switch between plain language and engineering, and see which claims have physical test records.

## Run locally

Serve this directory with `python3 -m http.server 8741 --bind 127.0.0.1` and visit [the local site](http://127.0.0.1:8741/). The site needs no build step. Its scripts, drawing and fonts ship together. The optional public GitHub request adds directory entries for other repositories. The saved library also works when that request fails.

## Exploring a project

The gallery at `#/projects` lets visitors try a mechanism before opening its project page. They can play or pause each illustration, drag the slider, and turn a 3D object by dragging it or using the arrow keys. Home restores the viewing angle.

The gallery and project page share one setting per illustration. The same setting drives each step in the walkthrough and the original engineering diagram. The calculator has separate inputs. Illustrations show how an idea works and use exaggerated proportions. They provide no measurements or test evidence.

- `gallery.js` connects these views and draws only visible studies. `studio.js` projects and shades the objects on a canvas without WebGL. It draws fewer pixels during motion and restores detail after the visitor stops.
- `shop.js` and `objects.js` define the 15 scenes. A value between 0 and 1 represents the range of each existing diagram control. `note-art.js` contains illustrations for the research notes.
- When adding a scene, check the movement at both ends of the range. Keep the plain steps in `guide.js` in the same order as the technical walkthrough. A new project can use its original diagram without adding a 3D view.

The first gallery hid the interactive diagrams behind rows of text. A review of the new gallery caught two problems. Visitors needed keyboard rotation, and drawing a long narrow panel delayed the next frame. The renderer now draws only the span between each triangle’s edges. The gallery test checks rotation, playback and whether the drawings change when the controls move.

## How the explorer works

The building illustrates separate projects. It does not represent a proposed facility or show that these systems have been installed together. The drawing uses relative dimensions.

- `structure.js` draws the building on a 2D canvas. Rotation, zoom and the exploded view use the same 3D coordinates for the drawing and its selectable parts. The numbered targets take priority where two surfaces overlap.
- `explorer.js` pairs each target with a project slug and one calculator input. Its example reads the calculator’s `explorerValue`. The project page and drawing share the visitor’s settings until the page reloads.
- `guide.js` contains a short description, a worked example and a limitation for each of the 15 project pages. Engineering mode uses the projects’ own technical summaries and figures.
- `research.js` links each research note to the source revision used for its text. Each note describes a model in both reading modes. It has no calculator or physical test rating.
- `index.html` owns the routes, library, project pages and evidence levels. `dock.css` styles the explorer and both themes. The local [Geist](fonts/Geist-OFL.txt) and [Source Serif 4](fonts/SourceSerif-OFL.txt) fonts use the SIL Open Font License.

### Evidence and checks

A software check alone cannot support a lab rating. The [floor record](https://github.com/aska-physical/funi-floors/blob/f67a03708be6c5fafc5601125d4a1d39eb81d558/README.md) and [hall record](https://github.com/aska-physical/funi-frame/blob/17d05bb376d0763db22d591431c7394af7a80097/README.md) describe calculations. Both pages use the model rating.

The floor calculator assumes uniform loads. The source reports a separate case where uneven loading exceeds the column connection limit.

Ratings reflect the project records. The site does not independently verify the experiments. Before raising a rating, link the relevant test report and describe its limits.

With Playwright and its browsers available, run these commands against the local server. They check the drawing and its labels in both positions, calculator changes in both directions, touch targets, search and offline access. The tests do not assess the engineering calculations.

```sh
node tests/explorer.cjs
node tests/gallery.cjs
node tests/directory.cjs
BROWSER=webkit node tests/explorer.cjs
BROWSER=webkit node tests/gallery.cjs
BROWSER=webkit node tests/directory.cjs
```

### Adding a research note

The research notes have their own route at `#/research`. The public directory can change between releases. When the Dock finds a new repository it lists it without a rating. A failed request leaves the saved catalogue intact. The directory test checks later pages and excludes private and site repositories.

Read the source at a specific commit. Add the repository name, full commit hash, topic and both descriptions to `research.js`. In `note-art.js`, add the control label and caption to `NOTE_CONTROLS` and draw the example in `drawNote`. Check both ends of the slider against the caption. Explain any difference between the illustration and the calculation, such as the two moving links used to introduce the six-axis robot.

### Adding a project

The project plug-ins register a project, supply a calculator and draw its diagram. See `funi-frame-dock.js` for an example. The following hooks remain global so that each plug-in can delegate other projects to the previous handler.

Each `*-dock.js` file loads after the main script. It
- pushes one project object into `CORE_PROJECTS` and `state.projects`;
- calls `initProjectDefaults(p)`;
- wraps `window.evaluateSubpageCalculator`, returning `{ outputs, statusBadge: { cls, text }, specText }` for its own slug;
- wraps `window.renderPhysicsEngine` for its own `visualType`.

Projects that appear in the building also return a short `explorerValue` alongside the other calculator results. Keep this value tied to the same calculation that appears on the project page.

Field names follow the existing plugins (`builderSummary`, `plainExplain`, `kpis`, `calcConfig`, `walkthrough`, `verification`, `tableRows`, `untested`, ...). Diagrams may read the CSS colour variables `--bg-canvas`, `--fg`, `--fg-muted`, `--accent`, `--blueprint`, `--verified` and `--grid-line`. A `statusBadge.cls` containing `verified`, `amber` or `accent` is shown as pass, warn or fail.

## Subpages / Routes

These pages describe the versions listed below. The source repositories may have newer work. The P5 and P6 references refer to dock#8.

- `#/funi-floors` (`funi-floors-dock.js`), 6-domain SIP funicular floor cassette & 313 psf flush collar sizer (v0.1.0 + exact-Q checkerboard/end-interlock study)
- `#/funi-frame` (`funi-frame-dock.js`), whole-building vibro-thermal funicular data-center shell, 3-tier TES & W45 silica-gel sorption sizer (v0.1.1: IT-power unlocked compute, 41.46 °C re-cooling limit)
- `#/optifab` (`optifab-dock.js`), whole-campus model, plant gate & 64-byte frame sizer (optifab v0.3.2, pins funi-frame v0.1.1, mirror at optifab.askaconsult.com)
- `#/venturi-collars` (`venturi-collars-dock.js`), battery-free aeroelastic Venturi collar harvester & pressure-loss sizer (v0.1.0 + cascaded-choke study)
- `#/impedence-analyzers` (`impedence-analyzers-dock.js`), guarded 7-frequency artifact-rejecting Cole EIS sweep sizer (P5 identifiability)
- `#/cfrp-truss` (`cfrp-truss-dock.js`), NSM + 45° truss retrofit kit: anchor group, serviceability & epoxy sizer (v0.3.0 + Volkersen study)
- `#/cfrp-strengthening` (`cfrp-strengthening-dock.js`), open re-runnable ACI 440.2R Track 1 beam checks (matches the worked example and reports a failed service stress check)
- `#/fibral-rigidity` (`fibral-rigidity-dock.js`), cross-polytope CFRP homogenization sizer: α → Cauchy–Maxwell saturation, uniaxial optimum (PROVEN/VERIFIED n=2..7)
- `#/cfrp-masts` (`cfrp-masts-dock.js`), snap-locked deployable CFRP boom/mast sizer: mass, specific EI, thermal drift (v0.1.0, -O-safe)
- `#/graph-fab` (`graph-fab-dock.js`), proposed graphene study with a README and no checker or measured results (P6)

The five shop examples in `index.html` use the routes `#/taper-lock-node`, `#/kerf-box-beam`, `#/rapid-geobinder`, `#/mill-eye-dock` and `#/pooled-cut-nest`. The library links to their implementation in this repository.
