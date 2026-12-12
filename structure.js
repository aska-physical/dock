/* An orthographic cutaway. Coordinates are drawing units, not engineering dimensions.
   Use the same projected paths for painting and picking, including without WebGL. */
function createStructure(canvas, onDraw) {
  const ctx = canvas.getContext("2d");
  const home = { yaw: 0.61, tilt: 0.4, zoom: 1, spread: 0 };
  const view = { ...home };
  let active = "frame",
    hover = "",
    part = "",
    finish;
  let width, height, scale, ox, oy, c, s, up, down, pixel;
  const surfaces = [];
  let anchors = {};
  // Material order: shadow face, lit face, crown, cut edge, detail.
  // A warm key and a cool, soft rim keep the cutaway legible on charcoal.
  const palettes = {
    steel: ["#303d3c", "#5c6c68", "#9ca9a0", "#b4c4b8", "#6e827a"],
    silver: ["#535d59", "#89938b", "#d4d7c9", "#e1e7d9", "#798c84"],
    glass: ["#4a706b25", "#68988b36", "#a2c7b35a", "#91b2a078", "#6a9a8966"],
    dark: ["#10191b", "#263133", "#465250", "#758d86", "#4d6761"],
    light: ["#65675e", "#a5a69a", "#dbd9c7", "#e9e5d4", "#8e9588"],
    concrete: ["#52534b", "#7c7d71", "#b2b1a0", "#b7bbab", "#747b6f"],
    warm: ["#743c27", "#bf7043", "#f0b37a", "#ffd4a3", "#a9613c"],
    bright: ["#23574c", "#4d9a80", "#b6e2bf", "#dbf6d4", "#7bbd9d"],
  };
  const grain = document.createElement("canvas");
  grain.width = grain.height = 96;
  const grainContext = grain.getContext("2d");
  const pixels = grainContext.createImageData(96, 96);
  let seed = 9017;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const shade = seed >>> 24;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = shade;
    pixels.data[i + 3] = 36;
  }
  grainContext.putImageData(pixels, 0, 0);
  const texture = ctx.createPattern(grain, "repeat");

  function material(id, base = "steel") {
    part = id;
    finish = palettes[id && id === active ? "warm" : id && id === hover ? "bright" : base];
  }
  function xy(x, y, z) {
    return [ox + (x * c - y * s) * scale, oy + ((x * s + y * c) * down - z * up) * scale];
  }
  function path(points, close = false) {
    const p = new Path2D();
    points.forEach((v, i) => {
      const [a, b] = xy(...v);
      if (i) p.lineTo(a, b);
      else p.moveTo(a, b);
    });
    if (close) p.closePath();
    return p;
  }
  function line(points, color = finish[3], weight = 0.7) {
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke(path(points));
  }
  function face(points, tone, weight = 0.65, edge = finish[3], curved = false) {
    const p = path(points, true);
    const projected = points.map((point) => xy(...point));
    const left = Math.min(...projected.map(([x]) => x));
    const top = Math.min(...projected.map(([, y]) => y));
    const right = Math.max(...projected.map(([x]) => x));
    const bottom = Math.max(...projected.map(([, y]) => y));
    ctx.fillStyle = finish[tone];
    ctx.fill(p);
    // Each face retains its orientation colour, with broad studio reflections
    // rather than an outline-only description of the solid.
    const sheen = curved
      ? ctx.createLinearGradient(ox - width * 0.4, oy - height * 0.6, ox + width * 0.4, oy)
      : ctx.createLinearGradient(left, top, right + 1, bottom + 1);
    const isGlass = finish === palettes.glass;
    sheen.addColorStop(0, isGlass ? "#d4ecdc30" : "#fff5dc26");
    sheen.addColorStop(0.32, "#fff9e807");
    sheen.addColorStop(1, isGlass ? "#06141415" : "#07131145");
    ctx.fillStyle = sheen;
    ctx.fill(p);
    if (!isGlass) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = texture;
      ctx.fill(p);
      ctx.restore();
    }
    if (weight) {
      ctx.lineWidth = weight * 0.72;
      ctx.strokeStyle = edge;
      ctx.globalAlpha = 0.58;
      ctx.stroke(p);
      ctx.globalAlpha = 1;
    }
    if (part) surfaces.push([p, part]);
  }
  // A cuboid needs only its three visible faces. Draw details on the near sides.
  function box(x, y, z, w, d, h, weight = 0.62) {
    const l = x - w / 2,
      r = x + w / 2,
      a = y - d / 2,
      b = y + d / 2,
      t = z + h;
    const front = s > 0 ? r : l,
      side = c > 0 ? b : a;
    if (h) {
      face(
        [
          [front, a, z],
          [front, b, z],
          [front, b, t],
          [front, a, t],
        ],
        0,
        weight,
      );
      face(
        [
          [l, side, z],
          [r, side, z],
          [r, side, t],
          [l, side, t],
        ],
        1,
        weight,
      );
    }
    face(
      [
        [l, a, t],
        [r, a, t],
        [r, b, t],
        [l, b, t],
      ],
      2,
      weight,
    );
  }
  const xs = [-10, -5, 0, 5, 10],
    ys = [-5.4, 0, 5.4];
  function columns(callback) {
    // Work from back to front, including on the far side of the drawing.
    const points = xs.flatMap((x) => ys.map((y) => [x, y]));
    points.sort(([x, y], [u, v]) => (x - u) * s + (y - v) * c);
    points.forEach(([x, y]) => callback(x, y));
  }
  function grid() {
    material("", "dark");
    for (let i = -44; i <= 44; i++) {
      const color = i % 5 ? "#9ab9a70c" : "#a1bfaa1e";
      line(
        [
          [-46, i, -0.65],
          [46, i, -0.65],
        ],
        color,
        0.65,
      );
      line(
        [
          [i, -46, -0.65],
          [i, 46, -0.65],
        ],
        color,
        0.65,
      );
    }
    const ground = path(
      [
        [-10.8, -6, -0.65],
        [10.8, -6, -0.65],
        [10.8, 6, -0.65],
        [-10.8, 6, -0.65],
      ],
      true,
    );
    ctx.save();
    ctx.shadowOffsetX = 16;
    ctx.shadowOffsetY = 22;
    ctx.shadowBlur = 40;
    ctx.shadowColor = "#000000";
    ctx.fillStyle = "#020605b8";
    ctx.fill(ground);
    ctx.restore();
    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#000000";
    ctx.fillStyle = "#02050470";
    ctx.fill(ground);
    ctx.restore();
    // Dimension rails and registration ticks are intentionally unnumbered.
    for (const side of [-1, 1]) {
      const ink = "#a4bfaa55";
      line(
        [
          [-11.6, side * 7, -0.6],
          [11.6, side * 7, -0.6],
        ],
        ink,
      );
      line(
        [
          [side * 11.6, -7, -0.6],
          [side * 11.6, 7, -0.6],
        ],
        ink,
      );
      for (const x of xs) {
        line(
          [
            [x, side * 6.2, -0.6],
            [x, side * 7.5, -0.6],
          ],
          ink,
        );
        line(
          [
            [x - 0.13, side * 7 - 0.13, -0.6],
            [x + 0.13, side * 7 + 0.13, -0.6],
          ],
          ink,
          1.4,
        );
      }
      for (const y of ys)
        line(
          [
            [side * 11.1, y, -0.6],
            [side * 12.1, y, -0.6],
          ],
          ink,
        );
    }
  }
  function base() {
    material("concrete", "concrete");
    columns((x, y) => {
      box(x, y, -0.65, 1.28, 1.28, 0.38);
      box(x, y, -0.27, 0.75, 0.75, 0.78);
    });
    for (const y of ys) box(0, y, 0.05, 20.9, 0.48, 0.49);
    for (const x of xs) box(x, 0, 0.05, 0.48, 11.5, 0.49);
    box(0, 0, 0.54, 21.1, 11.9, 0.34, 1);
    for (let x = -10; x <= 10; x++)
      line(
        [
          [x, -5.95, 0.88],
          [x, 5.95, 0.88],
        ],
        finish[4],
        0.45,
      );
    for (let y = -5; y <= 5; y++)
      line(
        [
          [-10.55, y, 0.88],
          [10.55, y, 0.88],
        ],
        finish[4],
        0.45,
      );
  }
  function pier(x, y, z, h) {
    material("joint", "silver");
    box(x, y, z, 0.72, 0.72, 0.12);
    box(x, y, z + 0.12, 0.38, 0.38, h - 0.24);
    for (const side of [-1, 1]) {
      const k = y + Math.sign(c) * 0.19;
      line(
        [
          [x + side * 0.105, k, z + 0.12],
          [x + side * 0.105, k, z + h - 0.12],
        ],
        finish[0],
        0.7,
      );
    }
    // Splice sleeve, bearing plates and captive wedge.
    box(x, y, z + 0.67, 0.5, 0.5, 0.4);
    box(x, y, z + 0.75, 0.6, 0.6, 0.07);
    box(x, y, z + 0.87, 0.84, 0.12, 0.1, 0.4);
    box(x, y, z + h - 0.12, 0.67, 0.67, 0.12);
  }
  function perimeter(z, front) {
    const side = (front ? 1 : -1) * Math.sign(c || 1);
    const end = (front ? 1 : -1) * Math.sign(s || 1);
    material("frame");
    for (const x of [-7.5, -2.5, 2.5, 7.5]) {
      box(x, side * 5.4, z, 4.94, 0.32, 0.43, 0.9);
      for (const offset of [-2.3, 2.3]) box(x + offset, side * 5.4, z - 0.03, 0.09, 0.37, 0.49, 0.5);
      for (const dz of [0.06, 0.37])
        line(
          [
            [x - 2.3, side * 5.56, z + dz],
            [x + 2.3, side * 5.56, z + dz],
          ],
          finish[0],
          0.7,
        );
    }
    for (const y of [-2.7, 2.7]) {
      box(end * 10, y, z, 0.32, 5.35, 0.43, 0.9);
      for (const dz of [0.06, 0.37])
        line(
          [
            [end * 10.16, y - 2.5, z + dz],
            [end * 10.16, y + 2.5, z + dz],
          ],
          finish[0],
          0.7,
        );
    }
  }
  function rack(x, y, z) {
    material("servers", "dark");
    box(x, y, z, 1.12, 1.48, 2.45, 0.7);
    const yy = y + Math.sign(c) * 0.74;
    const xx = x + Math.sign(s) * 0.56;
    for (let i = 0; i < 6; i++) {
      const sy = y - 0.5 + i * 0.2;
      line(
        [
          [xx, sy, z + 0.18],
          [xx, sy, z + 2.24],
        ],
        finish[1],
        1,
      );
    }
    for (let j = 0; j < 13; j++) {
      const h = z + 0.18 + j * 0.17;
      line(
        [
          [x - 0.48, yy, h],
          [x + 0.48, yy, h],
        ],
        "#6e8b806f",
        0.5,
      );
      if (j % 2)
        line(
          [
            [x + 0.23, yy, h + 0.07],
            [x + 0.39, yy, h + 0.07],
          ],
          "#a4e6ba",
          1.1,
        );
    }
    for (const dx of [-0.39, 0.39])
      line(
        [
          [x + dx, yy, z],
          [x + dx, yy, z + 2.45],
        ],
        finish[3],
        0.5,
      );
    for (let i = -2; i <= 2; i++)
      line(
        [
          [x - 0.37, y + 0.15 * i, z + 2.45],
          [x + 0.37, y + 0.15 * i, z + 2.45],
        ],
        finish[4],
        0.5,
      );
  }
  function cooler(x, y, z) {
    material("air", "steel");
    box(x, y, z, 2.22, 2.38, 1.65);
    const yy = y + 1.19 * Math.sign(c);
    for (let j = 1; j <= 8; j++) {
      line(
        [
          [x - 0.97, yy, z + j * 0.17],
          [x + 0.97, yy, z + j * 0.17],
        ],
        finish[0],
        1.1,
      );
    }
    const circle = (r, angle) => [x + Math.cos(angle) * r, y + Math.sin(angle) * r, z + 1.65];
    for (const r of [0.94, 0.79, 0.23]) {
      const ring = Array.from({ length: 37 }, (_, j) => circle(r, (j * Math.PI) / 18));
      if (r === 0.79) face(ring, 0);
      else line(ring, finish[3], 0.8);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line([circle(0.24, a), circle(0.75, a + 0.45)], finish[3], 1.4);
    }
  }
  function equipment(z, upper) {
    const units = [];
    for (const y of [-3, 0.15, 3.25]) {
      for (let i = 0; i < (upper ? 7 : 10); i++) {
        const x = -8.4 + i * 1.25 + (i > 3 ? 1.2 : 0);
        units.push({ x, y, draw: rack });
      }
    }
    for (const y of [-3.55, -0.2, 3.15])
      for (const x of upper ? [4.75, 7.75] : [7.75]) units.push({ x, y, draw: cooler });
    units.sort((a, b) => (a.x - b.x) * s + (a.y - b.y) * c);
    // Contact shadows separate the rows of equipment from the slab.
    ctx.fillStyle = "#020706a3";
    for (const { x, y, draw } of units) {
      const dx = draw === rack ? 0.62 : 1.18,
        dy = draw === rack ? 0.8 : 1.24;
      ctx.fill(
        path(
          [
            [x - dx, y - dy, z],
            [x + dx, y - dy, z],
            [x + dx + 0.57, y + dy + 0.43, z],
            [x - dx + 0.26, y + dy + 0.43, z],
          ],
          true,
        ),
      );
    }
    units.forEach((u) => u.draw(u.x, u.y, z));
    material("air", "steel");
    for (const y of [-3, 3.25]) {
      box(-2.2, y, z + 2.78, 13.4, 0.62, 0.43);
      for (let x = -8; x < 5; x += 1.4) box(x, y, z + 2.75, 0.08, 0.73, 0.49, 0.4);
    }
    for (const x of [5.1, 6.5]) {
      box(x, 0, z + 2.65, 0.77, 9.55, 0.67);
      for (const y of [-4, -2, 0, 2, 4]) box(x, y, z + 2.62, 0.86, 0.1, 0.74, 0.4);
      box(x, 4.45, z, 0.77, 0.65, 3.35);
    }
  }
  function storey(z, upper) {
    const h = 3.68;
    const near = (x, y) => x * Math.sign(s) === 10 || y * Math.sign(c) === 5.4;
    columns((x, y) => {
      if (!near(x, y)) pier(x, y, z, h);
    });
    perimeter(z + h, false);
    equipment(z, upper);
    // Transparent facade on the end bays. The open middle exposes the machines.
    for (const side of [-1, 1]) {
      material("servers", "glass");
      const y = side * 5.4;
      if (c * side > 0) {
        for (let x = -9.9; x < -5.2; x += 1.2) {
          face(
            [
              [x, y, z],
              [x + 1.18, y, z],
              [x + 1.18, y, z + h],
              [x, y, z + h],
            ],
            1,
            0.5,
          );
          line(
            [
              [x, y, z + 2.68],
              [x + 1.18, y, z + 2.68],
            ],
            finish[3],
          );
          line(
            [
              [x, y, z + 0.19],
              [x + 1.18, y, z + 0.19],
            ],
            finish[3],
          );
        }
      }
      material("joint", "silver");
      if (s * side > 0) {
        for (const y0 of [-5.4, 0]) {
          for (const sign of [-1, 1]) {
            const a = [side * 10, y0 + 0.18, z + (sign > 0 ? 0.15 : h - 0.15)];
            const b = [side * 10, y0 + 5.22, z + (sign > 0 ? h - 0.15 : 0.15)];
            line([a, b], finish[0], 3.3);
            line([a, b], finish[3], 1.35);
          }
        }
      }
    }
    columns((x, y) => {
      if (near(x, y)) pier(x, y, z, h);
    });
    material("frame");
    for (const x of [-7.5, -5, -2.5, 0, 2.5, 5, 7.5]) box(x, 0, z + h + 0.05, 0.2, 10.5, 0.33, 0.6);
    perimeter(z + h, true);
  }
  function deck(z) {
    material("floor", "light");
    box(0, 0, z, 20.65, 11.42, 0.15);
    const order = Array.from({ length: 16 }, (_, i) => (i - 7.5) * 1.284 * Math.sign(s || 1));
    for (const x of order) {
      box(x, 0, z + 0.15, 1.26, 11.42, 0.29);
      const y = Math.sign(c) * 5.715;
      for (const dx of [-0.4, -0.2, 0, 0.2, 0.4]) {
        line(
          [
            [x + dx - 0.051, y, z + 0.3],
            [x + dx + 0.051, y, z + 0.3],
          ],
          finish[0],
          1.6,
        );
      }
    }
  }
  // The segmented barrel vault is partly open to reveal its ties and ribs.
  function shell(z) {
    const arc = (x, t, dz = 0) => [x, 5.84 * t, z + 1.65 * (1 - t * t) + dz];
    const rib = (x, dz = 0) => Array.from({ length: 25 }, (_, i) => arc(x, i / 12 - 1, dz));
    const dir = Math.sign(s || 1);
    material("roof", "steel");
    for (const y of [-5.84, 5.84]) box(0, y, z - 0.21, 20.92, 0.21, 0.23);
    for (const x of xs) {
      box(x, 0, z - 0.18, 0.17, 11.65, 0.13);
      line(rib(x, -0.16), finish[3], 1.35);
      for (let j = -6; j < 6; j++) {
        const a = j / 6,
          b = (j + 1) / 6;
        line([arc(x, a, -0.16), [x, (a + b) * 2.92, z - 0.1], arc(x, b, -0.16)], finish[4], 0.9);
      }
    }
    for (let i = 0; i < 17; i++) {
      const x0 = dir > 0 ? -10.4 + i * 1.22 : -10.4 + (16 - i) * 1.22;
      const x1 = x0 + 1.19;
      const open = x0 > 2 && x0 < 8.4;
      material("roof", open ? "steel" : "silver");
      if (!open) {
        const roofFinish = finish;
        for (let j = -12; j < 12; j++) {
          const a = j / 12,
            b = (j + 1) / 12;
          // Continuous barrel lighting follows its curved surface normal.
          const light = 0.28 + 0.72 * Math.max(0, Math.cos((a + b) * 0.66 + 0.34 * Math.sign(c)));
          const low = roofFinish[0].slice(1).match(/../g).map((v) => parseInt(v, 16));
          const high = roofFinish[2].slice(1).match(/../g).map((v) => parseInt(v, 16));
          finish = [...roofFinish];
          finish[2] = "#" + low.map((v, k) => Math.round(v + (high[k] - v) * light).toString(16).padStart(2, "0")).join("");
          face(
            [arc(x0, a), arc(x1, a), arc(x1, b), arc(x0, b)],
            2,
            0.35,
            finish[4],
            true,
          );
        }
        finish = roofFinish;
        line(rib(x0), finish[3], 0.8);
        line(rib(x1), finish[0], 0.75);
        for (let k = 1; k < 5; k++) line(rib(x0 + k * 0.237), finish[4], 0.36);
      } else {
        line(rib(x0), finish[3], 1.55);
        line(rib(x0, -0.11), finish[4], 0.9);
        for (let j = -4; j <= 4; j++) line([arc(x0, j / 4), arc(x1 + 0.04, j / 4)], finish[4], 0.75);
      }
    }
    material("roof", "light");
    const end = dir * 10.38;
    for (let i = -12; i < 12; i++) {
      const a = i / 12,
        b = (i + 1) / 12;
      face([arc(end, a), arc(end, b), arc(end, b, -0.18), arc(end, a, -0.18)], 1, 0.4);
    }
    line(rib(end), finish[3], 1.3);
  }
  function draw() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    pixel = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
    const w = Math.round(width * pixel),
      h = Math.round(height * pixel);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    surfaces.length = 0;
    c = Math.cos(view.yaw);
    s = Math.sin(view.yaw);
    down = Math.sin(view.tilt);
    up = Math.cos(view.tilt);
    const gap = view.spread;
    const floorZ = 4.99 + gap * 1.45,
      second = floorZ + 0.44 + gap * 1.05,
      roofZ = second + 4.35 + gap * 2.45;
    const length = 21.1 * Math.abs(s) + 11.9 * Math.abs(c);
    scale = Math.min((width * 0.84) / 24.3, (height * 0.89) / ((roofZ + 1.5) * up + length * down)) * view.zoom;
    ox = width / 2;
    oy = height * 0.5 + scale * roofZ * 0.5 * up;
    grid();
    ctx.setLineDash([4, 5]);
    for (const x of [-10, 10])
      for (const y of [-5.4, 5.4]) {
        line(
          [
            [x, y, -0.65],
            [x, y, roofZ + 1.65],
          ],
          "#b1c4ad45",
          0.75,
        );
      }
    ctx.setLineDash([]);
    base();
    storey(0.88, false);
    deck(floorZ);
    storey(second, true);
    shell(roofZ);
    const side = Math.sign(c || 1),
      end = Math.sign(s || 1);
    anchors = {
      frame: xy(-2.5 * end, 5.55 * side, second + 3.86),
      roof: xy(-3, 0, roofZ + 1.65),
      joint: xy(-10 * end, 5.4 * side, 1.88),
      floor: xy(10.31 * end, 2.1 * side, floorZ + 0.3),
      air: xy(8.35, -3.65 * side, second + 1.73),
      servers: xy(-3.7, 3.95 * side, 2.08),
      concrete: xy(10 * end, 5.4 * side, 0.52),
    };
    onDraw(anchors, width, height);
  }
  function pick(x, y) {
    // A leader can end right at a roof or floor edge. Its target wins the hit.
    for (const [id, [a, b]] of Object.entries(anchors)) {
      if (Math.hypot(x - a, y - b) < 10) return id;
    }
    for (let i = surfaces.length - 1; i >= 0; i--) {
      const [path, id] = surfaces[i];
      if (ctx.isPointInPath(path, x * pixel, y * pixel)) return id;
    }
    return "";
  }
  return {
    draw,
    pick,
    view,
    home,
    highlight(id, over = "") {
      if (id === active && over === hover) return;
      active = id;
      hover = over;
      draw();
    },
  };
}
