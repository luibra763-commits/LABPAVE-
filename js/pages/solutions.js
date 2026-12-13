import { icon } from "../components/icons.js";
import { openModal } from "../components/modal.js";
import { SOLUTIONS, CATEGORIES } from "../data/categories.js";
import { GALLERY_ITEMS } from "../data/gallery.js";
import { initReveals } from "../utils.js";

const FLOW = [
  { label: "Source", desc: "Waste generated at stalls", icon: "store" },
  { label: "Separate", desc: "Streams kept clean at origin", icon: "sort" },
  { label: "Collect", desc: "Scheduled, covered transport", icon: "truck" },
  { label: "Process", desc: "Compost, recycle, transform", icon: "factory" },
  { label: "Produce", desc: "Soil, flakes, prototypes", icon: "layers" },
  { label: "Return", desc: "Value back to the market", icon: "refresh" },
];

export function render(root) {
  root.innerHTML = `
    <div class="page-head wrap">
      <span class="eyebrow">Solution Center</span>
      <h1 class="display-xl" style="font-size:clamp(2.4rem,6vw,5rem)">Six routes.<br />One system.</h1>
      <p class="lede">No single intervention fixes market waste. The solution center connects six practical modules into one operating system — from source separation to a finished material prototype.</p>
      <div class="head-chips">
        <span class="chip"><span class="dot"></span> 6 modules</span>
        <span class="chip">Integrated workflow</span>
        <span class="chip">Stream-specific</span>
        <span class="chip">PASARPAVE link</span>
      </div>
    </div>

    <section class="section" style="padding-top:12px">
      <div class="wrap">
        <div class="sol-pipeline reveal" aria-label="Material recovery flow">
          ${FLOW.map(
            (f, i) => `
            <div class="sol-flow-step">
              <span class="sfs-icon">${icon(f.icon, 20)}</span>
              <strong>${f.label}</strong>
              <span>${f.desc}</span>
            </div>
            ${i < FLOW.length - 1 ? `<span class="sol-flow-arrow" aria-hidden="true">${icon("chevronRight", 16)}</span>` : ""}`
          ).join("")}
        </div>

        <div class="section-head split" style="margin-top:56px">
          <div>
            <span class="eyebrow alt">The six modules</span>
            <h2 class="display">Build your clean<br />market stack.</h2>
          </div>
          <p class="lede">Open any module to see its implementation route, operating requirements and the streams it serves. The modules reinforce each other — separation protects composting, composting protects plastic recovery.</p>
        </div>

        <div class="sol-grid">
          ${SOLUTIONS.map(
            (s, i) => `
            <article class="sol-card reveal" data-delay="${i % 3}">
              <div class="sol-head">
                <span class="solution-icon">${icon(s.icon, 24)}</span>
                <span class="sol-stage mono">${s.stage}</span>
              </div>
              <h3>${s.name}</h3>
              <p>${s.summary}</p>
              <ul class="mini-list">${s.bullets.slice(0, 3).map((b) => `<li>${b}</li>`).join("")}</ul>
              <button class="btn btn-ghost btn-sm sol-open" type="button" data-solution="${s.id}">
                View implementation route ${icon("arrowRight", 14)}
              </button>
            </article>`
          ).join("")}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="split-layout">
          <div>
            <span class="eyebrow">Match the stream</span>
            <h2 class="display" style="font-size:clamp(1.9rem,3.6vw,3rem)">Not every route<br />fits every material.</h2>
            <p class="lede" style="margin-top:14px">Waste composition decides which modules matter most. Use this matrix as an educational guide — real implementation requires local assessment, permits and material testing.</p>
            <div class="flex wrapflex" style="margin-top:22px">
              <a class="btn btn-primary" href="#/pavelab">See PASARPAVE lab ${icon("arrowRight", 15)}</a>
              <a class="btn btn-ghost" href="#/impact">Run the simulator</a>
            </div>
          </div>
          <div class="matrix">
            <div class="matrix-row matrix-head">
              <span>Stream</span><span>Primary route</span><span>Secondary</span>
            </div>
            ${CATEGORIES.map(
              (c) => `
              <div class="matrix-row">
                <span class="mx-name"><i style="background:${c.color}"></i>${c.name}</span>
                <span>${c.solution[0]}</span>
                <span class="muted">${c.solution[1] || "—"}</span>
              </div>`
            ).join("")}
          </div>
        </div>

        <div class="principles">
          <article class="principle reveal">
            <span class="mono">01</span>
            <h4>Separate first</h4>
            <p>No processor can recover quality that source mixing has already destroyed. Separation is the cheapest quality control available.</p>
          </article>
          <article class="principle reveal" data-delay="1">
            <span class="mono">02</span>
            <h4>Match scale to capacity</h4>
            <p>A route only works if collection, storage and processing capacity are aligned. Overflow reverses every upstream gain.</p>
          </article>
          <article class="principle reveal" data-delay="2">
            <span class="mono">03</span>
            <h4>Verify, don't assume</h4>
            <p>Compost maturity, recycled content and block performance must be tested. Demo values are hypotheses, never claims.</p>
          </article>
        </div>

        <div class="cta-band">
          <div>
            <span class="eyebrow alt">Next: material innovation</span>
            <h2 class="display" style="font-size:clamp(1.9rem,4vw,3.2rem)">From sorted waste to a paving prototype.</h2>
            <p class="lede" style="margin-top:12px">PASARPAVE explores two distinct laboratory routes — a plastic–mineral composite and a cement-based system. Visit the lab to understand equipment, process and testing.</p>
          </div>
          <a class="btn btn-primary btn-lg" href="#/pavelab">Enter PaveLab ${icon("arrowRight", 16)}</a>
        </div>
      </div>
    </section>
  `;

  root.querySelectorAll("[data-solution]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sol = SOLUTIONS.find((s) => s.id === btn.dataset.solution);
      if (!sol) return;
      const relevant = GALLERY_ITEMS.filter((g) => g.cat === "management" || g.cat === "pasar").slice(0, 3);
      openModal({
        label: sol.name,
        html: `
          <span class="eyebrow">${sol.stage}</span>
          <h3>${sol.name}</h3>
          <p>${sol.summary}</p>
          <div class="mp-grid" style="grid-template-columns:1fr 1fr;margin-top:20px">
            <div>
              <span>Operating requirements</span>
              <ul class="mini-list" style="margin-top:8px">${sol.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
            </div>
            <div>
              <span>Implementation sequence</span>
              <ol class="step-list" style="margin-top:8px">${sol.steps.map((s) => `<li>${s}</li>`).join("")}</ol>
            </div>
          </div>
          <div class="notice" style="margin-top:20px">
            ${icon("info", 16)}
            <span>Implementation is context-specific. Assess local regulations, labour, utilities, market demand and environmental permits before deployment.</span>
          </div>
          <div class="modal-actions">
            <a class="btn btn-primary" data-close-modal href="#/games?g=route">Practise this route ${icon("arrowRight", 14)}</a>
            <a class="btn btn-ghost" data-close-modal href="#/pavelab">See the laboratory</a>
          </div>`
      });
    });
  });

  initReveals(root);
  return null;
}
