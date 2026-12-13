import { icon } from "../components/icons.js";
import { wasteArt, stageArt } from "../components/art.js";
import { closeModal, openModal } from "../components/modal.js";
import { toast } from "../components/toast.js";
import { CATEGORIES } from "../data/categories.js";
import { SPIRAL_STAGES, SPIRAL_HUB } from "../data/spiral.js";
import { calculate } from "../sim.js";
import { getState, markSpiralVisited, subscribe } from "../store.js";
import { $, clamp, fmtNum, onVisible, prefersReducedMotion } from "../utils.js";

const ART_KEY = {
  organic: "leaves",
  plastic: "bottle",
  paper: "carton",
  glass: "jar",
  metal: "can",
  residual: "ewaste",
};

export function render(root) {
  root.innerHTML = `
    <section class="hero" id="top">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">PASARPAVE × PAVELAB · ENVIRONMENTAL TECHNOLOGY</span>
          <h1 class="display-xl"><span class="line">WHAT IF WASTE</span><span class="line">BECAME A</span><span class="line"><em>RESOURCE?</em></span></h1>
          <p class="lede">Discover how traditional market waste can be transformed through better management, recycling, and innovative materials.</p>
          <div class="hero-actions">
            <a class="btn btn-primary btn-lg" href="#/pavelab">Enter PaveLab ${icon("arrowRight", 17)}</a>
            <a class="btn btn-ghost btn-lg" href="#/discover">Explore PASARPAVE ${icon("compass", 17)}</a>
          </div>
          <div class="hero-meta">
            <span><i></i> 8 learning games</span>
            <span><i></i> Real on-device camera vision</span>
            <span><i></i> Interactive action spiral</span>
            <span><i></i> Simulation dashboard</span>
          </div>
        </div>
        <div class="hero-stage">
          <div class="transform-stage" id="transformStage" role="img" aria-label="Scroll-driven transformation from a traditional market full of waste into an organised recycling laboratory.">
            <img class="img-market" src="assets/img/hero-market.jpg" alt="Traditional market at dusk with unsorted organic waste, plastic packaging and cardboard." />
            <img class="img-lab" src="assets/img/hero-lab.jpg" alt="Modern recycling laboratory with sorted plastic flakes and paving block prototypes." />
            <div class="stage-shade"></div>
            <div class="scanline"></div>
            <div class="transform-hud">
              <span class="hud-pill"><i></i><span id="hudStatus">SCANNING MARKET WASTE</span></span>
              <span class="hud-pill">PAVELAB · 01</span>
            </div>
            <div class="stage-product">
              <img src="assets/img/pave-blocks.jpg" alt="Recycled-material paving block prototype." />
              <span>Output concept</span>
              <strong>PASARPAVE BLOCK</strong>
            </div>
            <div class="transform-caption">
              <div>
                <div class="tc-label" id="tcLabel">Input · traditional market</div>
                <div class="tc-title" id="tcTitle">Mixed waste, one pile.</div>
              </div>
              <div class="tc-value" id="tcValue">00% TRANSFORMED</div>
            </div>
          </div>
          <div class="hero-side-note">SEE · EXPERIENCE · BUILD</div>
        </div>
      </div>
      <div class="scroll-cue"><span>SCROLL</span><span class="line"></span></div>
    </section>

    <section class="stats-band" aria-label="Live demonstration statistics">
      <div class="wrap">
        <div class="stats-head">
          <div class="flex wrapflex">
            <span class="live-dot"><i></i> LIVE SIMULATION</span>
            <span class="small">Hypothetical values recalculated from your simulator settings — not measured real-world data.</span>
          </div>
          <a href="#/impact" class="chip link">Open impact dashboard ${icon("arrowUpRight", 12)}</a>
        </div>
        <div class="stats-grid" id="homeStats">
          <div class="stat-cell"><div class="stat-label">Total collected / 30 days</div><div class="stat-value"><span class="sv" data-stat="collected">0</span><em>t</em></div><div class="stat-sub">Simulated market influx</div></div>
          <div class="stat-cell"><div class="stat-label">Organic recovered</div><div class="stat-value"><span class="sv" data-stat="organic">0</span><em>t</em></div><div class="stat-sub">Compost pathway</div></div>
          <div class="stat-cell"><div class="stat-label">Plastic recovered</div><div class="stat-value"><span class="sv" data-stat="plastic">0</span><em>t</em></div><div class="stat-sub">Recycling / composite route</div></div>
          <div class="stat-cell"><div class="stat-label">Recyclables recovered</div><div class="stat-value"><span class="sv" data-stat="recyclables">0</span><em>t</em></div><div class="stat-sub">Paper, glass &amp; metal</div></div>
          <div class="stat-cell"><div class="stat-label">Materials processed</div><div class="stat-value"><span class="sv" data-stat="processed">0</span><em>t</em></div><div class="stat-sub">Within capacity</div></div>
          <div class="stat-cell"><div class="stat-label">Est. paving blocks</div><div class="stat-value"><span class="sv" data-stat="blocks">0</span><em>units</em></div><div class="stat-sub">Hypothetical yield</div></div>
        </div>
      </div>
    </section>

    <section class="section" id="categories">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow">Discover the problem</span>
            <h2 class="display">Every market waste<br />has a signal.</h2>
          </div>
          <p class="lede">Click a material to reveal its characteristics, environmental risks and recommended management route. Six streams, six different responsibilities.</p>
        </div>
        <div class="cat-grid" id="catGrid">
          ${CATEGORIES.map(
            (c, i) => `
            <button class="cat-card reveal" data-delay="${i % 3}" data-cat="${c.id}" type="button" data-tilt aria-haspopup="dialog">
              <span class="cat-glow"></span>
              <div>
                <div class="cat-orb" style="color:${c.color}">${icon(c.icon, 28)}</div>
                <h3>${c.name}</h3>
                <p>${c.summary}</p>
              </div>
              <span class="cat-foot"><span>${c.solution[0]} · ${c.solution[1] || "recovery"}</span><span class="arrow">${icon("arrowRight", 15)}</span></span>
            </button>`
          ).join("")}
        </div>
      </div>
    </section>

    <section class="section spiral-section" id="action-spiral">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow alt">Signature experience</span>
            <h2 class="display">The Action Spiral</h2>
            <p class="lede" style="margin-top:14px">The journey from waste to sustainable solutions. Eight connected stages orbit one goal — and this spiral is PAVELAB's guided learning progression.</p>
          </div>
          <div class="flex wrapflex" style="align-self:end;justify-content:flex-end">
            <span class="chip"><span class="dot"></span> 8 stages</span>
            <span class="chip">Scroll / drag / click</span>
            <span class="chip">Guided progression</span>
          </div>
        </div>
        <div class="spiral-panel">
          <div class="spiral-top">
            <div class="flex wrapflex">
              <span class="live-dot"><i></i> GUIDED JOURNEY</span>
              <span class="mono">FROM WASTE TO SUSTAINABLE SOLUTIONS</span>
            </div>
            <div class="spiral-progress" aria-label="Spiral completion progress">
              <span class="mono">PROGRESS</span>
              <div class="bar"><i id="spiralBar"></i></div>
              <b id="spiralPct">0%</b>
            </div>
          </div>
          <div class="spiral-body">
            <div class="spiral-canvas-wrap" id="spiralCanvasWrap">
              <canvas id="spiral-canvas" tabindex="0" role="application" aria-label="Interactive action spiral. Use arrow keys to move between stages, or click a node."></canvas>
              <div class="spiral-controls">
                <button class="icon-btn" id="spiralPrev" type="button" aria-label="Previous stage">${icon("chevronLeft", 16)}</button>
                <button class="icon-btn" id="spiralNext" type="button" aria-label="Next stage">${icon("chevronRight", 16)}</button>
                <button class="icon-btn" id="spiralReset" type="button" aria-label="Reset spiral exploration">${icon("restart", 15)}</button>
              </div>
              <div class="spiral-hint">Wheel to advance<br />Drag to rotate<br />Click a node</div>
              <div class="spiral-legend">
                ${SPIRAL_STAGES.map((s) => `<span class="chip">${s.num} ${s.title}</span>`).join("")}
              </div>
            </div>
            <aside class="spiral-stage-panel" id="spiralPanel" aria-live="polite"></aside>
          </div>
          <div class="spiral-mobile" id="spiralMobile"></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow">Continue exploring</span>
            <h2 class="display">Understand. Play.<br />Measure.</h2>
          </div>
          <p class="lede">Three connected ways into the PAVELAB universe: an endless visual exhibition, eight very different games, and a live simulation dashboard you control.</p>
        </div>
        <div class="feature-grid">
          <a class="feature-card reveal" href="#/discover">
            <div class="fc-bg"><img src="assets/img/hero-lab.jpg" alt="" /></div>
            <div class="fc-shade"></div>
            <span class="fc-tag eyebrow alt">Infinite Gallery</span>
            <h3>Explore the world of waste and innovation.</h3>
            <p>Drag through an endless visual exhibition. Filter, open exhibits, and jump straight into the matching game.</p>
            <span class="fc-link">Enter the gallery ${icon("arrowRight", 14)}</span>
          </a>
          <a class="feature-card reveal" data-delay="1" href="#/games">
            <div class="fc-bg"><img src="assets/img/shredded-plastic.jpg" alt="" /></div>
            <div class="fc-shade"></div>
            <span class="fc-tag eyebrow">Game Center</span>
            <h3>Play. Learn. Transform.</h3>
            <p>Eight distinct experiences — sorting arcade, camera vision, hand tracking, simulation, puzzles and branching stories.</p>
            <span class="fc-link">Open game center ${icon("arrowRight", 14)}</span>
          </a>
          <a class="feature-card reveal" data-delay="2" href="#/impact">
            <div class="fc-bg"><img src="assets/img/pave-blocks.jpg" alt="" /></div>
            <div class="fc-shade"></div>
            <span class="fc-tag eyebrow">Impact Dashboard</span>
            <h3>Manage the waste.<br />Measure the impact.</h3>
            <p>Change vendors, composition, sorting and capacity. Watch the charts and hypothetical block output respond — live.</p>
            <span class="fc-link">Measure the change ${icon("arrowRight", 14)}</span>
          </a>
        </div>
        <div class="notice mt-4">
          <span>${icon("shield", 18)}</span>
          <span><strong>Science-first by design.</strong> All counters, charts and prototypes on PAVELAB are simulation or demonstration data, clearly labelled. PASARPAVE is an educational research concept — not a certified product. Visual classification never replaces material testing.</span>
        </div>
      </div>
    </section>
  `;

  const cleanups = [];
  cleanups.push(mountHero(root));
  cleanups.push(mountCounters(root));
  mountCategories(root);
  cleanups.push(mountSpiral(root));

  return () => cleanups.forEach((fn) => typeof fn === "function" && fn());
}

function mountHero(root) {
  const stage = $("#transformStage", root);
  const status = $("#hudStatus", root);
  const tcLabel = $("#tcLabel", root);
  const tcTitle = $("#tcTitle", root);
  const tcValue = $("#tcValue", root);
  if (!stage) return () => {};
  if (prefersReducedMotion()) {
    stage.style.setProperty("--p", "0.55");
    return () => {};
  }
  let raf = 0;
  const update = () => {
    raf = 0;
    const hero = root.querySelector(".hero");
    const rect = hero.getBoundingClientRect();
    const span = Math.max(1, hero.offsetHeight * 0.72);
    const p = clamp(-rect.top / span, 0, 1);
    stage.style.setProperty("--p", p.toFixed(3));
    tcValue.textContent = `${String(Math.round(p * 100)).padStart(2, "0")}% TRANSFORMED`;
    if (p < 0.34) {
      status.textContent = "SCANNING MARKET WASTE";
      tcLabel.textContent = "Input · traditional market";
      tcTitle.textContent = "Mixed waste, one pile.";
    } else if (p < 0.72) {
      status.textContent = "CLASSIFYING MATERIAL STREAMS";
      tcLabel.textContent = "Process · separation & recovery";
      tcTitle.textContent = "Six streams, one system.";
    } else {
      status.textContent = "LABORATORY OUTPUT";
      tcLabel.textContent = "Output · material innovation";
      tcTitle.textContent = "A resource, engineered.";
    }
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    cancelAnimationFrame(raf);
  };
}

function computeHomeStats() {
  const r = calculate(getState().sim);
  return {
    collected: r.month.totalKg / 1000,
    organic: (r.month.processed.organic || 0) / 1000,
    plastic: (r.month.processed.plastic || 0) / 1000,
    recyclables: ((r.month.processed.paper || 0) + (r.month.processed.glassMetal || 0)) / 1000,
    processed: r.month.processedKg / 1000,
    blocks: r.month.blocks,
  };
}

function mountCounters(root) {
  const fields = {};
  root.querySelectorAll("[data-stat]").forEach((el) => {
    fields[el.dataset.stat] = el;
  });
  const current = {};
  const render = (animate) => {
    const vals = computeHomeStats();
    Object.entries(vals).forEach(([k, v]) => {
      const el = fields[k];
      if (!el) return;
      const decimals = k === "blocks" ? 0 : 2;
      if (animate) {
        const from = current[k] ?? 0;
        const start = performance.now();
        const dur = 650;
        const step = (now) => {
          const t = clamp((now - start) / dur, 0, 1);
          const val = from + (v - from) * (1 - Math.pow(1 - t, 3));
          el.textContent = fmtNum(val, decimals);
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = fmtNum(v, decimals);
        };
        requestAnimationFrame(step);
      } else {
        el.textContent = "0";
        setTimeout(() => {
          el.textContent = fmtNum(v, decimals);
        }, 200);
      }
      current[k] = v;
    });
  };
  render(true);

  const unsub = subscribe((state, type) => {
    if (type === "sim") render(true);
  });
  return unsub;
}

function mountCategories(root) {
  root.querySelectorAll(".cat-card").forEach((card) => {
    card.addEventListener("click", () => {
      const cat = CATEGORIES.find((c) => c.id === card.dataset.cat);
      if (!cat) return;
      openModal({
        label: cat.name,
        media: `<div style="height:100%;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%, ${cat.color}22, rgba(7,19,27,.9));padding:22px">
          <div style="width:170px;height:170px">${wasteArt(ART_KEY[cat.id] || "mixed")}</div>
        </div>`,
        html: `
          <span class="eyebrow" style="color:${cat.color}">Waste stream profile</span>
          <h3>${cat.name}</h3>
          <p>${cat.summary}</p>
          <div class="modal-meta">
            ${cat.examples.map((e) => `<span class="chip">${e}</span>`).join("")}
          </div>
          <dl class="detail-list">
            <div class="dl-row"><dt>Common sources</dt><dd>${cat.sources.join(" · ")}</dd></div>
            <div class="dl-row"><dt>Environmental concern</dt><dd>${cat.concerns}</dd></div>
            <div class="dl-row"><dt>Recovery potential</dt><dd>${cat.potential}</dd></div>
            <div class="dl-row"><dt>Recommended route</dt><dd>${cat.solution.join(" → ")}</dd></div>
          </dl>
          <div class="modal-actions">
            <a class="btn btn-primary" href="#/discover?mat=${cat.id}" data-close-modal>Explore this material ${icon("arrowRight", 15)}</a>
            <a class="btn btn-ghost" href="#/games?g=sorting">Practise sorting</a>
          </div>`
      });
    });
  });
}

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-close-modal]")) closeModal();
});

function mountSpiral(root) {
  const canvas = $("#spiral-canvas", root);
  const wrap = $("#spiralCanvasWrap", root);
  const panel = $("#spiralPanel", root);
  const mobile = $("#spiralMobile", root);
  const bar = $("#spiralBar", root);
  const pctEl = $("#spiralPct", root);
  if (!canvas || !panel) return () => {};

  const ctx = canvas.getContext("2d");
  const visited = new Set(getState().spiral.visited);
  let active = 0;
  let rotation = -0.35;
  let targetRotation = -0.35;
  let w = 0, h = 0, dpr = 1, scale = 1;
  let raf = 0;
  let running = true;
  let lastTime = 0;
  let hoverIndex = -1;
  let dragging = false;
  let dragMoved = 0;
  let startX = 0;
  let startRot = 0;
  let wheelAccum = 0;
  const nodePositions = [];
  const reduce = prefersReducedMotion();

  function layout() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    w = rect.width;
    h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(w / 760, h / 650, 1.15);
    if (scale < 0.55) scale = 0.55;
  }

  function nodeGeometry(i, rot) {
    const r = (58 + i * 31) * scale;
    const angle = -Math.PI / 2 + i * 0.96 + rot;
    const cx = w * 0.53;
    const cy = h * 0.51;
    return {
      x: cx + Math.cos(angle) * r * 1.02,
      y: cy + Math.sin(angle) * r * 0.63,
      r: (12.5 + i * 0.65) * scale,
      angle,
      depth: (Math.sin(angle) + 1) / 2,
    };
  }

  function handleClick(x, y) {
    let best = -1;
    let bestDist = Infinity;
    nodePositions.forEach((p, i) => {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < p.r + 16 * scale && d < bestDist) {
        best = i;
        bestDist = d;
      }
    });
    if (best >= 0) setActive(best, true);
  }

  function draw(now) {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    if (!w || !h) {
      layout();
      return;
    }
    const dt = lastTime ? Math.min(48, now - lastTime) : 16;
    lastTime = now;
    if (!dragging && !reduce) targetRotation += 0.000045 * dt;
    rotation += (targetRotation - rotation) * 0.08;
    if (reduce) rotation = targetRotation;

    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.53;
    const cy = h * 0.51;

    // ghost spirals
    for (const off of [-17, 17]) {
      ctx.beginPath();
      for (let t = 0; t <= 7.001; t += 0.05) {
        const r = (58 + t * 31 + off) * scale;
        const a = -Math.PI / 2 + t * 0.96 + rotation;
        const x = cx + Math.cos(a) * r * 1.02;
        const y = cy + Math.sin(a) * r * 0.63;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(154,173,168,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // main spiral path
    const grad = ctx.createLinearGradient(cx - 300 * scale, cy - 160 * scale, cx + 300 * scale, cy + 160 * scale);
    grad.addColorStop(0, "rgba(0,199,129,0.28)");
    grad.addColorStop(0.55, "rgba(32,201,210,0.5)");
    grad.addColorStop(1, "rgba(184,233,134,0.3)");
    ctx.beginPath();
    for (let t = 0; t <= 7.001; t += 0.02) {
      const r = (58 + t * 31) * scale;
      const a = -Math.PI / 2 + t * 0.96 + rotation;
      const x = cx + Math.cos(a) * r * 1.02;
      const y = cy + Math.sin(a) * r * 0.63;
      if (t === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.6 * scale;
    ctx.shadowColor = "rgba(0,199,129,0.45)";
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // traversed path
    if (active > 0) {
      ctx.beginPath();
      for (let t = 0; t <= active + 0.001; t += 0.02) {
        const r = (58 + t * 31) * scale;
        const a = -Math.PI / 2 + t * 0.96 + rotation;
        const x = cx + Math.cos(a) * r * 1.02;
        const y = cy + Math.sin(a) * r * 0.63;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(184,233,134,0.9)";
      ctx.lineWidth = 2.1 * scale;
      ctx.shadowColor = "rgba(184,233,134,0.7)";
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // hub
    const pulse = reduce ? 0 : Math.sin(now / 900) * 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, (46 + pulse * 0.3) * scale, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(6,20,26,0.94)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,199,129,0.55)";
    ctx.lineWidth = 1.2 * scale;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, (56 + pulse) * scale, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(0,199,129,0.18)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#B8E986";
    ctx.textAlign = "center";
    ctx.font = `${8.5 * scale}px "JetBrains Mono", monospace`;
    ctx.globalAlpha = 0.9;
    ["BUILD A", "CLEANER", "MARKET"].forEach((lineTxt, i) => {
      ctx.fillText(lineTxt, cx, cy - 8 * scale + i * 10 * scale);
    });
    ctx.globalAlpha = 1;

    // active connector
    const activePos = nodeGeometry(active, rotation);
    ctx.beginPath();
    ctx.setLineDash([4 * scale, 5 * scale]);
    ctx.moveTo(cx, cy);
    ctx.lineTo(activePos.x, activePos.y);
    ctx.strokeStyle = "rgba(32,201,210,0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    // nodes sorted by depth
    nodePositions.length = 0;
    const order = SPIRAL_STAGES.map((_, i) => i).sort(
      (a, b) => nodeGeometry(a, rotation).depth - nodeGeometry(b, rotation).depth
    );
    order.forEach((i) => {
      const geo = nodeGeometry(i, rotation);
      const isActive = i === active;
      const isHover = i === hoverIndex;
      const isDone = visited.has(i) || i < active;
      const alpha = isActive ? 1 : 0.45 + geo.depth * 0.4;
      const rad = geo.r * (isActive ? 1.42 : isHover ? 1.14 : 0.86 + geo.depth * 0.24);
      nodePositions[i] = { x: geo.x, y: geo.y, r: rad };

      if (isActive) {
        const halo = rad + (14 + pulse * 2) * scale;
        ctx.beginPath();
        ctx.arc(geo.x, geo.y, halo, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,199,129,0.07)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(geo.x, geo.y, halo, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(0,199,129,0.4)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(geo.x, geo.y, rad, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? "#00C781" : "rgba(8,24,31,0.92)";
      ctx.fill();
      ctx.strokeStyle = isActive ? "rgba(184,233,134,0.95)" : isDone ? "rgba(0,199,129,0.65)" : "rgba(154,173,168,0.4)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = isActive ? "#04140d" : isDone ? "#B8E986" : "#9AADA8";
      ctx.font = `600 ${Math.max(9, 9.5 * scale)}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(SPIRAL_STAGES[i].num, geo.x, geo.y + 0.5);

      // label
      const angle = geo.angle;
      const sideX = Math.cos(angle) >= 0 ? 1 : -1;
      const lx = geo.x + sideX * (rad + 10 * scale);
      const ly = geo.y + Math.sin(angle) * rad * 0.4;
      ctx.textAlign = sideX >= 0 ? "left" : "right";
      ctx.font = `${isActive ? 700 : 500} ${Math.max(9, 10 * scale)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = isActive ? "#F1F5F2" : "rgba(241,245,242,0.62)";
      ctx.fillText(SPIRAL_STAGES[i].title.toUpperCase(), lx, ly - 3 * scale);
      ctx.font = `400 ${Math.max(6.5, 7 * scale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = "rgba(154,173,168,0.55)";
      ctx.fillText(isDone ? "EXPLORED" : isActive ? "ACTIVE" : "STAGE", lx, ly + 8 * scale);
      ctx.globalAlpha = 1;
      ctx.textBaseline = "alphabetic";
    });
  }

  function renderPanel() {
    const stage = SPIRAL_STAGES[active];
    panel.innerHTML = `
      <div class="flex between wrapflex">
        <span class="stage-idx">Stage ${stage.num} / 08</span>
        <span class="chip"><span class="dot"></span>${visited.has(active) ? "Explored" : "Current"}</span>
      </div>
      <h3 class="stage-title">${stage.title.toUpperCase()}</h3>
      <div class="stage-art">${stageArt(active)}</div>
      <p class="stage-desc">${stage.detail}</p>
      <div class="stage-objective">
        <span>Learning objective</span>
        <p>${stage.objective}</p>
      </div>
      <ul class="stage-points">${stage.points.map((p) => `<li>${p}</li>`).join("")}</ul>
      <div class="stage-dots" role="tablist" aria-label="Spiral stages">
        ${SPIRAL_STAGES.map(
          (s, i) =>
            `<button type="button" role="tab" aria-selected="${i === active}" aria-label="Stage ${s.num} ${s.title}" class="${i === active ? "active" : ""}" data-dot="${i}"></button>`
        ).join("")}
      </div>
      <div class="stage-nav">
        <button class="btn btn-ghost btn-sm" type="button" id="stagePrev" ${active === 0 ? "disabled" : ""}>${icon("arrowLeft", 14)} Back</button>
        ${
          active === SPIRAL_STAGES.length - 1
            ? `<a class="btn btn-primary btn-sm" href="#/games">Put it into practice ${icon("arrowRight", 14)}</a>`
            : `<button class="btn btn-primary btn-sm" type="button" id="stageNext">Continue ${icon("arrowRight", 14)}</button>`
        }
      </div>`;
    panel.querySelector("#stagePrev")?.addEventListener("click", () => setActive(active - 1, true));
    panel.querySelector("#stageNext")?.addEventListener("click", () => setActive(active + 1, true));
    panel.querySelectorAll("[data-dot]").forEach((b) =>
      b.addEventListener("click", () => setActive(Number(b.dataset.dot), true))
    );
    renderMobile();
  }

  function renderMobile() {
    mobile.innerHTML = `
      <div style="display:grid;gap:0;position:relative">
        <div class="m-line"></div>
        ${SPIRAL_STAGES.map(
          (s, i) => `
          <button class="m-stage ${i === active ? "active" : ""} ${visited.has(i) ? "done" : ""}" type="button" data-mstage="${i}" style="background:none;border:0;text-align:left;grid-template-columns:52px 1fr;cursor:pointer">
            <span class="m-node">${s.num}</span>
            <span class="m-info">
              <h4 style="color:${i === active ? "var(--text)" : "inherit"}">${s.title}</h4>
              <p>${s.summary}</p>
            </span>
          </button>`
        ).join("")}
      </div>`;
    mobile.querySelectorAll("[data-mstage]").forEach((b) =>
      b.addEventListener("click", () => {
        setActive(Number(b.dataset.mstage), true);
        panel.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" });
      })
    );
  }

  function updateProgress() {
    const pct = Math.round((visited.size / SPIRAL_STAGES.length) * 100);
    bar.style.width = `${pct}%`;
    pctEl.textContent = `${pct}%`;
  }

  function setActive(i, mark = false) {
    active = clamp(i, 0, SPIRAL_STAGES.length - 1);
    if (mark) {
      visited.add(active);
      markSpiralVisited(active);
    }
    renderPanel();
    updateProgress();
  }

  // interactions
  const onPointerDown = (e) => {
    dragging = true;
    dragMoved = 0;
    startX = e.clientX;
    startRot = targetRotation;
    canvas.setPointerCapture?.(e.pointerId);
    canvas.classList.add("dragging");
  };
  const onPointerMove = (e) => {
    if (dragging) {
      const dx = e.clientX - startX;
      dragMoved += Math.abs(dx);
      targetRotation = startRot + dx * 0.007;
    } else {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      hoverIndex = -1;
      nodePositions.forEach((p, i) => {
        if (p && Math.hypot(p.x - x, p.y - y) < p.r + 14) hoverIndex = i;
      });
      canvas.style.cursor = hoverIndex >= 0 ? "pointer" : dragging ? "grabbing" : "grab";
    }
  };
  const onPointerUp = (e) => {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove("dragging");
    if (dragMoved < 7) {
      const rect = canvas.getBoundingClientRect();
      handleClick(e.clientX - rect.left, e.clientY - rect.top);
    }
  };
  const onPointerLeave = () => {
    hoverIndex = -1;
    canvas.style.cursor = "grab";
  };
  const onWheel = (e) => {
    const dir = e.deltaY > 0 ? 1 : -1;
    if ((dir > 0 && active >= SPIRAL_STAGES.length - 1) || (dir < 0 && active <= 0)) return;
    e.preventDefault();
    wheelAccum += e.deltaY;
    if (Math.abs(wheelAccum) > 55) {
      wheelAccum = 0;
      setActive(active + dir, true);
    }
  };
  const onKey = (e) => {
    if (["ArrowRight", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      setActive(active + 1, true);
    } else if (["ArrowLeft", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      setActive(active - 1, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(SPIRAL_STAGES.length - 1, true);
    }
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("keydown", onKey);

  $("#spiralPrev", root)?.addEventListener("click", () => setActive(active - 1, true));
  $("#spiralNext", root)?.addEventListener("click", () => setActive(active + 1, true));
  $("#spiralReset", root)?.addEventListener("click", () => {
    visited.clear();
    active = 0;
    targetRotation = -0.35;
    renderPanel();
    updateProgress();
    toast("Spiral exploration reset. Your achievement progress is kept.", { iconName: "restart" });
  });

  const resizeObs = new ResizeObserver(() => {
    layout();
  });
  resizeObs.observe(wrap);

  const visStop = onVisible(wrap, (visible) => {
    running = visible;
    if (running && !raf) {
      lastTime = 0;
      raf = requestAnimationFrame(draw);
    } else if (!running && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });

  layout();
  setActive(visited.size ? Math.max(...visited) : 0, false);
  updateProgress();
  raf = requestAnimationFrame(draw);

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    resizeObs.disconnect();
    visStop();
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("wheel", onWheel);
    canvas.removeEventListener("keydown", onKey);
  };
}
