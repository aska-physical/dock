// Orthographic product illustrations. The same small renderer runs offline and on
// devices without WebGL. Geometry is illustrative, independent of the calculators.
const Studio = (() => {
  const materials = {
    silver: [189, 200, 202, 1],
    steel: [116, 132, 139, 0.92],
    graphite: [60, 69, 74, 0.67],
    carbon: [31, 36, 39, 0.45],
    brass: [209, 170, 102, 0.88],
    copper: [215, 119, 67, 0.97],
    oxide: [120, 71, 47, 0.68],
    teal: [64, 130, 129, 0.6],
    light: [224, 219, 201, 0.3],
    cement: [165, 161, 152, 0.05],
    glow: [255, 183, 116, 0],
    ice: [173, 241, 230, 0],
  };
  const { sin, cos, PI, min, max } = Math;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
  const unit = ([x, y, z]) => {
    const d = Math.sqrt(x * x + y * y + z * z) || 1;
    return [x / d, y / d, z / d];
  };
  function mesh() {
    const triangles = [];
    function face(points, mat, normals) {
      const n = normals || unit(cross(sub(points[1], points[0]), sub(points[2], points[0])));
      for (let i = 2; i < points.length; i++)
        triangles.push([
          points[0],
          points[i - 1],
          points[i],
          materials[mat],
          normals ? n[0] : n,
          normals ? n[i - 1] : n,
          normals ? n[i] : n,
        ]);
    }
    function box([x, y, z], [w, d, h], mat, [rx = 0, ry = 0, rz = 0] = []) {
      const a = cos(rx),
        b = sin(rx),
        c = cos(ry),
        s = sin(ry),
        u = cos(rz),
        v = sin(rz);
      const p = [];
      for (let i = 0; i < 8; i++) {
        const X = i & 1 ? w / 2 : -w / 2,
          Y = i & 2 ? d / 2 : -d / 2,
          Z = i & 4 ? h / 2 : -h / 2;
        const j = Y * a - Z * b,
          k = Z * a + Y * b,
          l = X * c + k * s;
        p.push([x + l * u - j * v, y + l * v + j * u, z + k * c - X * s]);
      }
      for (const side of [
        [0, 1, 3, 2],
        [4, 5, 7, 6],
        [0, 1, 5, 4],
        [2, 3, 7, 6],
        [0, 2, 6, 4],
        [1, 3, 7, 5],
      ])
        face(
          side.map((i) => p[i]),
          mat,
        );
    }
    function rod(a, b, r, mat, segments = 20, top = r) {
      const axis = sub(b, a),
        z = unit(axis),
        x = unit(cross(z, Math.abs(z[2]) > 0.95 ? [0, 1, 0] : [0, 0, 1])),
        y = cross(z, x);
      const slope = (r - top) / (Math.hypot(...axis) || 1);
      const lower = [],
        upper = [],
        normals = [];
      for (let i = 0; i < segments; i++) {
        const t = (i * 2 * PI) / segments,
          c = cos(t),
          s = sin(t);
        const n = x.map((u, j) => u * c + y[j] * s);
        lower.push(a.map((u, j) => u + n[j] * r));
        upper.push(b.map((u, j) => u + n[j] * top));
        normals.push(segments < 10 ? null : unit(n.map((u, j) => u + z[j] * slope)));
      }
      if (r) face(lower, mat);
      if (top) face(upper, mat);
      for (let i = 0; i < segments; i++) {
        const j = (i + 1) % segments,
          m = normals[i],
          n = normals[j];
        face([lower[i], lower[j], upper[j], upper[i]], mat, m && [m, n, n, m]);
      }
    }
    function ball(p, r, mat) {
      let last;
      for (let k = 0; k <= 6; k++) {
        const a = (k * PI) / 6;
        const row = Array.from({ length: 10 }, (_, i) => [
          sin(a) * cos((i * PI) / 5),
          sin(a) * sin((i * PI) / 5),
          cos(a),
        ]);
        if (last)
          for (let i = 0; i < 10; i++) {
            const j = (i + 1) % 10,
              normals = [last[i], last[j], row[j], row[i]];
            face(
              normals.map((n) => n.map((v, q) => v * r + p[q])),
              mat,
              normals,
            );
          }
        last = row;
      }
    }
    return { triangles, face, box, rod, ball };
  }
  function build(slug, t) {
    const g = mesh();
    if (!shopObject(slug, g, t)) pluginObject(slug, g, t);
    return g.triangles;
  }
  function camera(yaw, pitch) {
    const c = cos(yaw),
      s = sin(yaw),
      u = cos(pitch),
      v = sin(pitch);
    return ([x, y, z]) => {
      const depth = s * x - y * c;
      return [x * c + y * s, depth * v - z * u, depth * u + z * v];
    };
  }
  const home = { yaw: 0.62, pitch: 0.45 };
  function bounds(triangles, project) {
    let l = Infinity,
      r = -Infinity,
      b = -Infinity,
      t = Infinity;
    for (const face of triangles)
      for (let i = 0; i < 3; i++) {
        const [x, y] = project(face[i]);
        l = min(l, x);
        r = max(r, x);
        b = max(b, y);
        t = min(t, y);
      }
    return { x: (l + r) / 2, y: (b + t) / 2, width: r - l, height: b - t };
  }
  // A broad overhead softbox, a narrower strip at camera right and a cool rim.
  function light(n, mat) {
    const sign = n[2] < 0 ? -1 : 1,
      x = n[0] * sign,
      y = n[1] * sign,
      z = n[2] * sign;
    const m = mat[3];
    if (!m) return 1;
    const key = max(0, -x * 0.5 - y * 0.72 + z * 0.48);
    const refl = 2 * z;
    const band = Math.abs(refl * (x * 0.78 - y * 0.62) - 0.67);
    const strip = Math.abs(refl * (x * 0.95 + y * 0.31) + 0.79);
    const sky = max(0, 0.6 - y * 0.65);
    const spec = 0.57 * max(0, 1 - band * 4.4) + 0.72 * max(0, 1 - strip * 8);
    return 0.31 + 0.55 * key + 0.35 * sky + m * (spec + 0.65 * Math.pow(1 - z, 3) - 0.16);
  }

  // Z buffer with interpolated illumination. Flat plates and curved stock use
  // the same depth test, including when seen end-on through a hollow section.
  function raster(triangles, project, width, height, box, fast) {
    const scale = 0.88 * min(width / box.width, height / box.height);
    const offsetX = width / 2 - box.x * scale,
      offsetY = height / 2 - box.y * scale;
    const depth = new Float32Array(width * height).fill(-1e8);
    const pixels = new ImageData(width, height);
    const data = pixels.data;
    const at = (p) => {
      const [x, y, z] = project(p);
      return [x * scale + offsetX, y * scale + offsetY, z * scale];
    };
    for (const [p, q, r, mat, n, m, l] of triangles) {
      const [a, b, c] = at(p),
        [d, e, f] = at(q),
        [g, h, i] = at(r);
      const x0 = max(0, Math.ceil(min(a, d, g))),
        x1 = min(width - 1, Math.floor(max(a, d, g)));
      const y0 = max(0, Math.ceil(min(b, e, h))),
        y1 = min(height - 1, Math.floor(max(b, e, h)));
      const area = (d - a) * (h - b) - (g - a) * (e - b);
      if (Math.abs(area) < 0.0001 || x0 > x1 || y0 > y1) continue;
      const uX = (h - b) / area,
        uY = (a - g) / area,
        vX = (b - e) / area,
        vY = (d - a) / area;
      const A = light(project(n), mat),
        B = n === m ? 0 : light(project(m), mat) - A,
        C = n === l ? 0 : light(project(l), mat) - A;
      // Scan only the strip between the two edges of each triangle. A long
      // diagonal cut can occupy a few hundred pixels in a million-pixel box.
      const ab = (d - a) / (e - b),
        bc = (g - d) / (h - e),
        ca = (a - g) / (b - h);
      for (let y = y0; y <= y1; y++) {
        let left = x1,
          right = x0;
        if (b !== e && (y - b) * (y - e) <= 0) {
          const x = a + (y - b) * ab;
          left = min(left, x);
          right = max(right, x);
        }
        if (e !== h && (y - e) * (y - h) <= 0) {
          const x = d + (y - e) * bc;
          left = min(left, x);
          right = max(right, x);
        }
        if (h !== b && (y - h) * (y - b) <= 0) {
          const x = g + (y - h) * ca;
          left = min(left, x);
          right = max(right, x);
        }
        const start = max(x0, Math.floor(left)),
          end = min(x1, Math.ceil(right));
        let u = (start - a) * uX + (y - b) * uY,
          v = (start - a) * vX + (y - b) * vY;
        for (let x = start; x <= end; x++, u += uX, v += vX) {
          if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
          const k = y * width + x,
            z = c + (f - c) * u + (i - c) * v;
          if (z < depth[k]) continue;
          depth[k] = z;
          const s = A + B * u + C * v;
          data[k * 4] = mat[0] * s;
          data[k * 4 + 1] = mat[1] * s;
          data[k * 4 + 2] = mat[2] * s;
          data[k * 4 + 3] = mat === materials.cement ? 254 : 255;
        }
      }
    }
    // Nearby surfaces shade a recess. Highlight a fine edge at depth breaks.
    const rings = fast ? 5 : 18;
    const offsets = [],
      radius = [];
    for (let i = 0; i < rings; i++) {
      const r = 1 + Math.min(width, height) * 0.075 * ((i + 0.5) / rings) ** 2;
      offsets.push(Math.round(sin(i * 2.4) * r) * width + Math.round(cos(i * 2.4) * r));
      radius.push(r);
    }
    for (let j = 0; j < depth.length; j++) {
      const z = depth[j];
      if (z < -1e7) continue;
      const k = j * 4;
      let occlusion = 0;
      for (let i = 0; i < rings; i++) {
        const dz = depth[j + offsets[i]] - z,
          r = radius[i];
        if (dz > r * 0.53 && dz < height * 0.18) occlusion += min(1, dz / r - 0.53) * (1 - dz / (height * 0.18));
      }
      const highlight = z - depth[j - width] > 2.3 || z - depth[j - 1] > 2.3;
      const x = j % width,
        y = (j - x) / width;
      const tone = (1.28 - (0.28 * x) / width - (0.14 * y) / height) * (1 - min(0.74, (occlusion * 2.5) / rings));
      const grit = (((Math.imul(j ^ (j >>> 9), 0x45d9f3b) >>> 16) & 255) / 255 - 0.5) * (data[k + 3] === 254 ? 43 : 9);
      const edge = (highlight ? 97 : 0) + grit;
      for (let i = 0; i < 3; i++) data[k + i] = data[k + i] * tone + edge;
      data[k + 3] = 255;
    }
    return pixels;
  }
  function paint(canvas, slug, t, view = home, fast = false) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min((fast ? 436 : 1130) / rect.width, fast ? 1 : Math.max(1.75, devicePixelRatio));
    const w = Math.round(rect.width * dpr),
      h = Math.round(rect.height * dpr);
    const project = camera(view.yaw, view.pitch);
    const geometry = build(slug, t);
    const box = bounds(geometry, project);
    // Keep the frame steady while a mast extends or a joint closes.
    if (slug === "cfrp-masts" || slug === "taper-lock-node") {
      const frame = bounds(build(slug, slug === "cfrp-masts" ? 1 : 0), project);
      box.height = frame.height;
      box.y = frame.y;
      box.width = max(box.width, frame.width);
    }
    if (!Number.isFinite(box.width)) return;
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").putImageData(raster(geometry, project, w, h, box, fast), 0, 0);
  }
  return { paint, home };
})();
