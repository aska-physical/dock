// Motion follows each project's existing diagram control. Distances and sizes
// are exaggerated to keep the mechanisms legible at thumbnail scale.
const SHOP_HINTS = {
  "taper-lock-node": [
    "Joint engagement",
    "Lower the upper column until the shoulders meet, then slide the highlighted wedge across.",
  ],
  "kerf-box-beam": ["Fold angle", "Follow the slots in the sheet as the four sides fold into a hollow beam."],
  "rapid-geobinder": [
    "Air temperature",
    "The gauge beside the concrete test sample shows the temperature. See the curve below for strength over time.",
  ],
  "mill-eye-dock": ["Distortion", "Watch the top flange tilt away from the line across the scanner."],
  "pooled-cut-nest": ["Jobs combined", "Bring parts from other jobs into the gaps on the plate."],
};

function shopObject(slug, g, t) {
  const { box, rod } = g,
    { cos, sin, PI } = Math;
  function disc(z, r, h, m, x = 0, y = 0, n = 40, r2 = r) {
    rod([x, y, z], [x, y, z + h], r, m, n, r2);
  }
  function bolt(x, y, z, r = 0.064) {
    disc(z, r * 1.32, 0.021, "steel", x, y, 16);
    disc(z + 0.021, r, 0.061, "silver", x, y, 6);
    disc(z + 0.081, r * 0.46, 0.002, "graphite", x, y, 6);
  }
  function plate(x, y, z, w, d, h, mat) {
    box([x, y, z + h / 2], [w, d, h], mat);
    for (let i of [-1, 1]) for (let j of [-1, 1]) bolt(x + i * (w / 2 - 0.135), y + j * (d / 2 - 0.135), z + h);
  }
  switch (slug) {
    case "taper-lock-node": {
      const gap = Math.max(0, 1 - t / 0.8),
        sway = gap * 0.32,
        z = 1.22 + gap * 1.05;
      // Four sides of each hollow steel section.
      function column(x, z, h) {
        for (const i of [-1, 1]) {
          box([x + 0.446 * i, 0, z], [0.096, 0.98, h], "steel");
          box([x, 0.443 * i, z], [0.8, 0.095, h], "steel");
          box([x, 0.496 * i, z], [0.024, 0.012, h], "silver");
        }
      }
      column(0, 0.32, 0.64);
      plate(0, 0, 0.64, 1.74, 1.74, 0.11, "steel");
      disc(0.75, 0.85, 0.05, "silver");
      disc(0.8, 0.814, 0.34, "graphite");
      disc(0.86, 0.822, 0.025, "steel");
      disc(1.1, 0.83, 0.022, "steel");
      disc(1.14, 0.87, 0.08, "silver");
      disc(1.22, 0.62, 0.002, "carbon");
      // The upper cone seats, then the cross-wedge moves into the socket.
      disc(z - 0.64, 0.405, 0.64, "copper", sway, 0, 52, 0.61);
      for (let j = 0; j < 4; j++) disc(z - 0.53 + j * 0.083, 0.447 + j * 0.027, 0.014, "oxide", sway);
      disc(z, 0.87, 0.09, "silver", sway);
      disc(z + 0.09, 0.82, 0.065, "graphite", sway);
      plate(sway, 0, z + 0.155, 1.74, 1.74, 0.105, "steel");
      column(sway, z + 0.72, 0.92);
      for (let j = 0; j < 12; j++) {
        const a = (PI * j) / 6;
        box([0.815 * cos(a), 0.815 * sin(a), 1.049], [0.017, 0.021, 0.056], "brass", [0, 0, a]);
      }
      const lock = Math.max(0, (t - 0.8) / 0.2);
      box([0, -0.792, 0.968], [0.44, 0.092, 0.22], "carbon");
      box([0, -0.69 * (1 - lock), 0.97], [0.325, 2.12, 0.145], "copper");
      box([0, -1.05 - 0.69 * (1 - lock), 0.97], [0.393, 0.123, 0.212], "brass");
      break;
    }
    case "kerf-box-beam": {
      const a = (t * PI) / 2;
      // Cross section is identical to the four segments of drawKerfFold.
      // Gaps between the short bridges expose each laser cut.
      function strip(y, z, angle, l, edge) {
        const at = (x, dy, dz = 0) => [x, y + cos(angle) * dy - sin(angle) * dz, z + sin(angle) * dy + cos(angle) * dz];
        const slab = (x, dy, dz, w, d, h, m) => box(at(x, dy, dz), [w, d, h], m, [angle, 0, 0]);
        slab(0, l * 0.5, 0, 4, l - 0.058, 0.054, "silver");
        for (const side of [-1, 1]) {
          const dy = side === 1 ? l - 0.033 : 0.033;
          slab(0, dy, 0.029, 4, 0.012, 0.004, "steel");
          for (let i = 0; i < 20; i++) {
            const x = -1.9 + 0.2 * i;
            if (edge === side) slab(x + (side < 0 ? 0.05 : -0.05), dy + side * 0.033, 0, 0.095, 0.064, 0.054, "copper");
            else slab(x, dy + side * 0.019, 0, 0.055, 0.041, 0.05, "copper");
          }
        }
        for (let i = 0; i < 2; i++) {
          slab(0, 0.27 + i * 0.46, 0.026, 4, 0.018, 0.012, "steel");
          slab(0, 0.27 + i * 0.46, -0.026, 4, 0.018, 0.012, "steel");
        }
      }
      strip(-0.5, 0, 0, 1);
      strip(0.5, 0, a, 1);
      strip(0.5 + cos(a), sin(a), 2 * a, 1, 1);
      strip(-0.5 - cos(a), sin(a), -a, 1, -1);
      break;
    }
    case "rapid-geobinder": {
      plate(0, 0, 0, 2.5, 1.9, 0.18, "graphite");
      for (const side of [-1, 1]) {
        disc(0.18, 0.155, 2.6, "silver", side * 0.97);
        for (let j = 0; j < 4; j++) disc(0.23 + 0.065 * j, 0.19, 0.029, "steel", side * 0.97);
        disc(2.56, 0.19, 0.18, "copper", side * 0.97);
        disc(2.97, 0.174, 0.13, "steel", side * 0.97, 0, 6);
      }
      box([0, 0, 2.86], [2.5, 1.03, 0.245], "steel");
      for (const [z, r, h, m] of [
        [0.18, 0.74, 0.14, "steel"],
        [0.32, 0.67, 0.09, "silver"],
        [0.41, 0.57, 1.64, "cement"],
        [2.05, 0.67, 0.076, "silver"],
        [2.126, 0.71, 0.105, "steel"],
        [2.231, 0.343, 0.28, "copper"],
        [2.511, 0.493, 0.25, "graphite"],
      ])
        disc(z, r, h, m, 0, 0, 64);
      for (let i = 0; i < 2; i++) disc(2.56 + i * 0.104, 0.506, 0.022, "brass");
      const x = 0.87,
        y = -0.67;
      box([x, y, 1.18], [0.3, 0.12, 2], "graphite");
      box([x - 0.032, y - 0.061, 1.18], [0.09, 0.02, 1.75], "carbon");
      box([x - 0.032, y - 0.079, 0.32 + 0.85 * t], [0.075, 0.025, 0.03 + 1.7 * t], "glow");
      for (let j = 0; j <= 20; j++)
        box([x + 0.071, y - 0.078, 0.32 + 0.085 * j], [j % 5 ? 0.052 : 0.101, 0.021, 0.018], "light");
      break;
    }
    case "mill-eye-dock": {
      for (let i = -1; i <= 1; i++) {
        const y = i * 0.99,
          a = i === 0 ? t * 0.45 : 0;
        box([0, y, 0.67], [3.5, 0.094, 1.24], "steel");
        box([0, y, 0.07], [3.5, 0.9, 0.14], "silver");
        box([0, y, 1.27], [3.5, 0.9, 0.14], i === 0 ? "copper" : "silver", [a, 0, 0]);
        for (let h of [0.06, 1.27]) box([1.751, y, h], [0.012, 0.89, 0.032], "steel", [h > 1 ? a : 0, 0, 0]);
      }
      for (let x of [-1.3, 1.25]) {
        box([x, 0, -0.1], [0.37, 3.8, 0.2], "graphite");
        for (let y of [-1.7, 1.7]) bolt(x, y, 0);
      }
      for (const y of [-1.7, 1.7]) {
        box([1.25, y, 1.08], [0.19, 0.186, 2.15], "graphite");
        box([1.25, y, 1.26], [0.33, 0.25, 0.35], "copper");
        box([1.42, y, 1.26], [0.02, 0.19, 0.16], "carbon");
        rod([1.25, y, 1.26], [1.825, 0.9 * y, 1.26], 0.013, "ice", 8);
      }
      box([1.25, 0, 2.16], [0.2, 3.6, 0.183], "steel");
      box([1.25, 0, 2.1], [0.38, 0.81, 0.32], "graphite");
      rod([1.825, -1.53, 1.26], [1.825, 1.53, 1.26], 0.016, "ice", 8);
      break;
    }
    case "pooled-cut-nest": {
      box([0, 0, 0], [4.35, 3.15, 0.135], "graphite");
      for (let j = 0; j < 22; j++) box([-2.1 + j * 0.2, 0, -0.12], [0.035, 3.28, 0.22], "steel");
      const block = (x, y, w, d, m) => {
        box([x, y, 0.164], [w - 0.036, d - 0.035, 0.193], m);
        for (let i of [-1, 1])
          for (let j of [-1, 1])
            disc(0.26, 0.041, 0.003, "carbon", x + i * (w / 2 - 0.098), y + j * (d / 2 - 0.098), 10);
      };
      const jobs = Math.round(5 * t);
      for (const [i, x] of [-1.55, -0.275, 1.275].entries()) {
        const w = [1.1, 1.45, 1.65][i],
          h = [2.17, 1.37, 2.46][i];
        block(x, -1.5 + h / 2, w, h, "silver");
        if (jobs > i) {
          if (i !== 1) block(x, h / 2, w, 3 - h, "copper");
          else block(x, 1.17, w, 0.66, "copper");
        }
      }
      if (jobs > 3) {
        block(-0.275, 0.6, 1.45, 0.48, "teal");
        if (jobs > 4) block(-0.275, 0.115, 1.45, 0.49, "brass");
      }
      break;
    }
    default:
      return false;
  }
  return true;
}
