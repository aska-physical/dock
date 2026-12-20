/* aska-physical/dock — The work site (overview, #/ and #/site/<slug>)
   One composite site, drawn in code, with every written-up project placed where
   it does its job. The visitor walks it as the foreman: pick a station on the
   drawing, read the clipboard, move on.

   Drawing: a 2:1 isometric projection built from a few primitives (box, poly,
   line). Ground units are roughly metres. x runs down-right, y runs down-left,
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
     1. PROJECTION & PRIMITIVES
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
  /* a box: the two faces toward the viewer, then the top */
  function box(x, y, z, w, d, h, m) {
    m = m || "m-bldg";
    return poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], `f f-l ${m}`)
      + poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], `f f-r ${m}`)
      + poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], `f f-t ${m}`);
  }
  const flat = (x, y, w, d, cls, z) => poly([[x, y, z || 0], [x + w, y, z || 0], [x + w, y + d, z || 0], [x, y + d, z || 0]], cls);
  /* lettering painted on the ground, reading along x */
  function groundText(x, y, txt, cls) {
    const p = P(x, y, 0);
    return `<text class="${cls}" transform="matrix(${C} 0.5 ${-C} 0.5 ${p[0]} ${p[1]})">${txt}</text>`;
  }
  function cyl(cx, cy, z, r, h, m) {
    const b = P(cx, cy, z), t = P(cx, cy, z + h), rx = r2(r * 1.2247), ry = r2(r * 0.7071);
    return `<path class="f f-l ${m}" d="M${r2(t[0] - rx)} ${t[1]}L${r2(b[0] - rx)} ${b[1]}A${rx} ${ry} 0 0 0 ${r2(b[0] + rx)} ${b[1]}L${r2(t[0] + rx)} ${t[1]}Z"/>`
      + `<ellipse class="f f-t ${m}" cx="${t[0]}" cy="${t[1]}" rx="${rx}" ry="${ry}"/>`;
  }
  function ring(cx, cy, z, r, cls) {
    const c = P(cx, cy, z);
    return `<ellipse class="${cls}" cx="${c[0]}" cy="${c[1]}" rx="${r2(r * 1.2247)}" ry="${r2(r * 0.7071)}"/>`;
  }
  function person(x, y, z, cls) {
    const p = P(x, y, z);
    return `<g class="ws-person ${cls || ""}"><line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${r2(p[1] - 1.45)}"/><circle cx="${p[0]}" cy="${r2(p[1] - 1.85)}" r="0.4"/></g>`;
  }
  function cab(x, y, w, d) {
    return box(x, y, 0.5, w, d, 2.7, "m-truck")
      + poly([[x + 0.3, y + d, 1.9], [x + w - 0.3, y + d, 1.9], [x + w - 0.3, y + d, 2.9], [x + 0.3, y + d, 2.9]], "ws-glass dk")
      + poly([[x + w, y + 0.3, 1.9], [x + w, y + d - 0.3, 1.9], [x + w, y + d - 0.3, 2.9], [x + w, y + 0.3, 2.9]], "ws-glass dk");
  }
  /* SMIL helpers: a looping there-and-back move, timed so related parts stay in step */
  const LOOP = 'calcMode="spline" keyTimes="0;0.4;0.6;1" keySplines="0.4 0 0.2 1;0 0 1 1;0.4 0 0.2 1" repeatCount="indefinite"';
  function bob(inner, dz, dur) {
    return `<g>${inner}<animateTransform attributeName="transform" type="translate" values="0 ${-dz};0 0;0 0;0 ${-dz}" dur="${dur}s" ${LOOP}/></g>`;
  }
  function cable(top, bottom, dz, dur, cls) {
    const a = P(top[0], top[1], top[2]), b = P(bottom[0], bottom[1], bottom[2]);
    return `<line class="${cls}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><animate attributeName="y2" values="${r2(b[1] - dz)};${b[1]};${b[1]};${r2(b[1] - dz)}" dur="${dur}s" ${LOOP}/></line>`;
  }

  /* ====================================================================
     2. THE SITE, ZONE BY ZONE
     ==================================================================== */
  const ZONES = [
    { id: "gate", name: "Receiving dock", stencil: "RECEIVING", pad: [0, 17, 14, 9], label: [0.6, 26.2] },
    { id: "retrofit", name: "Retrofit bay", pad: [16, 2, 34, 24], label: [17, 26.2] },
    { id: "newbuild", name: "New build", pad: [60, 2, 44, 24], label: [61, 26.2] },
    { id: "hall", name: "Data hall", pad: [112, 2, 50, 24], label: [113, 26.2] },
    { id: "yard", name: "Materials yard", pad: [16, 36, 37, 24], label: [17, 62.6] },
    { id: "shop", name: "Fab shop", pad: [60, 36, 52, 24], label: [61, 62.6] },
    { id: "compound", name: "Site compound", pad: [114, 36, 46, 24], label: [115, 62.6] }
  ];
  const zoneName = id => (ZONES.find(z => z.id === id) || { name: "" }).name;

  function drawGround() {
    let s = "";
    // open ground far beyond the fence, so wide screens never show a hard edge
    for (let x = -120; x <= 290; x += 12) s += seg([x, -110, 0], [x, 180, 0], "g-far");
    for (let y = -110; y <= 180; y += 12) s += seg([-120, y, 0], [290, y, 0], "g-far");
    s += flat(-4, -3, 172, 70, "g-site");
    for (let x = 8; x <= 164; x += 12) s += seg([x, -3, 0], [x, 67, 0], "g-grid");
    for (let y = 9; y <= 62; y += 12) s += seg([-4, y, 0], [168, y, 0], "g-grid");
    s += flat(-4, -3, 172, 70, "g-fence");
    // main road and the shop apron
    s += poly([[-120, 27, 0], [290, 27, 0], [290, 35, 0], [-120, 35, 0]], "g-road");
    s += flat(105, 35, 6, 26, "g-road");
    s += seg([-120, 31, 0], [290, 31, 0], "g-lane");
    ZONES.forEach(z => {
      s += flat(z.pad[0], z.pad[1], z.pad[2], z.pad[3], "g-pad");
      s += groundText(z.label[0], z.label[1], z.stencil || z.name.toUpperCase(), "g-label");
    });
    return s;
  }

  /* --- Receiving dock: a delivery backed up to the scan frame (Mill-Eye QC) --- */
  function drawGate() {
    let s = "";
    // site gate across the road
    s += box(0.4, 26.2, 0, 0.6, 0.6, 3, "m-dark") + box(0.4, 35.2, 0, 0.6, 0.6, 3, "m-dark");
    s += seg([0.7, 26.8, 2.2], [0.7, 30.5, 3.6], "ln-a");
    // truck, cab toward the road end, load end toward the frame
    [2.6, 7.6, 10].forEach(x => { s += box(x, 20.9, 0, 1.5, 3.2, 1, "m-dark"); });
    s += cab(1.8, 21.1, 3.1, 2.8);
    s += box(5.1, 21, 1, 7.5, 3, 0.35, "m-dark");
    // bundle of steel sections; their ends face the scanner
    s += box(5.6, 21.3, 1.35, 6.9, 2.4, 1.5, "m-steel");
    for (let i = 0; i < 4; i++) {
      const y = 21.55 + i * 0.58;
      s += pline([[12.5, y, 1.6], [12.5, y + 0.34, 1.6], [12.5, y + 0.17, 1.6], [12.5, y + 0.17, 2.6], [12.5, y, 2.6], [12.5, y + 0.34, 2.6]], "ln-a ln-thin");
    }
    // scan frame and laser fan
    s += seg([13.6, 20.3, 0], [13.6, 20.3, 5.2], "st") + seg([13.6, 24.9, 0], [13.6, 24.9, 5.2], "st") + seg([13.6, 20.3, 5.2], [13.6, 24.9, 5.2], "st");
    s += box(13.3, 22.3, 4.7, 0.6, 0.6, 0.5, "m-acc");
    s += poly([[13.6, 22.6, 4.7], [12.5, 21.4, 1.4], [12.5, 23.7, 1.4]], "ws-fan");
    const head = P(13.6, 22.6, 4.7), a = P(12.5, 21.4, 2.1), b = P(12.5, 23.7, 2.1);
    s += `<line class="ws-laser" x1="${head[0]}" y1="${head[1]}" x2="${a[0]}" y2="${a[1]}"><animate attributeName="x2" values="${a[0]};${b[0]};${a[0]}" dur="1.8s" repeatCount="indefinite"/><animate attributeName="y2" values="${a[1]};${b[1]};${a[1]}" dur="1.8s" repeatCount="indefinite"/></line>`;
    // the offline tablet on its post
    s += seg([12.2, 25.3, 0], [12.2, 25.3, 1.5], "ln") + poly([[11.6, 25.3, 1.5], [12.8, 25.3, 1.5], [12.8, 25.3, 2.4], [11.6, 25.3, 2.4]], "ws-screen");
    s += person(11, 25.6, 0);
    return s;
  }

  /* --- Retrofit bay: an existing concrete frame being strengthened --- */
  function drawRetrofit() {
    let s = "";
    const xs = [20, 32, 44], ys = [6, 13, 20];
    const cols = (z, h) => {
      let o = "";
      ys.forEach(y => xs.forEach(x => { o += box(x, y, z, 1, 1, h, "m-conc"); }));
      return o;
    };
    s += flat(19, 5, 27, 17, "g-slab");
    s += cols(0, 4.4);
    // front edge beam, in two spans between the columns
    s += box(21, 20, 3.4, 11, 1, 1, "m-conc") + box(33, 20, 3.4, 11, 1, 1, "m-conc");
    s += box(19.4, 5.4, 4.4, 26.2, 16.2, 0.6, "m-conc");
    s += cols(5, 4);
    s += box(19.4, 5.4, 9, 26.2, 16.2, 0.6, "m-conc");
    // span 2: the "before", with a crack
    s += pline([[38.2, 21, 3.4], [38.5, 21, 3.75], [38.1, 21, 4.05], [38.5, 21, 4.4]], "ln-crack");
    // span 1: carbon strip in a groove, stitched with 45-degree dowels (CFRP Truss)
    s += poly([[21.3, 21, 3.48], [31.7, 21, 3.48], [31.7, 21, 3.78], [21.3, 21, 3.78]], "ws-cfrp");
    for (let i = 0; i < 4; i++) {
      s += seg([21.6 + i * 0.75, 21, 3.5], [22.3 + i * 0.75, 21, 4.3], "ln-a");
      s += seg([31.4 - i * 0.75, 21, 3.5], [30.7 - i * 0.75, 21, 4.3], "ln-a");
    }
    // access tower under the beam
    const tx = 24.2, ty = 21.5;
    [[tx, ty], [tx + 3.6, ty], [tx, ty + 2], [tx + 3.6, ty + 2]].forEach(c => { s += seg([c[0], c[1], 0], [c[0], c[1], 2.2], "ln"); });
    s += seg([tx, ty + 2, 0], [tx + 3.6, ty + 2, 2.2], "ln") + seg([tx + 3.6, ty, 0], [tx + 3.6, ty + 2, 2.2], "ln");
    s += flat(tx, ty, 3.6, 2, "f f-t m-steel", 2.2);
    s += person(25.2, 22.6, 2.2) + person(27.4, 22.7, 2.2, "hat");
    // the inspector's probe and its signal (Impedence Analyzers)
    s += box(28.9, 21, 3.55, 0.7, 0.25, 0.5, "m-blue");
    [0.7, 1.25, 1.8].forEach((r, i) => {
      const arc = [];
      for (let t = -20; t <= 200; t += 20) arc.push([29.25 + r * Math.cos(t * Math.PI / 180), 21.02, 3.8 + r * Math.sin(t * Math.PI / 180) * 0.55]);
      s += pline(arc, `ln-b ws-ping ws-ping-${i}`);
    });
    // the check board on its easel (CFRP Strengthening): nine lines pass, one fails
    s += seg([35.9, 23.6, 0], [36.3, 23.6, 3.7], "ln") + seg([39.3, 23.6, 0], [38.9, 23.6, 3.7], "ln");
    s += poly([[35.5, 23.6, 0.9], [39.7, 23.6, 0.9], [39.7, 23.6, 3.9], [35.5, 23.6, 3.9]], "ws-board");
    for (let i = 0; i < 10; i++) {
      const z = 3.62 - i * 0.27;
      s += seg([35.9, 23.62, z], [38.4, 23.62, z], "ln-row");
      s += seg([38.8, 23.62, z], [39.35, 23.62, z], i === 6 ? "ln-fail" : "ln-pass");
    }
    s += person(40.8, 24.2, 0);
    return s;
  }

  /* --- New build: steel going up, floors going in --- */
  function archFaceY(x0, x1, y, z0, z1, rise) {
    // a cassette edge seen on a y-plane: flat top, arched soffit
    const pts = [[x0, y, z1], [x1, y, z1], [x1, y, z0]];
    for (let i = 1; i < 8; i++) { const t = i / 8; pts.push([x1 - (x1 - x0) * t, y, z0 + rise * Math.sin(Math.PI * t)]); }
    pts.push([x0, y, z0]);
    return pts;
  }
  function archFaceX(x, y0, y1, z0, z1, rise) {
    const pts = [[x, y0, z1], [x, y1, z1], [x, y1, z0]];
    for (let i = 1; i < 8; i++) { const t = i / 8; pts.push([x, y1 - (y1 - y0) * t, z0 + rise * Math.sin(Math.PI * t)]); }
    pts.push([x, y0, z0]);
    return pts;
  }
  function cassette(x0, x1, y0, y1, z) {
    const z1 = z + 0.95;
    const soffitY = archFaceY(x0, x1, y1, z, z1, 0.62).slice(2);
    const soffitX = archFaceX(x1, y0, y1, z, z1, 0.62).slice(2);
    return poly(archFaceY(x0, x1, y1, z, z1, 0.62), "f f-l m-conc")
      + poly(archFaceX(x1, y0, y1, z, z1, 0.62), "f f-r m-conc")
      + flat(x0, y0, x1 - x0, y1 - y0, "f f-t m-conc", z1)
      + pline(soffitY, "ln-a") + pline(soffitX, "ln-a");
  }
  function drawNewBuild() {
    let s = "";
    const xs = [64, 76, 88], ys = [7, 19];
    s += flat(62.5, 5.5, 27, 15, "g-slab");
    // cassettes staged on the ground
    for (let i = 0; i < 3; i++) s += cassette(92.5, 101.5, 4.5, 9, 0.2 + i * 1.1);
    // storey 1 columns, then the back beams
    ys.forEach(y => xs.forEach(x => { s += seg([x, y, 0], [x, y, 5], "st st-col"); }));
    s += seg([64, 7, 5], [88, 7, 5], "st");
    xs.forEach(x => { s += seg([x, 7, 5], [x, 19, 5], "st"); });
    // floor cassettes set on level 1 (Funi-Floors)
    s += cassette(64.3, 75.7, 7.2, 11, 5) + cassette(64.3, 75.7, 11.1, 15, 5) + cassette(64.3, 75.7, 15.1, 18.8, 5);
    s += cassette(76.3, 87.7, 7.2, 11, 5);
    s += seg([64, 19, 5], [88, 19, 5], "st");
    // taper-lock nodes on top of every storey-1 column
    const node = (x, y, z) => poly([[x - 0.6, y + 0.6, z], [x + 0.6, y + 0.6, z], [x + 0.35, y + 0.6, z + 0.9], [x - 0.35, y + 0.6, z + 0.9]], "f m-acc f-l")
      + poly([[x + 0.6, y - 0.6, z], [x + 0.6, y + 0.6, z], [x + 0.35, y + 0.6, z + 0.9], [x + 0.35, y - 0.35, z + 0.9]], "f m-acc f-r");
    ys.forEach(y => xs.forEach(x => { s += node(x, y, 5); }));
    // storey 2 where it is already up
    [[64, 7], [76, 7], [88, 7], [64, 19], [76, 19]].forEach(c => { s += seg([c[0], c[1], 5.9], [c[0], c[1], 10], "st st-col"); });
    s += seg([64, 7, 10], [88, 7, 10], "st") + seg([64, 19, 10], [76, 19, 10], "st") + seg([64, 7, 10], [64, 19, 10], "st") + seg([76, 7, 10], [76, 19, 10], "st");
    // tower crane
    const cx = 98, cy = 19, top = 25;
    s += box(96.4, 17.4, 0, 3.2, 3.2, 0.5, "m-conc");
    s += seg([cx - 0.7, cy, 0.5], [cx - 0.7, cy, top], "ln-s") + seg([cx + 0.7, cy, 0.5], [cx + 0.7, cy, top], "ln-s");
    const zig = [];
    for (let z = 0.5, k = 0; z <= top; z += 1.6, k++) zig.push([cx + (k % 2 ? 0.7 : -0.7), cy, z]);
    s += pline(zig, "ln");
    s += seg([68, cy, top], [105, cy, top], "ln-s") + seg([70, cy, top + 1.3], [cx, cy, top + 1.3], "ln-s");
    const jz = [];
    for (let x = 70, k = 0; x <= cx; x += 2, k++) jz.push([x, cy, top + (k % 2 ? 1.3 : 0)]);
    s += pline(jz, "ln");
    s += seg([cx, cy, top + 1.3], [cx, cy, top + 4.2], "ln-s") + seg([cx, cy, top + 4.2], [72, cy, top + 1.3], "ln") + seg([cx, cy, top + 4.2], [104.5, cy, top], "ln");
    s += box(102, 18.3, top - 1.7, 2.6, 1.4, 1.6, "m-conc") + box(97.1, 19.1, top - 2.6, 1.8, 1.4, 1.9, "m-truck");
    // the column on the hook, coming down onto its node (Taper-Lock Node)
    const lift = 3.4, dur = 7;
    s += cable([88, 19, top], [88, 19, 11.8], lift, dur, "ln-cable");
    // (drawn as thin faces, not lines: Chrome skips a dead-vertical line inside a moving group)
    s += bob(
      poly([[87.72, 19, 6.7], [88.28, 19, 6.7], [88.28, 19, 11.2], [87.72, 19, 11.2]], "ws-col")
      + poly([[87.4, 19, 6.8], [88.6, 19, 6.8], [88.25, 19, 5.95], [87.75, 19, 5.95]], "ws-cone")
      + poly([[87.6, 19, 11.2], [88.4, 19, 11.2], [88, 19, 11.9]], "ws-hook"),
      lift, dur);
    s += seg([87.5, cy, top], [88.5, cy, top], "ln-a") ;
    s += person(86.3, 21.6, 0, "hat") + person(91.6, 22.4, 0);
    return s;
  }

  /* --- Data hall: the running building --- */
  function drawHall() {
    let s = "";
    const x0 = 116, x1 = 150, y0 = 5, y1 = 21, wall = 6, rise = 4.6, N = 10;
    const roofZ = y => wall + rise * Math.sin(Math.PI * (y - y0) / (y1 - y0));
    // air handler feeding the duct
    s += box(112.8, 19.6, 0, 3, 2.6, 3.6, "m-steel");
    // long wall, with the rack aisle showing through
    s += poly([[x0, y1, 0], [x1, y1, 0], [x1, y1, wall], [x0, y1, wall]], "f f-l m-hall");
    s += poly([[119, y1, 0.7], [147, y1, 0.7], [147, y1, 3.5], [119, y1, 3.5]], "ws-aisle");
    for (let x = 120; x < 147; x += 1.5) {
      s += poly([[x, y1, 0.9], [x + 1.1, y1, 0.9], [x + 1.1, y1, 3.3], [x, y1, 3.3]], "ws-rack");
      s += seg([x + 0.25, y1 + 0.02, 2.9], [x + 0.85, y1 + 0.02, 2.9], (Math.round(x * 2) % 3 === 0) ? "ws-led b" : "ws-led") + seg([x + 0.25, y1 + 0.02, 2.3], [x + 0.6, y1 + 0.02, 2.3], "ws-led dim");
    }
    // gable end
    const gable = [[x1, y0, 0], [x1, y1, 0], [x1, y1, wall]];
    for (let i = N - 1; i >= 1; i--) { const y = y0 + (y1 - y0) * i / N; gable.push([x1, y, roofZ(y)]); }
    gable.push([x1, y0, wall]);
    s += poly(gable, "f f-r m-hall");
    s += poly([[x1, 11.5, 0], [x1, 14.5, 0], [x1, 14.5, 3.2], [x1, 11.5, 3.2]], "ws-door");
    // vaulted roof, back to front
    for (let i = 0; i < N; i++) {
      const ya = y0 + (y1 - y0) * i / N, yb = y0 + (y1 - y0) * (i + 1) / N;
      s += `<polygon class="f ws-roof" style="--k:${r2(1 - i / (N - 1))}" points="${pp([[x0, ya, roofZ(ya)], [x1, ya, roofZ(ya)], [x1, yb, roofZ(yb)], [x0, yb, roofZ(yb)]])}"/>`;
    }
    [x0, 124.5, 133, 141.5, x1].forEach(x => {
      const rib = [];
      for (let i = 0; i <= N; i++) { const y = y0 + (y1 - y0) * i / N; rib.push([x, y, roofZ(y) + 0.02]); }
      s += pline(rib, "ln-rib");
    });
    // heat leaving the roof for the sky (Funi-Frame)
    [120.5, 126.75, 133, 139.25, 145.5].forEach((x, i) => {
      const y = 12 + (i % 2) * 2.4, z = roofZ(y) + 0.6;
      s += seg([x, y, z], [x, y, z + 6], "ws-heat") + pline([[x - 0.55, y + 0.55, z + 5.3], [x, y, z + 6.3], [x + 0.55, y - 0.55, z + 5.3]], "ws-heat-tip");
    });
    // supply duct along the wall, with its collars (Venturi Collars)
    s += seg([114.3, 21.9, 3.6], [114.3, 21.9, 4.75], "ln-s");
    s += box(114, 21.5, 4.3, 34.5, 0.9, 0.9, "m-steel");
    s += seg([115, 22.42, 4.76], [148, 22.42, 4.76], "ws-flow");
    [123, 133, 143].forEach(x => {
      s += box(x - 0.55, 21.3, 4.1, 1.1, 1.3, 1.3, "m-acc");
      [0.5, 0.95].forEach(r => {
        const arc = [];
        for (let t = 30; t <= 150; t += 20) arc.push([x + r * Math.cos(t * Math.PI / 180), 22.62, 5.7 + r * Math.sin(t * Math.PI / 180)]);
        s += pline(arc, "ln-b ws-ping ws-ping-1");
      });
    });
    // heat stores beside the hall: tank, crushed-basalt bin, ground piles
    s += seg([x1, 8, 0.5], [153.4, 8, 0.5], "ln-a") + seg([x1, 14.4, 0.5], [153, 14.4, 0.5], "ln-a") + seg([x1, 19, 0.3], [152.6, 19, 0.3], "ln-b2");
    s += cyl(155.8, 7.6, 0, 2.3, 5.2, "m-steel");
    s += box(153, 12, 0, 6.4, 4.6, 1.8, "m-dark");
    s += poly([[153.3, 16.5, 1.8], [159.1, 16.5, 1.8], [157.4, 14.2, 3], [154.8, 14.2, 3]], "ws-heap") + poly([[159.1, 12.4, 1.8], [159.1, 16.5, 1.8], [157.4, 14.2, 3]], "ws-heap d");
    [[154, 19.4], [156.6, 19.4], [159.2, 19.4], [154, 22.2], [156.6, 22.2], [159.2, 22.2]].forEach(c => { s += ring(c[0], c[1], 0.05, 0.7, "ln-pile"); });
    return s;
  }

  /* --- Materials yard: precast beds, sample stand, locked store --- */
  function drawYard() {
    let s = "";
    // cement silo at the back
    s += cyl(49.6, 39.6, 0, 1.9, 8, "m-steel");
    // gantry: far leg first
    s += seg([28, 38.2, 0], [29, 38.2, 9], "ln-s") + seg([30, 38.2, 0], [29, 38.2, 9], "ln-s");
    // three steel beds; the middle one is being stripped
    [0, 1, 2].forEach(i => {
      const y = 40 + i * 6;
      s += box(19, y, 0, 20, 4, 0.7, "m-steel");
      s += flat(19.5, y + 0.45, 19, 3.1, i === 1 ? "f f-t m-dark" : "f f-t m-conc", 0.72);
      if (i === 1) {
        const lift = 2.6, dur = 9;
        s += cable([29, 48, 9], [29, 48, 6.4], lift, dur, "ln-cable");
        s += bob(
          seg([29, 48, 6.4], [23, 48, 4], "ln-cable") + seg([29, 48, 6.4], [35, 48, 4], "ln-cable")
          + box(19.7, 46.6, 3.5, 18.6, 2.8, 0.5, "m-panel"),
          lift, dur);
      }
    });
    s += seg([28, 57.8, 0], [29, 57.8, 9], "ln-s") + seg([30, 57.8, 0], [29, 57.8, 9], "ln-s");
    s += seg([29, 38.2, 9], [29, 57.8, 9], "st");
    s += box(28.5, 47.5, 8.5, 1, 1, 0.5, "m-acc");
    s += groundText(19.4, 58.4, "POUR 07:00 · STRIP 11:00 · NO STEAM", "g-note");
    s += person(40.4, 47, 0, "hat");
    // lab shed and the lattice on its stand (Fibral Rigidity)
    s += box(44, 42.5, 0, 8, 4, 3.4, "m-bldg");
    s += poly([[45.1, 46.5, 0], [46.9, 46.5, 0], [46.9, 46.5, 2.4], [45.1, 46.5, 2.4]], "ws-door") + poly([[48.1, 46.5, 1.3], [50.9, 46.5, 1.3], [50.9, 46.5, 2.5], [48.1, 46.5, 2.5]], "ws-glass");
    s += box(47.5, 48.3, 0, 2.2, 2.2, 0.8, "m-steel");
    const o = [48.6, 49.4, 2.75], a = 1.75;
    const V = { xp: [o[0] + a, o[1], o[2]], xm: [o[0] - a, o[1], o[2]], yp: [o[0], o[1] + a, o[2]], ym: [o[0], o[1] - a, o[2]], zp: [o[0], o[1], o[2] + a], zm: [o[0], o[1], o[2] - a] };
    [["xm", "ym"], ["xm", "zp"], ["ym", "zp"], ["xm", "zm"], ["ym", "zm"], ["xm", "yp"], ["ym", "xp"]].forEach(e => { s += seg(V[e[0]], V[e[1]], "ln-a ln-back"); });
    [["xp", "yp"], ["xp", "zp"], ["yp", "zp"], ["xp", "zm"], ["yp", "zm"]].forEach(e => { s += seg(V[e[0]], V[e[1]], "ln-a ln-heavy"); });
    Object.keys(V).forEach(k => { const p = P(V[k][0], V[k][1], V[k][2]); s += `<circle class="ws-joint" cx="${p[0]}" cy="${p[1]}" r="0.28"/>`; });
    // locked container, empty on purpose (Graph-Fab)
    s += flat(40.7, 53.7, 8.6, 4.4, "g-hold");
    s += box(41.5, 54.6, 0, 7, 2.6, 2.6, "m-hold");
    s += seg([45, 57.2, 0.2], [45, 57.2, 2.4], "ln-f") + poly([[44.6, 57.22, 1], [45.4, 57.22, 1], [45.4, 57.22, 1.6], [44.6, 57.22, 1.6]], "ws-lock");
    return s;
  }

  /* --- Fab shop, roof lifted off --- */
  function drawShop() {
    let s = "";
    const x0 = 60, x1 = 104, y0 = 37, y1 = 59, h = 6;
    s += flat(x0, y0, x1 - x0, y1 - y0, "g-floor");
    // the two far walls, seen from inside
    s += poly([[x0, y0, 0], [x1, y0, 0], [x1, y0, h], [x0, y0, h]], "f f-l m-wall");
    s += poly([[x0, y0, 0], [x0, y1, 0], [x0, y1, h], [x0, y0, h]], "f f-r m-wall");
    for (let x = 63; x < 102; x += 6.5) s += poly([[x, y0 + 0.02, 3.6], [x + 4.5, y0 + 0.02, 3.6], [x + 4.5, y0 + 0.02, 5], [x, y0 + 0.02, 5]], "ws-glass");
    // cutting table and plate (Pooled-Cut Nest)
    const tx = 64, ty = 41;
    s += box(tx, ty, 0, 18, 8, 1.1, "m-steel");
    s += flat(tx + 0.6, ty + 0.6, 16.8, 6.8, "ws-plate", 1.12);
    const part = (u, v, w, d, cls) => flat(tx + 0.6 + u, ty + 0.6 + v, w, d, cls, 1.14);
    [[0.3, 0.3, 4, 3], [4.6, 0.3, 4, 3], [8.9, 0.3, 4, 3], [5.7, 3.6, 5.2, 1.35], [5.7, 5.15, 5.2, 1.35]].forEach(p => { s += part(p[0], p[1], p[2], p[3], "ws-part a"); });
    [[0.3, 3.6, 2.4, 2.9], [3, 3.6, 2.4, 2.9], [11.2, 3.6, 2.4, 2.9]].forEach(p => { s += part(p[0], p[1], p[2], p[3], "ws-part b"); });
    [[13.9, 3.6, 1.1, 1.3], [15.3, 3.6, 1.1, 1.3], [13.9, 5.2, 1.1, 1.3], [15.3, 5.2, 1.1, 1.3]].forEach(p => { s += part(p[0], p[1], p[2], p[3], "ws-part c"); });
    const tri = pts => poly(pts.map(p => [tx + 0.6 + p[0], ty + 0.6 + p[1], 1.14]), "ws-part c");
    s += tri([[13.2, 0.3], [16.5, 0.3], [13.2, 3.3]]) + tri([[16.5, 0.7], [16.5, 3.3], [13.7, 3.3]]);
    // torch gantry travelling along the table
    const travel = 12, d = P(travel, 0, 0);
    const gx = tx + 2.4;
    const gantry = seg([gx, ty - 0.3, 1.1], [gx, ty - 0.3, 2.9], "ln-s") + seg([gx, ty + 8.3, 1.1], [gx, ty + 8.3, 2.9], "ln-s")
      + seg([gx, ty - 0.3, 2.9], [gx, ty + 8.3, 2.9], "st") + box(gx - 0.4, ty + 3.4, 2.1, 0.8, 0.8, 0.9, "m-dark")
      + seg([gx, ty + 3.8, 2.1], [gx, ty + 3.8, 1.2], "ln-a")
      + (() => { const p = P(gx, ty + 3.8, 1.16); return `<circle class="ws-spark" cx="${p[0]}" cy="${p[1]}" r="0.75"/><circle class="ws-spark-core" cx="${p[0]}" cy="${p[1]}" r="0.26"/>`; })();
    s += `<g>${gantry}<animateTransform attributeName="transform" type="translate" values="0 0;${d[0]} ${d[1]};0 0" dur="14s" repeatCount="indefinite"/></g>`;
    // offcut totes and a nearly empty scrap bin
    [0, 1, 2].forEach(i => { s += box(64.5 + i * 3, 50.6, 0, 2.2, 1.6, 1, "m-steel") + flat(64.8 + i * 3, 50.9, 1.6, 1, "ws-tote", 1.02); });
    s += box(77, 50.6, 0, 2.4, 2.4, 1.5, "m-dark");
    s += person(70, 52.6, 0);
    // fold bay (Kerf-Box Beam): flat stack, then flat, half-folded and closed on the trestles
    s += box(87, 39.6, 0, 13, 2.4, 1.3, "m-steel");
    [0.26, 0.52, 0.78, 1.04].forEach(z => { s += seg([87, 42, z], [100, 42, z], "ln") + seg([100, 39.6, z], [100, 42, z], "ln"); });
    s += box(89.2, 44.4, 0, 0.5, 10, 0.9, "m-dark") + box(97.3, 44.4, 0, 0.5, 10, 0.9, "m-dark");
    s += box(87, 45, 0.9, 13, 2.3, 0.08, "m-sheet");
    [0.6, 1.15, 1.7].forEach(v => { s += seg([87, 45 + v, 1], [100, 45 + v, 1], "ln-kerf"); });
    s += box(87, 49, 0.9, 13, 0.85, 0.8, "m-sheet") + flat(87.15, 49.15, 12.7, 0.55, "ws-open", 1.71);
    s += box(87, 52.2, 0.9, 13, 0.85, 0.85, "m-acc");
    s += seg([87, 52.62, 1.76], [100, 52.62, 1.76], "ln-seam");
    s += person(91.4, 54.6, 0) + person(95.4, 54.7, 0, "hat");
    // low near walls
    s += box(x0, y1 - 0.4, 0, x1 - x0, 0.4, 0.6, "m-wall") + box(x1 - 0.4, y0, 0, 0.4, 3, 0.6, "m-wall") + box(x1 - 0.4, 55, 0, 0.4, 4, 0.6, "m-wall");
    // roof line, shown removed
    [x0, 82, x1].forEach(x => {
      s += seg([x, y1, 0], [x, y1, h], "ln-ghost") + pline([[x, y0, h], [x, (y0 + y1) / 2, h + 2.6], [x, y1, h]], "ln-ghost");
    });
    s += seg([x0, (y0 + y1) / 2, h + 2.6], [x1, (y0 + y1) / 2, h + 2.6], "ln-ghost") + seg([x0, y1, h], [x1, y1, h], "ln-ghost");
    // the flatbed on the apron, loaded flat
    [44.4, 50.8, 53].forEach(y => { s += box(106.3, y, 0, 3.2, 1.5, 1, "m-dark"); });
    s += cab(106.4, 40.4, 3, 3);
    s += box(106.3, 43.8, 1, 3.2, 11.6, 0.35, "m-dark");
    s += box(106.6, 44.2, 1.35, 2.6, 10.8, 1.4, "m-sheet");
    [0.35, 0.7, 1.05].forEach(z => { s += seg([106.6, 55, 1.35 + z], [109.2, 55, 1.35 + z], "ln") + seg([109.2, 44.2, 1.35 + z], [109.2, 55, 1.35 + z], "ln"); });
    return s;
  }

  /* --- Site compound: control room, office, mast, laydown --- */
  function drawCompound() {
    let s = "";
    // signal runs from the control room to the hall and its heat stores (Optifab)
    s += pline([[122, 39, 0.05], [122, 21.6, 0.05]], "ws-link") + pline([[125, 39, 0.05], [125, 37.2, 0.05], [156.5, 37.2, 0.05], [156.5, 24.5, 0.05]], "ws-link");
    // control room
    s += box(117, 39, 0, 10, 7, 4, "m-bldg");
    s += poly([[118, 46, 1.5], [126, 46, 1.5], [126, 46, 3.2], [118, 46, 3.2]], "ws-glass");
    [[40.2, "a", 2.1], [42, "b", 1.3], [43.8, "c", 1.8]].forEach(g => {
      s += poly([[127, g[0], 0.9], [127, g[0] + 1.1, 0.9], [127, g[0] + 1.1, 3.3], [127, g[0], 3.3]], "ws-gauge");
      s += poly([[127.02, g[0], 0.9], [127.02, g[0] + 1.1, 0.9], [127.02, g[0] + 1.1, 0.9 + g[2]], [127.02, g[0], 0.9 + g[2]]], "ws-gauge-fill " + g[1]);
    });
    s += seg([119, 40.5, 4], [119, 40.5, 7.2], "ln-s") + seg([118.3, 40.5, 6.4], [119.7, 40.5, 6.4], "ln-s");
    // site office on blocks
    s += box(132, 39.8, 0, 1, 3, 0.6, "m-dark") + box(141, 39.8, 0, 1, 3, 0.6, "m-dark");
    s += box(131, 39.2, 0.6, 12, 4, 2.8, "m-office");
    s += poly([[132.2, 43.2, 0.7], [133.9, 43.2, 0.7], [133.9, 43.2, 2.9], [132.2, 43.2, 2.9]], "ws-door");
    s += poly([[135.4, 43.2, 1.7], [138.2, 43.2, 1.7], [138.2, 43.2, 2.8], [135.4, 43.2, 2.8]], "ws-glass dk") + poly([[139.2, 43.2, 1.7], [142, 43.2, 1.7], [142, 43.2, 2.8], [139.2, 43.2, 2.8]], "ws-glass dk");
    s += box(132, 43.2, 0, 2.1, 0.9, 0.3, "m-dark") + box(132, 43.2, 0.3, 2.1, 0.45, 0.3, "m-dark");
    // drawing table outside the office
    s += seg([137.2, 47.3, 0], [137.2, 47.3, 0.9], "ln") + seg([140, 47.3, 0], [140, 47.3, 0.9], "ln") + box(137, 45.6, 0.9, 3.2, 1.8, 0.12, "m-sheet");
    // laydown pad
    s += flat(131, 49.5, 13, 8, "g-pad2") + groundText(131.4, 58.9, "LAYDOWN", "g-note");
    s += box(132, 50.5, 0, 2.2, 2.2, 1.1, "m-dark") + box(135, 50.5, 0, 2.2, 2.2, 0.7, "m-dark") + box(132, 54, 0, 4, 1.6, 0.5, "m-steel");
    // stowed twin, then the deployed mast (CFRP Masts)
    const mast = (x, y, bays, bh, cls) => {
      let o = "";
      const top = bays * bh;
      o += seg([x - 0.7, y + 0.7, 0], [x - 0.7, y + 0.7, top], cls + " ln-heavy") + seg([x + 0.7, y + 0.7, 0], [x + 0.7, y + 0.7, top], cls + " ln-heavy") + seg([x + 0.7, y - 0.7, 0], [x + 0.7, y - 0.7, top], cls + " ln-heavy");
      for (let b = 0; b <= bays; b++) {
        const z = b * bh;
        o += seg([x - 0.7, y + 0.7, z], [x + 0.7, y + 0.7, z], cls) + seg([x + 0.7, y + 0.7, z], [x + 0.7, y - 0.7, z], cls);
        if (b < bays) {
          o += seg([x - 0.7, y + 0.7, z], [x + 0.7, y + 0.7, z + bh], cls + " ln-thin") + seg([x + 0.7, y + 0.7, z], [x - 0.7, y + 0.7, z + bh], cls + " ln-thin");
          o += seg([x + 0.7, y + 0.7, z], [x + 0.7, y - 0.7, z + bh], cls + " ln-thin") + seg([x + 0.7, y - 0.7, z], [x + 0.7, y + 0.7, z + bh], cls + " ln-thin");
        }
      }
      return o;
    };
    s += box(150.4, 44.9, 0, 2.2, 2.2, 0.4, "m-dark") + mast(151.5, 46, 6, 0.6, "ln-f");
    s += box(155.4, 44.9, 0, 2.2, 2.2, 0.4, "m-dark") + mast(156.5, 46, 6, 2, "ln-a");
    s += seg([156.5, 46, 12], [156.5, 46, 13.6], "ln-s") + box(156, 45.8, 12.5, 1, 0.4, 0.9, "m-steel");
    s += person(153.9, 48.2, 0);
    return s;
  }

  function drawRoadTraffic() {
    // one flatbed heading in, for scale
    let s = "";
    [53.6, 60, 62.2].forEach(x => { s += box(x, 28.4, 0, 1.5, 3.2, 1, "m-dark"); });
    s += box(52.6, 28.5, 1, 9, 3, 0.35, "m-dark") + box(53, 28.8, 1.35, 8.2, 2.4, 0.9, "m-sheet");
    s += cab(62, 28.6, 3, 2.8);
    return s;
  }

  /* ====================================================================
     3. STATIONS: where each project lives on the site
     anchor = [x, y, z] marker foot · lift = marker height above it
     stand = [x, y] where the foreman stands · view = camera width in units
     ==================================================================== */
  const OFFICE = "site-office";
  const SPOTS = {
    "mill-eye-dock": { zone: "gate", anchor: [13.6, 22.6, 5.4], lift: 7.5, stand: [14.8, 25.4], view: 84,
      scene: "A steel delivery has backed up to the scan frame. The laser measures the end of each bundle in 1.8 seconds, and the mill certificate is checked against fixed rules before anything is unloaded." },
    "rapid-geobinder": { zone: "yard", anchor: [29, 48, 9.2], lift: 3, stand: [41, 51.6], view: 90,
      scene: "The gantry is lifting a wall panel out of its steel mold four hours after the pour, with no steam tent over the bed. The mold gets a second pour the same day." },
    "fibral-rigidity": { zone: "yard", place: "sample stand", anchor: [48.6, 49.4, 4.6], lift: 4.6, stand: [49.2, 53.2], view: 78,
      scene: "A carbon strut lattice sits on the sample stand. The proof behind it says how much thicker each strut must be to win back the stiffness that flexing joints give away." },
    "graph-fab": { zone: "yard", place: "locked store", anchor: [45, 55.9, 2.6], lift: 2.4, stand: [50.4, 57.6], view: 78,
      scene: "A locked container, empty on purpose. Graphene work stays out of sight until a checker exists and returns a result." },
    "cfrp-strengthening": { zone: "retrofit", place: "check board", anchor: [37.6, 23.6, 3.9], lift: 2.6, stand: [41.8, 24.6], view: 84,
      scene: "The check board lists every line of the carbon fiber strengthening code for this beam, each with its limit and PASS or FAIL. The one failing line is printed in red, not hidden." },
    "cfrp-truss": { zone: "retrofit", place: "strengthened beam", anchor: [22.6, 21, 4.5], lift: 5, stand: [22, 24.2], view: 84,
      scene: "On the old beam, carbon strips sit in shallow grooves, and angled carbon dowels stitch them into the beam so the ends cannot peel away." },
    "impedence-analyzers": { zone: "retrofit", place: "inspection", anchor: [29.25, 21, 5], lift: 3.4, stand: [30.4, 24.2], view: 84,
      scene: "The inspector's probe sends seven chosen frequencies through the repaired beam, looking for cracks or a strip that has come unstuck. A guard check throws out readings spoiled by poor contact." },
    "pooled-cut-nest": { zone: "shop", place: "cutting table", anchor: [73, 45, 3.2], lift: 3.4, stand: [73.5, 53], view: 88,
      scene: "The torch is cutting one plate for three jobs at once. Small parts for later jobs fill the gaps that would otherwise fall into the scrap bin." },
    "kerf-box-beam": { zone: "shop", place: "fold bay", anchor: [93.5, 52.6, 1.9], lift: 4.2, stand: [93.4, 56.4], view: 88,
      scene: "Flat blanks come off the stack with their fold lines already laser cut. Two people fold each one into a closed 6 m box beam in about 3 minutes, and the truck outside carries them flat." },
    "taper-lock-node": { zone: "newbuild", place: "steel erection", anchor: [88, 19, 11.6], lift: 6.5, stand: [89.6, 23], view: 96,
      scene: "The crane is lowering a column onto a cone-shaped node. The cone pulls the column into line, one wedge locks it, and the hook is free again in minutes." },
    "funi-floors": { zone: "newbuild", place: "floor bay", anchor: [70, 13, 6], lift: 7.5, stand: [70, 23.4], view: 92,
      scene: "Arched floor cassettes are being set into the frame. The arch carries the load in compression, so each one needs about a quarter of the concrete of a flat slab." },
    "funi-frame": { zone: "hall", anchor: [133, 13, 17.6], lift: 2.4, stand: [118.6, 24.6], view: 104,
      scene: "The hall cools itself. Its vaulted roof sheds heat to the night sky, and warm water from the servers drives the chiller, so no cooling water is evaporated. Spare heat goes into the stores beside it." },
    "venturi-collars": { zone: "hall", place: "air duct", anchor: [143, 22, 5.5], lift: 4.4, stand: [141, 25], view: 84,
      scene: "Orange collars on the air duct speed up the flow just enough to flutter small carbon reeds, which power the duct's wireless sensors. Nobody climbs a ladder to change a battery." },
    "optifab": { zone: "compound", place: "control room", anchor: [122, 42.5, 4.2], lift: 5.5, stand: [122.5, 48], view: 96,
      scene: "The control room treats the campus as one machine. Any change to the schedule is checked against the plant's three limits first, and blocked if it breaks one." },
    "cfrp-masts": { zone: "compound", place: "mast", anchor: [156.5, 46, 13.8], lift: 2.6, stand: [157.6, 49.4], view: 88,
      scene: "A carbon mast stands unfolded next to its stowed twin. Its bays lock rigid on twelve cables, and 5 m of boom weighs about 14 kg." }
  };
  const OFFICE_SPOT = { zone: "compound", place: "site office", anchor: [137, 41.2, 3.5], lift: 3.6, stand: [135.4, 45], view: 88 };
  const WALK_START = [3, 33];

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
      list.push({ id: p.slug, p, laydown: true, spot: { zone: "compound", place: "laydown pad", anchor: [x, y, 1.2], lift: 3 + (i % 3) * 1.6, stand: [x, 58.2], view: 84,
        scene: "This project has not been given a place on the site drawing yet. It is parked on the laydown pad, and its own page has the full detail." } });
    });
    list.push({ id: OFFICE, office: true, spot: OFFICE_SPOT });
    list.forEach((s, i) => { s.n = i + 1; });
    return list;
  }

  /* ====================================================================
     4. BUILDING THE SVG
     ==================================================================== */
  const SITE_BOUNDS = (() => {
    // the built-up area: the pads, plus head room for the tallest markers
    const left = P(16, 60, 0), right = P(162, 2, 0), top = P(22.6, 21, 14), bottom = P(160, 60, 0);
    return { x0: left[0], x1: right[0], y0: top[1], y1: bottom[1] };
  })();

  let svg = null, stage = null, built = false, markerKey = "", stList = [];
  let stageW = 1, stageH = 1;
  const view = { x: 0, y: 0, w: 100, h: 100 };
  let target = { kind: "site" };
  let flyRaf = 0;

  function routePath(list) {
    const edge = y => (y < 31 ? 27.9 : 34.1);
    const pts = [[WALK_START[0], WALK_START[1], 0.04]];
    let prev = WALK_START;
    list.forEach(s => {
      const b = s.spot.stand;
      const far = Math.abs(b[0] - prev[0]) > 14 || edge(prev[1]) !== edge(b[1]);
      if (far) { pts.push([prev[0], edge(prev[1]), 0.04]); pts.push([b[0], edge(b[1]), 0.04]); }
      pts.push([b[0], b[1], 0.04]);
      prev = b;
    });
    return pline(pts, "ws-route");
  }

  function sceneMarkup(list) {
    return `<g class="ws-ground">${drawGround()}</g>
      <g class="ws-routes">${routePath(list)}</g>
      <g class="ws-scene">${drawRetrofit()}${drawNewBuild()}${drawHall()}${drawGate()}${drawRoadTraffic()}${drawYard()}${drawShop()}${drawCompound()}</g>
      <g id="wsForeman" class="ws-foreman"><ellipse class="ws-foot" cx="0" cy="0" rx="1.9" ry="1.1"/><line x1="0" y1="0" x2="0" y2="-2.3"/><circle class="head" cx="0" cy="-2.95" r="0.62"/><path class="hat" d="M-0.78 -3.05a0.78 0.78 0 0 1 1.56 0z"/></g>
      <g id="wsMarkers"></g>`;
  }

  function markerMarkup(s) {
    const a = s.spot.anchor, foot = P(a[0], a[1], a[2]), lift = s.spot.lift;
    const rung = s.p ? (s.p.rung || 0) : 0;
    const tone = s.office ? "office" : "r" + rung;
    const kind = s.office ? "is-office" : (rung >= 3 ? "is-tested" : "is-paper");
    const name = s.office ? "Site office" : s.p.shortName;
    const w = Math.round(name.length * 7.1 + 20);
    return `<g class="ws-mk tone-${tone} ${kind}" data-site="${esc(s.id)}" transform="translate(${foot[0]} ${foot[1]})">
        <line class="ws-mk-lead" x1="0" y1="0" x2="0" y2="${-lift}"/>
        <circle class="ws-mk-foot" r="0.32"/>
        <g class="ws-mk-b" data-lift="${-lift}" transform="translate(0 ${-lift})">
          <circle class="hit" r="19"/>
          <circle class="halo" r="12"/>
          <circle class="disc" r="12"/>
          <text class="num" y="4">${String(s.n).padStart(2, "0")}</text>
          <path class="seen" d="M7.5 -13.5l2.6 2.6 4.6 -5"/>
          <g class="lbl"><rect x="17" y="-11" width="${w}" height="22"/><text x="27" y="4">${esc(name)}</text></g>
        </g>
      </g>`;
  }

  function build() {
    stage = document.getElementById("siteStage");
    if (!stage) return false;
    if (!built) {
      stage.insertAdjacentHTML("afterbegin", `<svg id="siteSvg" class="ws" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"></svg>`);
      svg = document.getElementById("siteSvg");
      wireStage();
      built = true;
    }
    stList = stations();
    const key = stList.map(s => s.id + ":" + (s.p ? s.p.rung : "")).join("|");
    if (key !== markerKey) {
      // the scene only changes when the station list does (a plugin or the GitHub sync added one)
      if (!markerKey || key.split("|").length !== markerKey.split("|").length) svg.innerHTML = sceneMarkup(stList);
      document.getElementById("wsMarkers").innerHTML = stList.map(markerMarkup).join("");
      markerKey = key;
      if (prefersReducedMotion() && svg.pauseAnimations) svg.pauseAnimations();
    }
    return true;
  }

  /* ====================================================================
     5. CAMERA
     ==================================================================== */
  function measure() {
    const r = stage.getBoundingClientRect();
    stageW = Math.max(1, r.width); stageH = Math.max(1, r.height);
  }
  function fitBox(cx, cy, w, h) {
    // grow the box to the stage's shape, keeping its centre
    const a = stageW / stageH;
    if (w / h < a) w = h * a; else h = w / a;
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }
  function viewFor(t) {
    if (t.kind === "station") {
      const s = stList.find(x => x.id === t.id);
      if (s) {
        const a = s.spot.anchor, top = P(a[0], a[1], a[2] + s.spot.lift), st = P(s.spot.stand[0], s.spot.stand[1], 0);
        const narrow = stageW < 560;
        // on a big screen, show more of the site rather than drawing everything larger
        const w = Math.max(s.spot.view * (narrow ? 0.62 : 1), stageW / 12);
        const cy = (top[1] + st[1]) / 2 - (narrow ? 0 : 1.5);
        return fitBox((top[0] + st[0]) / 2, cy, w, w * 0.5);
      }
    }
    if (t.kind === "free") return fitBox(t.cx, t.cy, t.w, t.w * stageH / stageW);
    const b = SITE_BOUNDS, px = stageW < 560 ? 3 : 7, py = stageW < 560 ? 3 : 5;
    return fitBox((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.x1 - b.x0 + px * 2, b.y1 - b.y0 + py * 2);
  }
  function applyView() {
    svg.setAttribute("viewBox", `${r2(view.x)} ${r2(view.y)} ${r2(view.w)} ${r2(view.h)}`);
    const upp = view.w / stageW;   // ground units per screen pixel
    const k = r2(upp * (stageW < 560 ? 0.9 : 1));
    svg.querySelectorAll(".ws-mk-b").forEach(g => {
      g.setAttribute("transform", `translate(0 ${g.dataset.lift}) scale(${k})`);
    });
    svg.classList.toggle("is-close", upp < 0.115);
    svg.style.setProperty("--upp", String(r2(upp)));
  }
  function flyTo(t, instant) {
    target = t;
    const to = viewFor(t);
    cancelAnimationFrame(flyRaf);
    if (instant || prefersReducedMotion()) { Object.assign(view, to); applyView(); return; }
    const from = { x: view.x, y: view.y, w: view.w, h: view.h }, t0 = performance.now(), ms = 900;
    const ease = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
    const step = now => {
      const u = Math.min(1, (now - t0) / ms), e = ease(u);
      view.x = from.x + (to.x - from.x) * e; view.y = from.y + (to.y - from.y) * e;
      view.w = from.w + (to.w - from.w) * e; view.h = from.h + (to.h - from.h) * e;
      applyView();
      if (u < 1) flyRaf = requestAnimationFrame(step);
    };
    flyRaf = requestAnimationFrame(step);
  }
  function zoomBy(f) {
    const full = viewFor({ kind: "site" });
    const w = Math.max(34, Math.min(full.w * 1.15, view.w * f));
    flyTo({ kind: "free", cx: view.x + view.w / 2, cy: view.y + view.h / 2, w });
  }

  function wireStage() {
    // mouse drag pans the drawing; a touch drag is left to scroll the page
    let drag = null, moved = false;
    svg.addEventListener("pointerdown", e => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
      moved = false;
    });
    window.addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; cancelAnimationFrame(flyRaf); stage.classList.add("is-dragging"); }
      const upp = view.w / stageW;
      view.x = drag.vx - dx * upp; view.y = drag.vy - dy * upp;
      target = { kind: "free", cx: view.x + view.w / 2, cy: view.y + view.h / 2, w: view.w };
      applyView();
    });
    window.addEventListener("pointerup", () => {
      if (drag && moved) setTimeout(() => { moved = false; }, 0);
      drag = null;
      stage.classList.remove("is-dragging");
    });
    svg.addEventListener("click", e => {
      if (moved) return;
      const mk = e.target.closest(".ws-mk");
      if (mk) select(mk.dataset.site);
    });
    stage.addEventListener("keydown", e => {
      if (e.target !== stage) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { step(1); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { step(-1); e.preventDefault(); }
      else if (e.key === "Escape" || e.key === "Home") { select(null); e.preventDefault(); }
    });
    let resizeRaf = 0;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => { if (stage && stage.offsetParent) { measure(); flyTo(target, true); } });
    });
    // stop the loops when the drawing is off screen
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        const on = entries[0].isIntersecting;
        svg.classList.toggle("is-paused", !on);
        if (prefersReducedMotion() || !svg.pauseAnimations) return;
        if (on) svg.unpauseAnimations(); else svg.pauseAnimations();
      }).observe(stage);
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
    paint();
    if (built) flyTo(id ? { kind: "station", id } : { kind: "site" }, opts.instant);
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

  function paintBoard() {
    const board = document.getElementById("siteBoard");
    if (!board) return;
    const s = current();
    board.innerHTML = !s ? briefingHTML() : s.office ? officeHTML(s) : stationHTML(s);
    board.scrollTop = 0;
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

  function paintStrip() {
    const el = document.getElementById("siteStrip");
    if (!el) return;
    el.innerHTML = `
      <button type="button" class="strip-item strip-home" data-action="site-home" aria-pressed="${!selected}">Whole site</button>
      ${stList.map(s => {
        const r = s.p ? getRungMeta(s.p.rung) : null;
        const name = s.office ? "Site office" : s.p.shortName;
        return `<button type="button" class="strip-item${seen.has(s.id) ? " seen" : ""}" data-action="site-select" data-slug="${esc(s.id)}" aria-pressed="${s.id === selected}" aria-label="Station ${s.n}: ${esc(name)}${r ? ", " + esc(r.short) : ""}">
          <span class="strip-n">${String(s.n).padStart(2, "0")}</span><span>${esc(name)}</span>${r ? meterHTML(r.rung, r.tone) : ""}
        </button>`;
      }).join("")}`;
    const on = el.querySelector('[aria-pressed="true"]');
    if (on && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, on.offsetLeft - el.clientWidth / 2 + on.offsetWidth / 2);
  }

  function paintMarkers() {
    if (!svg) return;
    svg.querySelectorAll(".ws-mk").forEach(g => {
      g.classList.toggle("is-on", g.dataset.site === selected);
      g.classList.toggle("is-seen", seen.has(g.dataset.site));
    });
    const on = svg.querySelector(".ws-mk.is-on");
    if (on) on.parentNode.appendChild(on);   // draw the chosen marker on top
    const s = current();
    const at = s ? s.spot.stand : WALK_START;
    const p = P(at[0], at[1], 0);
    const fm = document.getElementById("wsForeman");
    if (fm) fm.style.transform = `translate(${p[0]}px, ${p[1]}px)`;
    if (stage) stage.classList.toggle("has-station", !!s);
  }

  function paint() { paintBoard(); paintStrip(); paintMarkers(); }

  /* called by the main script every time the overview is drawn */
  function render() {
    if (!build()) return;
    if (selected && !stList.some(s => s.id === selected)) selected = null;
    paint();
    measure();
    flyTo(selected ? { kind: "station", id: selected } : target.kind === "free" ? target : { kind: "site" }, true);
  }

  /* the router hands over "#/site/<id>" here */
  function openFromRoute(id) {
    selected = id || null;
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
