export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export const fmtInt = (n) => Math.round(n).toLocaleString("en-US");
export const fmtNum = (n, d = 1) =>
  Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
export const pad2 = (n) => String(n).padStart(2, "0");

export function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

let idCounter = 0;
export const uid = (p = "u") => `${p}-${++idCounter}-${Date.now().toString(36)}`;

export function debounce(fn, ms = 120) {
  let t;
  const wrapped = (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
  wrapped.cancel = () => clearTimeout(t);
  return wrapped;
}

export function throttleRaf(fn) {
  let raf = 0;
  return (...args) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      fn(...args);
    });
  };
}

export function prefersReducedMotion() {
  return (
    document.documentElement.classList.contains("reduce-motion") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function onVisible(el, callback, opts = {}) {
  if (!el || !("IntersectionObserver" in window)) {
    callback(true);
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => callback(e.isIntersecting, e)),
    { threshold: 0.12, ...opts }
  );
  io.observe(el);
  return () => io.disconnect();
}

export function initReveals(root = document) {
  const items = $$(".reveal:not(.in)", root);
  if (!items.length) return;
  if (prefersReducedMotion()) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -4% 0px" }
  );
  items.forEach((el) => io.observe(el));
}

export function animateNumber(el, from, to, { duration = 700, decimals = 0, prefix = "", suffix = "" } = {}) {
  const start = performance.now();
  const reduce = prefersReducedMotion();
  const tick = (now) => {
    const t = reduce ? 1 : clamp((now - start) / duration, 0, 1);
    const v = lerp(from, to, easeOut(t));
    el.textContent = prefix + fmtNum(v, decimals) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function setFill(range) {
  if (!range) return;
  const min = Number(range.min || 0);
  const max = Number(range.max || 100);
  const v = Number(range.value);
  const p = ((v - min) / (max - min)) * 100;
  range.style.setProperty("--fill", `${p}%`);
}

export function downloadFile(filename, content, type = "text/plain") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const todayCode = () => {
  const d = new Date();
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
};

export function formatKg(kg) {
  if (kg >= 1000000) return `${fmtNum(kg / 1000000, 2)} kt`;
  if (kg >= 1000) return `${fmtNum(kg / 1000, 2)} t`;
  return `${fmtNum(kg, 0)} kg`;
}

export function smoothScrollTo(el, offset = 80) {
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function el(tag, attrs = {}, html = "") {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "dataset") Object.assign(node.dataset, v);
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) node.setAttribute(k, v);
  }
  if (html) node.innerHTML = html;
  return node;
}
