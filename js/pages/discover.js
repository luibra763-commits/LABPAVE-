import { icon, iconInner } from "../components/icons.js";
import { openModal, closeModal } from "../components/modal.js";
import { CATEGORIES } from "../data/categories.js";
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from "../data/gallery.js";
import { getState, markGallerySeen, subscribe } from "../store.js";
import { $, $$, clamp, debounce, escapeHtml, initReveals, onVisible, prefersReducedMotion } from "../utils.js";

const CAT_COLOR = {
  market: "#B8E986",
  management: "#20C9D2",
  pasar: "#00C781",
  equipment: "#F2B84B",
};
const CAT_LABEL = Object.fromEntries(GALLERY_CATEGORIES.map((c) => [c.id, c.label]));

const CARD_W = 300;
const CARD_H = 236;
const CELL_W = 352;
const CELL_H = 286;
const COLS = 6;

const ART_KEY = {
  organic: "leaves",
  plastic: "bottle",
  paper: "carton",
  glass: "jar",
  metal: "can",
  residual: "ewaste",
};

function posterDataURI(item) {
  const [a, b] = item.poster.palette;
  const pat = patternSVG(item.poster.pattern, 900, 600);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600" role="img" aria-label="${escapeHtml(item.alt)}">
    <defs>
      <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
      </linearGradient>
      <pattern id="pp" width="${pat.w}" height="${pat.h}" patternUnits="userSpaceOnUse">${pat.body}</pattern>
    </defs>
    <rect width="900" height="600" fill="url(#pg)"/>
    <rect width="900" height="600" fill="url(#pp)" opacity="0.3"/>
    <g transform="translate(342 192) scale(9)" fill="none" stroke="rgba(6,26,32,0.62)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${iconInner(item.poster.icon)}</g>
  </svg>`;
}

function patternSVG(kind, w, h) {
  if (kind === "rings") {
    return { w: 160, h: 160, body: `<g fill="none" stroke="rgba(8,32,38,0.35)" stroke-width="1.5"><circle cx="80" cy="80" r="20"/><circle cx="80" cy="80" r="42"/><circle cx="80" cy="80" r="64"/></g>` };
  }
  if (kind === "grid") {
    return { w: 56, h: 56, body: `<path d="M0 0H56M0 0V56" stroke="rgba(8,32,38,0.28)" stroke-width="1.4" fill="none"/>` };
  }
  if (kind === "dots") {
    return { w: 46, h: 46, body: `<circle cx="12" cy="12" r="3" fill="rgba(8,32,38,0.28)"/><circle cx="35" cy="33" r="2" fill="rgba(8,32,38,0.2)"/>` };
  }
  return { w: 80, h: 80, body: `<circle cx="40" cy="40" r="26" fill="none" stroke="rgba(8,32,38,0.25)" stroke-width="1.2"/>` };
}

function posterHTML(item) {
  return `<div class="exhibit-poster" style="height:100%">${posterDataURI(item)}</div>`;
}

export function render(root) {
  root.innerHTML = `
    <div class="page-head wrap">
      <span class="eyebrow alt">Infinite Gallery · Discovery</span>
      <h1 class="display-xl" style="font-size:clamp(2.4rem,6vw,5rem)">Every object<br />carries a story.</h1>
      <p class="lede">An endless exhibition of market waste, recovery systems, PASARPAVE materials and the equipment that connects them. Drag in any direction. There is no far edge.</p>
      <div class="head-chips">
        <span class="chip"><span class="dot"></span> 30+ exhibits</span>
        <span class="chip">Endless canvas</span>
        <span class="chip">Drag · wheel · pinch</span>
        <span class="chip">Keyboard accessible</span>
      </div>
    </div>

    <section class="section" style="padding-top:10px" aria-label="Infinite gallery">
      <div class="wrap">
        <div class="gallery-toolbar">
          <div class="gallery-search">
            ${icon("search", 16)}
            <label class="sr-only" for="gallerySearch">Search exhibits</label>
            <input id="gallerySearch" type="search" placeholder="Search exhibits, materials, equipment…" autocomplete="off" />
            <button class="icon-btn sm" id="galleryClear" type="button" aria-label="Clear search" hidden>${icon("close", 13)}</button>
          </div>
          <div class="gallery-cats" role="group" aria-label="Filter by category">
            ${GALLERY_CATEGORIES.map(
              (c, i) =>
                `<button class="chip filter-chip ${i === 0 ? "active" : ""}" data-gcat="${c.id}" type="button" aria-pressed="${i === 0}">${c.label}</button>`
            ).join("")}
          </div>
          <div class="gallery-status mono" id="galleryStatus">30 EXHIBITS</div>
        </div>

        <div class="gallery-frame">
          <div class="gallery-viewport" id="galleryViewport">
            <canvas id="galleryCanvas" tabindex="0" role="application" aria-label="Infinite exhibition canvas. Arrow keys select nearby exhibits, Enter opens, plus and minus zoom, Shift plus arrows pan." aria-describedby="galleryHelp"></canvas>
            <div class="gallery-empty" id="galleryEmpty" hidden>
              ${icon("search", 26)}
              <strong>No exhibits match that filter.</strong>
              <span>Try another material, category or search term.</span>
              <button class="btn btn-ghost btn-sm" type="button" id="galleryResetFilter">Reset filters</button>
            </div>
            <div class="gallery-dock" id="galleryDock" aria-hidden="true">
              <span class="gd-cat"></span>
              <strong class="gd-title"></strong>
              <span class="gd-hint">CLICK TO OPEN</span>
            </div>
            <div class="gallery-zoom">
              <button class="icon-btn" type="button" id="zoomIn" aria-label="Zoom in">${icon("plus", 15)}</button>
              <button class="icon-btn" type="button" id="zoomOut" aria-label="Zoom out">${icon("minus", 15)}</button>
              <button class="icon-btn" type="button" id="zoomFit" aria-label="Recentre gallery">${icon("compass", 15)}</button>
            </div>
            <div class="gallery-help" id="galleryHelp">
              <span>${icon("move", 13)} Drag to wander</span>
              <span>${icon("mouse", 13)} Wheel to zoom</span>
              <span>${icon("hand", 13)} Pinch on touch</span>
              <span>${icon("keyboard", 13)} Arrows / Enter</span>
            </div>
            <div class="gallery-hint" id="galleryHint">DRAG ANY DIRECTION · THE EXHIBITION NEVER ENDS</div>
            <p class="sr-only" id="galleryLive" aria-live="polite"></p>
          </div>
        </div>

        <div class="gallery-index-head">
          <div>
            <h3 style="font-size:1.15rem">Exhibit index</h3>
            <p class="small" style="margin:4px 0 0">A complete, keyboard-friendly list — each entry opens the same detail overlay as the canvas.</p>
          </div>
          <span class="mono" id="gallerySeen">EXPLORED 0 / ${GALLERY_ITEMS.length}</span>
        </div>
        <div class="gallery-index" id="galleryIndex"></div>
      </div>
    </section>

    <section class="section" id="materials">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow">Material intelligence</span>
            <h2 class="display">Know the stream.<br />Design the route.</h2>
          </div>
          <p class="lede">Each waste stream behaves differently. These profiles summarise sources, environmental concerns, recovery potential and the management sequence used throughout PAVELAB.</p>
        </div>
        <div class="material-tabs" role="tablist" aria-label="Waste material profiles" id="materialTabs">
          ${CATEGORIES.map(
            (c, i) =>
              `<button role="tab" aria-selected="${i === 0}" class="chip ${i === 0 ? "active" : ""}" data-mat="${c.id}" type="button" style="--tabc:${c.color}">${icon(c.icon, 14)} ${c.name}</button>`
          ).join("")}
        </div>
        <div class="material-profile" id="materialProfile"></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="cta-band reveal">
          <div>
            <span class="eyebrow alt">Put the knowledge to work</span>
            <h2 class="display" style="font-size:clamp(1.9rem,4vw,3.4rem)">Ready to sort, scan and decide?</h2>
            <p class="lede" style="margin-top:12px">The Game Center turns every exhibit into a challenge — with camera vision, hand tracking and branching scenarios.</p>
          </div>
          <div class="flex wrapflex">
            <a class="btn btn-primary btn-lg" href="#/games">Game Center ${icon("arrowRight", 16)}</a>
            <a class="btn btn-ghost btn-lg" href="#/solutions">Explore solutions</a>
          </div>
        </div>
      </div>
    </section>
  `;

  const state = {
    query: "",
    cat: "all",
    filtered: GALLERY_ITEMS.slice(),
    activeMaterial: "organic",
  };

  const gallery = mountGallery(root, state);
  mountMaterialTabs(root, state);
  const unsub = subscribe(() => updateSeen(root));

  // deep links: #/discover?mat=plastic
  const params = new URLSearchParams((location.hash.split("?")[1] || ""));
  const mat = params.get("mat");
  if (mat && CATEGORIES.some((c) => c.id === mat)) {
    selectMaterial(root, state, mat);
    setTimeout(() => document.getElementById("materials")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" }), 120);
  }
  updateSeen(root);

  return () => {
    gallery.destroy();
    unsub();
  };
}

function updateSeen(root) {
  const seen = getState().gallery.seen || [];
  const el = $("#gallerySeen", root);
  if (el) el.textContent = `EXPLORED ${seen.length} / ${GALLERY_ITEMS.length}`;
}

function mountGallery(root, state) {
  const viewport = $("#galleryViewport", root);
  const canvas = $("#galleryCanvas", root);
  const dock = $("#galleryDock", root);
  const live = $("#galleryLive", root);
  const search = $("#gallerySearch", root);
  const status = $("#galleryStatus", root);
  const empty = $("#galleryEmpty", root);
  const hint = $("#galleryHint", root);
  if (!canvas) return { destroy() {} };

  const ctx = canvas.getContext("2d");
  const reduce = prefersReducedMotion();
  let w = 0, h = 0, dpr = 1;
  let zoom = 0.84;
  let panX = 0, panY = 0;
  let targetPan = null;
  let vx = 0, vy = 0;
  let dragging = false;
  let dragDist = 0;
  let lastPointer = { x: 0, y: 0 };
  let lastMoveT = 0;
  let hovered = null;
  let selectedId = null;
  let needsDraw = true;
  let raf = 0;
  let running = true;
  const pointers = new Map();
  let pinch = null;
  let layoutItems = [];
  let hitRects = [];
  const imgCache = new Map();
  const iconCache = new Map();
  let innerW = 0, innerH = 0;

  function ensureIcon(name) {
    if (!iconCache.has(name)) {
      const src = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="rgba(6,26,32,0.62)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${iconInner(name)}</svg>`;
      const im = new Image();
      im.onload = () => { needsDraw = true; };
      im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(src)}`;
      iconCache.set(name, im);
    }
    return iconCache.get(name);
  }

  function ensureImage(src) {
    if (!src) return null;
    if (!imgCache.has(src)) {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => { needsDraw = true; };
      im.src = src;
      imgCache.set(src, im);
    }
    return imgCache.get(src);
  }

  function buildLayout() {
    const items = state.filtered;
    const rows = Math.max(1, Math.ceil(items.length / COLS));
    innerW = COLS * CELL_W;
    innerH = rows * CELL_H;
    layoutItems = items.map((item, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const jx = Math.sin((i + 1) * 12.9898) * 13;
      const jy = Math.cos((i + 1) * 7.233) * 11;
      return {
        item,
        x: col * CELL_W + (CELL_W - CARD_W) / 2 + jx,
        y: row * CELL_H + (CELL_H - CARD_H) / 2 + jy,
        w: CARD_W,
        h: CARD_H,
      };
    });
  }

  function buildIndex() {
    const idx = $("#galleryIndex", root);
    if (!idx) return;
    if (!state.filtered.length) {
      idx.innerHTML = `<p class="small">No exhibits match this filter.</p>`;
      return;
    }
    idx.innerHTML = state.filtered
      .map((item) => {
        const thumb = item.image
          ? `<img src="${item.image}" alt="" loading="lazy" />`
          : `<span class="gi-poster" style="background:linear-gradient(135deg,${item.poster.palette[0]},${item.poster.palette[1]})">${icon(item.poster.icon, 22)}</span>`;
        return `<button class="gi-item" type="button" data-exhibit="${item.id}">
          <span class="gi-thumb">${thumb}</span>
          <span class="gi-text"><strong>${escapeHtml(item.title)}</strong><span>${CAT_LABEL[item.cat] || item.cat}</span></span>
          ${icon("arrowUpRight", 13)}
        </button>`;
      })
      .join("");
    idx.querySelectorAll("[data-exhibit]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const item = GALLERY_ITEMS.find((it) => it.id === btn.dataset.exhibit);
        if (item) openDetail(item, state.filtered);
      })
    );
  }

  function applyFilter() {
    const q = state.query.trim().toLowerCase();
    state.filtered = GALLERY_ITEMS.filter((item) => {
      if (state.cat !== "all" && item.cat !== state.cat) return false;
      if (!q) return true;
      return `${item.title} ${item.desc} ${item.management} ${CAT_LABEL[item.cat] || ""}`.toLowerCase().includes(q);
    });
    buildLayout();
    buildIndex();
    status.textContent = `${state.filtered.length} EXHIBIT${state.filtered.length === 1 ? "" : "S"}`;
    empty.hidden = state.filtered.length > 0;
    hovered = null;
    updateDock();
    if (state.filtered.length) {
      const first = layoutItems[0];
      centerOn(first.x + first.w / 2, first.y + first.h / 2);
    } else {
      targetPan = null;
    }
    needsDraw = true;
  }

  function layoutSize() {
    return { w: innerW || COLS * CELL_W, h: innerH || CELL_H };
  }

  function centerOn(wx, wy) {
    const W = (innerW || COLS * CELL_W) * zoom;
    const H = (innerH || CELL_H) * zoom;
    let tx = w / 2 - wx * zoom;
    let ty = h / 2 - wy * zoom;
    const near = (v, ref, period) => {
      let d = ((v - ref) % period + period) % period;
      if (d > period / 2) d -= period;
      return ref + d;
    };
    targetPan = {
      x: near(tx, panX, W),
      y: near(ty, panY, H),
    };
  }

  function resize() {
    const rect = viewport.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    needsDraw = true;
  }

  function fit(instant = false) {
    const { w: W, h: H } = layoutSize();
    zoom = 0.86;
    if (instant) {
      panX = w / 2 - (W * zoom) / 2;
      panY = h / 2 - (H * zoom) / 2;
      targetPan = null;
    } else {
      centerOn(W / 2, H / 2);
    }
    needsDraw = true;
  }

  function roundRect(c, x, y, rw, rh, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, rw, rh, r);
    else c.rect(x, y, rw, rh);
  }

  function drawCard(lay, hoveredNow, selected) {
    const { item, x, y, w: cw, h: ch } = lay;
    const lift = hoveredNow ? -4 : 0;
    const accent = CAT_COLOR[item.cat] || "#00C781";

    ctx.save();
    ctx.translate(x, y + lift);
    if (hoveredNow || selected) {
      ctx.shadowColor = `${accent}55`;
      ctx.shadowBlur = 26;
    } else {
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 18;
    }
    roundRect(ctx, 0, 0, cw, ch, 14);
    ctx.fillStyle = "#0C2028";
    ctx.fill();
    ctx.shadowBlur = 0;

    // image area
    const ix = 10, iy = 10, iw = cw - 20, ih = ch - 66;
    ctx.save();
    roundRect(ctx, ix, iy, iw, ih, 9);
    ctx.clip();
    if (item.image) {
      const im = ensureImage(item.image);
      ctx.fillStyle = "#12313A";
      ctx.fillRect(ix, iy, iw, ih);
      if (im && im.complete && im.naturalWidth) {
        const scale = Math.max(iw / im.naturalWidth, ih / im.naturalHeight);
        const dw = im.naturalWidth * scale;
        const dh = im.naturalHeight * scale;
        ctx.drawImage(im, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh);
      }
    } else if (item.poster) {
      const [a, b] = item.poster.palette;
      const g = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      ctx.fillStyle = g;
      ctx.fillRect(ix, iy, iw, ih);
      // pattern
      ctx.globalAlpha = 0.25;
      ctx.strokeStyle = "rgba(6,26,32,0.7)";
      ctx.fillStyle = "rgba(6,26,32,0.6)";
      if (item.poster.pattern === "rings") {
        for (let rr = 26; rr < 130; rr += 24) {
          ctx.beginPath();
          ctx.arc(ix + iw / 2, iy + ih / 2, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (item.poster.pattern === "grid") {
        ctx.lineWidth = 1;
        for (let gx = ix; gx < ix + iw; gx += 26) {
          ctx.beginPath(); ctx.moveTo(gx, iy); ctx.lineTo(gx, iy + ih); ctx.stroke();
        }
        for (let gy = iy; gy < iy + ih; gy += 26) {
          ctx.beginPath(); ctx.moveTo(ix, gy); ctx.lineTo(ix + iw, gy); ctx.stroke();
        }
      } else {
        for (let gy = iy + 12; gy < iy + ih; gy += 26) {
          for (let gx = ix + 12; gx < ix + iw; gx += 26) {
            ctx.beginPath(); ctx.arc(gx, gy, 2.4, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      const ic = ensureIcon(item.poster.icon);
      if (ic && ic.complete) ctx.drawImage(ic, ix + iw / 2 - 38, iy + ih / 2 - 38, 76, 76);
    }
    // vignette
    const vg = ctx.createLinearGradient(0, iy + ih - 46, 0, iy + ih);
    vg.addColorStop(0, "rgba(4,15,20,0)");
    vg.addColorStop(1, "rgba(4,15,20,0.55)");
    ctx.fillStyle = vg;
    ctx.fillRect(ix, iy + ih - 46, iw, 46);
    ctx.restore();

    // category pill
    ctx.font = `600 8.5px "JetBrains Mono", monospace`;
    const catText = (CAT_LABEL[item.cat] || item.cat).toUpperCase();
    const pillW = ctx.measureText(catText).width + 16;
    roundRect(ctx, 10, 10, pillW, 19, 9);
    ctx.fillStyle = "rgba(5,18,24,0.78)";
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(catText, 18, 20);

    // title
    ctx.fillStyle = hoveredNow ? "#F1F5F2" : "#E6EEE9";
    ctx.font = `600 14px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const title = item.title.length > 32 ? `${item.title.slice(0, 31)}…` : item.title;
    ctx.fillText(title, 12, ch - 26);
    ctx.fillStyle = accent;
    ctx.font = `500 8px "JetBrains Mono", monospace`;
    ctx.fillText(hoveredNow ? "OPEN EXHIBIT →" : "EXHIBIT", 12, ch - 11);

    // border
    roundRect(ctx, 0.5, 0.5, cw - 1, ch - 1, 14);
    ctx.strokeStyle = hoveredNow || selected ? accent : "rgba(154,173,168,0.22)";
    ctx.lineWidth = hoveredNow || selected ? 1.6 : 1;
    ctx.stroke();
    ctx.restore();
  }

  function drawBackground() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#061319";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.35, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
    g.addColorStop(0, "rgba(0,199,129,0.07)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const step = 42;
    const ox = ((panX % step) + step) % step;
    const oy = ((panY % step) + step) % step;
    ctx.fillStyle = "rgba(154,173,168,0.12)";
    for (let x = ox; x < w; x += step) {
      for (let y = oy; y < h; y += step) {
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }
  }

  function draw() {
    if (!w || !h) return;
    drawBackground();
    const { w: W, h: H } = layoutSize();
    const tw = Math.max(1, W * zoom);
    const th = Math.max(1, H * zoom);
    // Keep pan bounded: tiles repeat with this period, so wrapping is invisible.
    const wrappedX = ((panX % tw) + tw) % tw;
    const wrappedY = ((panY % th) + th) % th;
    const shiftX = wrappedX - panX;
    const shiftY = wrappedY - panY;
    panX = wrappedX;
    panY = wrappedY;
    if (targetPan) {
      targetPan.x += shiftX;
      targetPan.y += shiftY;
    }
    const countX = Math.ceil(w / tw) + 3;
    const countY = Math.ceil(h / th) + 3;

    hitRects = [];
    for (let tx = -1; tx <= countX; tx++) {
      for (let ty = -1; ty <= countY; ty++) {
        const ox = panX + tx * tw;
        const oy = panY + ty * th;
        layoutItems.forEach((lay) => {
          const sx = ox + lay.x * zoom;
          const sy = oy + lay.y * zoom;
          const sw = lay.w * zoom;
          const sh = lay.h * zoom;
          if (sx > w + 40 || sy > h + 40 || sx + sw < -40 || sy + sh < -40) return;
          ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, dpr * ox, dpr * oy);
          const isHover = hovered === lay.item.id;
          const isSel = selectedId === lay.item.id;
          drawCard(lay, isHover, isSel);
          hitRects.push({ x: sx, y: sy, w: sw, h: sh, item: lay.item, lay });
        });
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (hint) hint.dataset.count = String(Math.min(hitRects.length, 99));
  }

  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    let moving = false;
    if (targetPan) {
      const dx = targetPan.x - panX;
      const dy = targetPan.y - panY;
      if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) {
        panX = targetPan.x;
        panY = targetPan.y;
        targetPan = null;
      } else {
        panX += dx * 0.14;
        panY += dy * 0.14;
      }
      moving = true;
      needsDraw = true;
    }
    if (!dragging && (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05)) {
      panX += vx;
      panY += vy;
      vx *= reduce ? 0.6 : 0.93;
      vy *= reduce ? 0.6 : 0.93;
      moving = true;
      needsDraw = true;
    }
    if (needsDraw) {
      needsDraw = false;
      draw();
    }
    if (moving) updateHint();
  }

  function updateHint() {
    if (!hint) return;
    hint.style.opacity = dragging || targetPan ? "0" : hovered ? "0.25" : "0.6";
  }

  function updateDock() {
    if (!dock) return;
    if (!hovered) {
      dock.classList.remove("show");
      dock.setAttribute("aria-hidden", "true");
      return;
    }
    const item = GALLERY_ITEMS.find((i) => i.id === hovered);
    if (!item) return;
    dock.querySelector(".gd-cat").textContent = (CAT_LABEL[item.cat] || item.cat).toUpperCase();
    dock.querySelector(".gd-cat").style.color = CAT_COLOR[item.cat];
    dock.querySelector(".gd-title").textContent = item.title;
    dock.classList.add("show");
    dock.setAttribute("aria-hidden", "false");
  }

  function hitTest(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (let i = hitRects.length - 1; i >= 0; i--) {
      const r = hitRects[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  }

  function nearestInDirection(fromItem, dir) {
    if (!fromItem || !layoutItems.length) return layoutItems[0]?.item;
    const src = layoutItems.find((l) => l.item.id === fromItem.id);
    if (!src) return layoutItems[0]?.item;
    const sx = src.x + src.w / 2;
    const sy = src.y + src.h / 2;
    let best = null;
    let bestScore = Infinity;
    layoutItems.forEach((l) => {
      if (l.item.id === fromItem.id) return;
      const dx = l.x + l.w / 2 - sx;
      const dy = l.y + l.h / 2 - sy;
      let along = 0, perp = 0;
      if (dir === "left") { along = -dx; perp = Math.abs(dy); }
      else if (dir === "right") { along = dx; perp = Math.abs(dy); }
      else if (dir === "up") { along = -dy; perp = Math.abs(dx); }
      else { along = dy; perp = Math.abs(dx); }
      if (along <= 8) return;
      const score = along + perp * 2.1;
      if (score < bestScore) {
        bestScore = score;
        best = l;
      }
    });
    return best;
  }

  function select(item, center = true) {
    if (!item) return;
    selectedId = item.id;
    hovered = item.id;
    updateDock();
    if (live) live.textContent = `${item.title}. ${CAT_LABEL[item.cat] || item.cat}. Press Enter to open.`;
    if (center) {
      const lay = layoutItems.find((l) => l.item.id === item.id);
      if (lay) centerOn(lay.x + lay.w / 2, lay.y + lay.h / 2);
    }
    needsDraw = true;
  }

  function openDetail(item, list) {
    if (!item) return;
    markGallerySeen(item.id);
    const pool = list && list.length ? list : state.filtered;
    const index = pool.findIndex((i) => i.id === item.id);
    const prev = pool[(index - 1 + pool.length) % pool.length];
    const next = pool[(index + 1) % pool.length];
    const media = item.image
      ? `<img src="${item.image}" alt="${escapeHtml(item.alt)}" />`
      : posterHTML(item);
    openModal({
      label: item.title,
      wide: true,
      media,
      html: `
        <span class="eyebrow" style="color:${CAT_COLOR[item.cat] || "var(--accent)"}">${CAT_LABEL[item.cat] || item.cat}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.desc)}</p>
        <dl class="detail-list">
          <div class="dl-row"><dt>Why it matters</dt><dd>${escapeHtml(item.relevance)}</dd></div>
          <div class="dl-row"><dt>Management</dt><dd>${escapeHtml(item.management)}</dd></div>
          <div class="dl-row"><dt>Visual description</dt><dd>${escapeHtml(item.alt)}</dd></div>
        </dl>
        <div class="modal-actions">
          <a class="btn btn-primary" data-close-modal href="${item.game.href}">${escapeHtml(item.game.label)} ${icon("arrowRight", 15)}</a>
          <button class="btn btn-ghost" type="button" data-close-modal>Close exhibit</button>
        </div>
        <div class="exhibit-nav">
          <button class="btn btn-ghost btn-sm" type="button" id="exhibitPrev">${icon("arrowLeft", 13)} Previous</button>
          <span class="mono">${String(index + 1).padStart(2, "0")} / ${String(pool.length).padStart(2, "0")}</span>
          <button class="btn btn-ghost btn-sm" type="button" id="exhibitNext">Next ${icon("arrowRight", 13)}</button>
        </div>`
    });
    $("#exhibitPrev")?.addEventListener("click", () => {
      closeModal();
      setTimeout(() => openDetail(prev, pool), 60);
    });
    $("#exhibitNext")?.addEventListener("click", () => {
      closeModal();
      setTimeout(() => openDetail(next, pool), 60);
    });
  }

  // ------- pointer interactions -------
  function onPointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    canvas.setPointerCapture?.(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      pinch = {
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        zoom,
        mid: { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 },
        world: null,
      };
      const rect = canvas.getBoundingClientRect();
      const mx = pinch.mid.x - rect.left;
      const my = pinch.mid.y - rect.top;
      pinch.world = { x: (mx - panX) / zoom, y: (my - panY) / zoom };
      dragging = false;
      vx = vy = 0;
    } else {
      dragging = true;
      dragDist = 0;
      lastPointer = { x: e.clientX, y: e.clientY };
      lastMoveT = performance.now();
      vx = vy = 0;
      targetPan = null;
      canvas.classList.add("dragging");
      canvas.style.cursor = "grabbing";
    }
  }

  function onPointerMove(e) {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size === 2) {
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const rect = canvas.getBoundingClientRect();
      const mx = (pts[0].x + pts[1].x) / 2 - rect.left;
      const my = (pts[0].y + pts[1].y) / 2 - rect.top;
      zoom = clamp(pinch.zoom * (dist / Math.max(10, pinch.dist)), 0.36, 2.4);
      panX = mx - pinch.world.x * zoom;
      panY = my - pinch.world.y * zoom;
      needsDraw = true;
      return;
    }
    if (dragging) {
      const now = performance.now();
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      dragDist += Math.abs(dx) + Math.abs(dy);
      panX += dx;
      panY += dy;
      const dt = Math.max(8, now - lastMoveT);
      vx = (dx / dt) * 16;
      vy = (dy / dt) * 16;
      lastPointer = { x: e.clientX, y: e.clientY };
      lastMoveT = now;
      needsDraw = true;
      updateHint();
      return;
    }
    // hover
    const hit = hitTest(e.clientX, e.clientY);
    const id = hit ? hit.item.id : null;
    if (id !== hovered) {
      hovered = id;
      updateDock();
      needsDraw = true;
    }
    canvas.style.cursor = hit ? "pointer" : "grab";
  }

  function onPointerUp(e) {
    pointers.delete(e.pointerId);
    if (pinch && pointers.size < 2) pinch = null;
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove("dragging");
    canvas.style.cursor = hovered ? "pointer" : "grab";
    if (dragDist < 7) {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit) {
        select(hit.item, false);
        openDetail(hit.item, state.filtered);
        vx = vy = 0;
        return;
      }
    }
    lastTouch = performance.now();
  }

  function onWheel(e) {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const wx = (mx - panX) / zoom;
    const wy = (my - panY) / zoom;
    const factor = Math.exp(-e.deltaY * 0.0012);
    zoom = clamp(zoom * factor, 0.36, 2.4);
    panX = mx - wx * zoom;
    panY = my - wy * zoom;
    targetPan = null;
    vx = vy = 0;
    needsDraw = true;
  }

  function onKey(e) {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      if (e.shiftKey) {
        const step = 90;
        if (e.key === "ArrowLeft") panX += step;
        if (e.key === "ArrowRight") panX -= step;
        if (e.key === "ArrowUp") panY += step;
        if (e.key === "ArrowDown") panY -= step;
        targetPan = null;
        needsDraw = true;
        return;
      }
      const dir = e.key.replace("Arrow", "").toLowerCase();
      const current = GALLERY_ITEMS.find((i) => i.id === selectedId) || state.filtered[0];
      const next = nearestInDirection(current, dir);
      if (next) select(next.item);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const item = GALLERY_ITEMS.find((i) => i.id === selectedId) || hovered;
      const actual = typeof item === "string" ? GALLERY_ITEMS.find((i) => i.id === item) : item;
      if (actual) openDetail(actual, state.filtered);
      return;
    }
    if (e.key === "+" || e.key === "=") {
      zoomAtCenter(1.18);
    } else if (e.key === "-" || e.key === "_") {
      zoomAtCenter(1 / 1.18);
    } else if (e.key === "Home") {
      fit();
    }
  }

  function zoomAtCenter(factor) {
    const wx = (w / 2 - panX) / zoom;
    const wy = (h / 2 - panY) / zoom;
    zoom = clamp(zoom * factor, 0.36, 2.4);
    panX = w / 2 - wx * zoom;
    panY = h / 2 - wy * zoom;
    targetPan = null;
    needsDraw = true;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointerleave", () => {
    hovered = null;
    updateDock();
    needsDraw = true;
  });
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("keydown", onKey);

  const debouncedFilter = debounce(applyFilter, 160);
  search?.addEventListener("input", () => {
    state.query = search.value;
    const clear = $("#galleryClear", root);
    if (clear) clear.hidden = !search.value;
    debouncedFilter();
  });
  $("#galleryClear")?.addEventListener("click", () => {
    search.value = "";
    state.query = "";
    $("#galleryClear").hidden = true;
    applyFilter();
    search.focus();
  });
  $$(".filter-chip[data-gcat]", root).forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cat = btn.dataset.gcat;
      $$(".filter-chip[data-gcat]", root).forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      applyFilter();
    });
  });
  $("#galleryResetFilter")?.addEventListener("click", () => {
    state.cat = "all";
    state.query = "";
    if (search) search.value = "";
    const clear = $("#galleryClear", root);
    if (clear) clear.hidden = true;
    $$(".filter-chip[data-gcat]", root).forEach((b) => {
      b.classList.toggle("active", b.dataset.gcat === "all");
      b.setAttribute("aria-pressed", String(b.dataset.gcat === "all"));
    });
    applyFilter();
  });
  $("#zoomIn")?.addEventListener("click", () => zoomAtCenter(1.2));
  $("#zoomOut")?.addEventListener("click", () => zoomAtCenter(1 / 1.2));
  $("#zoomFit")?.addEventListener("click", () => fit());

  const ro = new ResizeObserver(() => {
    resize();
    if (!layoutItems.length) {
      buildLayout();
      fit(true);
    }
  });
  ro.observe(viewport);

  const visStop = onVisible(viewport, (visible) => {
    running = visible;
    if (running && !raf) raf = requestAnimationFrame(loop);
    else if (!running && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });

  resize();
  buildLayout();
  buildIndex();
  applyFilter();
  fit(true);
  needsDraw = true;
  raf = requestAnimationFrame(loop);

  return {
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      visStop();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKey);
      debouncedFilter.cancel?.();
    },
  };
}

function mountMaterialTabs(root, state) {
  const tabs = $("#materialTabs", root);
  if (!tabs) return;
  tabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mat]");
    if (!btn) return;
    selectMaterial(root, state, btn.dataset.mat);
  });
  selectMaterial(root, state, "organic");
}

function selectMaterial(root, state, id) {
  const cat = CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
  state.activeMaterial = cat.id;
  $$("#materialTabs [data-mat]", root).forEach((b) => {
    const on = b.dataset.mat === cat.id;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", String(on));
  });
  const profile = $("#materialProfile", root);
  if (!profile) return;
  profile.innerHTML = `
    <div class="mp-visual" style="--mc:${cat.color}">
      <span class="mp-orb" style="color:${cat.color}">${icon(cat.icon, 38)}</span>
      <div class="mp-tags">${cat.examples.map((e) => `<span class="chip">${e}</span>`).join("")}</div>
    </div>
    <div class="mp-body">
      <span class="eyebrow" style="color:${cat.color}">${cat.name}</span>
      <h3>${cat.summary}</h3>
      <div class="mp-grid">
        <div><span>Common sources</span><p>${cat.sources.join(" · ")}</p></div>
        <div><span>Environmental concern</span><p>${cat.concerns}</p></div>
        <div><span>Recovery potential</span><p>${cat.potential}</p></div>
        <div><span>Management sequence</span><p>${cat.solution.join(" → ")}</p></div>
      </div>
      <div class="mp-actions">
        <a class="btn btn-primary btn-sm" href="#/solutions">See the solution modules ${icon("arrowRight", 13)}</a>
        <a class="btn btn-ghost btn-sm" href="#/discover?mat=${cat.id}">Exhibits for this stream</a>
      </div>
    </div>`;
  initReveals(profile);
}
