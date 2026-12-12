/* Illustrative physical studies. Geometry is not an engineering simulation. */
const OBJECT_HINTS = {
  "cfrp-masts": ["Deployment", "The mast extends and its diagonal ties straighten."],
  "cfrp-strengthening": ["Beam demand", "The beam bows slightly as the load markers descend."],
  "cfrp-truss": ["Retrofit engagement", "The anchor kit closes around the beam and its ties engage."],
  "fibral-rigidity": ["Strut area ratio", "Selected members thicken within the lattice specimen."],
  "funi-floors": ["Prestress and load stage", "The ties tighten beneath a cutaway floor cassette."],
  "funi-frame": ["Heat dispatch stage", "The illustrated cooling route fills across the hall and storage vessels."],
  "graph-fab": [
    "Layer spacing",
    "Separate the layers to see the proposed study. Graph-Fab has no measured result yet.",
  ],
  "impedence-analyzers": ["Sweep points", "More sample lights appear along the instrument sweep."],
  optifab: ["IT load", "More racks light up and the campus cooling route changes."],
  "venturi-collars": ["Duct airspeed", "Flow markers advance and the reeds flex inside the cutaway duct."],
};
function pluginObject(slug, g, t) {
  t = Math.max(0, Math.min(1, Number(t) || 0));
  const TAU = Math.PI * 2;
  const now = t * 3;
  const box = (p, s, m = "silver", r) => g.box(p, s, m, r);
  const rod = (a, b, r = 0.025, m = "steel", n = 10) => g.rod(a, b, r, m, n);
  const ball = (p, r = 0.045, m = "brass") => g.ball(p, r, m);
  const ring = (c, r, wire = 0.025, m = "silver", n = 32, axis = "z") => {
    const pt = (a) =>
      axis === "x"
        ? [c[0], c[1] + r * Math.cos(a), c[2] + r * Math.sin(a)]
        : [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]];
    for (let i = 0; i < n; i++) rod(pt((i * TAU) / n), pt(((i + 1) * TAU) / n), wire, m, 6);
  };
  const bolts = (x, y, z, n = 4, dx = 0.18, dy = 0.18) => {
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n;
      rod(
        [x + dx * Math.cos(a), y + dy * Math.sin(a), z],
        [x + dx * Math.cos(a), y + dy * Math.sin(a), z + 0.035],
        0.023,
        "brass",
        6,
      );
    }
  };
  const feet = (w = 3.5, d = 1.6, z = -0.65) => {
    box([0, 0, z], [w, d, 0.1], "graphite");
    for (const x of [-w / 2 + 0.14, w / 2 - 0.14])
      for (const y of [-d / 2 + 0.14, d / 2 - 0.14]) {
        box([x, y, z - 0.1], [0.19, 0.19, 0.12], "steel");
        bolts(x, y, z + 0.055, 4, 0.045, 0.045);
      }
  };
  const path = (pts, r = 0.025, m = "copper") => {
    for (let i = 1; i < pts.length; i++) rod(pts[i - 1], pts[i], r, m);
  };
  const arrow = (p, down = 0.3, m = "brass") => {
    rod([p[0], p[1], p[2] + down], p, 0.018, m);
    g.rod(p, [p[0], p[1], p[2] - 0.12], 0.075, m, 8, 0);
  };
  const tank = (x, y, z, r = 0.25, h = 0.8, m = "teal") => {
    g.rod([x, y, z], [x, y, z + h], r, m, 24);
    ring([x, y, z + 0.08], r + 0.009, 0.018, "steel");
    ring([x, y, z + h - 0.08], r + 0.009, 0.018, "steel");
    ball([x, y, z + h], r * 0.53, "silver");
  };
  const rack = (x, y, z, on = true) => {
    box([x, y, z + 0.37], [0.26, 0.35, 0.74], "graphite");
    for (let i = 0; i < 7; i++) {
      box([x, y - 0.183, z + 0.09 + i * 0.09], [0.22, 0.018, 0.055], "steel");
      box([x + 0.075, y - 0.195, z + 0.09 + i * 0.09], [0.022, 0.012, 0.018], on ? "ice" : "oxide");
    }
  };
  const shellArch = (x, width, span, height, z, m = "cement") => {
    for (let i = 0; i < 16; i++) {
      const y0 = -span / 2 + (span * i) / 16,
        y1 = -span / 2 + (span * (i + 1)) / 16;
      const zz = (y) => z + height * (1 - (4 * y * y) / (span * span));
      g.face(
        [
          [x - width / 2, y0, zz(y0)],
          [x + width / 2, y0, zz(y0)],
          [x + width / 2, y1, zz(y1)],
          [x - width / 2, y1, zz(y1)],
        ],
        m,
      );
    }
  };
  if (slug === "cfrp-masts") {
    feet(1.65, 1.65, -1.55);
    const h = 0.16 + t * 0.46,
      base = -1.4,
      N = 6;
    box([0, 0, base], [0.8, 0.8, 0.14], "steel");
    for (let k = 0; k <= N; k++) {
      const z = base + 0.1 + k * h;
      for (let j = 0; j < 4; j++) {
        const a = (j * Math.PI) / 2 + Math.PI / 4,
          b = a + Math.PI / 2;
        const p = [0.42 * Math.cos(a), 0.42 * Math.sin(a), z],
          q = [0.42 * Math.cos(b), 0.42 * Math.sin(b), z];
        rod(p, q, 0.035, "carbon");
        ball(p, 0.055, "silver");
        if (k < N) {
          const next = [q[0], q[1], z + h];
          rod(p, [p[0], p[1], z + h], 0.031, "carbon");
          const mid = [(p[0] + next[0]) / 2, (p[1] + next[1]) / 2, z + h / 2 - 0.12 * (1 - t)];
          path([p, mid, next], 0.009, "copper");
        }
      }
    }
    const top = base + 0.1 + N * h;
    box([0, 0, top + 0.07], [0.7, 0.7, 0.1], "silver");
    rod([0, 0, top], [0, 0, top + 0.46], 0.025, "brass");
    ring([0, 0, top + 0.32], 0.22, 0.018, "steel");
    for (let i = 0; i < 5; i++) box([-0.59, 0, base + 0.08 + i * 0.055], [0.12, 0.54, 0.028], "oxide");
  } else if (slug === "cfrp-strengthening" || slug === "cfrp-truss") {
    feet(3.8, 1.5, -0.9);
    for (const x of [-1.45, 1.45]) {
      box([x, 0, -0.57], [0.32, 0.8, 0.55], "steel");
      rod([x, -0.42, -0.26], [x, 0.42, -0.26], 0.09, "silver");
    }
    const sag = slug === "cfrp-strengthening" ? 0.12 * t : 0.06 * (1 - t);
    for (let i = 0; i < 24; i++) {
      const x = -1.75 + ((i + 0.5) * 3.5) / 24,
        z = 0.13 - sag * (1 - (x * x) / 3.0625);
      box([x, 0, z], [3.5 / 24 + 0.003, 0.58, 0.5], "cement");
      box([x, -0.04, z - 0.27], [0.149, 0.34, 0.035], "carbon");
      if (i % 3 === 0) {
        for (const y of [-0.19, 0.19]) rod([x, y, z - 0.15], [x + 0.12, y, z - 0.15], 0.019, "oxide");
      }
    }
    for (const x of [-0.85, 0.85]) {
      box([x, 0, 0.66 - 0.07 * t], [0.18, 0.7, 0.13], "steel");
      arrow([x, 0, 0.76 - 0.07 * t], 0.3 + 0.25 * t);
    }
    rod([-0.85, 0, 1.2], [0.85, 0, 1.2], 0.045, "graphite");
    if (slug === "cfrp-truss") {
      const spread = 0.22 * (1 - t);
      for (let i = 0; i < 11; i++) {
        const x = -1.5 + i * 0.3;
        for (const y of [-0.34 - spread, 0.34 + spread]) {
          rod([x, y, -0.24], [x + 0.2, y, 0.3], 0.024, t > 0.4 ? "brass" : "steel");
          box([x, y, -0.26], [0.15, 0.12, 0.07], "silver");
          bolts(x, y, -0.22, 2, 0.04, 0.02);
        }
      }
      for (const y of [-0.36 - spread, 0.36 + spread]) rod([-1.65, y, -0.3], [1.65, y, -0.3], 0.03, "carbon");
      box([1.48, -0.61, -0.3], [0.29, 0.22, 0.14], "teal");
      path(
        [
          [1.48, -0.61, -0.25],
          [1.2, -0.65, -0.4],
          [0.4, -0.42, -0.31],
        ],
        0.012,
        "copper",
      );
    } else {
      for (const x of [-1.55, 1.55]) {
        box([x, 0, -0.17], [0.13, 0.67, 0.08], "graphite");
        bolts(x, -0.28, -0.12, 2, 0.035, 0.02);
      }
      for (let i = 0; i < 6; i++)
        rod([-0.22 + i * 0.085, -0.295, 0.11], [-0.18 + i * 0.08, -0.298, -0.07], 0.004, "oxide", 6);
    }
  } else if (slug === "fibral-rigidity") {
    feet(2.65, 2.3, -1.2);
    for (let x = 0; x < 2; x++)
      for (let y = 0; y < 2; y++)
        for (let z = 0; z < 2; z++) {
          const c = [(x - 0.5) * 1.08, (y - 0.5) * 1.08, (z - 0.5) * 1.08 + 0.05],
            v = [
              [0.54, 0, 0],
              [-0.54, 0, 0],
              [0, 0.54, 0],
              [0, -0.54, 0],
              [0, 0, 0.54],
              [0, 0, -0.54],
            ].map((p) => p.map((a, k) => a + c[k]));
          for (let i = 0; i < 6; i++) {
            ball(v[i], 0.052, "silver");
            for (let j = i + 1; j < 6; j++)
              if (Math.floor(i / 2) !== Math.floor(j / 2))
                rod(v[i], v[j], i < 2 ? 0.018 + 0.033 * t : 0.024, i < 2 ? "carbon" : "brass", 8);
          }
          rod(v[0], v[1], 0.012, "teal");
          rod(v[2], v[3], 0.012, "teal");
        }
    for (const z of [-1.09, 1.19]) {
      box([0, 0, z], [2.2, 2.2, 0.08], "steel");
      for (const x of [-0.9, 0.9]) for (const y of [-0.9, 0.9]) bolts(x, y, z + 0.05, 4, 0.05, 0.05);
    }
  } else if (slug === "funi-floors") {
    feet(3.65, 2.5, -0.9);
    for (const x of [-1.5, 1.5])
      for (const y of [-0.9, 0.9]) {
        box([x, y, -0.3], [0.17, 0.17, 1.1], "cement");
        box([x, y, 0.18], [0.4, 0.4, 0.12], "steel");
        bolts(x, y, 0.25, 4, 0.12, 0.12);
      }
    for (let i = 0; i < 4; i++) {
      const x = -1.18 + i * 0.77;
      shellArch(x, 0.68, 1.8, 0.34, 0.22, "cement");
      shellArch(x, 0.055, 1.8, 0.32, 0.12, "carbon");
      rod([x, -0.9, 0.18], [x, 0.9, 0.18 - 0.08 * (1 - t)], 0.017, t > 0.4 ? "copper" : "steel");
    }
    box([0, 0, 0.62], [3.4, 2.1, 0.06], "cement");
    for (let i = 0; i < 3; i++) rack(-0.9 + i * 0.85, 0.25, 0.67, t > (i + 1) * 0.2);
    for (let i = 0; i < 8; i++) {
      const x = -1.3 + i * 0.37;
      rod([x, -1.03, 0.67], [x, -1.03, 0.91], 0.011, "oxide");
      rod([x, -1.03, 0.91], [x, -0.66, 0.91], 0.011, "oxide");
    }
    path(
      [
        [-1.5, -1.05, 0.1],
        [-1.7, -1.05, 0.1],
        [-1.7, -1.05, -0.45],
        [0.5, -1.05, -0.45],
      ],
      0.022,
      "copper",
    );
    box([0.7, -1.05, -0.44], [0.36, 0.2, 0.2], "teal");
  } else if (slug === "funi-frame") {
    feet(3.8, 2.5, -0.8);
    for (const x of [-1.45, 1.45]) for (const y of [-0.85, 0.85]) box([x, y, -0.12], [0.12, 0.12, 1.3], "cement");
    for (let i = 0; i < 6; i++) {
      const x = -1.45 + i * 0.58;
      shellArch(x, 0.55, 1.75, 0.48, 0.53, "light");
      for (const y of [-0.85, 0.85]) rod([x, y, 0.48], [x, -y, 0.48], 0.012, "copper");
    }
    for (let i = 0; i < 5; i++) rack(-1.22 + i * 0.49, -0.38, -0.7, t > i * 0.17);
    box([0, 0.9, -0.12], [3.1, 0.1, 1.2], "cement");
    for (let i = 0; i < 7; i++) box([-1.3 + i * 0.43, 0.835, -0.1], [0.3, 0.025, 0.97], "light");
    for (let i = 0; i < 3; i++) tank(-1.05 + i * 0.75, 1.35, -0.7, 0.23, 0.78, i / 3 < t ? "copper" : "steel");
    path(
      [
        [-1.55, -0.4, -0.68],
        [-1.55, -0.7, -0.68],
        [1.5, -0.7, -0.68],
        [1.5, 1.35, -0.68],
        [-1.05, 1.35, -0.68],
      ],
      0.04,
      t > 0.4 ? "teal" : "steel",
    );
    for (let i = 0; i < 10; i++) ball([-1.3 + i * 0.29, -0.72, -0.66], 0.035, i / 10 < t ? "ice" : "graphite");
  } else if (slug === "graph-fab") {
    feet(3, 2.5, -0.95);
    box([0, 0, -0.72], [1.8, 1.65, 0.34], "steel");
    ring([0, 0, -0.52], 0.65, 0.055, "brass");
    for (let layer = 0; layer < 3; layer++) {
      const z = -0.35 + layer * (0.15 + 0.4 * t);
      for (let i = -3; i <= 3; i++)
        for (let j = -2; j <= 2; j++) {
          const x = i * 0.24,
            y = j * 0.415 + (i % 2) * 0.207;
          if (x * x + y * y > 1.03) continue;
          const pts = Array.from({ length: 6 }, (_, k) => [
            x + 0.138 * Math.cos((TAU * k) / 6),
            y + 0.138 * Math.sin((TAU * k) / 6),
            z,
          ]);
          for (let k = 0; k < 6; k++) rod(pts[k], pts[(k + 1) % 6], 0.009, layer === 1 ? "copper" : "carbon", 4);
        }
    }
    for (const x of [-1.1, 1.1]) {
      rod([x, -0.7, -0.6], [x, -0.7, 1.15], 0.037, "silver");
      box([x, -0.7, 0.65], [0.22, 0.24, 0.27], "graphite");
      rod([x, -0.7, 0.65], [x * 0.75, -0.2, 0.65], 0.025, "silver");
    }
    box([1.05, 0.65, -0.55], [0.52, 0.48, 0.18], "teal");
    bolts(1.05, 0.65, -0.45, 4, 0.16, 0.14);
    ring([0, 0, -0.48], 0.91, 0.015, "silver");
  } else if (slug === "impedence-analyzers") {
    feet(3.4, 2.3, -0.7);
    box([-0.45, 0.05, -0.17], [2.15, 1.5, 0.85], "silver");
    box([-0.45, -0.72, -0.12], [1.96, 0.04, 0.62], "graphite");
    box([-0.8, -0.75, -0.08], [0.88, 0.025, 0.4], "teal");
    const count = 7 + Math.round(t * 43);
    for (let i = 0; i < count; i++) {
      const x = -1.19 + (0.78 * i) / 49;
      box([x, -0.769, -0.24 + 0.28 * Math.sin((i / 49) * Math.PI)], [0.009, 0.009, 0.025], i % 4 ? "ice" : "glow");
    }
    for (let i = 0; i < 3; i++) {
      g.rod([0.05 + i * 0.22, -0.75, -0.12], [0.05 + i * 0.22, -0.83, -0.12], 0.065, "steel", 16);
      ring([0.05 + i * 0.22, -0.83, -0.12], 0.025, 0.008, "brass", 12);
    }
    for (let i = 0; i < 14; i++) box([-1.3 + i * 0.13, 0.1, 0.265], [0.055, 0.7, 0.012], "graphite");
    box([1.18, 0.25, -0.37], [0.55, 1.2, 0.18], "cement");
    for (let i = 0; i < 4; i++) {
      const y = -0.2 + i * 0.28;
      box([1.18, y, -0.25], [0.5, 0.065, 0.06], "copper");
      path(
        [
          [0.07 + i * 0.17, -0.8, -0.32],
          [0.05 + i * 0.15, -1, -0.55],
          [1.7, -1 + i * 0.08, -0.53],
          [1.7, y, -0.25],
          [1.3, y, -0.25],
        ],
        0.013,
        i % 2 ? "graphite" : "copper",
      );
    }
    for (const x of [-1.47, 0.58]) for (const y of [-0.64, 0.67]) bolts(x, y, 0.27, 1, 0, 0);
  } else if (slug === "optifab") {
    feet(4.2, 3, -0.78);
    for (let row = 0; row < 2; row++) {
      const y = -0.7 + row * 1.35;
      box([-0.5, y, -0.38], [2.25, 1.05, 0.2], "cement");
      for (let i = 0; i < 6; i++) rack(-1.4 + i * 0.36, y, -0.26, t > (row * 6 + i) / 12);
      shellArch(-0.5, 2.3, 1.12, 0.2, 0.7, "light");
    }
    for (let i = 0; i < 3; i++) tank(1.35, -0.8 + i * 0.78, -0.67, 0.25, 0.9, i / 3 < t ? "teal" : "steel");
    path(
      [
        [-1.65, -1.25, -0.6],
        [1.8, -1.25, -0.6],
        [1.8, 1.1, -0.6],
        [-1.65, 1.1, -0.6],
      ],
      0.04,
      t > 0.056 ? "copper" : "teal",
    );
    for (let i = 0; i < 13; i++) ball([-1.5 + i * 0.26, -1.25, -0.57], 0.035, i / 13 < t ? "ice" : "graphite");
    for (let i = 0; i < 6; i++) {
      const x = -1.45 + i * 0.48;
      rod([x, 1.25, -0.66], [x, 1.25, -1.22], 0.034, "steel");
      ring([x, 1.25, -1.03], 0.09, 0.015, "copper", 12);
    }
    box([1.38, 1.15, -0.29], [0.6, 0.5, 0.65], "graphite");
    for (let i = 0; i < 5; i++) box([1.38, 0.89, -0.5 + i * 0.1], [0.46, 0.025, 0.04], "steel");
  } else if (slug === "venturi-collars") {
    feet(3.7, 1.85, -1.05);
    const sections = [
      [-1.7, 0.72],
      [-1.2, 0.72],
      [-0.45, 0.46],
      [0.4, 0.46],
      [1.45, 0.7],
      [1.7, 0.7],
    ];
    for (let k = 0; k < sections.length - 1; k++) {
      const [x, r] = sections[k],
        [xx, rr] = sections[k + 1];
      for (let i = 0; i < 32; i++) {
        if (i >= 8 && i < 18) continue;
        const a = (i * TAU) / 32,
          b = ((i + 1) * TAU) / 32;
        g.face(
          [
            [x, r * Math.cos(a), r * Math.sin(a)],
            [xx, rr * Math.cos(a), rr * Math.sin(a)],
            [xx, rr * Math.cos(b), rr * Math.sin(b)],
            [x, r * Math.cos(b), r * Math.sin(b)],
          ],
          k % 2 ? "steel" : "silver",
        );
      }
    }
    for (const x of [-1.7, 1.7]) {
      ring([x, 0, 0], 0.76, 0.045, "graphite", 40, "x");
      for (let j = 0; j < 10; j++) {
        const a = (TAU * j) / 10;
        rod(
          [x - 0.05, 0.76 * Math.cos(a), 0.76 * Math.sin(a)],
          [x + 0.05, 0.76 * Math.cos(a), 0.76 * Math.sin(a)],
          0.024,
          "brass",
          6,
        );
      }
    }
    for (let i = 0; i < 4; i++) {
      const y = -0.3 + i * 0.2;
      const bend = Math.sin(now * 5 + i) * (0.02 + 0.1 * t);
      box([-0.2, y, -0.16], [0.42, 0.055, 0.025], "carbon", [0, bend, 0]);
      box([0.03, y, -0.15 + bend], [0.09, 0.085, 0.045], "brass");
      box([0.1, y, -0.24], [0.2, 0.12, 0.045], "teal");
    }
    for (let i = 0; i < 9; i++) {
      const u = (i / 9 + now * (0.1 + 0.22 * t)) % 1,
        x = -1.55 + u * 3.1;
      rod([x - 0.13, -0.08, 0.12], [x + 0.08, -0.08, 0.12], 0.012, "ice", 6);
    }
    box([0.25, -0.71, -0.5], [0.5, 0.3, 0.21], "graphite");
    path(
      [
        [0.25, -0.71, -0.4],
        [0.25, -0.5, -0.4],
        [0.1, -0.3, -0.22],
      ],
      0.016,
      "copper",
    );
    for (const x of [-1.25, 1.25]) box([x, 0, -0.82], [0.14, 1.35, 0.3], "steel");
  }
}
