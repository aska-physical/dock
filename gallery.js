// A single control drives each illustration in the library, its project page,
// and the existing sectional diagram. Calculator inputs remain independent.
const Gallery = (() => {
  const views = new Map(),
    noteValues = new Map();
  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8 19 12 7 19.2Z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
  const resetIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5v6h6M5 10a7.6 7.6 0 1 1 .8 6"/></svg>';
  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
  const index = (p) => String(state.projects.indexOf(p) + 1).padStart(2, "0");
  const hint = (p) => SHOP_HINTS[p.slug] || OBJECT_HINTS[p.slug];
  const view = (p) => views.get(p.slug) || Studio.home;
  const phase = (p) =>
    p.researchNote
      ? (noteValues.get(p.slug) ?? 0.38)
      : (state.sliderValues[p.slug] - p.sliderMin) / (p.sliderMax - p.sliderMin);
  const value = (p) => {
    if (p.researchNote) {
      const note = NOTE_CONTROLS[p.slug];
      return note.format ? note.format(phase(p)) : note.start + " → " + note.end;
    }
    const v = state.sliderValues[p.slug];
    if (p.slug === "graph-fab") return v + "% open";
    if (p.slug === "pooled-cut-nest") return v === 1 ? "1 job" : v + " jobs";
    if (state.lens === "builder" && p.sliderUnit.startsWith("%")) return v + "%";
    return formatSliderValue(p, v);
  };
  function angleControl(p) {
    return `<canvas class="object" role="img" tabindex="0"
      aria-label="${esc(p.shortName)}. Drag or use the arrow keys to rotate the illustration. Press Home to restore the view."
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"></canvas>`;
  }
  function illustration(p, detail) {
    const slug = esc(p.slug),
      note = p.researchNote && NOTE_CONTROLS[p.slug];
    if (!note && !hint(p)) return "";
    const label = note ? note.label : hint(p)[0];
    const id = detail ? "study-control" : "study-" + slug;
    const name = esc(p.shortName);
    return `<figure aria-label="${name} illustration" class="specimen ink${note ? " engraving" : ""}" data-piece="${slug}">
      <div class="artwork">
        ${note ? '<canvas aria-hidden="true" class="object"></canvas>' : angleControl(p)}
        ${
          detail
            ? `<div class="view-caption">${note ? "Illustration" : "Drag to rotate"}</div>
          ${!note ? `<button type="button" class="turn-object" aria-label="Rotate illustration 90 degrees" title="Rotate 90 degrees"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7a10 5 0 1 0 6 0M6 4l4 3-4 3M12 3v18"/></svg></button>` : ""}
          <button type="button" class="reset-object" aria-label="Reset illustration" title="Reset illustration">${resetIcon}</button>`
            : `<div class="figure-no">${index(p)}<span></span>${esc(p.topic || p.sector)}</div>
            <a href="#/${slug}" aria-label="Open ${name}" class="enlarge">${arrow}</a>`
        }
      </div>
      <div class="playback">
        <button type="button" title="Play" class="play" aria-label="Play ${name} illustration">${playIcon}</button>
        <div class="scrub">
          <div><label for="${id}">${esc(label)}</label><output aria-live="off" for="${id}">${esc(value(p))}</output></div>
          <input id="${id}" type="range" class="range" min="${note ? 0 : p.sliderMin}" max="${note ? 100 : p.sliderMax}" step="${note ? 1 : sliderStep(p)}" value="${note ? Math.round(phase(p) * 100) : state.sliderValues[p.slug]}" aria-label="${name}, ${esc(label)}">
        </div>
      </div>
      ${detail ? `<figcaption>${esc(note ? note.caption : hint(p)[1])}</figcaption>` : ""}
    </figure>`;
  }
  function card(p) {
    const slug = esc(p.slug);
    return `<article class="proj${p.researchNote ? " research-note" : ""}${p.fallback ? " listing" : ""}" id="proj-${slug}">
      ${p.fallback ? "" : illustration(p, false)}
      <div class="entry-meta">${proofHTML(p)}</div>
      <h3><a href="#/${slug}">${esc(p.shortName)} ${arrow}</a></h3>
      <p>${esc(p.fallback ? description(p) : p.researchNote && state.lens === "engineer" ? description(p) : subtitle(p))}</p>
    </article>`;
  }
  function pagination(p) {
    const group = state.projects.filter((item) => !!item.researchNote === !!p.researchNote && !item.fallback);
    const n = group.length,
      i = group.indexOf(p);
    if (i < 0 || n < 2) return "";
    const prev = group[(i + n - 1) % n],
      next = group[(i + 1) % n];
    return `<div class="folio">
      <a href="#/${esc(prev.slug)}" aria-label="Previous, ${esc(prev.shortName)}" title="${esc(prev.shortName)}">${ICONS.back}</a>
      <span>${String(i + 1).padStart(2, "0")} / ${n}</span>
      <a href="#/${esc(next.slug)}" aria-label="Next, ${esc(next.shortName)}" title="${esc(next.shortName)}">${ICONS.back}</a>
    </div>`;
  }
  const pending = new Map(),
    visible = new Set();
  let playing, frame, drawFrame;
  function refreshAngles(p, fast = false) {
    for (const el of visible) if (el.dataset.piece === p.slug) queueDraw(el, fast);
  }
  function paint(el, fast) {
    const p = getProject(el.dataset.piece),
      canvas = $(".object", el);
    if (!p.researchNote) {
      Studio.paint(canvas, p.slug, phase(p), view(p), fast);
    } else {
      const { width: w, height: h } = canvas.getBoundingClientRect();
      if (!w || !h) return;
      const dpr = fast ? 1 : 2;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);
      drawNote(ctx, p.slug, w, h, phase(p));
    }
  }
  function queueDraw(el, fast = false) {
    if (!visible.has(el)) return;
    pending.set(el, fast);
    if (!drawFrame) drawFrame = requestAnimationFrame(flush);
  }
  // Size one new drawing per frame to avoid blocking the page on first scroll.
  function flush() {
    drawFrame = null;
    const [el, fast] = pending.entries().next().value || [];
    if (!el) return;
    pending.delete(el);
    if (visible.has(el)) paint(el, fast);
    if (pending.size) drawFrame = requestAnimationFrame(flush);
  }
  function stop() {
    if (!playing) return;
    cancelAnimationFrame(frame);
    const el = playing;
    playing = null;
    const btn = $(".play", el);
    btn.innerHTML = playIcon;
    btn.title = "Play";
    btn.setAttribute("aria-label", "Play " + getProject(el.dataset.piece).shortName + " illustration");
    queueDraw(el);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target: el, isIntersecting } of entries) {
        if (isIntersecting && el.isConnected) {
          visible.add(el);
          queueDraw(el);
        } else {
          visible.delete(el);
          if (playing === el) stop();
          pending.delete(el);
        }
      }
    },
    { rootMargin: "80px" },
  );
  const sizes = new ResizeObserver((entries) => {
    for (const { target } of entries) queueDraw(target);
  });
  function change(el, p, amount) {
    if (p.researchNote) {
      noteValues.set(p.slug, amount);
      update(p);
    } else {
      updateProjectSlider(p.slug, snapToSlider(p, p.sliderMin + amount * (p.sliderMax - p.sliderMin)));
    }
  }
  function describeSlider(slider, p) {
    slider.setAttribute(
      "aria-valuetext",
      p.researchNote && !NOTE_CONTROLS[p.slug].format ? slider.value + "%, " + value(p) : value(p),
    );
  }
  function update(p) {
    const workbench = $("#work-object");
    if (workbench && state.currentRouteSlug === p.slug) {
      queueDraw(workbench, true);
      settle(workbench);
    }
    const el = $(
      `[data-piece="${CSS.escape(p.slug)}"]`,
      state.currentRouteSlug ? $("#projectSubpageView") : $("#dockIndexView"),
    );
    if (!el) return;
    const slider = $("input", el);
    if (!slider) return;
    slider.value = p.researchNote ? Math.round(phase(p) * 100) : state.sliderValues[p.slug];
    setRangeFill(slider);
    $("output", el).textContent = value(p);
    describeSlider(slider, p);
    queueDraw(el, true);
    settle(el);
  }
  function settle(el) {
    clearTimeout(el.sharpTimer);
    el.sharpTimer = setTimeout(() => {
      if (playing !== el) queueDraw(el);
    }, 130);
  }
  function toggle(el, p) {
    const wasPlaying = el === playing,
      btn = $(".play", el);
    stop();
    if (wasPlaying) {
      el.paused = true;
      return;
    }
    playing = el;
    btn.title = "Pause";
    btn.setAttribute("aria-label", "Pause " + p.shortName + " illustration");
    btn.innerHTML = pauseIcon;
    const initial = el.paused && phase(p) < 0.999 ? phase(p) : 0;
    el.paused = false;
    const start = performance.now();
    const duration = Math.max(450, 4400 * (1 - initial));
    function tick(now) {
      if (playing !== el) return;
      const t = Math.min(1, (now - start) / duration);
      const next = initial + (1 - initial) * t;
      if (
        p.researchNote ||
        snapToSlider(p, p.sliderMin + next * (p.sliderMax - p.sliderMin)) !== state.sliderValues[p.slug]
      )
        change(el, p, next);
      if (t < 1) frame = requestAnimationFrame(tick);
      else stop();
    }
    frame = requestAnimationFrame(tick);
  }
  function attach(el) {
    const p = getProject(el.dataset.piece),
      canvas = $("canvas", el),
      input = $("input", el);
    if (input) {
      describeSlider(input, p);
      $(".play", el).onclick = () => toggle(el, p);
      input.oninput = () => {
        stop();
        el.paused = true;
        change(el, p, (input.valueAsNumber - Number(input.min)) / (input.max - input.min));
      };
      setRangeFill(input);
    }
    const reset = $(".reset-object", el);
    if (reset)
      reset.onclick = () => {
        stop();
        el.paused = false;
        views.delete(p.slug);
        change(el, p, p.researchNote ? 0.38 : (p.sliderDefault - p.sliderMin) / (p.sliderMax - p.sliderMin));
      };
    if (el.closest(".proj") && p.researchNote) canvas.onclick = () => openSubpage(p.slug);
    let drag;
    if (!p.researchNote) {
      function rotate(horizontal, vertical) {
        stop();
        const { yaw, pitch } = view(p);
        if (!horizontal && !vertical) views.delete(p.slug);
        else views.set(p.slug, { yaw: yaw + horizontal, pitch: Math.max(-1.3, Math.min(1.4, pitch + vertical)) });
        refreshAngles(p);
      }
      const turn = $(".turn-object", el);
      if (turn) turn.onclick = () => rotate(Math.PI / 2, 0);
      canvas.onkeydown = (e) => {
        const rotations = {
          ArrowLeft: [-0.35, 0],
          ArrowRight: [0.35, 0],
          ArrowUp: [0, 0.2],
          ArrowDown: [0, -0.2],
          Home: [0, 0],
        };
        if (!Object.hasOwn(rotations, e.key)) return;
        e.preventDefault();
        rotate(...rotations[e.key]);
      };
      canvas.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        stop();
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ...view(p) };
        canvas.setPointerCapture(e.pointerId);
      };
      canvas.onpointermove = (e) => {
        if (drag?.id !== e.pointerId) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
        drag.moved = true;
        views.set(p.slug, {
          yaw: drag.yaw + (e.clientX - drag.x) * 0.011,
          pitch: Math.max(-1.3, Math.min(1.4, drag.pitch + (e.clientY - drag.y) * 0.008)),
        });
        refreshAngles(p, true);
      };
      canvas.onpointerup = (e) => {
        if (e.pointerId === drag?.id && !drag.moved && el.closest(".proj")) openSubpage(p.slug);
      };
      canvas.onlostpointercapture = () => {
        drag = null;
        refreshAngles(p);
      };
    }
    sizes.observe(el);
    observer.observe(el);
  }
  function changeDiagram(button) {
    const diagram = button.dataset.value === "diagram";
    $$(".representation button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    $("#work-object").hidden = diagram;
    $(".wb-stage .canvas-frame").hidden = !diagram;
    const instructions = $(".wb-stage .howto");
    if (instructions) instructions.hidden = !diagram;
    redrawVisibleCanvases();
  }
  function mount(root) {
    stop();
    sizes.disconnect();
    observer.disconnect();
    visible.clear();
    pending.clear();
    $$(".specimen", root).forEach(attach);
    $$(".representation button", root).forEach((b) => (b.onclick = () => changeDiagram(b)));
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  return { card, illustration, pagination, mount, update, stop, angleControl, hint, value };
})();
