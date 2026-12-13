import { icon } from "./icons.js";
import { getLevelInfo, getState } from "../store.js";

export const NAV_LINKS = [
  { href: "#/", label: "Home" },
  { href: "#/discover", label: "Discover" },
  { href: "#/solutions", label: "Solutions" },
  { href: "#/pavelab", label: "PaveLab" },
  { href: "#/games", label: "Games" },
  { href: "#/impact", label: "Impact" },
  { href: "#/about", label: "About" },
];

export const LOGO_MARK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
  <path d="M4 20C4 11 11 4 20 4c0 9-7 16-16 16Z" stroke="url(#logoGrad)"/>
  <path d="M20 4C20 13 13 20 4 20" stroke="#20C9D2" opacity=".75"/>
  <path d="M8 16c2-5 5-8 9-9" stroke="#B8E986" opacity=".8"/>
  <defs><linearGradient id="logoGrad" x1="4" y1="20" x2="20" y2="4"><stop stop-color="#00C781"/><stop offset="1" stop-color="#B8E986"/></linearGradient></defs>
</svg>`;

export function renderNav() {
  const links = NAV_LINKS.map(
    (l) => `<a href="${l.href}" data-nav="${l.href.slice(2) || "home"}">${l.label}</a>`
  ).join("");
  const mobileLinks = NAV_LINKS.map(
    (l, i) => `<a href="${l.href}" data-nav="${l.href.slice(2) || "home"}">${l.label}<span>0${i + 1}</span></a>`
  ).join("");
  return `
  <nav class="site-nav" id="siteNav" aria-label="Primary navigation">
    <div class="nav-inner">
      <a class="brand" href="#/" aria-label="PAVELAB — home">
        <span class="brand-mark">${LOGO_MARK}</span>
        <span>PAVELAB<small>WASTE LABORATORY</small></span>
      </a>
      <div class="nav-links">${links}</div>
      <div class="nav-right">
        <span class="xp-chip" title="Player experience">${icon("spark", 13)}<strong id="navXpVal">0</strong> XP</span>
        <a href="#/games" class="btn btn-primary btn-sm">Play now ${icon("play", 13)}</a>
        <button class="nav-burger" id="navBurger" type="button" aria-expanded="false" aria-controls="mobileMenu" aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </nav>
  <div class="mobile-menu" id="mobileMenu">
    ${mobileLinks}
    <a href="#/games" class="btn btn-primary btn-block" style="border-bottom:0">Enter Game Center ${icon("arrowRight", 15)}</a>
  </div>`;
}

export function updateNavXP() {
  const el = document.getElementById("navXpVal");
  if (!el) return;
  el.textContent = getState().xp.toLocaleString("en-US");
  const chip = el.closest(".xp-chip");
  if (chip) chip.title = `Level ${getLevelInfo().level} — ${getLevelInfo().title}`;
}

export function updateActiveNav(route) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const isActive = a.dataset.nav === route;
    a.classList.toggle("active", isActive);
    if (isActive) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
