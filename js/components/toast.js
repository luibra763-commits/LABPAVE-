import { icon } from "./icons.js";
import { escapeHtml } from "../utils.js";

let root;
function getRoot() {
  if (!root) root = document.getElementById("toast-root");
  return root;
}

export function toast(message, { bad = false, iconName = null, timeout = 3400 } = {}) {
  const r = getRoot();
  if (!r) return;
  const node = document.createElement("div");
  node.className = `toast${bad ? " bad" : ""}`;
  node.innerHTML = `<span class="t-ico">${icon(iconName || (bad ? "alert" : "check"), 17)}</span><span>${message}</span>`;
  r.appendChild(node);
  const kill = () => {
    node.classList.add("out");
    setTimeout(() => node.remove(), 320);
  };
  const t = setTimeout(kill, timeout);
  node.addEventListener("click", () => {
    clearTimeout(t);
    kill();
  });
}

export function achievementToast(def) {
  const r = getRoot();
  if (!r) return;
  const node = document.createElement("div");
  node.className = "toast";
  node.style.borderColor = "rgba(184,233,134,.55)";
  node.innerHTML = `<span class="t-ico">${icon("trophy", 19)}</span>
    <span><b style="color:var(--hi);font-family:var(--font-head)">Achievement — ${escapeHtml(def.name)}</b><br>
    <span class="small muted">${escapeHtml(def.desc)}</span></span>`;
  r.appendChild(node);
  setTimeout(() => {
    node.classList.add("out");
    setTimeout(() => node.remove(), 320);
  }, 5200);
}
