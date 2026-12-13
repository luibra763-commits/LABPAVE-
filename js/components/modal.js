import { icon } from "./icons.js";
import { escapeHtml } from "../utils.js";

let active = null;

export function closeModal() {
  if (!active) return;
  const { wrap, restoreFocus, onClose } = active;
  active = null;
  wrap.remove();
  document.body.classList.remove("no-scroll");
  if (restoreFocus && restoreFocus.focus) restoreFocus.focus();
  onClose?.();
}

export function openModal({ html = "", media = "", wide = false, label = "Dialog", onClose = null } = {}) {
  closeModal();
  const root = document.getElementById("modal-root");
  const wrap = document.createElement("div");
  wrap.className = "modal-backdrop";
  wrap.innerHTML = `
    <div class="modal${wide ? " wide" : ""}" role="dialog" aria-modal="true" aria-label="${escapeHtml(label)}">
      <button class="modal-close" type="button" aria-label="Close dialog">${icon("close", 18)}</button>
      ${media ? `<div class="modal-media">${media}</div>` : ""}
      <div class="modal-body">${html}</div>
    </div>`;
  root.appendChild(wrap);
  document.body.classList.add("no-scroll");
  const restoreFocus = document.activeElement;

  const close = () => closeModal();
  wrap.addEventListener("click", (e) => {
    if (e.target === wrap) close();
  });
  wrap.querySelector(".modal-close").addEventListener("click", close);
  const keyHandler = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
    if (e.key === "Tab") {
      const focusables = Array.from(
        wrap.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      ).filter((n) => !n.disabled && n.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  document.addEventListener("keydown", keyHandler);
  active = {
    wrap,
    restoreFocus,
    onClose: () => {
      document.removeEventListener("keydown", keyHandler);
      onClose?.();
    },
  };
  setTimeout(() => {
    const target = wrap.querySelector(".modal-body button, .modal-body a, .modal-close");
    target?.focus();
  }, 30);
  return close;
}

export function confirmDialog({ title = "Are you sure?", body = "", confirmLabel = "Confirm", danger = false } = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      resolve(val);
      closeModal();
    };
    const close = openModal({
      label: title,
      html: `<h3 style="font-size:1.3rem">${escapeHtml(title)}</h3>
        <p class="mt-1">${body}</p>
        <div class="modal-actions">
          <button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-yes>${escapeHtml(confirmLabel)}</button>
          <button class="btn btn-ghost" data-no>Cancel</button>
        </div>`,
      onClose: () => finish(false),
    });
    document.querySelector(".modal [data-yes]")?.addEventListener("click", () => finish(true));
    document.querySelector(".modal [data-no]")?.addEventListener("click", () => finish(false));
  });
}
