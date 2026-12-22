/* aska-physical/dock — The work site (overview, #/ and #/site/<slug>)
   One composite site, drawn in code, with every written-up project placed where
   it does its job. The visitor walks it as the foreman: pick a station on the
   drawing, read the clipboard, move on.

   Drawing: a 2:1 isometric projection built from a few primitives (box, bar,
   face, seg). Ground units are roughly metres. x runs down-right, y runs down-left,
   z is up. Things are drawn back to front by hand.

   To place a project on the site, add an entry to SPOTS below (anchor = where
   its marker sits, stand = where the foreman stands, scene = one plain sentence
   about what is happening there) and draw it in the zone it belongs to.
   A written-up project with no entry is parked on the laydown pad.
   Repositories with no Dock write-up are filed in the site office. */
(function () {
  "use strict";
  if (typeof state === "undefined" || typeof CORE_PROJECTS === "undefined") return;

  /* ====================================================================
     1. PROJECTION, MATERIALS & PRIMITIVES
     ==================================================================== */
  const C = 0.866;
  const r2 = n => Math.round(n * 100) / 100;
  const P = (x, y, z) => [r2((x - y) * C), r2((x + y) * 0.5 - (z || 0))];
  const pp = a => a.map(p => P(p[0], p[1], p[2]).join(",")).join(" ");
  const poly = (a, cls) => `<polygon class="${cls}" points="${pp(a)}"/>`;
  const pline = (a, cls) => `<polyline class="${cls}" points="${pp(a)}"/>`;
  const seg = (a, b, cls) => {
    const p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]);
    return `<line class="${cls}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
  };

  /* Materials: [top, left face, right face]. The light comes from the left, so
     the left face is lit, the right face is in shade and shadows fall to the
     right. Side faces get a gradient that darkens toward the ground.
     Orange (acc) is kept for the thing each project adds. */
  const MATS = {
    bldg:   ["#5B6F82", "#43566A", "#2B3947"],
    office: ["#F1F4F5", "#CBD3D8", "#8E9AA3"],
    conc:   ["#C3CBD0", "#99A4AC", "#68747E"],
    roof:   ["#74828E", "#5D6A76", "#434F5A"],
    panel:  ["#E9EDEF", "#BDC6CC", "#8C97A0"],
    steel:  ["#87A0B8", "#5E7790", "#40546A"],
    beam:   ["#DCE4EA", "#A9B6C2", "#728190"],
    sheet:  ["#D2DCE4", "#A2B0BC", "#74828F"],
    dark:   ["#46535F", "#303B45", "#1F272E"],
    truck:  ["#FAFBFB", "#D2D8DC", "#98A2AA"],
    blue:   ["#8FB9FF", "#5C93F2", "#3767BD"],
    crane:  ["#FFDD73", "#F1BC35", "#B98814"],
    wood:   ["#D3AA74", "#AD8453", "#7D5D39"],
    acc:    ["#FF9560", "#FF6420", "#C4430E"],
    wall:   ["#7D92A6", "#3C4D5D", "#2C3A47"],
    hall:   ["#8CA0B2", "#5B6F82", "#46586A"]
  };
  const mix = (a, b, t) => "#" + [1, 3, 5].map(i => {
    const u = parseInt(a.slice(i, i + 2), 16), v = parseInt(b.slice(i, i + 2), 16);
    return Math.round(u + (v - u) * t).toString(16).padStart(2, "0");
  }).join("");
  function defs() {
    const grad = (id, hi, lo, dir) => `<linearGradient id="${id}" x1="0" y1="0" x2="${dir ? 1 : 0}" y2="${dir ? 0 : 1}"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`;
    const glow = (id, col, a) => `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a}"/><stop offset="0.45" stop-color="${col}" stop-opacity="${a * 0.4}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
    return `<defs>${Object.keys(MATS).map(k => {
      const m = MATS[k];
      return grad(`mt-${k}-l`, mix(m[1], "#FFFFFF", 0.1), mix(m[1], "#0B1117", 0.24))
        + grad(`mt-${k}-r`, mix(m[2], "#FFFFFF", 0.05), mix(m[2], "#0B1117", 0.32));
    }).join("")}
      <linearGradient id="mt-cyl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8AA2BA"/><stop offset="0.3" stop-color="#A9BDD0"/><stop offset="1" stop-color="#3A4C60"/></linearGradient>
      ${grad("mt-win", "#FFE3AC", "#F2A94E")}${grad("mt-cool", "#CFE4FF", "#5E97EE")}${grad("mt-aisle", "#0C1A2E", "#123058")}
      ${glow("gl-pool", "#FFD79A", 0.34)}${glow("gl-cool", "#6FA8FF", 0.3)}${glow("gl-spark", "#FFB05C", 0.95)}
      <radialGradient id="gl-land" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(50 57) scale(190 108)"><stop offset="0" stop-color="#27443E"/><stop offset="0.55" stop-color="#1C332F"/><stop offset="1" stop-color="#0B1117"/></radialGradient>
      <linearGradient id="gl-road" gradientUnits="userSpaceOnUse" x1="-105" y1="0" x2="210" y2="0"><stop offset="0" stop-color="#0B1117"/><stop offset="0.16" stop-color="#1D252D"/><stop offset="0.86" stop-color="#1D252D"/><stop offset="1" stop-color="#0B1117"/></linearGradient>
    </defs>`;
  }
  /* one shaded face: side is "t" (top), "l" (toward +y, lit) or "r" (toward +x, in shade) */
  const face = (a, m, side) => `<polygon class="fc${side === "t" ? " fc-t" : ""}" fill="${side === "t" ? MATS[m][0] : `url(#mt-${m}-${side})`}" points="${pp(a)}"/>`;

  /* Shadows. Every solid drops the outline of its footprint, swept along the
     light, into one path, so overlapping shadows never get darker twice. */
  const SUN = [0.5, -0.34];
  let shadows = "";
  function hull(pts) {
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = list => {
      const h = [];
      list.forEach(p => {
        while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop();
        h.push(p);
      });
      h.pop();
      return h;
    };
    return half(pts).concat(half(pts.slice().reverse()));
  }
  const dropShadow = pts => { shadows += "M" + hull(pts).map(p => P(p[0], p[1], 0).join(" ")).join("L") + "Z"; };
  function cast(x, y, z, w, d, h) {
    const pts = [];
    [z, z + h].forEach(k => [[x, y], [x + w, y], [x, y + d], [x + w, y + d]].forEach(c => pts.push([c[0] + SUN[0] * k, c[1] + SUN[1] * k])));
    dropShadow(pts);
  }
  /* a box without a shadow (details, and things that stand on other things) */
  function solid(x, y, z, w, d, h, m) {
    return face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], m, "l")
      + face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], m, "r")
      + face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], m, "t");
  }
  function box(x, y, z, w, d, h, m) { cast(x, y, z, w, d, h); return solid(x, y, z, w, d, h, m); }
  /* a square bar between two points that differ along one axis */
  function bar(a, b, t, m, noShadow) {
    const lo = i => Math.min(a[i], b[i]) - (a[i] === b[i] ? t / 2 : 0);
    const len = i => Math.abs(a[i] - b[i]) || t;
    return (noShadow ? solid : box)(lo(0), lo(1), lo(2), len(0), len(1), len(2), m);
  }
  const flat = (x, y, w, d, cls, z) => poly([[x, y, z || 0], [x + w, y, z || 0], [x + w, y + d, z || 0], [x, y + d, z || 0]], cls);
  const faceY = (x, y, z, w, h, cls) => poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], cls);
  const faceX = (x, y, z, d, h, cls) => poly([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]], cls);
  /* lettering painted on the ground, reading along x */
  function groundText(x, y, txt, cls) {
    const p = P(x, y, 0);
    return `<text class="${cls}" transform="matrix(${C} 0.5 ${-C} 0.5 ${p[0]} ${p[1]})">${txt}</text>`;
  }
  function cyl(cx, cy, z, r, h, top) {
    cast(cx - r * 0.8, cy - r * 0.8, z, r * 1.6, r * 1.6, h);
    const b = P(cx, cy, z), t = P(cx, cy, z + h), rx = r2(r * 1.2247), ry = r2(r * 0.7071);
    const hoop = k => { const q = P(cx, cy, z + h * k); return `<path class="ln-band" d="M${r2(q[0] - rx)} ${q[1]}A${rx} ${ry} 0 0 0 ${r2(q[0] + rx)} ${q[1]}"/>`; };
    return `<path class="fc" fill="url(#mt-cyl)" d="M${r2(t[0] - rx)} ${t[1]}L${r2(b[0] - rx)} ${b[1]}A${rx} ${ry} 0 0 0 ${r2(b[0] + rx)} ${b[1]}L${r2(t[0] + rx)} ${t[1]}Z"/>`
      + hoop(0.3) + hoop(0.65)
      + (top ? `<path class="fc" fill="url(#mt-cyl)" d="M${r2(t[0] - rx)} ${t[1]}A${rx} ${ry} 0 0 0 ${r2(t[0] + rx)} ${t[1]}L${t[0]} ${r2(t[1] - top)}Z"/>`
        : `<ellipse class="fc fc-t" fill="#B4C5D5" cx="${t[0]}" cy="${t[1]}" rx="${rx}" ry="${ry}"/>`);
  }
  const oval = (cx, cy, r, attrs) => { const c = P(cx, cy, 0); return `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${r2(r * 1.2247)}" ry="${r2(r * 0.7071)}" ${attrs}/>`; };
  function heap(cx, cy, r, h, cls) {
    cast(cx - r * 0.5, cy - r * 0.5, 0, r, r, h * 0.8);
    const c = P(cx, cy, 0), t = P(cx, cy, h), rx = r2(r * 1.2247), ry = r2(r * 0.7071);
    return `<path class="${cls}" d="M${r2(c[0] - rx)} ${c[1]}A${rx} ${ry} 0 0 0 ${r2(c[0] + rx)} ${c[1]}Q${r2(c[0] + rx * 0.4)} ${r2(t[1] + 0.2)} ${t[0]} ${t[1]}Q${r2(c[0] - rx * 0.4)} ${r2(t[1] + 0.2)} ${r2(c[0] - rx)} ${c[1]}Z"/>`
      + `<path class="${cls} d" d="M${t[0]} ${t[1]}Q${r2(c[0] + rx * 0.4)} ${r2(t[1] + 0.2)} ${r2(c[0] + rx)} ${c[1]}A${rx} ${ry} 0 0 1 ${r2(c[0] + rx * 0.2)} ${r2(c[1] + ry * 0.98)}Z"/>`;
  }
  /* wheels, on the face toward +y ("y") or toward +x ("x") */
  function wheel(x, y, z, r, axis) {
    const disc = (k, off) => {
      const a = [];
      for (let t = 0; t < 360; t += 24) {
        const u = k * Math.cos(t * Math.PI / 180), v = z + k * Math.sin(t * Math.PI / 180);
        a.push(axis === "x" ? [x + off, y + u, v] : [x + u, y + off, v]);
      }
      return a;
    };
    return poly(disc(r, 0), "ws-tyre") + poly(disc(r, 0.18), "ws-tyre lit") + poly(disc(r * 0.48, 0.2), "ws-hub");
  }

  /* --- people --- */
  const SKIN = ["#E8B58C", "#B97F55", "#8A5A3B", "#F0C6A2", "#6F4630"];
  let crewCount = 0;
  function person(x, y, z, opts) {
    opts = opts || {};
    const p = P(x, y, z), skin = SKIN[crewCount++ % SKIN.length];
    const arm = opts.pose === "point" ? "M0.36 -1.9L0.82 -2.02L1.28 -2.2" : opts.pose === "tablet" ? "M0.36 -1.9L0.62 -1.36L0.98 -1.58" : "M0.38 -1.9L0.56 -1.45L0.52 -1";
    return `<g class="ws-person" transform="translate(${p[0]} ${p[1]}) scale(${opts.flip ? -1 : 1} 1)">
      <ellipse class="sh" cx="${opts.flip ? -0.35 : 0.35}" cy="-0.02" rx="0.9" ry="0.36"/>
      <path class="leg" d="M-0.17 -1.05L-0.26 -0.12M0.17 -1.05L0.24 -0.08"/>
      <path class="arm" d="M-0.38 -1.9L-0.56 -1.42L-0.44 -1"/>
      <path class="vest" d="M-0.44 -1.98Q0 -2.2 0.44 -1.98L0.38 -0.96L-0.38 -0.96Z"/>
      <path class="tape" d="M-0.4 -1.32L0.4 -1.32M-0.2 -2.06L-0.2 -1.32M0.2 -2.06L0.2 -1.32"/>
      ${opts.pose === "tablet" ? `<path class="pad" d="M0.78 -1.78L1.24 -1.9L1.32 -1.44L0.86 -1.32Z"/>` : ""}
      <path class="arm" d="${arm}"/>
      <circle cx="0.03" cy="-2.42" r="0.31" fill="${skin}"/>
      <path class="hat${opts.white ? " w" : ""}" d="M-0.36 -2.5a0.38 0.4 0 0 1 0.76 0l0.16 0.06l-0.02 0.08l-0.9 0z"/>
    </g>`;
  }

  /* --- vehicles --- */
  /* a cab facing along x (dir 1 = toward +x); d is its width in y */
  function cabX(x, y, d, m, dir) {
    let s = box(x, y, 0.6, 3.1, d, 1.35, m);
    const ux = dir > 0 ? x : x + 0.45;
    s += solid(ux, y + 0.06, 1.95, 2.65, d - 0.12, 1.35, m);
    s += faceY(ux + 0.3, y + d - 0.04, 2.1, 0.95, 0.9, "ws-glass dk") + faceY(ux + 1.4, y + d - 0.04, 2.1, 0.95, 0.9, "ws-glass dk");
    s += faceX(ux + 2.67, y + 0.3, 2.1, d - 0.6, 0.98, "ws-glass dk");
    s += seg([x + 0.1, y + d + 0.02, 1.35], [x + 3, y + d + 0.02, 1.35], "ln-trim");
    if (dir > 0) s += faceX(x + 3.12, y + 0.25, 0.95, 0.5, 0.34, "ws-lamp") + faceX(x + 3.12, y + d - 0.75, 0.95, 0.5, 0.34, "ws-lamp") + faceX(x + 3.12, y + 0.95, 0.85, d - 1.9, 0.75, "ws-grille");
    return s + wheel(x + (dir > 0 ? 2.1 : 1), y + d, 0.62, 0.62, "y");
  }
  function pickup(x, y, m) {
    // a site pickup, nose toward +y
    let s = box(x, y, 0.45, 2.1, 5, 0.75, m);
    s += flat(x + 0.2, y + 0.2, 1.7, 1.9, "ws-bed", 1.21);
    s += solid(x + 0.1, y + 2.1, 1.2, 1.9, 1.7, 0.85, m);
    s += faceY(x + 0.25, y + 3.82, 1.28, 1.6, 0.66, "ws-glass dk") + faceX(x + 2.02, y + 2.25, 1.28, 1.35, 0.62, "ws-glass dk");
    s += faceY(x + 0.12, y + 5.02, 0.72, 0.42, 0.26, "ws-lamp") + faceY(x + 1.56, y + 5.02, 0.72, 0.42, 0.26, "ws-lamp");
    return s + wheel(x + 2.1, y + 1.1, 0.45, 0.45, "x") + wheel(x + 2.1, y + 4, 0.45, 0.45, "x");
  }

  /* --- yard furniture and planting --- */
  /* seeded, so the trees stand in the same place on every visit */
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  function tree(x, y, k) {
    const p = P(x, y, 0), s = r2(k);
    const rim = [[x + SUN[0] * 6 * k, y + SUN[1] * 6 * k]];
    for (let t = 0; t < 360; t += 30) rim.push([x + SUN[0] * 0.8 * k + 1.15 * k * Math.cos(t * Math.PI / 180), y + SUN[1] * 0.8 * k + 1.15 * k * Math.sin(t * Math.PI / 180)]);
    dropShadow(rim);
    return `<g transform="translate(${p[0]} ${p[1]}) scale(${s})"><path class="tr-w" d="M-0.18 0h0.36v-1.2h-0.36z"/>
      <path class="tr-a" d="M0 -4.4L-1.7 -0.9Q-0.8 -0.45 0 -0.45z"/><path class="tr-b" d="M0 -4.4L1.7 -0.9Q0.8 -0.45 0 -0.45z"/>
      <path class="tr-a u" d="M0 -6L-1.25 -2.6Q-0.6 -2.25 0 -2.25z"/><path class="tr-b u" d="M0 -6L1.25 -2.6Q0.6 -2.25 0 -2.25z"/></g>`;
  }
  function lightTower(x, y, h) {
    h = h || 8.5;
    return box(x - 0.5, y - 0.5, 0, 1, 1, 0.5, "conc") + bar([x, y, 0.5], [x, y, h], 0.24, "steel")
      + solid(x - 0.75, y - 0.2, h, 1.5, 0.4, 0.7, "dark") + faceY(x - 0.65, y + 0.22, h + 0.1, 1.3, 0.5, "ws-lamp");
  }
  const lightPool = (x, y, r, id) => oval(x, y, r, `fill="url(#${id || "gl-pool"})"`);
  function cone(x, y) {
    const p = P(x, y, 0);
    return `<g transform="translate(${p[0]} ${p[1]})"><ellipse class="cn-b" rx="0.42" ry="0.2"/><path class="cn" d="M-0.28 0L-0.06 -0.9h0.12L0.28 0Q0 0.14 -0.28 0z"/><path class="cn-s" d="M-0.18 -0.4h0.36"/></g>`;
  }
  function fence(a, b) {
    // posts, two rails and a faint mesh; the run follows one axis
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6), h = 1.7;
    let s = poly([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], h], [a[0], a[1], h]], "fn-m") + seg([a[0], a[1], h], [b[0], b[1], h], "fn-r");
    let d = "";
    for (let i = 0; i <= n; i++) { const p = P(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 0); d += `M${p[0]} ${p[1]}v${-h - 0.15}`; }
    return s + `<path class="fn-p" d="${d}"/>`;
  }
  /* a square lattice tower, two visible sides */
  function lattice(x, y, hw, z0, z1, bay, main, web) {
    const side = (a, b) => {
      const zig = [];
      for (let z = z0, k = 0; z <= z1 + 0.01; z += bay, k++) { const c = k % 2 ? b : a; zig.push([c[0], c[1], z]); }
      return pline(zig, web);
    };
    const L = [x - hw, y + hw], M = [x + hw, y + hw], R = [x + hw, y - hw];
    cast(x - hw, y - hw, z0, hw * 2, hw * 2, z1 - z0);
    return side(L, M) + side(R, M) + [L, R, M].map(c => seg([c[0], c[1], z0], [c[0], c[1], z1], main)).join("");
  }

  /* SMIL helpers: a looping there-and-back move, timed so related parts stay in step */
  const LOOP = 'calcMode="spline" keyTimes="0;0.4;0.6;1" keySplines="0.4 0 0.2 1;0 0 1 1;0.4 0 0.2 1" repeatCount="indefinite"';
  function bob(inner, dz, dur) {
    return `<g>${inner}<animateTransform attributeName="transform" type="translate" values="0 ${-dz};0 0;0 0;0 ${-dz}" dur="${dur}s" ${LOOP}/></g>`;
  }
  function cable(top, bottom, dz, dur) {
    const a = P(top[0], top[1], top[2]), b = P(bottom[0], bottom[1], bottom[2]);
    return `<line class="ln-cable" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><animate attributeName="y2" values="${r2(b[1] - dz)};${b[1]};${b[1]};${r2(b[1] - dz)}" dur="${dur}s" ${LOOP}/></line>`;
  }

  /* ====================================================================
     2. THE SITE, ZONE BY ZONE
     ==================================================================== */
  const ZONES = [
    { id: "gate", name: "Receiving dock", stencil: "RECEIVING", pad: [0, 17, 14, 9], label: [0.6, 25.6] },
    { id: "retrofit", name: "Retrofit bay", pad: [16, 2, 34, 24], label: [31.5, 25.6] },
    { id: "newbuild", name: "New build", pad: [60, 2, 44, 24], label: [61, 25.6] },
    { id: "hall", name: "Data hall", pad: [112, 2, 50, 24], label: [122, 25.6] },
    { id: "yard", name: "Materials yard", pad: [16, 36, 37, 24], label: [17, 62.4] },
    { id: "shop", name: "Fab shop", pad: [60, 36, 44, 24], label: [61, 62.4] },
    { id: "compound", name: "Site compound", pad: [114, 36, 46, 24], label: [115, 62.4] }
  ];
  const zoneName = id => (ZONES.find(z => z.id === id) || { name: "" }).name;
  /* the sheet the whole drawing sits on, in drawing units */
  const WORLD = { x: -150, y: -62, w: 400, h: 240 };

  function drawGround() {
    let s = `<rect x="${WORLD.x}" y="${WORLD.y}" width="${WORLD.w}" height="${WORLD.h}" fill="url(#gl-land)"/>`;
    // the road through, then the site itself on compacted gravel
    s += poly([[-120, 27, 0], [290, 27, 0], [290, 35, 0], [-120, 35, 0]], "g-road");
    s += flat(-4, -3, 172, 70, "g-site");
    const r = rng(41);
    let d = "";
    for (let i = 0; i < 260; i++) { const p = P(-3 + r() * 170, -2 + r() * 68, 0); d += `M${p[0]} ${p[1]}h0.01`; }
    s += `<path class="g-grit" d="${d}"/>`;
    s += flat(-4, 27, 172, 8, "g-road in") + flat(104, 35, 9, 27, "g-road in");
    s += seg([-120, 31, 0], [290, 31, 0], "g-lane");
    s += seg([-4, 27.4, 0], [168, 27.4, 0], "g-edge") + seg([-4, 34.6, 0], [103.6, 34.6, 0], "g-edge") + seg([113.4, 34.6, 0], [168, 34.6, 0], "g-edge");
    // crossings between the two sides of the site
    [15, 56, 109, 128.6].forEach(x => { for (let y = 27.9; y < 34; y += 1.1) s += flat(x - 1.2, y, 2.4, 0.55, "g-zebra"); });
    ZONES.forEach(z => {
      const [x, y, w, h] = z.pad;
      s += flat(x, y, w, h, "g-pad");
      let j = "";
      for (let u = x + 6; u < x + w - 1; u += 6) { const a = P(u, y, 0), b = P(u, y + h, 0); j += `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; }
      for (let v = y + 6; v < y + h - 1; v += 6) { const a = P(x, v, 0), b = P(x + w, v, 0); j += `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; }
      s += `<path class="g-joint" d="${j}"/>`;
      s += groundText(z.label[0], z.label[1], z.stencil || z.name.toUpperCase(), "g-label");
    });
    // slabs and floors
    s += flat(18.6, 4.6, 27.8, 17.8, "g-slab") + flat(62.5, 5.5, 27, 15, "g-slab");
    s += flat(60, 37, 44, 22, "g-floor") + flat(61, 55.6, 42.4, 2, "g-walk") + flat(101.4, 47, 2, 10.6, "g-walk");
    s += flat(131, 49.5, 13, 8, "g-pad2") + groundText(131.4, 59, "LAYDOWN", "g-note");
    s += flat(40.7, 53.7, 8.6, 4.4, "g-hold");
    s += groundText(19.4, 59.4, "POUR 07:00 · STRIP 11:00 · NO STEAM", "g-note");
    // pickup bays beside the office
    [146, 149, 152, 155].forEach(x => { s += seg([x, 52.4, 0], [x, 58.4, 0], "g-edge"); });
    // light on the ground
    s += lightPool(11, 24, 9) + lightPool(54.6, 24, 11) + lightPool(107.4, 23, 11) + lightPool(56.2, 46, 9) + lightPool(112, 57, 10) + lightPool(129, 50, 9)
      + lightPool(133, 25, 17, "gl-cool") + lightPool(82, 48, 17);
    return s;
  }

  /* fences and trees behind the site, and in front of it */
  function planting(front) {
    const r = rng(front ? 97 : 23), list = [];
    const add = (x, y) => list.push([x + r() * 3, y + r() * 3, 0.75 + r() * 0.65]);
    if (front) {
      for (let x = -16; x < 184; x += 5.5) if (r() > 0.28) add(x, 71 + r() * 12);
      for (let y = 40; y < 72; y += 6) add(-17 + r() * 8, y);
      for (let y = 38; y < 66; y += 6) add(173 + r() * 12, y);
    } else {
      for (let x = -16; x < 184; x += 5) if (r() > 0.22) add(x, -20 + r() * 12);
      for (let y = -6; y < 24; y += 6) add(-19 + r() * 8, y);
      for (let y = -6; y < 22; y += 6) add(173 + r() * 12, y);
    }
    return list.sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(t => tree(t[0], t[1], t[2])).join("");
  }

  /* --- Receiving dock: a delivery backed up to the scan frame (Mill-Eye QC) --- */
  function drawGate() {
    let s = "";
    // gatehouse
    s += box(1, 17.6, 0, 3, 2.2, 2.6, "office") + faceY(1.5, 19.82, 1.2, 2, 1, "ws-win") + solid(0.8, 17.4, 2.6, 3.4, 2.6, 0.22, "dark");
    // truck, cab toward the road end, load end toward the frame
    s += cabX(1.7, 21.1, 2.8, "blue", -1);
    s += box(5, 21, 1, 7.6, 3, 0.3, "dark");
    [7, 9.6, 11.2].forEach(x => { s += wheel(x, 24, 0.62, 0.62, "y"); });
    // bundle of steel sections; their ends face the scanner
    s += box(5.4, 21.3, 1.3, 7.1, 2.4, 1.5, "steel");
    [0.5, 1].forEach(z => { s += seg([5.4, 23.71, 1.3 + z], [12.5, 23.71, 1.3 + z], "ln-gap"); });
    [6.8, 10.6].forEach(x => { s += pline([[x, 23.72, 1.3], [x, 23.72, 2.81], [x, 21.3, 2.81]], "ln-strap"); });
    for (let i = 0; i < 4; i++) {
      const y = 21.5 + i * 0.58;
      s += pline([[12.52, y, 1.55], [12.52, y + 0.34, 1.55], [12.52, y + 0.17, 1.55], [12.52, y + 0.17, 2.55], [12.52, y, 2.55], [12.52, y + 0.34, 2.55]], "ln-a ln-thin");
    }
    // scan frame and laser fan
    s += bar([13.6, 20.2, 0], [13.6, 20.2, 5], 0.4, "beam");
    s += poly([[13.6, 22.6, 4.8], [12.55, 21.3, 1.4], [12.55, 23.75, 1.4]], "ws-fan");
    const head = P(13.6, 22.6, 4.7), a = P(12.5, 21.4, 2.1), b = P(12.5, 23.7, 2.1);
    s += `<line class="ws-laser" x1="${head[0]}" y1="${head[1]}" x2="${a[0]}" y2="${a[1]}"><animate attributeName="x2" values="${a[0]};${b[0]};${a[0]}" dur="1.8s" repeatCount="indefinite"/><animate attributeName="y2" values="${a[1]};${b[1]};${a[1]}" dur="1.8s" repeatCount="indefinite"/></line>`;
    s += bar([13.6, 25, 0], [13.6, 25, 5], 0.4, "beam") + bar([13.6, 20, 5.2], [13.6, 25.2, 5.2], 0.4, "beam");
    s += solid(13.2, 22.1, 4.6, 0.8, 1, 0.75, "acc");
    // the offline tablet on its post
    s += bar([12, 25.3, 0], [12, 25.3, 1.4], 0.14, "dark") + faceY(11.4, 25.4, 1.4, 1.2, 0.9, "ws-screen");
    s += person(10.4, 25.4, 0, { pose: "point" });
    // the barrier across the road
    s += box(0.4, 26.2, 0, 0.7, 0.7, 1.7, "crane");
    s += seg([0.75, 26.8, 1.4], [0.75, 31, 4.2], "ln-boom") + seg([0.75, 26.8, 1.4], [0.75, 31, 4.2], "ln-boom s");
    s += cone(15.2, 18.4) + cone(15.2, 20.4);
    return s;
  }

  /* --- Retrofit bay: an existing concrete frame being strengthened --- */
  function drawRetrofit() {
    let s = "";
    const xs = [20, 32, 44], ys = [6, 13, 20];
    const cols = (z, h) => {
      let o = "";
      ys.forEach(y => xs.forEach(x => { o += solid(x, y, z, 1.1, 1.1, h, "conc"); }));
      return o;
    };
    cast(19.4, 5.4, 0, 26.2, 16.2, 9.6);
    s += cols(0, 4.4);
    // front edge beam, in two spans between the columns
    [21.1, 33.1].forEach(x => { s += solid(x, 20.1, 2.8, 10.9, 1, 1.6, "conc") + faceY(x, 21.11, 2.8, 10.9, 1.6, "ws-beam"); });
    s += solid(19.4, 5.4, 4.4, 26.2, 16.2, 0.6, "conc");
    s += cols(5, 4);
    s += solid(21, 20.1, 8.2, 23, 1, 0.8, "conc");
    s += solid(19.4, 5.4, 9, 26.2, 16.2, 0.6, "conc");
    // roof: parapet, plant, a stair head and a tank
    s += flat(20.2, 6.2, 24.6, 14.6, "ws-felt", 9.62);
    [26.3, 32.5, 38.7].forEach(x => { s += seg([x, 6.2, 9.63], [x, 20.8, 9.63], "ln-gap"); });
    const shade = (x, y, w, d, h) => poly(hull([[x, y], [x + w, y], [x + w, y + d], [x, y + d], [x + SUN[0] * h, y + SUN[1] * h], [x + w + SUN[0] * h, y + SUN[1] * h], [x + w + SUN[0] * h, y + d + SUN[1] * h], [x + SUN[0] * h, y + d + SUN[1] * h]]).map(p => [p[0], p[1], 9.63]), "ws-shade");
    s += shade(22, 8, 4.4, 4, 2.6) + solid(22, 8, 9.62, 4.4, 4, 2.6, "bldg") + faceY(23, 12.02, 9.7, 1.3, 2, "ws-door");
    [[31, 9], [36, 9]].forEach(c => {
      s += shade(c[0], c[1], 3.4, 2.6, 1.5) + solid(c[0], c[1], 9.62, 3.4, 2.6, 1.5, "beam");
      const q = P(c[0] + 1.7, c[1] + 1.3, 11.13);
      s += `<ellipse class="ws-fanhole" cx="${q[0]}" cy="${q[1]}" rx="1.15" ry="0.66"/>`;
    });
    s += shade(30, 15.4, 8, 2.6, 0.6) + solid(30, 15.4, 9.62, 8, 2.6, 0.5, "dark") + flat(30.3, 15.7, 7.4, 2, "ws-sky", 10.13);
    // span 2: the "before", with a crack
    s += pline([[38.3, 21.12, 2.82], [38.55, 21.12, 3.1], [38.2, 21.12, 3.4], [38.6, 21.12, 3.7], [38.4, 21.12, 3.95]], "ln-crack") + pline([[38.2, 21.12, 3.4], [37.8, 21.12, 3.6]], "ln-crack") + pline([[38.6, 21.12, 3.7], [39, 21.12, 3.72]], "ln-crack");
    // span 1: carbon strip in a groove, stitched with 45-degree dowels (CFRP Truss)
    s += faceY(21.3, 21.12, 2.95, 10.4, 0.34, "ws-cfrp");
    for (let i = 0; i < 4; i++) {
      s += seg([21.6 + i * 0.75, 21.12, 3.1], [22.35 + i * 0.75, 21.12, 3.9], "ln-a ln-edge");
      s += seg([31.4 - i * 0.75, 21.12, 3.1], [30.65 - i * 0.75, 21.12, 3.9], "ln-a ln-edge");
    }
    // access tower under the beam
    const tx = 23.6, ty = 21.7;
    cast(tx, ty, 0, 4.6, 1.8, 2.2);
    s += seg([tx, ty, 0], [tx, ty, 2.1], "ln-tube") + seg([tx + 4.6, ty, 0], [tx + 4.6, ty, 2.1], "ln-tube");
    s += solid(tx, ty, 1.95, 4.6, 1.8, 0.16, "wood");
    [[tx, ty + 1.8], [tx + 4.6, ty + 1.8]].forEach(c => { s += seg([c[0], c[1], 0], [c[0], c[1], 1.95], "ln-tube"); });
    s += seg([tx, ty + 1.8, 0.1], [tx + 4.6, ty + 1.8, 1.9], "ln-tube") + seg([tx + 4.6, ty + 1.8, 0.1], [tx, ty + 1.8, 1.9], "ln-tube");
    s += person(25, 22.8, 2.1, { pose: "point" }) + person(27.4, 22.9, 2.1, { white: true, flip: true });
    // the inspector's probe and its signal (Impedence Analyzers)
    s += solid(28.4, 21.1, 3.05, 0.9, 0.3, 0.7, "blue");
    [0.7, 1.25, 1.8].forEach((r, i) => {
      const arc = [];
      for (let t = -20; t <= 200; t += 20) arc.push([28.85 + r * Math.cos(t * Math.PI / 180), 21.14, 3.45 + r * Math.sin(t * Math.PI / 180) * 0.55]);
      s += pline(arc, `ln-b ws-ping ws-ping-${i}`);
    });
    // the check board on its easel (CFRP Strengthening): nine lines pass, one fails
    cast(35.5, 23.4, 0.6, 4.2, 0.3, 3.3);
    s += seg([35.9, 23.3, 0], [36.4, 23.6, 3.9], "ln-leg") + seg([39.3, 23.3, 0], [38.8, 23.6, 3.9], "ln-leg") + seg([35.7, 24, 0], [36, 23.6, 1], "ln-leg") + seg([39.5, 24, 0], [39.2, 23.6, 1], "ln-leg");
    s += solid(35.4, 23.45, 0.8, 4.4, 0.18, 3.2, "wood") + faceY(35.55, 23.65, 0.95, 4.1, 2.9, "ws-board");
    for (let i = 0; i < 10; i++) {
      const z = 3.62 - i * 0.27;
      s += seg([35.9, 23.66, z], [38.4, 23.66, z], "ln-row") + seg([38.8, 23.66, z], [39.35, 23.66, z], i === 6 ? "ln-fail" : "ln-pass");
    }
    s += person(41.2, 24, 0, { pose: "tablet", flip: true });
    s += solid(46.8, 21, 0, 2.2, 1.6, 0.9, "wood") + cone(17.4, 21) + cone(33.4, 23.9);
    return s;
  }

  /* --- New build: steel going up, floors going in --- */
  function archFaceY(x0, x1, y, z0, z1, rise) {
    // a cassette edge seen on a y-plane: flat top, arched soffit
    const pts = [[x0, y, z1], [x1, y, z1], [x1, y, z0]];
    for (let i = 1; i < 10; i++) { const t = i / 10; pts.push([x1 - (x1 - x0) * t, y, z0 + rise * Math.sin(Math.PI * t)]); }
    pts.push([x0, y, z0]);
    return pts;
  }
  function archFaceX(x, y0, y1, z0, z1, rise) {
    const pts = [[x, y0, z1], [x, y1, z1], [x, y1, z0]];
    for (let i = 1; i < 10; i++) { const t = i / 10; pts.push([x, y1 - (y1 - y0) * t, z0 + rise * Math.sin(Math.PI * t)]); }
    pts.push([x, y0, z0]);
    return pts;
  }
  function cassette(x0, x1, y0, y1, z) {
    const z1 = z + 1;
    const fy = archFaceY(x0, x1, y1, z, z1, 0.66), fx = archFaceX(x1, y0, y1, z, z1, 0.66);
    return face(fy, "conc", "l") + face(fx, "conc", "r")
      + face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], "conc", "t")
      + [0.25, 0.5, 0.75].map(t => seg([x0 + (x1 - x0) * t, y0 + 0.3, z1 + 0.01], [x0 + (x1 - x0) * t, y1 - 0.3, z1 + 0.01], "ln-score")).join("")
      + pline(fy.slice(2), "ln-a ln-edge") + pline(fx.slice(2), "ln-a ln-edge");
  }
  function drawNewBuild() {
    let s = "";
    const xs = [64, 76, 88], ys = [7, 19], T = 0.55;
    const col = (x, y, z0, z1) => bar([x, y, z0], [x, y, z1], T, "beam", z0 > 0);
    // cassettes staged on the ground
    cast(92.5, 4.5, 0, 9, 4.5, 3.4);
    for (let i = 0; i < 3; i++) s += solid(93.4, 4.7, i * 1.18, 0.4, 4.1, 0.18, "wood") + solid(100, 4.7, i * 1.18, 0.4, 4.1, 0.18, "wood") + cassette(92.5, 101.5, 4.5, 9, 0.18 + i * 1.18);
    // storey 1 columns on their base plates, then the back beams
    cast(64, 7, 5, 12, 12, 1); cast(76, 7, 5, 12, 4, 1);
    ys.forEach(y => xs.forEach(x => { s += solid(x - 0.7, y - 0.7, 0, 1.4, 1.4, 0.2, "dark") + col(x, y, 0.2, 5); }));
    s += bar([64, 7, 4.75], [88, 7, 4.75], 0.5, "beam", true);
    xs.forEach(x => { s += bar([x, 7, 4.75], [x, 19, 4.75], 0.5, "beam", true); });
    // floor cassettes set on level 1 (Funi-Floors)
    s += cassette(64.3, 75.7, 7.2, 11, 5) + cassette(76.3, 87.7, 7.2, 11, 5);
    s += cassette(64.3, 75.7, 11.1, 15, 5) + cassette(64.3, 75.7, 15.1, 18.7, 5);
    s += bar([64, 19, 4.75], [88, 19, 4.75], 0.5, "beam", true);
    s += person(72.4, 16.4, 6, { pose: "point", flip: true });
    // taper-lock nodes on top of every storey-1 column
    const node = (x, y, z) => face([[x - 0.75, y + 0.75, z], [x + 0.75, y + 0.75, z], [x + 0.42, y + 0.42, z + 1.05], [x - 0.42, y + 0.42, z + 1.05]], "acc", "l")
      + face([[x + 0.75, y - 0.75, z], [x + 0.75, y + 0.75, z], [x + 0.42, y + 0.42, z + 1.05], [x + 0.42, y - 0.42, z + 1.05]], "acc", "r")
      + face([[x - 0.42, y - 0.42, z + 1.05], [x + 0.42, y - 0.42, z + 1.05], [x + 0.42, y + 0.42, z + 1.05], [x - 0.42, y + 0.42, z + 1.05]], "acc", "t");
    // storey 2 where it is already up
    [[64, 7], [76, 7], [88, 7]].forEach(c => { s += node(c[0], c[1], 5) + col(c[0], c[1], 6.05, 10); });
    s += bar([64, 7, 10.2], [88, 7, 10.2], 0.5, "beam", true) + bar([64, 7, 10.2], [64, 19, 10.2], 0.5, "beam", true) + bar([76, 7, 10.2], [76, 19, 10.2], 0.5, "beam", true);
    [[64, 19], [76, 19]].forEach(c => { s += node(c[0], c[1], 5) + col(c[0], c[1], 6.05, 10); });
    s += node(88, 19, 5) + bar([64, 19, 10.2], [76, 19, 10.2], 0.5, "beam", true);
    // tower crane
    const cx = 98, cy = 19, top = 25;
    s += box(96, 17, 0, 4, 4, 0.7, "conc") + solid(96.9, 17.9, 0.7, 2.2, 2.2, 0.4, "dark");
    s += lattice(cx, cy, 0.75, 1.1, top - 1.4, 1.5, "ln-cr", "ln-crw");
    const chord = (y, z) => seg([68, y, z], [105, y, z], "ln-cr");
    const web = (y0, z0, y1, z1) => { const a = []; for (let x = 68.5, k = 0; x <= cx - 1; x += 1.4, k++) a.push(k % 2 ? [x, y1, z1] : [x, y0, z0]); return pline(a, "ln-crw"); };
    s += chord(cy - 0.7, top) + web(cy - 0.7, top, cy, top + 1.5) + web(cy - 0.7, top, cy + 0.7, top) + chord(cy + 0.7, top) + web(cy + 0.7, top, cy, top + 1.5) + seg([70, cy, top + 1.5], [cx, cy, top + 1.5], "ln-cr");
    s += seg([cx, cy, top + 5], [74, cy, top + 1.5], "ln-stay") + seg([cx, cy, top + 5], [104.5, cy, top], "ln-stay");
    s += solid(97.1, 18.1, top - 1.4, 1.8, 1.8, 0.5, "dark") + solid(97.4, 18.4, top - 0.9, 1.2, 1.2, 5.6, "crane");
    s += solid(101.8, 18, top - 1.9, 2.8, 2, 1.9, "conc");
    s += solid(96.6, 19.9, top - 2.9, 1.9, 1.5, 2.1, "truck") + faceY(96.8, 21.42, top - 2.3, 1.5, 1.2, "ws-win") + faceX(98.52, 20.1, top - 2.3, 1.1, 1.2, "ws-glass dk");
    // the column on the hook, coming down onto its node (Taper-Lock Node)
    const lift = 3.4, dur = 7;
    s += solid(87.4, cy - 0.7, top - 0.4, 1.2, 1.4, 0.4, "dark");
    s += cable([88, 19, top - 0.4], [88, 19, 12.4], lift, dur);
    s += bob(
      face([[87.45, 19.55, 7.1], [88.55, 19.55, 7.1], [88.3, 19.3, 6.2], [87.7, 19.3, 6.2]], "acc", "l") + face([[88.55, 18.45, 7.1], [88.55, 19.55, 7.1], [88.3, 19.3, 6.2], [88.3, 18.7, 6.2]], "acc", "r")
      + solid(87.72, 18.72, 7.1, 0.56, 0.56, 4.3, "beam")
      + poly([[87.5, 19, 11.4], [88.5, 19, 11.4], [88, 19, 12.4]], "ws-hook"),
      lift, dur);
    s += person(85.8, 21.8, 0, { pose: "point" }) + person(93.2, 20.6, 0, { white: true, flip: true, pose: "tablet" });
    s += cone(62.4, 23.4) + cone(81.5, 23.8) + cone(94.4, 23.4);
    return s;
  }

  /* --- Data hall: the running building --- */
  function drawHall() {
    let s = "";
    const x0 = 116, x1 = 150, y0 = 5, y1 = 21, wall = 6, rise = 4.6, N = 14;
    const roofZ = y => wall + rise * Math.sin(Math.PI * (y - y0) / (y1 - y0));
    cast(x0, y0, 0, x1 - x0, y1 - y0, 9.5);
    // air handler feeding the duct
    s += box(112.6, 19.4, 0, 3.2, 2.8, 3.6, "steel");
    [0.7, 1.2, 1.7, 2.2, 2.7].forEach(z => { s += seg([113, 22.22, z], [115.4, 22.22, z], "ln-gap"); });
    // long wall, with the rack aisle showing through
    s += face([[x0, y1, 0], [x1, y1, 0], [x1, y1, wall], [x0, y1, wall]], "hall", "l");
    s += `<polygon class="ws-aisle" fill="url(#mt-aisle)" points="${pp([[118.6, y1, 0.6], [147.4, y1, 0.6], [147.4, y1, 3.7], [118.6, y1, 3.7]])}"/>`;
    for (let x = 119.2, k = 0; x < 147; x += 1.5, k++) {
      s += faceY(x, y1, 0.8, 1.15, 2.6, "ws-rack");
      s += seg([x + 0.2, y1 + 0.02, 3], [x + 0.9, y1 + 0.02, 3], k % 3 ? "ws-led" : "ws-led b") + seg([x + 0.2, y1 + 0.02, 2.4], [x + 0.65, y1 + 0.02, 2.4], "ws-led dim") + seg([x + 0.2, y1 + 0.02, 1.8], [x + 0.9, y1 + 0.02, 1.8], k % 4 ? "ws-led b" : "ws-led");
    }
    // gable end
    const gable = [[x1, y0, 0], [x1, y1, 0], [x1, y1, wall]];
    for (let i = N - 1; i >= 1; i--) { const y = y0 + (y1 - y0) * i / N; gable.push([x1, y, roofZ(y)]); }
    gable.push([x1, y0, wall]);
    s += face(gable, "hall", "r");
    s += faceX(x1 + 0.02, 11, 0, 4, 3.6, "ws-door") + faceX(x1 + 0.03, 11.3, 2.3, 3.4, 0.9, "ws-win") + faceX(x1 + 0.02, 7, 7, 12, 0.7, "ws-glass");
    // vaulted roof, back to front: brighter where it turns toward the light
    for (let i = 0; i < N; i++) {
      const ya = y0 + (y1 - y0) * i / N, yb = y0 + (y1 - y0) * (i + 1) / N, t = i / (N - 1);
      const lum = Math.max(0, Math.sin(Math.PI * (0.18 + t * 0.62)));
      s += `<polygon class="ws-roof" fill="${mix("#4D6072", "#C6D4E0", lum * lum)}" points="${pp([[x0, ya, roofZ(ya)], [x1, ya, roofZ(ya)], [x1, yb, roofZ(yb)], [x0, yb, roofZ(yb)]])}"/>`;
    }
    for (let k = 0; k <= 16; k++) {
      const x = x0 + (x1 - x0) * k / 16, rib = [];
      for (let i = 0; i <= N; i++) { const y = y0 + (y1 - y0) * i / N; rib.push([x, y, roofZ(y) + 0.02]); }
      s += pline(rib, k % 4 ? "ln-rib" : "ln-rib hv");
    }
    s += pline([[x0, y1, wall], [x1, y1, wall]], "ln-eave");
    // heat leaving the roof for the sky (Funi-Frame)
    [120.5, 126.75, 133, 139.25, 145.5].forEach((x, i) => {
      const y = 12 + (i % 2) * 2.4, z = roofZ(y) + 0.6;
      s += seg([x, y, z], [x, y, z + 6], "ws-heat") + pline([[x - 0.6, y + 0.6, z + 5.3], [x, y, z + 6.4], [x + 0.6, y - 0.6, z + 5.3]], "ws-heat-tip");
    });
    // supply duct along the wall, with its collars (Venturi Collars)
    s += bar([114.2, 21.9, 3.6], [114.2, 21.9, 4.4], 0.9, "beam", true);
    s += solid(113.8, 21.4, 4.3, 34.8, 1, 0.95, "beam");
    s += seg([115, 22.42, 4.78], [148, 22.42, 4.78], "ws-flow");
    [123, 133, 143].forEach(x => {
      s += solid(x - 0.6, 21.2, 4.05, 1.2, 1.4, 1.45, "acc");
      [0.6, 1.1].forEach(r => {
        const arc = [];
        for (let t = 30; t <= 150; t += 20) arc.push([x + r * Math.cos(t * Math.PI / 180), 22.62, 5.8 + r * Math.sin(t * Math.PI / 180)]);
        s += pline(arc, "ln-b ws-ping ws-ping-1");
      });
    });
    // heat stores beside the hall: tank, crushed-basalt bin, ground piles
    s += seg([x1, 8, 0.6], [153.4, 8, 0.6], "ln-pipe") + seg([x1, 16.4, 0.6], [153, 16.4, 0.6], "ln-pipe") + seg([x1, 19.6, 0.3], [152.6, 20.6, 0.1], "ln-pipe c");
    s += cyl(155.8, 7.6, 0, 2.4, 5.2);
    s += box(153, 12, 0, 6.4, 4.8, 1.8, "steel");
    s += poly([[153.3, 12.3, 1.82], [159.1, 12.3, 1.82], [159.1, 16.5, 1.82], [153.3, 16.5, 1.82]], "ws-bed") + poly([[153.5, 16.4, 1.8], [159, 16.4, 1.8], [157.4, 14.2, 3.1], [154.8, 14.2, 3.1]], "ws-heap") + poly([[159, 12.4, 1.8], [159, 16.4, 1.8], [157.4, 14.2, 3.1]], "ws-heap d");
    [[154, 19.4], [156.6, 19.4], [159.2, 19.4], [154, 22.2], [156.6, 22.2], [159.2, 22.2]].forEach(c => { s += oval(c[0], c[1], 0.75, 'class="ln-pile"') + oval(c[0], c[1], 0.36, 'class="ws-pile"'); });
    s += person(151.6, 23.4, 0, { pose: "tablet" });
    return s;
  }

  /* --- Materials yard: precast beds, sample stand, locked store --- */
  function drawYard() {
    let s = "";
    // cement silo and aggregate bays at the back
    [[48.4, 38.4], [50.8, 38.4], [48.4, 40.8], [50.8, 40.8]].forEach(c => { s += bar([c[0], c[1], 0], [c[0], c[1], 2], 0.3, "steel"); });
    s += cyl(49.6, 39.6, 1.6, 1.9, 7, 1.3);
    s += heap(45.7, 39.4, 1.9, 2.1, "ws-sand");
    // gantry: far leg first
    const leg = y => seg([27.4, y, 0], [29, y, 8.9], "ln-gan") + seg([30.6, y, 0], [29, y, 8.9], "ln-gan") + seg([28.1, y, 4], [29.9, y, 4], "ln-crw");
    s += leg(38.2);
    // three steel beds; the middle one is being stripped
    [0, 1, 2].forEach(i => {
      const y = 40 + i * 6;
      s += box(19, y, 0, 20, 4, 0.8, "steel");
      for (let x = 20.6; x < 39; x += 2.6) s += seg([x, y + 4.02, 0.05], [x, y + 4.02, 0.75], "ln-gap");
      s += flat(19.5, y + 0.45, 19, 3.1, i === 1 ? "ws-bed" : "ws-pour", 0.82);
      if (i !== 1) [25.8, 32.2].forEach(x => { s += seg([x, y + 0.5, 0.83], [x, y + 3.5, 0.83], "ln-score"); });
      if (i === 1) {
        const lift = 2.6, dur = 9;
        s += cable([29, 48, 8.4], [29, 48, 6.4], lift, dur);
        s += bob(
          seg([29, 48, 6.4], [23, 48, 4], "ln-cable") + seg([29, 48, 6.4], [35, 48, 4], "ln-cable")
          + solid(19.7, 46.6, 3.5, 18.6, 2.8, 0.55, "panel"),
          lift, dur);
      }
    });
    s += leg(57.8);
    s += bar([29, 37.8, 9.1], [29, 58.2, 9.1], 0.6, "crane");
    s += solid(28.4, 47.4, 8.5, 1.2, 1.2, 1.3, "acc");
    s += person(40.6, 41.6, 0, { white: true, flip: true, pose: "point" });
    // lab shed and the lattice on its stand (Fibral Rigidity)
    s += box(44, 42.5, 0, 8, 4, 3.4, "bldg") + solid(43.7, 42.2, 3.4, 8.6, 4.6, 0.25, "beam");
    s += faceY(45.1, 46.52, 0, 1.8, 2.4, "ws-door") + faceY(48.1, 46.52, 1.3, 2.8, 1.3, "ws-win");
    s += box(47.4, 48.2, 0, 2.4, 2.4, 0.9, "conc");
    const o = [48.6, 49.4, 2.85], a = 1.8;
    const V = { xp: [o[0] + a, o[1], o[2]], xm: [o[0] - a, o[1], o[2]], yp: [o[0], o[1] + a, o[2]], ym: [o[0], o[1] - a, o[2]], zp: [o[0], o[1], o[2] + a], zm: [o[0], o[1], o[2] - a] };
    [["xm", "ym"], ["xm", "zp"], ["ym", "zp"], ["xm", "zm"], ["ym", "zm"], ["xm", "yp"], ["ym", "xp"]].forEach(e => { s += seg(V[e[0]], V[e[1]], "ln-a ln-strut ln-back"); });
    [["xp", "yp"], ["xp", "zp"], ["yp", "zp"], ["xp", "zm"], ["yp", "zm"]].forEach(e => { s += seg(V[e[0]], V[e[1]], "ln-a ln-strut"); });
    Object.keys(V).forEach(k => { const p = P(V[k][0], V[k][1], V[k][2]); s += `<circle class="ws-joint" cx="${p[0]}" cy="${p[1]}" r="0.3"/>`; });
    // locked container, empty on purpose (Graph-Fab)
    const hb = [41.5, 54.6, 7, 2.6, 2.7];
    s += poly([[hb[0], hb[1] + hb[3], 0], [hb[0] + hb[2], hb[1] + hb[3], 0], [hb[0] + hb[2], hb[1] + hb[3], hb[4]], [hb[0], hb[1] + hb[3], hb[4]]], "ws-hold")
      + poly([[hb[0] + hb[2], hb[1], 0], [hb[0] + hb[2], hb[1] + hb[3], 0], [hb[0] + hb[2], hb[1] + hb[3], hb[4]], [hb[0] + hb[2], hb[1], hb[4]]], "ws-hold")
      + flat(hb[0], hb[1], hb[2], hb[3], "ws-hold", hb[4]);
    s += seg([45, 57.22, 0.2], [45, 57.22, 2.5], "ln-hold") + faceY(44.55, 57.24, 1, 0.9, 0.7, "ws-lock");
    // stripped panels, stacked for collection
    [0, 1, 2].forEach(i => { s += (i ? solid : box)(17, 55 - i * 0.02, i * 0.62, 1.5, 4.4, 0.42, "panel"); });
    return s;
  }

  /* --- Fab shop, roof lifted off --- */
  function drawShop() {
    let s = "";
    const x0 = 60, x1 = 104, y0 = 37, y1 = 59, h = 6;
    // the two far walls, seen from inside
    cast(x0, y0, 0, x1 - x0, 0.3, h); cast(x0, y0, 0, 0.3, y1 - y0, h);
    s += face([[x0, y0, 0], [x1, y0, 0], [x1, y0, h], [x0, y0, h]], "wall", "l") + face([[x0, y0, 0], [x0, y1, 0], [x0, y1, h], [x0, y0, h]], "wall", "r");
    for (let x = x0 + 3; x < x1; x += 3.2) s += seg([x, y0 + 0.02, 0.1], [x, y0 + 0.02, h - 0.1], "ln-clad");
    for (let y = y0 + 3; y < y1; y += 3.2) s += seg([x0 + 0.02, y, 0.1], [x0 + 0.02, y, h - 0.1], "ln-clad");
    for (let x = 63; x < 102; x += 6.5) s += faceY(x, y0 + 0.04, 3.5, 4.6, 1.6, "ws-win") + seg([x + 1.53, y0 + 0.05, 3.5], [x + 1.53, y0 + 0.05, 5.1], "ln-mull") + seg([x + 3.06, y0 + 0.05, 3.5], [x + 3.06, y0 + 0.05, 5.1], "ln-mull");
    s += solid(x0 - 0.35, y0 - 0.35, h, x1 - x0 + 0.35, 0.35, 0.25, "beam") + solid(x0 - 0.35, y0, h, 0.35, y1 - y0, 0.25, "beam");
    // rack and bench along the back wall
    s += box(61.4, 37.5, 0, 1.6, 5, 2.6, "dark") + solid(61.6, 37.7, 2.6, 1.2, 4.6, 0.3, "wood");
    // cutting table and plate (Pooled-Cut Nest)
    const tx = 64, ty = 41;
    s += box(tx, ty, 0, 18, 8, 1.1, "steel");
    for (let x = tx + 2; x < tx + 18; x += 2) s += seg([x, ty + 8.02, 0.1], [x, ty + 8.02, 1], "ln-gap");
    s += flat(tx + 0.6, ty + 0.6, 16.8, 6.8, "ws-plate", 1.12);
    const part = (u, v, w, d, cls) => flat(tx + 0.6 + u, ty + 0.6 + v, w, d, cls, 1.14);
    [[0.3, 0.3, 4, 3], [4.6, 0.3, 4, 3], [8.9, 0.3, 4, 3], [5.7, 3.6, 5.2, 1.35], [5.7, 5.15, 5.2, 1.35]].forEach(p => { s += part(p[0], p[1], p[2], p[3], "ws-part a"); });
    [[0.3, 3.6, 2.4, 2.9], [3, 3.6, 2.4, 2.9], [11.2, 3.6, 2.4, 2.9]].forEach(p => { s += part(p[0], p[1], p[2], p[3], "ws-part b"); });
    [[13.9, 3.6, 1.1, 1.3], [15.3, 3.6, 1.1, 1.3], [13.9, 5.2, 1.1, 1.3], [15.3, 5.2, 1.1, 1.3]].forEach(p => { s += part(p[0], p[1], p[2], p[3], "ws-part c"); });
    const tri = pts => poly(pts.map(p => [tx + 0.6 + p[0], ty + 0.6 + p[1], 1.14]), "ws-part c");
    s += tri([[13.2, 0.3], [16.5, 0.3], [13.2, 3.3]]) + tri([[16.5, 0.7], [16.5, 3.3], [13.7, 3.3]]);
    // torch gantry travelling along the table
    const travel = 12, d = P(travel, 0, 0), gx = tx + 2.4;
    const p = P(gx, ty + 3.8, 1.16);
    const gantry = bar([gx, ty - 0.3, 1.1], [gx, ty - 0.3, 2.7], 0.4, "crane", true) + bar([gx, ty - 0.5, 2.9], [gx, ty + 8.5, 2.9], 0.5, "crane", true) + bar([gx, ty + 8.3, 1.1], [gx, ty + 8.3, 2.7], 0.4, "crane", true)
      + solid(gx - 0.5, ty + 3.3, 2, 1, 1, 1.3, "dark") + seg([gx, ty + 3.8, 2.1], [gx, ty + 3.8, 1.2], "ln-a")
      + `<circle class="ws-spark an" cx="${p[0]}" cy="${p[1]}" r="2" fill="url(#gl-spark)"/><circle class="ws-spark-core" cx="${p[0]}" cy="${p[1]}" r="0.24"/>`;
    s += `<g>${gantry}<animateTransform attributeName="transform" type="translate" values="0 0;${d[0]} ${d[1]};0 0" dur="14s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" repeatCount="indefinite"/></g>`;
    // offcut totes and a nearly empty scrap bin
    [0, 1, 2].forEach(i => { s += box(64.5 + i * 3, 50.8, 0, 2.2, 1.6, 1, "blue") + flat(64.75 + i * 3, 51.05, 1.7, 1.1, "ws-bed", 1.02); });
    s += box(78, 50.8, 0, 2.6, 2.4, 1.5, "dark") + flat(78.3, 51.1, 2, 1.8, "ws-bed", 1.52);
    s += person(75.6, 51.6, 0, { flip: true, pose: "tablet" });
    // fold bay (Kerf-Box Beam): flat stack, then flat, half-folded and closed on the trestles
    s += box(87, 39.6, 0, 13, 2.4, 1.3, "sheet");
    [0.26, 0.52, 0.78, 1.04].forEach(z => { s += pline([[87, 42.01, z], [100.01, 42.01, z], [100.01, 39.6, z]], "ln-gap"); });
    s += box(89.2, 44.4, 0, 0.6, 9.4, 0.88, "wood") + box(97.3, 44.4, 0, 0.6, 9.4, 0.88, "wood");
    s += box(87, 45, 0.9, 13, 2.3, 0.1, "sheet");
    [0.6, 1.15, 1.7].forEach(v => { s += seg([87, 45 + v, 1.01], [100, 45 + v, 1.01], "ln-kerf"); });
    s += box(87, 49, 0.9, 13, 0.9, 0.85, "sheet") + flat(87.15, 49.15, 12.7, 0.6, "ws-bed", 1.76);
    s += box(87, 52.2, 0.9, 13, 0.95, 0.95, "acc") + seg([87, 52.67, 1.87], [100, 52.67, 1.87], "ln-seam");
    s += person(88.8, 54.7, 0) + person(97.8, 54.7, 0, { white: true, flip: true });
    // low near walls
    s += box(x0, y1 - 0.4, 0, x1 - x0, 0.4, 0.6, "wall") + box(x1 - 0.4, y0, 0, 0.4, 3, 0.6, "wall") + box(x1 - 0.4, 57.8, 0, 0.4, 1.2, 0.6, "wall");
    // roof line, shown removed
    [x0, 82, x1].forEach(x => {
      s += seg([x, y1, 0.6], [x, y1, h], "ln-ghost") + pline([[x, y0, h], [x, (y0 + y1) / 2, h + 2.6], [x, y1, h]], "ln-ghost");
    });
    s += seg([x0, (y0 + y1) / 2, h + 2.6], [x1, (y0 + y1) / 2, h + 2.6], "ln-ghost") + seg([x0, y1, h], [x1, y1, h], "ln-ghost");
    // the flatbed on the apron, loaded flat, nose toward the road
    s += box(107, 40.2, 0.6, 3.2, 3, 1.35, "truck") + solid(107.06, 40.6, 1.95, 3.08, 2.5, 1.35, "truck") + faceX(110.16, 40.9, 2.1, 1.7, 0.95, "ws-glass dk") + faceY(107.4, 43.12, 2.2, 2.4, 0.8, "ws-glass dk");
    s += box(107, 43.8, 1, 3.2, 11.6, 0.3, "dark") + wheel(110.2, 41.7, 0.62, 0.62, "x");
    [45.4, 51.6, 53.6].forEach(y => { s += wheel(110.2, y, 0.62, 0.62, "x"); });
    s += box(107.2, 44.2, 1.3, 2.8, 10.8, 1.5, "sheet");
    [0.35, 0.7, 1.05].forEach(z => { s += pline([[107.2, 55.01, 1.3 + z], [110.01, 55.01, 1.3 + z], [110.01, 44.2, 1.3 + z]], "ln-gap"); });
    [46.4, 52.6].forEach(y => { s += pline([[107.2, y, 2.81], [110.02, y, 2.81], [110.02, y, 1.3]], "ln-strap"); });
    return s;
  }

  /* --- Site compound: control room, office, mast, laydown --- */
  function drawCompound() {
    let s = "";
    // signal runs from the control room to the hall and its heat stores (Optifab)
    s += pline([[122, 39, 0.05], [122, 21.6, 0.05]], "ws-link") + pline([[125, 39, 0.05], [125, 37.2, 0.05], [156.5, 37.2, 0.05], [156.5, 24.5, 0.05]], "ws-link");
    // control room
    s += box(117, 39, 0, 10, 7, 4, "bldg") + solid(116.7, 38.7, 4, 10.6, 7.6, 0.3, "beam");
    s += `<polygon class="ws-pane" fill="url(#mt-cool)" points="${pp([[118, 46.02, 1.4], [126, 46.02, 1.4], [126, 46.02, 3.3], [118, 46.02, 3.3]])}"/>`;
    [120, 122, 124].forEach(x => { s += seg([x, 46.03, 1.4], [x, 46.03, 3.3], "ln-mull"); });
    s += pline([[118.4, 46.04, 1.9], [119, 46.04, 2.4], [119.5, 46.04, 2.1], [121, 46.04, 2.8], [122.4, 46.04, 2.3], [124, 46.04, 2.7], [125.6, 46.04, 2.5]], "ln-plot");
    [[40.2, "a", 2.1], [42, "b", 1.3], [43.8, "c", 1.8]].forEach(g => {
      s += faceX(127.02, g[0], 0.9, 1.1, 2.4, "ws-gauge") + faceX(127.04, g[0], 0.9, 1.1, g[2], "ws-gauge-fill " + g[1]);
    });
    s += solid(123.4, 40, 4.3, 2.4, 2, 0.9, "beam");
    s += bar([119, 40.5, 4.3], [119, 40.5, 7.6], 0.14, "beam", true) + seg([118.3, 40.5, 6.6], [119.7, 40.5, 6.6], "ln-tube") + `<circle class="ws-beacon an" cx="${P(119, 40.5, 7.8)[0]}" cy="${P(119, 40.5, 7.8)[1]}" r="0.26"/>`;
    // site office on blocks
    s += solid(132, 39.8, 0, 1, 3, 0.6, "dark") + solid(141, 39.8, 0, 1, 3, 0.6, "dark");
    s += box(131, 39.2, 0.6, 12, 4, 2.8, "office") + solid(130.8, 39, 3.4, 12.4, 4.4, 0.22, "beam");
    s += seg([131, 43.22, 1.15], [143, 43.22, 1.15], "ln-stripe") + faceY(132.2, 43.22, 0.7, 1.7, 2.2, "ws-door") + faceY(135.4, 43.24, 1.6, 2.8, 1.2, "ws-win") + faceY(139.2, 43.24, 1.6, 2.8, 1.2, "ws-win");
    s += solid(134, 40, 3.62, 1.8, 1.3, 0.8, "steel");
    s += box(132, 43.2, 0, 2.1, 1, 0.3, "wood") + solid(132, 43.2, 0.3, 2.1, 0.5, 0.3, "wood");
    // drawing table outside the office
    s += bar([137.3, 47.2, 0], [137.3, 47.2, 0.9], 0.16, "wood") + bar([139.9, 47.2, 0], [139.9, 47.2, 0.9], 0.16, "wood") + box(137, 45.6, 0.9, 3.2, 1.8, 0.14, "wood") + flat(137.3, 45.8, 2.5, 1.35, "ws-sheet", 1.05);
    s += seg([137.6, 46.2, 1.06], [139.4, 46.2, 1.06], "ln-b ln-thin") + seg([137.6, 46.7, 1.06], [138.8, 46.7, 1.06], "ln-b ln-thin");
    // laydown pad
    s += box(132, 50.5, 0, 2.2, 2.2, 1.1, "wood") + box(135, 50.5, 0, 2.2, 2.2, 0.7, "wood") + box(132, 54, 0, 4.6, 1.6, 0.5, "beam");
    [54.4, 54.8, 55.2].forEach(y => { s += seg([132, y, 0.51], [136.6, y, 0.51], "ln-gap"); });
    // site pickups
    s += pickup(146.5, 53, "truck") + pickup(152.5, 53, "blue");
    // stowed twin, then the deployed mast (CFRP Masts)
    const mast = (x, y, bays, bh, cls) => {
      let o = "";
      const top = bays * bh, k = 0.7;
      const L = [x - k, y + k], M = [x + k, y + k], R = [x + k, y - k];
      cast(x - k, y - k, 0, 2 * k, 2 * k, top);
      for (let b = 0; b < bays; b++) {
        const z = b * bh, u = z + bh;
        [[L, M], [M, R]].forEach(f => { o += seg([f[0][0], f[0][1], z], [f[1][0], f[1][1], u], cls + " ln-thin") + seg([f[1][0], f[1][1], z], [f[0][0], f[0][1], u], cls + " ln-thin"); });
      }
      for (let b = 0; b <= bays; b++) o += pline([[L[0], L[1], b * bh], [M[0], M[1], b * bh], [R[0], R[1], b * bh]], cls);
      return o + [L, R, M].map(c => seg([c[0], c[1], 0], [c[0], c[1], top], cls + " ln-heavy")).join("");
    };
    s += box(150.4, 44.9, 0, 2.2, 2.2, 0.4, "conc") + mast(151.5, 46, 6, 0.6, "ln-f");
    s += box(155.4, 44.9, 0, 2.2, 2.2, 0.4, "conc") + mast(156.5, 46, 6, 2, "ln-a");
    s += bar([156.5, 46, 12], [156.5, 46, 13.4], 0.2, "beam", true) + solid(156, 45.8, 12.5, 1, 0.5, 0.95, "steel");
    s += person(153.6, 48.6, 0, { pose: "point" });
    return s;
  }

  function drawRoadTraffic() {
    // one flatbed heading in, for scale
    let s = box(63, 31.4, 1, 9, 2.8, 0.3, "dark") + box(63.3, 31.6, 1.3, 8.2, 2.4, 0.5, "panel") + solid(63.3, 31.6, 1.95, 8.2, 2.4, 0.5, "panel");
    [64.4, 66, 70.4].forEach(x => { s += wheel(x, 34.2, 0.62, 0.62, "y"); });
    return s + cabX(72.2, 31.4, 2.8, "truck", 1);
  }

  /* everything, back to front; the ground goes last because the solids fill in the shadows */
  function drawWorld() {
    shadows = ""; crewCount = 0;
    const back = planting(false)
      + fence([-4, -3], [168, -3]) + fence([-4, -3], [-4, 25.6]) + fence([168, -3], [168, 25.6]);
    const scene = lightTower(14.8, 4.5) + drawRetrofit() + lightTower(54.6, 5) + drawNewBuild() + lightTower(107.6, 8) + drawHall()
      + drawGate() + lightTower(54.6, 24.6) + lightTower(107.6, 24.6) + drawRoadTraffic()
      + drawYard() + lightTower(56.4, 45) + drawShop() + lightTower(112.4, 57) + drawCompound();
    const front = fence([-4, 36.4], [-4, 67]) + fence([168, 36.4], [168, 67]) + fence([-4, 67], [168, 67]) + planting(true);
    return `${defs()}<g>${drawGround()}</g><path class="ws-shadow" d="${shadows}"/><g>${back}</g><g>${scene}</g><g>${front}</g>`;
  }

  /* ====================================================================
     3. STATIONS: where each project lives on the site
     anchor = [x, y, z] marker foot · lift = marker height above it
     stand = [x, y] where the foreman stands · view = camera width in units
     way = corners he turns on his way out to the road (none: straight out)
     row = stations with the same row are open ground to each other
     ==================================================================== */
  const OFFICE = "site-office";
  const SPOTS = {
    "mill-eye-dock": { zone: "gate", anchor: [13.6, 22.6, 5.4], lift: 7.5, stand: [16.2, 23.6], view: 84,
      scene: "A steel delivery has backed up to the scan frame. The laser measures the end of each bundle in 1.8 seconds, and the mill certificate is checked against fixed rules before anything is unloaded." },
    "rapid-geobinder": { zone: "yard", anchor: [29, 48, 9.2], lift: 3, stand: [41.2, 46.8], way: [[42.6, 46.8]], view: 90,
      scene: "The gantry is lifting a wall panel out of its steel mold four hours after the pour, with no steam tent over the bed. The mold gets a second pour the same day." },
    "fibral-rigidity": { zone: "yard", place: "sample stand", anchor: [48.6, 49.4, 4.6], lift: 4.6, stand: [49.2, 53.2], way: [[42.6, 52.4]], view: 78,
      scene: "A carbon strut lattice sits on the sample stand. The proof behind it says how much thicker each strut must be to win back the stiffness that flexing joints give away." },
    "graph-fab": { zone: "yard", place: "locked store", anchor: [45, 55.9, 2.7], lift: 2.4, stand: [50.4, 57.6], way: [[50.4, 52.6], [42.6, 52.4]], view: 78,
      scene: "A locked container, empty on purpose. Graphene work stays out of sight until a checker exists and returns a result." },
    "cfrp-strengthening": { zone: "retrofit", place: "check board", anchor: [37.6, 23.6, 3.9], lift: 2.6, stand: [41.8, 24.6], row: "retrofit", view: 84,
      scene: "The check board lists every line of the carbon fiber strengthening code for this beam, each with its limit and PASS or FAIL. The one failing line is printed in red, not hidden." },
    "cfrp-truss": { zone: "retrofit", place: "strengthened beam", anchor: [22.6, 21, 4.5], lift: 5, stand: [22, 24.2], row: "retrofit", view: 84,
      scene: "On the old beam, carbon strips sit in shallow grooves, and angled carbon dowels stitch them into the beam so the ends cannot peel away." },
    "impedence-analyzers": { zone: "retrofit", place: "inspection", anchor: [28.85, 21, 5], lift: 3.4, stand: [30.4, 24.2], row: "retrofit", view: 84,
      scene: "The inspector's probe sends seven chosen frequencies through the repaired beam, looking for cracks or a strip that has come unstuck. A guard check throws out readings spoiled by poor contact." },
    "pooled-cut-nest": { zone: "shop", place: "cutting table", anchor: [73, 45, 3.2], lift: 3.4, stand: [73.5, 53], way: [[73.5, 56.6], [102.4, 56.6], [102.4, 48.5], [105.4, 48.5]], view: 88,
      scene: "The torch is cutting one plate for three jobs at once. Small parts for later jobs fill the gaps that would otherwise fall into the scrap bin." },
    "kerf-box-beam": { zone: "shop", place: "fold bay", anchor: [93.5, 52.6, 1.9], lift: 4.2, stand: [93.4, 56.4], way: [[93.4, 56.6], [102.4, 56.6], [102.4, 48.5], [105.4, 48.5]], view: 88,
      scene: "Flat blanks come off the stack with their fold lines already laser cut. Two people fold each one into a closed 6 m box beam in about 3 minutes, and the truck outside carries them flat." },
    "taper-lock-node": { zone: "newbuild", place: "steel erection", anchor: [88, 19, 11.6], lift: 6.5, stand: [89.6, 23], row: "newbuild", view: 96,
      scene: "The crane is lowering a column onto a cone-shaped node. The cone pulls the column into line, one wedge locks it, and the hook is free again in minutes." },
    "funi-floors": { zone: "newbuild", place: "floor bay", anchor: [70, 13, 6], lift: 7.5, stand: [70, 23.4], row: "newbuild", view: 92,
      scene: "Arched floor cassettes are being set into the frame. The arch carries the load in compression, so each one needs about a quarter of the concrete of a flat slab." },
    "funi-frame": { zone: "hall", anchor: [133, 13, 17.6], lift: 2.4, stand: [118.6, 24.6], row: "hall", view: 104,
      scene: "The hall cools itself. Its vaulted roof sheds heat to the night sky, and warm water from the servers drives the chiller, so no cooling water is evaporated. Spare heat goes into the stores beside it." },
    "venturi-collars": { zone: "hall", place: "air duct", anchor: [143, 22, 5.5], lift: 4.4, stand: [141, 25], row: "hall", view: 84,
      scene: "Orange collars on the air duct speed up the flow just enough to flutter small carbon reeds, which power the duct's wireless sensors. Nobody climbs a ladder to change a battery." },
    "optifab": { zone: "compound", place: "control room", anchor: [122, 42.5, 4.2], lift: 5.5, stand: [122.5, 48], way: [[128.6, 48]], view: 96,
      scene: "The control room treats the campus as one machine. Any change to the schedule is checked against the plant's three limits first, and blocked if it breaks one." },
    "cfrp-masts": { zone: "compound", place: "mast", anchor: [156.5, 46, 13.8], lift: 2.6, stand: [157.6, 49.4], way: [[159, 49.4]], view: 88,
      scene: "A carbon mast stands unfolded next to its stowed twin. Its bays lock rigid on twelve cables, and 5 m of boom weighs about 14 kg." }
  };
  const OFFICE_SPOT = { zone: "compound", place: "site office", anchor: [137, 41.2, 3.5], lift: 3.6, stand: [135.4, 45], way: [[128.6, 45]], view: 88 };
  const WALK_START = [6, 26.5];

  function stations() {
    const list = [];
    const written = state.projects.filter(p => !p.fallback);
    Object.keys(SPOTS).forEach(slug => {
      const p = written.find(x => x.slug === slug);
      if (p) list.push({ id: slug, p, spot: SPOTS[slug] });
    });
    // written up but not drawn yet: park it on the laydown pad
    written.filter(p => !SPOTS[p.slug]).forEach((p, i) => {
      const x = 138.6 + (i % 3) * 2.2, y = 51.4 + Math.floor(i / 3) * 2.6;
      list.push({ id: p.slug, p, laydown: true, spot: { zone: "compound", place: "laydown pad", anchor: [x, y, 1.2], lift: 3 + (i % 3) * 1.6, stand: [x, 58.4], way: [[128.6, 58.4]], view: 84,
        scene: "This project has not been given a place on the site drawing yet. It is parked on the laydown pad, and its own page has the full detail." } });
    });
    list.push({ id: OFFICE, office: true, spot: OFFICE_SPOT });
    list.forEach((s, i) => { s.n = i + 1; });
    return list;
  }

  /* ====================================================================
     4. BUILDING THE TWO SHEETS
     The drawing is one big SVG of fixed size that the camera only moves and
     scales (a CSS transform, so nothing in it is redrawn while it moves).
     The markers, the foreman and his route sit on a second sheet above it, in
     screen pixels, so they stay crisp and the same size at every zoom.
     ==================================================================== */
  const SITE_BOUNDS = (() => {
    // the built-up area: the pads, plus head room for the tallest markers
    const left = P(16, 60, 0), right = P(162, 2, 0), top = P(13.6, 22.6, 15), bottom = P(160, 60, 0);
    return { x0: left[0], x1: right[0], y0: top[1], y1: bottom[1] };
  })();
  // CSS pixels per drawing unit on the drawing sheet: about the scale of a station
  // close-up, so zooming in never stretches it. Smaller on a phone, to save memory.
  const SHEET = window.innerWidth < 700 ? 8 : 11;

  let world = null, over = null, stage = null, built = false, markerKey = "", stList = [];
  let stageW = 1, stageH = 1;
  let marks = [];              // cached marker elements, in walk order
  let fm = null;               // cached foreman elements

  const FOREMAN = (() => {
    const leg = cls => `<g class="fm-leg ${cls}" transform="translate(${cls === "bk" ? 0.14 : -0.1} -1.72)"><g class="fm-thigh"><path class="fm-trouser" d="M0 0L0 0.8"/><g transform="translate(0 0.8)"><g class="fm-shin"><path class="fm-trouser" d="M0 0L0 0.62"/><path class="fm-boot" d="M-0.24 0.56h0.46q0.34 0.04 0.38 0.36h-0.84z"/></g></g></g></g>`;
    return `<g id="wsForeman" class="ws-foreman">
      <ellipse class="fm-ring" rx="2" ry="1.15"/><ellipse class="fm-ring in" rx="2" ry="1.15"/>
      <g id="wsForemanFig"><ellipse class="fm-shadow" cx="0.5" cy="-0.04" rx="1.25" ry="0.46"/>
        ${leg("bk")}
        <g class="fm-top">
          <g transform="translate(0.32 -3)"><g class="fm-arm bk"><path class="fm-sleeve d" d="M0 0L0.16 0.62L0.62 0.86"/></g></g>
          <path class="fm-vest" d="M-0.62 -3.02Q-0.4 -3.32 0 -3.32Q0.42 -3.32 0.6 -3.02L0.54 -1.56Q0 -1.42 -0.56 -1.56Z"/>
          <path class="fm-vest d" d="M0.24 -3.27Q0.5 -3.2 0.6 -3.02L0.54 -1.56Q0.42 -1.52 0.26 -1.5Z"/>
          <path class="fm-tape" d="M-0.58 -2.02Q0 -1.88 0.56 -2.02M-0.3 -3.24L-0.28 -1.96M0.3 -3.24L0.3 -1.96"/>
        </g>
        ${leg("fr")}
        <g class="fm-top">
          <path class="fm-neck" d="M-0.02 -3.5v0.3"/>
          <circle class="fm-head" cx="0.05" cy="-3.78" r="0.44"/>
          <path class="fm-beard" d="M0.02 -3.36Q0.44 -3.3 0.49 -3.72Q0.3 -3.58 0.1 -3.62Z"/>
          <path class="fm-hat" d="M-0.5 -3.88a0.54 0.56 0 0 1 1.08 0z"/><path class="fm-hat rim" d="M-0.54 -3.94h1.12q0.3 0.02 0.34 0.15h-1.46z"/><path class="fm-hat ridge" d="M-0.08 -4.43q0.22 0.12 0.24 0.5"/>
          <g transform="translate(-0.36 -2.98)"><g class="fm-arm fr">
            <g class="fm-board"><path class="fm-clip" d="M0.42 0.36L1.22 0.12L1.42 0.98L0.62 1.22Z"/><path class="fm-paper" d="M0.52 0.44L1.16 0.25L1.32 0.92L0.68 1.11Z"/><path class="fm-lines" d="M0.66 0.56L1.1 0.43M0.71 0.75L1.14 0.62M0.75 0.93L1.02 0.85"/></g>
            <path class="fm-sleeve" d="M0 0L0.04 0.7L0.52 0.98"/><circle class="fm-hand" cx="0.62" cy="0.98" r="0.16"/>
          </g></g>
        </g>
      </g></g>`;
  })();

  function markerMarkup(s) {
    const rung = s.p ? (s.p.rung || 0) : 0;
    const tone = s.office ? "office" : "r" + rung;
    const kind = s.office ? "is-office" : (rung >= 3 ? "is-tested" : "is-paper");
    const name = s.office ? "Site office" : s.p.shortName;
    const w = Math.round(name.length * 7.1 + 22);
    return `<g class="ws-mk tone-${tone} ${kind}" data-site="${esc(s.id)}" data-lw="${w}">
        <line class="ws-mk-lead" x1="0" y1="0" x2="0" y2="0"/>
        <circle class="ws-mk-foot" r="2.6"/>
        <g class="ws-mk-b">
          <circle class="hit" r="24"/>
          <circle class="halo an" r="14"/>
          <g class="pop">
            <circle class="disc" r="14"/><circle class="ringx" r="14"/>
            <text class="num" y="4">${String(s.n).padStart(2, "0")}</text>
            <g class="seen"><circle cx="11" cy="-11" r="6.5"/><path d="M8 -11l2.2 2.3 3.8 -4.2"/></g>
          </g>
          <g class="lbl"><rect x="20" y="-12" width="${w}" height="24" rx="2"/><text x="31" y="4">${esc(name)}</text></g>
        </g>
      </g>`;
  }

  function build() {
    stage = document.getElementById("siteStage");
    if (!stage) return false;
    if (!built) {
      stage.insertAdjacentHTML("afterbegin",
        `<svg id="siteSvg" class="ws ws-world" xmlns="http://www.w3.org/2000/svg" width="${WORLD.w * SHEET}" height="${WORLD.h * SHEET}" viewBox="${WORLD.x} ${WORLD.y} ${WORLD.w} ${WORLD.h}" aria-hidden="true" focusable="false">${drawWorld()}</svg>
         <div class="stage-air" aria-hidden="true"></div>
         <svg id="siteOver" class="ws ws-over" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path id="wsTrail" class="ws-trail"/>${FOREMAN}<g id="wsMarkers"></g></svg>`);
      world = document.getElementById("siteSvg");
      over = document.getElementById("siteOver");
      fm = { g: document.getElementById("wsForeman"), fig: document.getElementById("wsForemanFig"), trail: document.getElementById("wsTrail") };
      wireStage();
      built = true;
    }
    stList = stations();
    const key = stList.map(s => s.id + ":" + (s.p ? s.p.rung + ":" + s.p.shortName : "")).join("|");
    if (key !== markerKey) {
      // only when the station list changes (a plugin or the GitHub sync added one)
      const layer = document.getElementById("wsMarkers");
      layer.innerHTML = stList.map(markerMarkup).join("");
      marks = stList.map((s, i) => {
        const g = layer.children[i], a = s.spot.anchor, st = s.spot.stand;
        return { id: s.id, g, foot: P(a[0], a[1], a[2]), stand: P(st[0], st[1], 0), lift: s.spot.lift, lead: g.querySelector(".ws-mk-lead"), b: g.querySelector(".ws-mk-b"), lbl: g.querySelector(".lbl"), lw: Number(g.dataset.lw), flip: false, sx: 0, sy: 0, fy: 0 };
      });
      markerKey = key;
      syncLoops();
    }
    return true;
  }

  /* the looping details run only while the drawing is on screen and standing still */
  let onScreen = true, flying = false;
  function syncLoops() {
    if (!world) return;
    const run = onScreen && !flying && !prefersReducedMotion();
    world.classList.toggle("is-paused", !run);
    over.classList.toggle("is-paused", !onScreen);
    if (world.pauseAnimations) { if (run) world.unpauseAnimations(); else world.pauseAnimations(); }
  }

  /* ====================================================================
     5. CAMERA
     Centre and zoom are three critically damped springs. A new target keeps the
     speed the camera already has, so clicking again mid-flight bends the path
     instead of stopping and starting over.
     ==================================================================== */
  const cam = { cx: 50, cy: 57, lw: Math.log(200), vx: 0, vy: 0, vw: 0 };   // lw = log of the view width
  let target = { kind: "site" };
  let goal = { cx: 50, cy: 57, w: 200 };
  const STIFF = 6.4, EASE_IN = 11;
  const lead = { cx: 50, cy: 57, lw: Math.log(200) };   // runs ahead to the goal, so a move starts gently
  let ticker = 0, lastT = 0;

  function measure() {
    const r = stage.getBoundingClientRect();
    const changed = Math.abs(r.width - stageW) > 0.5 || Math.abs(r.height - stageH) > 0.5;
    stageW = Math.max(1, r.width); stageH = Math.max(1, r.height);
    return changed;
  }
  const fitW = (w, h) => Math.max(w, h * stageW / stageH);
  function siteFit() {
    const b = SITE_BOUNDS, px = stageW < 560 ? 3 : 6, py = stageW < 560 ? 3 : 5;
    return { cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, w: fitW(b.x1 - b.x0 + px * 2, b.y1 - b.y0 + py * 2) };
  }
  function goalFor(t) {
    if (t.kind === "station") {
      const s = stList.find(x => x.id === t.id);
      if (s) {
        const a = s.spot.anchor, top = P(a[0], a[1], a[2] + s.spot.lift), st = P(s.spot.stand[0], s.spot.stand[1], 0);
        const narrow = stageW < 560;
        // on a big screen, show more of the site rather than drawing everything larger
        const w = Math.max(s.spot.view * (narrow ? 0.62 : 0.92), stageW / 14);
        return { cx: (top[0] + st[0]) / 2, cy: (top[1] + st[1]) / 2 + (narrow ? 1 : 0), w: fitW(w, w * 0.5) };
      }
    }
    if (t.kind === "free") return { cx: t.cx, cy: t.cy, w: t.w };
    return siteFit();
  }
  const clampX = x => Math.max(SITE_BOUNDS.x0 - 8, Math.min(SITE_BOUNDS.x1 + 8, x));
  const clampY = y => Math.max(SITE_BOUNDS.y0 - 6, Math.min(SITE_BOUNDS.y1 + 6, y));
  const clampW = w => Math.max(34, Math.min(siteFit().w * 1.15, w));

  function applyView() {
    const w = Math.exp(cam.lw), ppu = stageW / w;       // screen pixels per drawing unit
    const ox = stageW / 2 - cam.cx * ppu, oy = stageH / 2 - cam.cy * ppu;
    world.style.transform = `translate(${(ox + WORLD.x * ppu).toFixed(2)}px, ${(oy + WORLD.y * ppu).toFixed(2)}px) scale(${(ppu / SHEET).toFixed(5)})`;
    const k = stageW < 560 ? 0.88 : 1;
    marks.forEach(m => {
      m.sx = ox + m.foot[0] * ppu; m.fy = oy + m.foot[1] * ppu;
      const up = m.lift * ppu;
      m.sy = m.fy - up;
      m.g.setAttribute("transform", `translate(${m.sx.toFixed(2)} ${m.fy.toFixed(2)})`);
      m.lead.setAttribute("y2", (-up).toFixed(2));
      m.b.setAttribute("transform", `translate(0 ${(-up).toFixed(2)}) scale(${k})`);
      const flip = m.sx + (24 + m.lw) * k > stageW && m.sx - (24 + m.lw) * k > 0;
      if (flip !== m.flip) { m.flip = flip; m.lbl.setAttribute("transform", flip ? `translate(${-(m.lw + 40)} 0)` : ""); }
      const gone = m.sx < 2 || m.sx > stageW - 2;
      if (gone !== m.gone) { m.gone = gone; m.g.classList.toggle("is-out", gone); }
    });
    over.classList.toggle("is-close", ppu > 8.2);
    // the foreman never gets too small to find on the whole-site view
    const f = P(walk.x, walk.y, 0), s = Math.max(ppu, stageW < 560 ? 6.8 : 8.6);
    fm.g.setAttribute("transform", `translate(${(ox + f[0] * ppu).toFixed(2)} ${(oy + f[1] * ppu).toFixed(2)}) scale(${s.toFixed(3)})`);
    if (walk.on) fm.trail.setAttribute("transform", `translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${ppu.toFixed(4)})`);
  }

  function setFlying(on) {
    if (on === flying) return;
    flying = on;
    world.classList.toggle("is-flying", on);
    syncLoops();
  }
  function wake() {
    if (ticker) return;
    lastT = performance.now();
    ticker = requestAnimationFrame(tick);
  }
  function tick(now) {
    const dt = Math.min(0.04, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    const camBusy = moveCamera(dt), walking = moveForeman(dt);
    setFlying(camBusy);
    applyView();
    ticker = camBusy || walking ? requestAnimationFrame(tick) : 0;
  }
  function moveCamera(dt) {
    if (drag && drag.moved) return true;       // the hand has the camera
    const spring = (pos, vel, to) => {
      const d = cam[pos] - to, c = cam[vel] + STIFF * d, e = Math.exp(-STIFF * dt);
      cam[pos] = to + (d + c * dt) * e;
      cam[vel] = (cam[vel] - STIFF * c * dt) * e;
    };
    // on a long move, lift off a little so the ground between is seen, then settle
    const far = Math.hypot(goal.cx - cam.cx, goal.cy - cam.cy) / goal.w;
    const lwTo = Math.max(Math.log(goal.w), Math.min(Math.log(goal.w) + Math.min(0.5, Math.max(0, far - 0.45) * 0.6), Math.log(siteFit().w)));
    const g = 1 - Math.exp(-EASE_IN * dt);
    lead.cx += (goal.cx - lead.cx) * g; lead.cy += (goal.cy - lead.cy) * g; lead.lw += (lwTo - lead.lw) * g;
    spring("cx", "vx", lead.cx); spring("cy", "vy", lead.cy); spring("lw", "vw", lead.lw);
    const ppu = stageW / Math.exp(cam.lw);
    const rest = Math.hypot(goal.cx - cam.cx, goal.cy - cam.cy) * ppu < 0.25 && Math.abs(cam.lw - Math.log(goal.w)) < 0.0004
      && Math.hypot(cam.vx, cam.vy) * ppu < 3;
    if (rest) settle();
    return !rest;
  }
  function settle() { cam.cx = goal.cx; cam.cy = goal.cy; cam.lw = Math.log(goal.w); cam.vx = cam.vy = cam.vw = 0; leadTo(cam); }
  function leadTo(c) { lead.cx = c.cx; lead.cy = c.cy; lead.lw = c.lw; }

  function flyTo(t, instant) {
    target = t;
    goal = goalFor(t);
    if (instant || prefersReducedMotion()) { settle(); setFlying(false); applyView(); return; }
    setFlying(true);
    wake();
  }
  /* zoom in steps that add up, keeping the point under the pointer (or the centre) still */
  function zoomBy(f, at) {
    const w = clampW(goal.w * f), k = w / goal.w;
    let cx = goal.cx, cy = goal.cy;
    if (at) {
      const px = goal.cx + (at.x - stageW / 2) * goal.w / stageW, py = goal.cy + (at.y - stageH / 2) * goal.w / stageW;
      cx = px + (cx - px) * k; cy = py + (cy - py) * k;
    }
    flyTo({ kind: "free", cx: clampX(cx), cy: clampY(cy), w });
  }

  /* --- the foreman: he walks the site's paths, he does not slide across it --- */
  const VERGE = [26.5, 35.3], CROSSINGS = [15, 56, 109, 128.6];
  const walk = { x: WALK_START[0], y: WALK_START[1], on: false, at: null, path: [], len: [], total: 0, t: 0, dur: 1, moving: false, face: 1 };
  const same = (a, b) => Math.abs(a[0] - b[0]) < 0.01 && Math.abs(a[1] - b[1]) < 0.01;

  /* the way out from a standing spot to the verge of the road */
  function wayOut(spot) {
    const pts = [spot.stand].concat(spot.way || []), last = pts[pts.length - 1];
    return pts.concat([[last[0], last[1] < 31 ? VERGE[0] : VERGE[1]]]);
  }
  /* cut out loops and there-and-back spurs */
  function tidy(pts) {
    let out = pts.slice(), again = true;
    while (again) {
      again = false;
      for (let i = 0; i < out.length && !again; i++) {
        for (let j = out.length - 1; j > i; j--) if (same(out[i], out[j])) { out.splice(i + 1, j - i); again = true; break; }
      }
      for (let i = 1; i < out.length - 1 && !again; i++) {
        const ax = out[i - 1][0] - out[i][0], ay = out[i - 1][1] - out[i][1], bx = out[i + 1][0] - out[i][0], by = out[i + 1][1] - out[i][1];
        if (Math.abs(ax * by - ay * bx) < 0.01 && ax * bx + ay * by > 0) { out.splice(i, 1); again = true; }
      }
    }
    return out;
  }
  function routeBetween(from, to) {
    if (from.row && from.row === to.row) return [from.stand, to.stand];
    const a = wayOut(from), b = wayOut(to).reverse(), p = a[a.length - 1], q = b[0];
    let mid = [];
    // the verge on the shop's side is hidden behind its back wall, so he crosses over to pass it
    const hidden = (x0, x1) => Math.min(x0, x1) < 58 && Math.max(x0, x1) > 104;
    if (p[1] !== q[1]) {
      const cost = x => Math.abs(p[0] - x) + Math.abs(x - q[0]) + (hidden(x, p[1] === VERGE[1] ? p[0] : q[0]) ? 1000 : 0);
      const x = CROSSINGS.slice().sort((u, v) => cost(u) - cost(v))[0];
      mid = [[x, p[1]], [x, q[1]]];
    } else if (p[1] === VERGE[1] && hidden(p[0], q[0])) {
      const [u, v] = p[0] < q[0] ? [56, 109] : [109, 56];
      mid = [[u, VERGE[1]], [u, VERGE[0]], [v, VERGE[0]], [v, VERGE[1]]];
    }
    return tidy(a.concat(mid, b));
  }
  const pathLen = pts => pts.reduce((n, p, i) => n + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  const START_SPOT = { stand: WALK_START };

  function sendForeman(id, instant) {
    const s = stList.find(x => x.id === id), spot = s ? s.spot : START_SPOT;
    if (walk.at === spot && !instant) return;
    const from = walk.at || START_SPOT;
    let pts;
    if (walk.moving) {
      // turned round mid-walk: carry on to where he was going, or go back, whichever is shorter
      const here = [walk.x, walk.y], i = walk.seg;
      const on = tidy([here].concat(walk.path.slice(i + 1), routeBetween(from, spot)));
      const back = tidy([here].concat(walk.path.slice(0, i + 1).reverse(), routeBetween(walk.from, spot)));
      if (pathLen(back) < pathLen(on)) { pts = back; } else { pts = on; walk.from = from; }
    } else { pts = routeBetween(from, spot); walk.from = from; }
    walk.at = spot;
    if (instant || prefersReducedMotion()) {
      walk.x = spot.stand[0]; walk.y = spot.stand[1]; walk.moving = false; walk.from = spot;
      endWalk();
      faceStation();
      applyView();
      return;
    }
    walk.running = walk.moving;
    walk.path = pts; walk.total = pathLen(pts); walk.t = 0; walk.seg = 0;
    walk.dur = Math.max(0.8, Math.min(2.3, 0.75 + walk.total / 85));
    walk.moving = walk.on = walk.total > 0.05;
    if (!walk.moving) { endWalk(); return; }
    fm.g.style.setProperty("--step", (walk.total / walk.dur > 45 ? 0.38 : 0.5) + "s");
    fm.g.classList.add("is-walking");
    fm.trail.classList.add("on");
    wake();
  }
  function endWalk() {
    walk.on = false;
    if (!fm) return;
    fm.g.classList.remove("is-walking");
    fm.trail.classList.remove("on");
  }
  function moveForeman(dt) {
    if (!walk.moving) return false;
    walk.t = Math.min(1, walk.t + dt / walk.dur);
    const u = walk.t, e = walk.running ? 1 - Math.pow(1 - u, 2) : u * u * (3 - 2 * u);
    let left = e * walk.total, i = 0, a = walk.path[0], b = walk.path[1], n = 0;
    for (; i < walk.path.length - 1; i++) {
      a = walk.path[i]; b = walk.path[i + 1]; n = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (left <= n || i === walk.path.length - 2) break;
      left -= n;
    }
    const k = n ? Math.min(1, left / n) : 1;
    walk.seg = i; walk.x = a[0] + (b[0] - a[0]) * k; walk.y = a[1] + (b[1] - a[1]) * k;
    const dx = (b[0] - a[0]) - (b[1] - a[1]);     // which way he heads on screen
    if (Math.abs(dx) > 0.01) faceForeman(dx > 0 ? 1 : -1);
    // dots run back from where he is going, so they do not crawl as he walks
    const rest = walk.path.slice(i + 1).reverse().concat([[walk.x, walk.y]]);
    fm.trail.setAttribute("d", "M" + rest.map(p => P(p[0], p[1], 0).join(" ")).join("L"));
    if (u >= 1) { walk.moving = false; walk.from = walk.at; endWalk(); faceStation(); return false; }
    return true;
  }
  function faceForeman(d) { if (d !== walk.face) { walk.face = d; fm.fig.setAttribute("transform", d < 0 ? "scale(-1 1)" : ""); } }
  /* standing still, he looks at the thing he came to see */
  function faceStation() {
    const m = marks.find(x => x.id === selected);
    if (m) faceForeman(m.foot[0] < m.stand[0] ? -1 : 1);
  }

  /* --- mouse, touch and keys --- */
  let drag = null;
  function nearest(e) {
    // the drawing itself is clickable near a station, not only its numbered marker
    const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 44;
    marks.forEach(m => {
      if (m.gone) return;
      const d = Math.min(Math.hypot(m.sx - x, m.sy - y), Math.hypot(m.sx - x, m.fy - y));
      if (d < bd) { bd = d; best = m; }
    });
    return best;
  }
  function setHot(m) {
    marks.forEach(o => o.g.classList.toggle("is-hot", o === m));
    stage.classList.toggle("is-hot", !!m);
  }
  function wireStage() {
    // drag to look around; on a touch screen an up or down swipe still scrolls the page
    let justDragged = false;
    over.addEventListener("pointerdown", e => {
      if (e.button !== 0 || !e.isPrimary) return;
      justDragged = false;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: cam.cx, cy: cam.cy, moved: false, trail: [] };
    });
    window.addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 5) return;
        drag.moved = true;
        drag.x = e.clientX; drag.y = e.clientY; drag.cx = cam.cx; drag.cy = cam.cy;
        cam.vx = cam.vy = cam.vw = 0;
        stage.classList.add("is-dragging"); setHot(null);
        setFlying(true); wake();
        return;
      }
      const upp = Math.exp(cam.lw) / stageW;
      cam.cx = clampX(drag.cx - dx * upp); cam.cy = clampY(drag.cy - dy * upp);
      drag.trail.push([e.timeStamp, cam.cx, cam.cy]);
      while (drag.trail.length > 2 && e.timeStamp - drag.trail[0][0] > 90) drag.trail.shift();
    });
    const release = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      stage.classList.remove("is-dragging");
      if (!d.moved) return;
      justDragged = true;
      setTimeout(() => { justDragged = false; }, 60);
      // let go while moving and the drawing glides to a stop
      const a = d.trail[0], b = d.trail[d.trail.length - 1];
      const span = a && b ? (b[0] - a[0]) / 1000 : 0, fresh = b && e.timeStamp - b[0] < 60;
      if (span > 0.01 && fresh && !prefersReducedMotion()) { cam.vx = (b[1] - a[1]) / span; cam.vy = (b[2] - a[2]) / span; }
      flyTo({ kind: "free", cx: clampX(cam.cx + cam.vx / STIFF), cy: clampY(cam.cy + cam.vy / STIFF), w: Math.exp(cam.lw) });
      leadTo({ cx: goal.cx, cy: goal.cy, lw: cam.lw });
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    over.addEventListener("pointermove", e => { if (!drag && e.pointerType === "mouse") setHot(nearest(e)); });
    over.addEventListener("pointerleave", () => setHot(null));
    over.addEventListener("click", e => {
      if (justDragged) return;
      const mk = e.target.closest(".ws-mk"), m = nearest(e) || (mk && marks.find(x => x.g === mk));
      if (m) select(m.id);
    });
    // pinch on a trackpad (or ctrl + wheel) zooms; a plain wheel scrolls the page
    stage.addEventListener("wheel", e => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      zoomBy(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.008), { x: e.clientX - r.left, y: e.clientY - r.top });
    }, { passive: false });
    stage.addEventListener("keydown", e => {
      if (e.target !== stage) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { step(1); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { step(-1); e.preventDefault(); }
      else if (e.key === "+" || e.key === "=") { zoomBy(0.7); e.preventDefault(); }
      else if (e.key === "-") { zoomBy(1.43); e.preventDefault(); }
      else if (e.key === "Escape" || e.key === "Home") { select(null); e.preventDefault(); }
    });
    let resizeRaf = 0;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => { if (stage && stage.offsetParent && measure()) flyTo(target); });
    });
    // stop the loops when the drawing is off screen
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => { onScreen = entries[entries.length - 1].isIntersecting; syncLoops(); }).observe(stage);
    }
  }

  /* ====================================================================
     6. SELECTION, THE WALK, AND WHAT HAS BEEN INSPECTED
     ==================================================================== */
  const SEEN_KEY = "dock-site-seen";
  const seen = new Set((() => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); } catch (_) { return []; } })());
  const saveSeen = () => { try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); } catch (_) {} };
  let selected = null;       // station id, or null for the briefing
  let modelOpen = false;

  const current = () => stList.find(s => s.id === selected) || null;

  function setHash(id) {
    const h = id ? `#/site/${encodeURIComponent(id)}` : "#/";
    try { if (window.location.hash !== h && (id || /^#\/?site/.test(window.location.hash))) history.replaceState(null, "", h); } catch (_) {}
  }

  function select(id, opts) {
    opts = opts || {};
    if (id && !stList.some(s => s.id === id)) id = null;
    const changed = id !== selected;
    selected = id;
    if (changed) modelOpen = false;
    if (id) { seen.add(id); saveSeen(); }
    if (!opts.keepHash) setHash(id);
    if (built) {
      flyTo(id ? { kind: "station", id } : { kind: "site" }, opts.instant);
      sendForeman(id, opts.instant);
    }
    paint(changed);
    if (opts.reveal) revealStage();
  }
  /* on a phone the clipboard sits below the drawing: after a step, bring the drawing back into view */
  function revealStage() {
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
    if (r.top < headerH - 4 || r.top > window.innerHeight * 0.5) stage.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }
  function step(delta) {
    const i = stList.findIndex(s => s.id === selected);
    const n = stList.length;
    let next;
    if (i >= 0) next = (i + delta + n) % n;
    else if (delta < 0) next = n - 1;
    else next = Math.max(0, stList.findIndex(s => !seen.has(s.id)));   // pick the walk up where it was left
    select(stList[next].id, { reveal: true });
  }
  function resetWalk() { seen.clear(); saveSeen(); select(null); }

  /* ====================================================================
     7. THE CLIPBOARD, THE STATION STRIP, AND MARKER STATE
     ==================================================================== */
  const SHOWN_AS = {
    5: "Shown as it runs today, in daily production.",
    4: "Shown as it was piloted at full scale, with real crews.",
    3: "Shown as designed. Parts have been built and broken on test rigs, but it has not run on a live site.",
    2: "Shown as designed. So far it is checked by calculation only. Nothing physical has been built.",
    1: "Shown as an idea only. Nothing about it has been checked yet.",
    0: "Not rated."
  };

  function briefingHTML() {
    const real = stList.filter(s => s.p);
    const total = real.length;
    const tested = real.filter(s => (s.p.rung || 0) >= 3).length;
    const done = real.filter(s => seen.has(s.id)).length;
    const counts = READINESS_RUNGS.map(r => ({ r, n: real.filter(s => s.p.rung === r.rung).length }));
    return `
      <div class="cb-head"><span class="inst-label">Foreman's clipboard</span><span class="fine">Start of shift</span></div>
      <div class="cb-body">
        <h2 class="cb-title">Site briefing</h2>
        <p class="cb-lead">Each numbered marker is one project, drawn where it does its job. Stop at one to see the method working, the numbers it reports, and what is still open.</p>
        <div class="inst-total">
          <div class="inst-big"><b>${total}</b><span>stations</span></div>
          <div class="inst-split">
            <div><b>${tested}</b>physically tested</div>
            <div><b>${total - tested}</b>on paper or in software</div>
          </div>
        </div>
        <ul class="inst-rows">
          ${counts.map(c => `
            <li class="inst-row tone-${c.r.tone}${c.n ? "" : " zero"}">
              <span>${esc(c.r.short)}</span>
              <span class="inst-bar" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${i < c.n ? "on" : ""}"></i>`).join("")}</span>
              <span class="n">${c.n}</span>
            </li>`).join("")}
        </ul>
        <p class="cb-note"><strong>This is one made-up site, not a real job.</strong> Each project's proof level says how far it has really got.</p>
      </div>
      <div class="cb-foot">
        <span class="cb-progress">${done ? `Inspected <b>${done}</b> of ${total}` : `${total} to inspect`}${done ? ` · <button type="button" class="link" data-action="site-reset">Start over</button>` : ""}</span>
        <button type="button" class="btn btn-accent btn-sm" data-action="site-step" data-delta="1">${done ? "Continue the walk" : "Start the walk"} <span aria-hidden="true">→</span></button>
      </div>`;
  }

  function officeHTML(s) {
    const extra = state.projects.filter(p => p.fallback);
    const pending = state.sync && state.sync.status === "pending";
    const archived = extra.filter(p => /^\s*archived\b/i.test(p.builderSummary || "")).length;
    const body = pending
      ? `<p class="cb-lead">The office is checking GitHub for repositories that have no station on the site yet.</p>`
      : extra.length
        ? `<p class="cb-lead"><strong>${extra.length} ${extra.length === 1 ? "repository is" : "repositories are"} on file here with no station on the site.</strong> They are on GitHub but have not been written up, so nothing about them is rated, drawn or claimed.${archived ? ` ${archived} of them ${archived === 1 ? "is" : "are"} marked archived on GitHub.` : ""}</p>
           <div class="cb-files">${extra.slice(0, 8).map(p => `<a class="pill-link" href="#/${esc(p.slug)}">${esc(p.shortName)}</a>`).join("")}${extra.length > 8 ? `<span class="fine">and ${extra.length - 8} more in the register</span>` : ""}</div>`
        : `<p class="cb-lead">Every repository we could find has a station on the site. The full register and the proof ladder are kept here.</p>`;
    return `
      <div class="cb-head"><span class="inst-label">Station ${String(s.n).padStart(2, "0")} of ${stList.length}</span><span class="fine">Site compound</span></div>
      <div class="cb-body">
        <h2 class="cb-title">Site office</h2>
        <div class="cb-sub">Records, the register and the proof ladder</div>
        ${body}
        <p class="cb-note">End of the walk. The register below lists every project on one sheet, with filters. The proof ladder explains how each level is earned.</p>
      </div>
      <div class="cb-foot">
        <button type="button" class="icon-btn" data-action="site-step" data-delta="-1" aria-label="Previous station">←</button>
        <button type="button" class="btn btn-primary btn-sm" data-action="scroll-to" data-target="projectsSection">Open the register</button>
        <button type="button" class="btn btn-secondary btn-sm" data-action="site-home">Whole site</button>
      </div>`;
  }

  function stationHTML(s) {
    const p = s.p, rung = p.rung || 0;
    const where = [zoneName(s.spot.zone), s.spot.place].filter(Boolean).join(" · ");
    const summary = state.lens === "builder" ? p.builderSummary : p.engineerSummary;
    const stats = cardStats(p);
    const model = hasModel(p);
    const val = state.sliderValues[p.slug] ?? p.sliderDefault;
    const next = stList[s.n % stList.length];
    return `
      <div class="cb-head"><span class="inst-label">Station ${String(s.n).padStart(2, "0")} of ${stList.length}</span><span class="fine">${esc(where)}</span></div>
      <div class="cb-body">
        ${proofHTML(p)}
        <h2 class="cb-title">${esc(p.shortName)}</h2>
        <div class="cb-sub">${esc(p.title)}</div>
        <div class="cb-scene">
          <div class="mini-label">What you are looking at</div>
          <p>${esc(s.spot.scene)}</p>
          <p class="cb-shown ${rung >= 3 ? "tested" : "paper"}">${esc(SHOWN_AS[rung] || SHOWN_AS[0])}</p>
        </div>
        <div class="stats">${stats.map(statHTML).join("") || `<p class="fine">No headline numbers yet.</p>`}</div>
        ${summary ? `<details class="cb-more"><summary>${state.lens === "builder" ? "Why it matters" : "Engineering summary"}</summary><p>${esc(summary)}</p></details>` : ""}
        ${p.untested ? `<div class="cb-open"><div class="mini-label">Still open (not tested yet)</div><p>${esc(p.untested)}</p></div>` : ""}
        ${model ? `
        <div class="cb-model">
          <button type="button" class="btn btn-secondary btn-sm" data-action="site-model" aria-expanded="${modelOpen}" aria-controls="siteModel">${modelOpen ? "Hide the model" : "Try the model"}</button>
          <div id="siteModel"${modelOpen ? "" : " hidden"}>
            <div class="canvas-frame"><canvas id="site-canvas" class="card-canvas" role="img" aria-label="${esc(canvasLabel(p, val))}"></canvas></div>
            <div class="slider-head">
              <label for="site-slider">${esc(p.sliderLabel)}</label>
              <output id="site-val" for="site-slider">${esc(formatSliderValue(p, val))}</output>
            </div>
            <input type="range" class="range" id="site-slider" data-action="project-slider" data-slug="${esc(p.slug)}" min="${p.sliderMin}" max="${p.sliderMax}" step="${sliderStep(p)}" value="${val}" />
          </div>
        </div>` : ""}
      </div>
      <div class="cb-foot">
        <button type="button" class="icon-btn" data-action="site-step" data-delta="-1" aria-label="Previous station">←</button>
        <a href="#/${esc(p.slug)}" class="btn btn-primary btn-sm">Open the full page</a>
        <button type="button" class="btn btn-accent btn-sm cb-next" data-action="site-step" data-delta="1" title="Next: ${esc(next.office ? "Site office" : next.p.shortName)}">Walk on <span aria-hidden="true">→</span></button>
      </div>`;
  }

  function paintBoard(turn) {
    const board = document.getElementById("siteBoard");
    if (!board) return;
    const s = current();
    // redrawing the card must not drop keyboard focus from the button that was pressed
    const had = board.contains(document.activeElement) ? document.activeElement : null;
    const back = had && had.dataset.action === "site-step" ? `[data-action="site-step"][data-delta="${had.dataset.delta}"]` : had && had.dataset.action ? `[data-action="${had.dataset.action}"]` : "";
    board.classList.toggle("is-turning", !!turn);
    board.innerHTML = !s ? briefingHTML() : s.office ? officeHTML(s) : stationHTML(s);
    if (had) (back && board.querySelector(back) || board).focus({ preventScroll: true });
    if (s && s.p && modelOpen) drawModel();
  }
  function drawModel() {
    const s = current();
    if (!s || !s.p) return;
    const range = document.getElementById("site-slider");
    if (range) setRangeFill(range);
    requestAnimationFrame(() => drawProjectCanvas(document.getElementById("site-canvas"), s.p));
  }
  function toggleModel() {
    modelOpen = !modelOpen;
    const panel = document.getElementById("siteModel");
    const btn = document.querySelector('[data-action="site-model"]');
    if (panel) panel.hidden = !modelOpen;
    if (btn) { btn.setAttribute("aria-expanded", String(modelOpen)); btn.textContent = modelOpen ? "Hide the model" : "Try the model"; }
    if (modelOpen) { drawModel(); if (panel) panel.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" }); }
  }

  let stripKey = "", stripSel;
  function paintStrip() {
    const el = document.getElementById("siteStrip");
    if (!el) return;
    // build the buttons once per station list, then only change their state
    if (stripKey !== markerKey || !el.children.length) {
      el.innerHTML = `
      <button type="button" class="strip-item strip-home" data-action="site-home">Whole site</button>
      ${stList.map(s => {
        const r = s.p ? getRungMeta(s.p.rung) : null;
        const name = s.office ? "Site office" : s.p.shortName;
        return `<button type="button" class="strip-item" data-action="site-select" data-slug="${esc(s.id)}" aria-label="Station ${s.n}: ${esc(name)}${r ? ", " + esc(r.short) : ""}">
          <span class="strip-n">${String(s.n).padStart(2, "0")}</span><span>${esc(name)}</span>${r ? meterHTML(r.rung, r.tone) : ""}
        </button>`;
      }).join("")}`;
      stripKey = markerKey;
    }
    let on = null;
    el.querySelectorAll(".strip-item").forEach(b => {
      const mine = (b.dataset.slug || null) === selected;
      b.setAttribute("aria-pressed", String(mine));
      b.classList.toggle("seen", seen.has(b.dataset.slug));
      if (mine) on = b;
    });
    if (on && selected !== stripSel && el.scrollWidth > el.clientWidth) {
      el.scrollTo({ left: Math.max(0, on.offsetLeft - el.clientWidth / 2 + on.offsetWidth / 2), behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
    stripSel = selected;
  }

  function paintMarkers() {
    if (!built) return;
    marks.forEach(m => {
      m.g.classList.toggle("is-on", m.id === selected);
      m.g.classList.toggle("is-seen", seen.has(m.id));
    });
    const on = marks.find(m => m.id === selected);
    if (on && on.g.nextSibling) on.g.parentNode.appendChild(on.g);   // draw the chosen marker on top
    if (stage) stage.classList.toggle("has-station", !!on);
  }

  function paint(turn) { paintBoard(turn); paintStrip(); paintMarkers(); }

  /* called by the main script every time the overview is drawn */
  let arrived = false, arriving = false;
  function render() {
    if (!build()) return;
    if (selected && !stList.some(s => s.id === selected)) selected = null;
    paint();
    const first = !arrived, resized = measure();
    const to = selected ? { kind: "station", id: selected } : target.kind === "free" ? target : { kind: "site" };
    // a redraw for another reason (the view toggle, the GitHub sync) must not cut a move short
    const jump = first || resized || arriving;
    arrived = true; arriving = false;
    sendForeman(selected, jump);
    flyTo(to, jump);
    if (first && !prefersReducedMotion()) { cam.lw += 0.14; cam.cy -= 2; flyTo(to); }   // open with a short push in
  }

  /* the router hands over "#/site/<id>" here */
  function openFromRoute(id) {
    selected = id || null;
    arriving = !stage || !stage.offsetParent;   // coming from another page: start in place, no flight
    if (selected) { seen.add(selected); saveSeen(); }
    modelOpen = false;
    target = selected ? { kind: "station", id: selected } : { kind: "site" };
  }

  /* a slider moved somewhere else on the page: keep the clipboard's copy in step */
  function syncSlider(slug, val, text) {
    const s = current();
    if (!s || !s.p || s.p.slug !== slug) return;
    const range = document.getElementById("site-slider");
    if (range) { if (Number(range.value) !== val) range.value = val; setRangeFill(range); }
    const out = document.getElementById("site-val");
    if (out) out.textContent = text;
    if (modelOpen) drawProjectCanvas(document.getElementById("site-canvas"), s.p);
  }

  document.addEventListener("click", evt => {
    const t = evt.target.closest("[data-action]");
    if (!t) return;
    switch (t.dataset.action) {
      case "site-select": select(t.dataset.slug, { reveal: true }); break;
      case "site-step": step(Number(t.dataset.delta) || 1); break;
      case "site-home": select(null, { reveal: true }); break;
      case "site-reset": resetWalk(); break;
      case "site-model": toggleModel(); break;
      case "site-zoom": zoomBy(Number(t.dataset.value) || 1); break;
    }
  });

  window.WorkSite = {
    render, select, step, openFromRoute, syncSlider,
    redraw() { if (modelOpen) drawModel(); },
    zoneOf(slug) { const sp = SPOTS[slug]; return sp ? zoneName(sp.zone) : ""; },
    has(id) { return id === OFFICE || state.projects.some(p => p.slug === id && !p.fallback); }
  };
})();
