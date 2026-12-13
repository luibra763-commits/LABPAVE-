import * as home from "./pages/home.js";
import * as discover from "./pages/discover.js";
import * as solutions from "./pages/solutions.js";
import * as pavelab from "./pages/pavelab.js";
import * as games from "./pages/games.js";
import * as impact from "./pages/impact.js";
import * as about from "./pages/about.js";

import { renderNav, updateNavXP, updateActiveNav } from "./components/nav.js";
import { renderFooter } from "./components/footer.js";
import { toast, achievementToast } from "./components/toast.js";
import { closeModal, confirmDialog } from "./components/modal.js";
import {
  getState,
  getLevelInfo,
  on,
  resetProgress,
  setSetting,
  subscribe,
} from "./store.js";
import { $, $$, initReveals, prefersReducedMotion } from "./utils.js";

const PAGES = { home, discover, solutions, pavelab, games, impact, about };
const TITLES = {
  home: "PAVELAB — Interactive Waste Management Laboratory",
  discover: "Discover — Infinite Gallery · PAVELAB",
  solutions: "Solutions — From Waste Management to Real Solutions · PAVELAB",
  pavelab: "PaveLab — PASARPAVE Paving Block Laboratory · PAVELAB",
  games: "Game Center — Play. Learn. Transform. · PAVELAB",
  impact: "Impact — Measure the Change · PAVELAB",
  about: "About & Scientific Sources · PAVELAB",
};

const view = document.getElementById("view");
let cleanup = null;
let currentKey = "";
let lastLevel = getLevelInfo().level;

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [pathPart, queryPart = ""] = raw.split("?");
  const seg = (pathPart || "").split("/")[0].trim();
  const route = PAGES[seg] ? seg : "home";
  return { route, query: new URLSearchParams(queryPart) };
}

function renderRoute({ scroll = true } = {}) {
  const { route, query } = parseHash();
  const page = PAGES[route];
  if (!page) return;
  if (typeof cleanup === "function") {
    try {
      cleanup();
    } catch (err) {
      console.error(err);
    }
  }
  cleanup = null;
  currentKey = route;

  const key = `${route}?${query.toString()}`;
  if (view.dataset.key === key && route === "games") {
    return;
  }
  view.dataset.key = key;
  view.innerHTML = "";
  const section = document.createElement("div");
  section.className = "page-enter";
  view.appendChild(section);

  try {
    const result = page.render(section, { route, query });
    if (typeof result === "function") cleanup = result;
  } catch (err) {
    console.error(err);
    section.innerHTML = `<div class="wrap section"><h1 class="h2">Something went wrong.</h1>
      <p class="lede mt-2">The page failed to load. Please try another section.</p>
      <a class="btn btn-primary mt-3" href="#/">Return home</a></div>`;
  }

  document.title = TITLES[route] || TITLES.home;
  updateActiveNav(route);
  initReveals(view);
  if (scroll) window.scrollTo({ top: 0, behavior: "auto" });
  requestAnimationFrame(() => {
    view.focus({ preventScroll: true });
    initTiltAndMagnetic();
  });
}

function initNav() {
  document.getElementById("site-nav").innerHTML = renderNav();
  const burger = document.getElementById("navBurger");
  const menu = document.getElementById("mobileMenu");
  burger?.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", String(!open));
    menu?.classList.toggle("open", !open);
  });
  menu?.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      burger?.setAttribute("aria-expanded", "false");
      menu?.classList.remove("open");
    })
  );
  updateNavXP();
}

function initFooter() {
  document.getElementById("site-footer").className = "site-footer";
  document.getElementById("site-footer").innerHTML = renderFooter();
  syncMotionButton();

  document.getElementById("motionToggle")?.addEventListener("click", () => {
    const next = !getState().settings.reducedMotion;
    setSetting("reducedMotion", next);
    document.documentElement.classList.toggle("reduce-motion", next);
    syncMotionButton();
    toast(next ? "Reduced motion enabled." : "Full motion enabled.", { iconName: "wind" });
  });

  document.getElementById("resetProfile")?.addEventListener("click", async () => {
    const ok = await confirmDialog({
      title: "Reset local profile?",
      body:
        "This clears XP, achievements, quiz history, game scores and simulator settings stored in this browser. It cannot be undone.",
      confirmLabel: "Reset everything",
      danger: true,
    });
    if (!ok) return;
    resetProgress();
    updateNavXP();
    document.documentElement.classList.toggle("reduce-motion", getState().settings.reducedMotion);
    syncMotionButton();
    toast("Local profile reset.", { iconName: "restart" });
    renderRoute({ scroll: false });
  });
}

function syncMotionButton() {
  const btn = document.getElementById("motionToggle");
  if (!btn) return;
  const onState = Boolean(getState().settings.reducedMotion);
  btn.setAttribute("aria-pressed", String(onState));
  btn.classList.toggle("active", onState);
  btn.innerHTML = `${onState ? "Motion reduced" : "Reduce motion"}`;
}

function initGlobalEffects() {
  const nav = document.querySelector(".site-nav");
  const onScroll = () => nav?.classList.toggle("scrolled", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (!window.matchMedia("(pointer: fine)").matches || prefersReducedMotion()) return;

  const ring = document.getElementById("cursor-ring");
  if (ring) {
    let x = 0, y = 0, tx = 0, ty = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        ring.classList.add("on");
      },
      { passive: true }
    );
    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      ring.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    document.addEventListener("pointerover", (e) => {
      ring.classList.toggle("hot", Boolean(e.target.closest("a, button, .sort-item, .quiz-opt, .game-card, [data-tilt]")));
    });
  }

  document.addEventListener(
    "pointermove",
    (e) => {
      const btn = e.target.closest(".btn-primary, .btn-ghost");
      if (!btn || prefersReducedMotion()) return;
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      btn.style.transform = `translate(${dx * 5}px, ${dy * 5}px)`;
    },
    { passive: true }
  );
  document.addEventListener(
    "pointerout",
    (e) => {
      const btn = e.target.closest(".btn-primary, .btn-ghost");
      if (btn) btn.style.transform = "";
    },
    { passive: true }
  );
}

function initTiltAndMagnetic() {
  if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
  $$("[data-tilt]").forEach((card) => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = "1";
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -4;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 4;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

function initStoreEffects() {
  on("achievement", (def) => achievementToast(def));
  subscribe((state, type) => {
    if (type === "xp" || type === "game" || type === "achievement" || type === "reset") {
      updateNavXP();
    }
    const info = getLevelInfo();
    if (info.level > lastLevel) {
      toast(`Level ${info.level} reached — ${info.title}.`, { iconName: "trophy", timeout: 4800 });
      lastLevel = info.level;
    }
  });
}

function boot() {
  if (getState().settings.reducedMotion) document.documentElement.classList.add("reduce-motion");
  initNav();
  initFooter();
  initGlobalEffects();
  initStoreEffects();
  lastLevel = getLevelInfo().level;
  renderRoute({ scroll: false });
  window.addEventListener("hashchange", () => {
    closeModal();
    renderRoute();
  });
}

boot();
