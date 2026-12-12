/* Each stop connects a surface of the illustration to an existing project calculator.
   The building is a guide to separate experiments, not one proposed construction. */
const renderExplorer = (() => {
  const stops = [
    {
      id: "frame",
      part: "Steel beams",
      slug: "kerf-box-beam",
      key: "totalMeters",
      input: "Beam length to ship",
      result: "Truckloads needed",
      technical:
        "A truck carries 240 flat blanks or 38 hollow sections. Both are six metres long. The model rounds up to whole sections and full truckloads.",
    },
    {
      id: "roof",
      part: "Roof",
      slug: "funi-frame",
      key: "coolantC",
      input: "Returning water temperature",
      result: "Building power ÷ server power",
      technical:
        "The roof radiates heat to the sky. Server return water drives an adsorption chiller. PUE compares total facility power with server power.",
    },
    {
      id: "air",
      part: "Air ducts",
      slug: "venturi-collars",
      key: "ductU",
      input: "Air speed in the duct",
      result: "Estimated power generated",
      technical:
        "A Venturi throat accelerates duct flow past oscillating reeds. The model compares harvested power with the sensor’s demand.",
    },
    {
      id: "floor",
      part: "Floor panels",
      slug: "funi-floors",
      key: "spanM",
      input: "Distance between supports",
      result: "Estimated outward push",
      technical:
        "Heat-activated steel ties resist arch thrust. This model assumes uniform loading. A separate uneven load case exceeds the column collar limit.",
    },
    {
      id: "concrete",
      part: "Precast base",
      slug: "rapid-geobinder",
      key: "yardTemp",
      input: "Air temperature",
      result: "Estimated time in the mould",
      technical:
        "The model estimates time to 20 MPa for a slag and clay binder. Ambient temperature changes the rate of strength gain.",
    },
    {
      id: "servers",
      part: "Server racks",
      slug: "optifab",
      key: "itMw",
      input: "Power used by servers",
      result: "Estimated backup cooling",
      technical:
        "The campus model estimates how long a 2,500 kWh thermal store can absorb server heat during an outage. This estimate omits fixed heat loads.",
    },
    {
      id: "joint",
      part: "Column joints",
      slug: "taper-lock-node",
      key: "nodeCount",
      input: "Number of joints",
      result: "Estimated crane time saved",
      technical:
        "A tapered splice aligns the column before a wedge engages. Estimates use the reported change in crane time from 38 to 5.5 minutes per joint.",
    },
  ];
  const two = (i) => String(i + 1).padStart(2, "0");
  let selected = 0,
    model,
    pins,
    svg,
    animation,
    moving,
    drag,
    pending,
    over = "";
  const input = $("#testValue");
  const svgNS = "http://www.w3.org/2000/svg";
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function readout() {
    const stop = stops[selected],
      project = getProject(stop.slug);
    const value = state.calcValues[stop.slug][stop.key];
    const field = project.calcConfig.inputs.find((i) => i.key === stop.key);
    input.value = value;
    setRangeFill(input);
    const unit = stop.key === "nodeCount" ? "" : " " + field.unit;
    $("#currentValue").textContent = value.toLocaleString("en-CA", { maximumFractionDigits: 3 }) + unit;
    input.setAttribute("aria-valuetext", value + unit);
    const result = evaluateSubpageCalculator(project);
    $("#testResult").textContent = result.explorerValue;
    // Freight, time savings and batch time are separate from strength checks.
    const blocked =
      ["roof", "floor", "air", "servers"].includes(stop.id) && verdictTone(result.statusBadge.cls) === "fail";
    const warning = $("#testWarning");
    warning.hidden = !blocked;
    warning.textContent = blocked
      ? "The model flags a limit at these settings. Open the project to see which check failed."
      : "";
    $("#resultLabel").textContent = stop.result;
  }
  function present() {
    const stop = stops[selected],
      project = getProject(stop.slug);
    const field = project.calcConfig.inputs.find((i) => i.key === stop.key);
    const plain = state.lens === "builder";
    $(".part-no").textContent = two(selected);
    $(".part-name").textContent = stop.part;
    $("#introText").textContent = plain
      ? "Pick a part of this data centre to explore ASKA Physical’s research. Change a value to see what the model predicts."
      : "Inspect a data centre cutaway. Select a system to vary a model input, then open its calculations and evidence.";
    $("#studyTitle").textContent = project.shortName;
    $("#studySummary").textContent = plain ? guideFor(project)?.summary || project.builderSummary : stop.technical;
    $("#studyLink").href = "#/" + project.slug;
    $("#testLabel").textContent = plain ? stop.input : field.label.replace(/\s*\([^)]+\)$/, "");
    Object.assign(input, { min: field.min, max: field.max, step: field.step });
    readout();
    pins.forEach((pin, i) => pin.setAttribute("aria-pressed", String(selected === i)));
    model.highlight(stop.id, over);
  }
  function select(index) {
    selected = (index + stops.length) % stops.length;
    preview("");
    present();
  }
  function preview(id) {
    if (over === id) return;
    over = id;
    pins.forEach((pin, i) => pin.classList.toggle("preview", stops[i].id === id));
    model.highlight(stops[selected].id, id);
  }
  // Place callouts in the margins at the home angle. For free orbit and small
  // screens the numbered controls follow the projected parts instead.
  function position(points, w, h) {
    const v = model.view;
    const full = w >= 670 && Math.cos(v.yaw - model.home.yaw) > 0.972 && v.zoom <= 1.08 && v.tilt < 0.61;
    const positions = [
      [0.015, 0.135],
      [0.7, 0.07],
      [0.985, 0.215],
      [0.985, 0.77],
      [0.91, 0.95],
      [0.16, 0.91],
      [0.015, 0.755],
    ];
    const used = [];
    $(".pins").classList.toggle("compact", !full);
    pins.forEach((pin, i) => {
      const [x, y] = points[stops[i].id];
      const [rx, ry] = positions[i];
      let px = full ? rx * w + (rx < 0.5 ? 16 : -16) : clamp(x, 22, w - 22);
      let py = full ? ry * h : clamp(y, 22, h - 22);
      if (!full) {
        // Keep every button reachable even when two anchors project together.
        const free = (a, b) => used.every(([u, v]) => Math.hypot(a - u, b - v) > 44);
        for (let j = 0; j < 60 && !free(px, py); j++) {
          const r = 45 * (1 + Math.floor(j / 10));
          px = clamp(x + Math.cos(j * 2.4) * r, 22, w - 22);
          py = clamp(y + Math.sin(j * 2.4) * r, 22, h - 22);
        }
        used.push([px, py]);
      }
      pin.style.left = px + "px";
      pin.style.top = py + "px";
      const target = svg.children[i];
      target.classList.toggle("current", i === selected);
      const bend = px + Math.sign(x - px) * Math.min(full ? 116 : 10, Math.abs(x - px) * 0.56);
      target.firstChild.setAttribute("d", `M ${px} ${py} H ${bend} L ${x} ${y}`);
      target.lastChild.setAttribute("cx", x);
      target.lastChild.setAttribute("cy", y);
    });
  }
  function controls() {
    $("#splitView").setAttribute("aria-pressed", String(moving.spread === 1));
    $("#zoomOut").disabled = moving.zoom <= 0.7;
    $("#zoomIn").disabled = moving.zoom >= 1.7;
  }
  function changeView(props) {
    cancelAnimationFrame(animation);
    Object.assign(moving, props);
    controls();
    const start = { ...model.view },
      begin = performance.now();
    const duration = prefersReducedMotion() ? 0 : 520;
    function frame(time) {
      const t = duration ? 1 - Math.pow(1 - clamp((time - begin) / duration, 0, 1), 3) : 1;
      for (const key in moving) model.view[key] = start[key] + (moving[key] - start[key]) * t;
      model.draw();
      if (t < 1) animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  }
  function init() {
    const canvas = $("#building");
    // A missing project script should leave the rest of the library usable.
    if (
      !canvas.getContext("2d") ||
      typeof createStructure !== "function" ||
      stops.some(
        (stop) =>
          !state.projects.find((p) => p.slug === stop.slug)?.calcConfig?.inputs.some((i) => i.key === stop.key),
      )
    ) {
      $(".explorer").classList.add("unavailable");
      $("#introText").textContent = "The building could not load. Browse ASKA Physical’s projects below.";
      return;
    }
    svg = $(".pointers");
    pins = stops.map((stop, i) => {
      const pin = document.createElement("button");
      pin.className = "pin" + ([1, 2, 3, 4].includes(i) ? " right" : "");
      pin.type = "button";
      pin.setAttribute("aria-label", stop.part + ", " + getProject(stop.slug).shortName);
      pin.innerHTML = `<b>${two(i)}</b><span>${esc(stop.part)}</span>`;
      pin.onclick = () => select(i);
      pin.onpointerenter = () => preview(stop.id);
      pin.onpointerleave = () => preview("");
      pin.onfocus = () => preview(stop.id);
      pin.onblur = () => preview("");
      $(".pins").append(pin);
      const group = document.createElementNS(svgNS, "g");
      const dot = document.createElementNS(svgNS, "circle");
      dot.setAttribute("r", "3.7");
      group.append(document.createElementNS(svgNS, "path"), dot);
      svg.append(group);
      return pin;
    });
    model = createStructure(canvas, position);
    moving = { ...model.home };
    $("#prevPart").onclick = () => select(selected - 1);
    $("#nextPart").onclick = () => select(selected + 1);
    input.oninput = () => {
      const stop = stops[selected];
      updateCalcInput(stop.slug, stop.key, input.value, "explorer");
      readout();
    };
    $("#splitView").onclick = () => changeView({ spread: 1 - moving.spread });
    $("#turnModel").onclick = () => changeView({ yaw: moving.yaw + Math.PI / 2 });
    $("#resetView").onclick = () => changeView(model.home);
    $("#zoomIn").onclick = () => changeView({ zoom: Math.min(1.7, moving.zoom + 0.2) });
    $("#zoomOut").onclick = () => changeView({ zoom: Math.max(0.7, moving.zoom - 0.2) });
    function hit(e) {
      const rect = canvas.getBoundingClientRect();
      return model.pick(e.clientX - rect.left, e.clientY - rect.top);
    }
    canvas.onpointerdown = (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      cancelAnimationFrame(animation);
      moving.yaw = model.view.yaw;
      moving.tilt = model.view.tilt;
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: model.view.yaw, tilt: model.view.tilt };
      canvas.style.cursor = "grabbing";
      preview("");
    };
    canvas.onpointermove = (e) => {
      if (drag) {
        if (e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (!drag.started && Math.hypot(dx, dy) < 5) return;
        drag.started = true;
        model.view.yaw = drag.yaw - dx * 0.009;
        model.view.tilt = clamp(drag.tilt + dy * 0.005, 0.13, 0.95);
        moving.yaw = model.view.yaw;
        moving.tilt = model.view.tilt;
        if (!pending)
          pending = requestAnimationFrame(() => {
            pending = null;
            model.draw();
          });
      } else if (e.pointerType === "mouse") {
        const id = hit(e);
        canvas.style.cursor = id ? "pointer" : "grab";
        preview(id);
      }
    };
    canvas.onpointerleave = () => preview("");
    canvas.onpointerup = canvas.onpointercancel = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.type === "pointerup" && !drag.started) {
        const id = hit(e);
        const index = stops.findIndex((stop) => stop.id === id);
        if (index >= 0) select(index);
      }
      drag = null;
      canvas.style.cursor = "grab";
      if (model.view.spread !== moving.spread || model.view.zoom !== moving.zoom) changeView({});
    };
    new ResizeObserver(() => model.draw()).observe(canvas);
    if (!prefersReducedMotion()) {
      model.view.spread = 0.85;
      changeView({});
    }
  }
  return () => {
    if (!model) init();
    if (!model) return;
    present();
    model.draw();
  };
})();
