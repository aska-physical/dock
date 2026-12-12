/* Illustrative studies, not simulation output. The visitor controls each study's geometry.
 * Contract: transparent CSS-sized canvas; the caller owns clearing and DPR transforms.
 * Capability: research-note-art. Preserve distinct subjects and readable small-scale forms.
 */
const NOTE_CONTROLS = {
  "radiative-transfer-chandrasekhar-certs": {
    label: "Share sent left",
    format: (t) => Number((50 + 25 * t).toFixed(2)) + "%",
    caption:
      "The copper surface sends more radiation to the left and less to the right. The lines show the fractions in the example. The drawing is schematic.",
  },
  "quantum-scattering-transfer-certs": {
    label: "Barrier spacing",
    start: "Detuned",
    end: "Resonant",
    caption:
      "Move the copper barriers apart. Watch the wave on the right grow. The sketch uses weaker barriers so you can see the change.",
  },
  "quantum-optics-cavity-certs": {
    label: "Mirror spacing",
    start: "Close",
    end: "Wide",
    caption: "Light paths fold between two mirrors in this sketch of an optical cavity.",
  },
  "structural-buckling-euler-certs": {
    label: "Beam bend",
    start: "Straight",
    end: "Bowed",
    caption: "A bundle of slender lines shows how a beam can bow under compression.",
  },
  "orbital-celestial-certs": {
    label: "Orbit shape",
    start: "Round",
    end: "Elongated",
    caption: "Nested paths sketch the changing shape of an orbit around a central body.",
  },
  "acoustics-elastodynamics-certs": {
    label: "Wave travel",
    start: "Arriving",
    end: "Passing",
    caption: "Ripples cross a surface to suggest waves moving through an elastic material.",
  },
  "thermodynamics-cycles-certs": {
    label: "Cycle shape",
    start: "Narrow",
    end: "Open",
    caption: "A loop opens across a family of curves to suggest a heat engine cycle.",
  },
  "electromagnetics-maxwell-certs": {
    label: "Field phase",
    start: "Start",
    end: "¾ cycle",
    caption: "Two crossing wave forms suggest the electric and magnetic parts of a traveling field.",
  },
  "fluid-vortex-certs": {
    label: "Vortex turn",
    start: "Gathered",
    end: "Wound",
    caption: "Curved paths wrap around a ring of vortices in this sketch of fluid motion.",
  },
  "kinematics-screw-certs": {
    label: "Linkage pose",
    start: "Folded",
    end: "Extended",
    caption: "Linked joints turn through a family of poses around a screw axis.",
  },
  "photonics-abcd-certs": {
    label: "Layer spacing",
    start: "Dense",
    end: "Open",
    caption: "A light path meets a stack of layers that split it into reflected and transmitted paths.",
  },
  "metamaterial-certs": {
    label: "Hinge opening",
    start: "Closed",
    end: "Open",
    caption: "A repeating frame changes shape as its linked triangles turn.",
  },
  "robotics-inverse-kinematics-certs": {
    label: "Arm reach",
    start: "Folded",
    end: "Extended",
    caption: "The two colours show different elbow positions. Both put the tip of this simple arm in the same place.",
  },
  "heat-diffusion-cranknicolson-certs": {
    label: "Heat spreading",
    start: "Concentrated",
    end: "Spread",
    caption: "A raised patch softens and spreads to suggest heat moving through a material.",
  },
  "signal-filter-ztransform-certs": {
    label: "Signal smoothing",
    start: "Rough",
    end: "Smooth",
    caption: "A fine ripple fades from a signal to suggest the effect of a digital filter.",
  },
  "fluid-compressible-shock-certs": {
    label: "Flow turning",
    start: "Gentle",
    end: "Steep",
    caption: "Flow paths turn across an angled front in this sketch of a compressible flow.",
  },
  "control-kalman-riccati-certs": {
    label: "Estimate smoothing",
    start: "Responsive",
    end: "Steady",
    caption: "A smooth path passes among scattered observations to suggest a changing state estimate.",
  },
  "elastoplastic-yield-vonmises-certs": {
    label: "Stress direction",
    start: "Across",
    end: "Along",
    caption: "A path crosses a rounded surface to suggest the boundary between elastic and plastic response.",
  },
  "magnetohydrodynamics-alfven-certs": {
    label: "Magnetic wave travel",
    start: "Entering",
    end: "Leaving",
    caption: "A bend travels along a bundle of lines to suggest a wave in a magnetized fluid.",
  },
};

function drawNote(ctx, slug, w, h, phase = 0.38) {
  const p = Math.max(0, Math.min(1, Number.isFinite(phase) ? phase : 0.38));
  const T = Math.PI * 2,
    ivory = [224, 222, 207],
    green = [151, 185, 173],
    copper = [202, 147, 105];
  ctx.save();
  ctx.translate(w / 2, h / 2);
  const unit = Math.min(w / 740, h / 390);
  ctx.scale(unit, unit);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const color = (c, a = 1) => `rgba(${c.join(",")},${Math.min(1, a * 1.45)})`;
  const path = (points, c = ivory, a = 0.45, lw = 0.7, close = false) => {
    ctx.beginPath();
    points.forEach((v, i) => (i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1])));
    if (close) ctx.closePath();
    ctx.strokeStyle = color(c, a);
    ctx.lineWidth = lw;
    ctx.stroke();
  };
  const curve = (fn, n = 160, c = ivory, a = 0.45, lw = 0.7) =>
    path(
      Array.from({ length: n + 1 }, (_, i) => fn(i / n)),
      c,
      a,
      lw,
    );
  const dot = (x, y, r = 3, c = ivory, a = 0.9) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, T);
    ctx.fillStyle = color(c, a);
    ctx.fill();
  };
  const ellipse = (x, y, rx, ry, c = ivory, a = 0.5, lw = 0.7, rotation = 0) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, T);
    ctx.strokeStyle = color(c, a);
    ctx.lineWidth = lw;
    ctx.stroke();
  };
  const project = (x, y, z) => [x * 0.91 + y * 0.35, y * 0.36 - x * 0.15 - z];
  const sphere = (x, y, r) => {
    for (let i = -16; i <= 16; i++) {
      const q = i / 17;
      ellipse(
        x,
        y + q * r,
        Math.sqrt(1 - q * q) * r,
        Math.sqrt(1 - q * q) * r * 0.22,
        ivory,
        0.15 + 0.3 * (1 - Math.abs(q)),
        0.6,
      );
    }
    for (let i = 0; i < 20; i++) ellipse(x, y, r * Math.abs(Math.cos((i * Math.PI) / 20)), r, green, 0.14, 0.55);
  };
  if (slug === "radiative-transfer-chandrasekhar-certs") {
    // Algebraic view factors. The sketch shows outgoing shares from wall 1 only.
    const point = (side, u, v) =>
      side === 0 ? [u * 126 - v * 91, 95 + u * 32 + v * 45] : [side * (173 + 105 * u), -36 + u * 40 + v * 100];
    for (const side of [-1, 1, 0]) {
      const colour = side === 0 ? copper : side < 0 ? green : ivory;
      for (let j = 0; j <= 48; j++) {
        const t = j / 24 - 1;
        path([point(side, t, -1), point(side, t, 1)], colour, 0.4, 0.84);
        if (j % 3 === 0) path([point(side, -1, t), point(side, 1, t)], colour, 0.32, 0.8);
      }
      path([point(side, -1, -1), point(side, -1, 1), point(side, 1, 1), point(side, 1, -1)], colour, 0.8, 1.3, true);
    }
    for (const side of [-1, 1]) {
      const share = 0.5 - side * p * 0.25;
      for (let j = 0; j < 64; j++) {
        const t = (j + 0.5) / 32 - 1;
        const a = point(0, side * 0.12, t * 0.88);
        const b = point(side, t * (0.3 + 0.9 * share), Math.sin(t * Math.PI) * share * 0.9);
        const ink = side < 0 ? green : ivory;
        path([a, b], ink, share * 0.47, share * 1.8);
        const q = 0.41 + 0.1 * Math.sin(t * Math.PI);
        dot(a[0] + q * (b[0] - a[0]), a[1] + q * (b[1] - a[1]), 1.55 * share, copper);
      }
    }
  } else if (slug === "quantum-scattering-transfer-certs") {
    // D(1) P(exp(iφ)) D(1), with the outgoing amplitude normalized to 1/A.
    // Plot the real field in the transmitted phase across a ribbon of wavefronts.
    const phi = Math.PI * (2.25 + p / 2),
      k = Math.PI / 72;
    const c = Math.cos(phi),
      s = Math.sin(phi),
      edge = phi / (2 * k);
    const scale = 44 / Math.hypot(1, 2 * (c + s));
    function field(x) {
      if (x >= edge) return Math.cos(k * (x - edge));
      if (x >= -edge) return Math.cos(k * (x - edge)) - 2 * Math.sin(k * (x - edge));
      const u = k * (x + edge);
      return (c + 2 * s) * Math.cos(u) - (4 * c + 3 * s) * Math.sin(u);
    }
    for (const x of [-edge, edge]) {
      for (let j = 0; j <= 32; j++)
        path([project(x, j * 4 - 64, -113), project(x, j * 4 - 64, 113)], copper, 0.23, 0.9);
      for (let j = -4; j <= 4; j++) path([project(x, -64, j * 28), project(x, 64, j * 28)], copper, 0.2, 0.75);
    }
    for (let j = -22; j <= 22; j++) {
      const y = j * 2.4;
      curve(
        (t) => {
          const x = (t - 0.5) * 606;
          return project(x, y, scale * field(x));
        },
        300,
        j % 11 === 0 ? ivory : green,
        j % 11 === 0 ? 0.66 : 0.21,
        0.88,
      );
    }
    for (let j = -49; j <= 49; j++) {
      const x = j * 6;
      path([project(x, -52, scale * field(x)), project(x, 52, scale * field(x))], ivory, 0.16, 0.62);
    }
  } else if (slug === "quantum-optics-cavity-certs") {
    const d = 115 + p * 70;
    for (let side of [-1, 1])
      for (let j = 0; j < 34; j++)
        curve(
          (t) => [side * (d + Math.sin(t * Math.PI) * 15 + j * 0.32), -112 + t * 224],
          90,
          ivory,
          0.14 + j * 0.009,
          0.65,
        );
    for (let k = 0; k < 70; k++)
      curve(
        (t) => {
          const x = -d + t * d * 2;
          return [x, Math.sin(t * Math.PI * (3 + p * 2)) * ((k - 34.5) * 2.5) * Math.sin(t * Math.PI)];
        },
        180,
        k % 5 === 0 ? copper : green,
        k % 5 === 0 ? 0.65 : 0.2,
        0.65,
      );
    for (let k = 0; k < 9; k++)
      path(
        [
          [-315, -105 + k * 3],
          [-d, -35 + k * 3],
          [d, 45 - k * 2],
          [-d, 90 - k * 2],
        ],
        ivory,
        0.14,
        0.6,
      );
    ellipse(0, 0, d + 41, 143, green, 0.12, 0.6);
    dot(-d, 0, 3, copper);
    dot(d, 0, 3, copper);
  } else if (slug === "structural-buckling-euler-certs") {
    const bend = 12 + p * 112;
    for (let j = 0; j < 70; j++) {
      const z = (j - 35) * 0.75;
      curve(
        (t) => project((t - 0.5) * 440, Math.sin(t * Math.PI) * bend + z, Math.cos(t * Math.PI * 2) * z * 0.28),
        150,
        j % 7 === 0 ? copper : ivory,
        0.18 + (0.3 * j) / 70,
        0.65,
      );
    }
    for (let i = 0; i <= 24; i++) {
      let t = i / 24;
      const y = Math.sin(t * Math.PI) * bend;
      path([project((t - 0.5) * 440, y - 27, 0), project((t - 0.5) * 440, y + 26, 0)], green, 0.3, 0.65);
    }
    for (let side of [-1, 1]) {
      let x = side * 220;
      path([project(x, -50, 0), project(x, 50, 0)], ivory, 0.6, 1.2);
      for (let j = 0; j < 12; j++)
        path([project(x, -48 + j * 9, 0), project(x + side * 14, -58 + j * 9, 0)], ivory, 0.2, 0.7);
    }
    for (let j = 0; j < 24; j++)
      curve((t) => project((t - 0.5) * 440, Math.sin(t * Math.PI) * bend, 10 + j * 0.9), 150, green, 0.1, 0.55);
  } else if (slug === "orbital-celestial-certs") {
    const e = 0.08 + p * 0.65;
    ctx.translate(e * 169, 0);
    ctx.rotate(-0.18);
    for (let i = 0; i < 48; i++) {
      let r = 112 + i * 2.1;
      curve(
        (t) => {
          let a = t * T;
          return [r * Math.cos(a) - r * e, Math.sin(a) * r * Math.sqrt(1 - e * e) * 0.62];
        },
        220,
        i % 8 === 0 ? copper : ivory,
        0.15 + (i % 8 === 0 ? 0.25 : 0),
        0.65,
      );
    }
    sphere(0, 0, 29);
    const a = p * T + 0.6,
      r = 176;
    dot(r * Math.cos(a) - r * e, Math.sin(a) * r * Math.sqrt(1 - e * e) * 0.62, 5, green);
    for (let i = 0; i < 14; i++) {
      const a = (i * T) / 14;
      path(
        [
          [0, 0],
          [r * Math.cos(a) - r * e, Math.sin(a) * r * Math.sqrt(1 - e * e) * 0.62],
        ],
        green,
        0.09,
        0.6,
      );
    }
  } else if (slug === "acoustics-elastodynamics-certs") {
    for (let j = 48; j >= 0; j--) {
      let y = (j - 24) * 7;
      curve(
        (t) => {
          let x = (t - 0.5) * 530,
            r = Math.hypot(x + 70 - p * 150, y);
          return project(x, y, Math.sin(r * 0.065 - p * T) * 22 * Math.exp(-r / 410));
        },
        180,
        j % 7 === 0 ? copper : ivory,
        0.17 + 0.2 * (1 - j / 49),
        0.7,
      );
    }
    for (let i = 0; i < 35; i++) {
      let x = (i - 17) * 15;
      curve(
        (t) => {
          let y = (t - 0.5) * 336,
            r = Math.hypot(x + 70 - p * 150, y);
          return project(x, y, Math.sin(r * 0.065 - p * T) * 22 * Math.exp(-r / 410));
        },
        120,
        green,
        0.15,
        0.6,
      );
    }
  } else if (slug === "thermodynamics-cycles-certs") {
    ctx.rotate(-0.15);
    for (let i = 0; i < 65; i++)
      curve(
        (t) => {
          const a = t * T,
            r = 1 + i * 0.008;
          return [
            r * (155 * Math.cos(a) + (25 + p * 40) * Math.sin(a * 2)),
            r * (76 * Math.sin(a) + 21 * Math.cos(a * 2)),
          ];
        },
        180,
        i % 10 === 0 ? copper : ivory,
        0.11 + (i % 10 === 0 ? 0.23 : 0),
        0.65,
      );
    for (let j = 0; j < 20; j++)
      curve((t) => [-235 + t * 470, 125 - (j * 5 + 40) * Math.exp(-t * 1.7)], 120, green, 0.15, 0.6);
  } else if (slug === "electromagnetics-maxwell-certs") {
    for (let j = 0; j < 38; j++) {
      let f = (j - 18.5) * 1.35;
      curve((t) => project((t - 0.5) * 540, Math.sin(t * T * 1.8 - p * T * 0.75) * 62 + f, 0), 200, green, 0.26, 0.65);
      curve((t) => project((t - 0.5) * 540, 0, Math.sin(t * T * 1.8 - p * T * 0.75) * 62 + f), 200, ivory, 0.25, 0.65);
    }
    for (let i = 0; i < 31; i++) {
      let t = i / 30,
        x = (t - 0.5) * 540,
        s = Math.sin(t * T * 1.8 - p * T * 0.75) * 62;
      path([project(x, 0, 0), project(x, s, 0)], green, 0.28, 0.6);
      path([project(x, 0, 0), project(x, 0, s)], copper, 0.32, 0.6);
    }
    path([project(-285, 0, 0), project(285, 0, 0)], ivory, 0.5, 0.8);
  } else if (slug === "fluid-vortex-certs") {
    for (let j = 0; j < 100; j++)
      curve(
        (t) => {
          let a = t * T,
            r = 64 + j * 1.15;
          let ripple = (13 * Math.sin(a * 7 + p * 3)) / (1 + j * 0.045);
          return [
            (r + ripple) * Math.cos(a + 0.17 * Math.sin(a * 3) + p * 0.7),
            0.66 * (r + ripple) * Math.sin(a + 0.17 * Math.sin(a * 3) + p * 0.7),
          ];
        },
        240,
        j % 11 === 0 ? copper : ivory,
        0.14 + (j % 11 === 0 ? 0.25 : 0),
        0.6,
      );
    for (let i = 0; i < 7; i++) {
      let a = (i * T) / 7 + p * 0.7,
        x = 104 * Math.cos(a),
        y = 69 * Math.sin(a);
      for (let j = 0; j < 11; j++)
        curve(
          (t) => {
            let z = t * T * 2,
              r = 3 + t * (15 + j * 0.8);
            return [x + r * Math.cos(z + a), y + r * 0.65 * Math.sin(z + a)];
          },
          100,
          green,
          0.25,
          0.55,
        );
      dot(x, y, 2, copper);
    }
  } else if (slug === "kinematics-screw-certs") {
    for (let j = 0; j < 35; j++)
      curve(
        (t) => {
          let a = t * T * 2.2 + p * 2,
            r = 46 + j * 0.6;
          return project((t - 0.5) * 430, Math.cos(a) * r, Math.sin(a) * r);
        },
        220,
        green,
        0.18,
        0.65,
      );
    const joints = [
      [-215, 0],
      [-95, 32 + 55 * p],
      [38, -68 + 105 * p],
      [190, -48 - 40 * p],
    ];
    for (let k = 0; k < 3; k++) {
      let a = joints[k],
        b = joints[k + 1],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy),
        nx = -dy / len,
        ny = dx / len;
      for (let j = 0; j < 23; j++) {
        let z = (j - 11) * 0.8;
        path(
          [
            [a[0] + nx * z, a[1] + ny * z],
            [b[0] + nx * z, b[1] + ny * z],
          ],
          k === 1 ? ivory : copper,
          0.13 + j * 0.006,
          0.7,
        );
      }
    }
    joints.forEach(([x, y]) => {
      for (let r = 7; r < 19; r += 2) ellipse(x, y, r, r * 0.72, ivory, 0.55, 0.65);
      dot(x, y, 3, copper);
    });
  } else if (slug === "photonics-abcd-certs") {
    const gap = 19 + p * 13;
    for (let i = 8; i >= 0; i--) {
      let x = (i - 4) * gap;
      for (let j = 0; j < 11; j++)
        path(
          [
            [x + j * 0.6 - 30, -112],
            [x + j * 0.6 + 43, -74],
            [x + j * 0.6 + 43, 112],
            [x + j * 0.6 - 30, 74],
            [x + j * 0.6 - 30, -112],
          ],
          i % 2 ? green : ivory,
          0.1,
          0.6,
        );
    }
    for (let j = 0; j < 38; j++) {
      let y = (j - 18.5) * 1.7;
      curve(
        (t) => [-300 + t * 600, y + 24 * Math.sin(t * T * 3 - p * 2) * (t > 0.22 && t < 0.78 ? 0.35 : 1)],
        200,
        j % 8 === 0 ? copper : ivory,
        0.25,
        0.65,
      );
    }
    for (let i = 0; i < 7; i++) {
      let x = (i - 3) * gap;
      for (let j = 0; j < 7; j++)
        path(
          [
            [x, j * 3],
            [x - 110, -100 + j * 3],
          ],
          copper,
          0.13,
          0.6,
        );
    }
  } else if (slug === "metamaterial-certs") {
    const angle = 0.12 + p * 0.55,
      size = 29;
    for (let row = -2; row <= 2; row++)
      for (let col = -4; col <= 4; col++) {
        const x = col * 54 + (row % 2) * 27,
          y = row * 48;
        const points = Array.from({ length: 3 }, (_, i) => {
          let a = (i * T) / 3 + angle + (row % 2 ? Math.PI : 0);
          return [x + Math.cos(a) * size, y + Math.sin(a) * size];
        });
        for (let layer = 12; layer >= 0; layer--)
          path(
            points.map(([a, b]) => [a - layer * 0.65, b + layer * 0.85]),
            layer === 0 ? ivory : green,
            layer === 0 ? 0.65 : 0.11,
            0.65,
            true,
          );
        points.forEach(([a, b]) => {
          dot(a, b, 1.7, copper);
        });
        if (col < 4)
          path(
            [
              [x + size * Math.cos(angle), y + size * Math.sin(angle)],
              [x + 54 - size * 0.5, y - size * 0.7],
            ],
            copper,
            0.28,
            0.7,
          );
      }
  } else if (slug === "robotics-inverse-kinematics-certs") {
    const base = [-195, 35],
      end = [45 + p * 85, 15 - p * 35];
    const dx = end[0] - base[0],
      dy = end[1] - base[1],
      d = Math.hypot(dx, dy);
    const mid = [(base[0] + end[0]) / 2, (base[1] + end[1]) / 2];
    const height = Math.sqrt(180 * 180 - (d * d) / 4);
    for (let side of [-1, 1]) {
      const elbow = [mid[0] - (side * dy * height) / d, mid[1] + (side * dx * height) / d];
      const joints = [base, elbow, end];
      for (let k = 0; k < 2; k++) {
        const a = joints[k],
          b = joints[k + 1],
          nx = -(b[1] - a[1]) / 180,
          ny = (b[0] - a[0]) / 180;
        for (let j = -15; j <= 15; j++)
          path(
            [
              [a[0] + nx * j * 0.55, a[1] + ny * j * 0.55],
              [b[0] + nx * j * 0.55, b[1] + ny * j * 0.55],
            ],
            side < 0 ? green : copper,
            0.32,
            0.7,
          );
      }
      for (let r = 5; r < 16; r += 2) ellipse(elbow[0], elbow[1], r, r, side < 0 ? green : copper, 0.6, 0.7);
    }
    for (let j = 0; j < 22; j++)
      curve(
        (t) => {
          const a = -0.65 + t * 1.1,
            r = 250 + j * 3;
          return [base[0] + Math.cos(a) * r, base[1] + Math.sin(a) * r];
        },
        120,
        green,
        0.09,
        0.6,
      );
    for (const [x, y] of [base, end]) {
      for (let r = 4; r < 18; r += 2) ellipse(x, y, r, r, ivory, 0.45, 0.7);
      dot(x, y, 3, copper);
    }
  } else if (slug === "heat-diffusion-cranknicolson-certs") {
    const spread = 48 + p * 85;
    const height = (x, y) => (115 * Math.exp(-(x * x + y * y) / (spread * spread))) / (1 + p * 0.8);
    for (let j = 46; j >= 0; j--) {
      const y = (j - 23) * 7;
      curve(
        (t) => {
          const x = (t - 0.5) * 490;
          return project(x, y, height(x, y));
        },
        180,
        j % 8 === 0 ? copper : ivory,
        0.24,
        0.65,
      );
    }
    for (let i = 0; i < 43; i++) {
      const x = (i - 21) * 11;
      curve(
        (t) => {
          const y = (t - 0.5) * 322;
          return project(x, y, height(x, y));
        },
        100,
        green,
        0.17,
        0.6,
      );
    }
    for (let r = 25; r < 145; r += 15)
      curve(
        (t) => {
          const a = t * T,
            x = Math.cos(a) * r,
            y = Math.sin(a) * r;
          return project(x, y, height(x, y) + 1);
        },
        150,
        copper,
        0.24,
        0.7,
      );
  } else if (slug === "signal-filter-ztransform-certs") {
    const wave = (t, gain) =>
      Math.sin(t * T * 1.45) * 34 + gain * (Math.sin(t * T * 13) * 11 + Math.sin(t * T * 23 + 0.8) * 6);
    for (let j = 0; j < 34; j++) {
      const offset = (j - 16.5) * 0.75;
      curve((t) => [(t - 0.5) * 550, -68 + wave(t, 1) + offset], 360, green, 0.17, 0.6);
      curve(
        (t) => [(t - 0.5) * 550, 70 + wave(t, 1 - p * 0.96) + offset],
        360,
        j % 8 === 0 ? copper : ivory,
        0.23,
        0.65,
      );
    }
    for (let i = 0; i <= 43; i++) {
      const t = i / 43,
        x = (t - 0.5) * 550;
      dot(x, 70 + wave(t, 1 - p * 0.96), 1.8, copper, 0.65);
      if (i % 3 === 0)
        path(
          [
            [x, -68 + wave(t, 1) + 18],
            [x, 70 + wave(t, 1 - p * 0.96) - 18],
          ],
          green,
          0.09,
          0.6,
        );
    }
  } else if (slug === "fluid-compressible-shock-certs") {
    const slope = 0.55 + p * 0.65;
    for (let j = 0; j < 54; j++) {
      const y = (j - 26.5) * 4.4;
      curve(
        (t) => {
          const x = (t - 0.5) * 550,
            front = y * slope;
          const turn = Math.max(0, x - front) * (0.09 + p * 0.17);
          return [x, (y + turn) * 0.65];
        },
        180,
        j % 9 === 0 ? copper : ivory,
        0.23,
        0.65,
      );
    }
    for (let i = 0; i < 32; i++)
      curve(
        (t) => {
          const y = (t - 0.5) * 278;
          return [y * slope + (i - 16) * 0.65, y * 0.65];
        },
        90,
        green,
        0.19,
        0.65,
      );
    path(
      [
        [-255, 121],
        [40, 121],
        [255, 121 + 215 * (0.09 + p * 0.17)],
      ],
      copper,
      0.7,
      1,
    );
  } else if (slug === "control-kalman-riccati-certs") {
    const track = (t) => Math.sin(t * T * 1.2 - 0.7) * 61 + Math.cos(t * T * 0.45) * 28;
    for (let j = 0; j < 45; j++)
      curve(
        (t) => {
          const envelope = 9 + (1 - t) * (24 + p * 15);
          return [(t - 0.5) * 550, track(t) + ((j - 22) / 22) * envelope];
        },
        180,
        green,
        0.085,
        0.6,
      );
    for (let i = 0; i < 60; i++) {
      const t = i / 59,
        x = (t - 0.5) * 550;
      const noise = Math.sin(i * 12.989) * 28 + Math.sin(i * 4.13) * 14;
      const y = track(t) + noise;
      ellipse(x, y, 2.6, 2.6, copper, 0.7, 0.7);
      path(
        [
          [x, y],
          [x, track(t)],
        ],
        copper,
        0.13,
        0.6,
      );
    }
    for (let j = -9; j <= 9; j++)
      curve(
        (t) => [(t - 0.5) * 550, track(t) + (1 - p) * (Math.sin(t * T * 8) * 12 + Math.sin(t * T * 17) * 5) + j * 0.5],
        260,
        ivory,
        0.3,
        0.65,
      );
  } else if (slug === "elastoplastic-yield-vonmises-certs") {
    ctx.rotate(-0.23);
    const surface = (a, z) => project(Math.cos(a) * 103 + z * 0.47, Math.sin(a) * 103 + z * 0.47, z * 0.58);
    for (let j = 0; j <= 56; j++) {
      const z = (j - 28) * 7;
      curve((t) => surface(t * T, z), 180, j % 8 === 0 ? copper : ivory, 0.18, 0.65);
    }
    for (let i = 0; i < 52; i++) {
      const a = (i * T) / 52;
      curve((t) => surface(a, (t - 0.5) * 392), 100, green, 0.16, 0.6);
    }
    const direction = -0.65 + p * 1.7;
    const contact = surface(direction, 0);
    path(
      [
        [-contact[0] * 1.6, -contact[1] * 1.6],
        [contact[0] * 1.65, contact[1] * 1.65],
      ],
      copper,
      0.8,
      1.2,
    );
    for (let j = 0; j < 8; j++) ellipse(contact[0], contact[1], 3 + j * 1.8, 3 + j * 1.8, ivory, 0.3, 0.65);
    dot(contact[0], contact[1], 3, copper);
  } else if (slug === "magnetohydrodynamics-alfven-certs") {
    const center = -0.26 + p * 0.52;
    const line = (t, angle, radius) => {
      const x = (t - 0.5) * 560;
      const envelope = Math.exp(-Math.pow((t - 0.5 - center) / 0.22, 2));
      const bend = Math.sin(t * T * 2 - p * T * 0.75) * 57 * envelope;
      return project(
        x,
        Math.cos(angle) * radius + bend,
        Math.sin(angle) * radius + Math.cos(t * T * 2 - p * T * 0.75) * 41 * envelope,
      );
    };
    for (let i = 0; i < 80; i++) {
      const angle = (i * T) / 80;
      curve((t) => line(t, angle, 29), 240, i % 10 === 0 ? copper : ivory, 0.18, 0.65);
    }
    for (let j = 0; j < 21; j++) {
      const t = j / 20;
      curve((q) => line(t, q * T, 29), 90, green, 0.3, 0.65);
    }
    for (let side of [-1, 1])
      for (let i = 0; i < 14; i++)
        curve(
          (t) => {
            const point = line(t, (side * Math.PI) / 2, 42 + i * 1.5);
            return point;
          },
          220,
          green,
          0.1,
          0.55,
        );
  }
  ctx.restore();
}
