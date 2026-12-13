import { icon } from "../components/icons.js";
import { wasteArt } from "../components/art.js";
import { CASES, VERDICTS } from "../data/detective.js";
import { escapeHtml } from "../utils.js";
import { renderIntro, feedbackBlock } from "./kit.js";

export function mount(container, api) {
  let index = 0;
  let score = 0;
  let correct = 0;
  let streak = 0;
  let bestStreak = 0;
  let answered = false;
  let finished = false;

  renderIntro(container, api.game, {
    onStart: () => {
      index = 0;
      score = 0;
      correct = 0;
      streak = 0;
      bestStreak = 0;
      answered = false;
      paintCase();
    },
    onExit: () => api.onExit(),
    startLabel: "Open the first case",
    extra: `<p class="chart-note" style="margin-bottom:18px">Five possible verdicts. A clean surface is not proof of material identity, and a dry-looking sample is not automatically suitable. Decide what the sample actually needs next.</p>`,
  });
  window.addEventListener("keydown", keyHandler);

  function keyHandler(e) {
    if (finished || !container.querySelector("#verdictList")) return;
    const n = Number(e.key);
    if (!answered && n >= 1 && n <= VERDICTS.length) {
      e.preventDefault();
      choose(VERDICTS[n - 1].code);
    } else if (answered && (e.key === "Enter" || e.key === "ArrowRight")) {
      e.preventDefault();
      next();
    }
  }

  function updateStats() {
    api.setStats([
      { label: "CASE", value: `${Math.min(index + 1, CASES.length)}/${CASES.length}`, accent: true, keep: true },
      { label: "CORRECT", value: `${correct}`, keep: true },
      { label: "SCORE", value: String(score) },
    ]);
  }

  function paintCase() {
    const c = CASES[index];
    answered = false;
    container.innerHTML = `
      <div class="det-layout">
        <div class="case-card">
          <div class="case-art">
            ${wasteArt(c.art)}
            <span class="case-tag">${escapeHtml(c.tag)}</span>
          </div>
          <div class="case-body">
            <span class="cb-id">CASE ${String(index + 1).padStart(2, "0")} / ${CASES.length}</span>
            <h3>${escapeHtml(c.title)}</h3>
            <p>${escapeHtml(c.notes)}</p>
            <div class="case-facts">
              <div class="cf"><span>Material</span><b>${escapeHtml(c.material)}</b></div>
              <div class="cf"><span>Condition</span><b>${escapeHtml(c.condition)}</b></div>
              <div class="cf"><span>Origin</span><b>${escapeHtml(c.origin)}</b></div>
            </div>
          </div>
        </div>
        <div class="det-side" style="display:grid;gap:14px">
          <div class="panel">
            <div class="flex" style="justify-content:space-between;align-items:baseline;gap:8px">
              <h3>Your verdict</h3>
              <span class="mono small">KEYS 1–5</span>
            </div>
            <p class="panel-sub" style="margin:4px 0 14px">What should happen to this sample next?</p>
            <div class="verdict-list" id="verdictList">
              ${VERDICTS.map(
                (v, i) => `<button class="verdict-btn" type="button" data-verdict="${v.code}">
                  <span class="vb-ico">${icon(v.icon, 14)}</span>
                  <span class="flex" style="justify-content:space-between;align-items:center;gap:8px">
                    <span>${escapeHtml(v.label)}</span>
                    <span class="mono" style="font-size:.55rem;color:var(--muted)">${i + 1}</span>
                  </span>
                </button>`
              ).join("")}
            </div>
          </div>
          <div id="detFeedback"></div>
          <div class="panel">
            <div class="case-progress" aria-label="Cases answered">
              ${CASES.map((x, i) => `<i class="${i < index ? "done" : ""}"></i>`).join("")}
            </div>
            <p class="panel-sub" style="margin-top:10px">A verdict is a routing decision, not a guarantee of quality. Identification, cleaning and assessment stay separate for a reason.</p>
          </div>
          <div class="notice" style="padding:14px"><span>${icon("shield", 17)}</span><span>PASARPAVE routes depend on verified material and tested formulations. A visual verdict alone never certifies a product or confirms a standard.</span></div>
        </div>
      </div>`;
    container.querySelectorAll("[data-verdict]").forEach((btn) =>
      btn.addEventListener("click", () => choose(btn.dataset.verdict))
    );
    updateStats();
  }

  function choose(code) {
    if (answered || finished) return;
    answered = true;
    const c = CASES[index];
    const good = code === c.correct;
    const buttons = container.querySelectorAll("[data-verdict]");
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.verdict === c.correct) b.classList.add("correct");
      if (b.dataset.verdict === code && !good) b.classList.add("wrong");
    });
    if (good) {
      correct += 1;
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      score += 100 + Math.max(0, streak - 1) * 25;
      api.toast(`Verdict correct · streak ${streak}.`);
    } else {
      streak = 0;
      score = Math.max(0, score - 20);
      api.toast("Not this verdict — read the reasoning.", { bad: true });
    }
    const host = container.querySelector("#detFeedback");
    if (host) {
      host.innerHTML = `
        ${feedbackBlock(good ? "good" : "bad", good ? `Correct · ${VERDICTS.find((v) => v.code === c.correct).label}` : `Correct verdict: ${VERDICTS.find((v) => v.code === c.correct).label}`, c.explanation)}
        <div class="flex wrapflex" style="margin-top:12px">
          <button class="btn btn-primary btn-sm" type="button" id="detNext">${index === CASES.length - 1 ? "See results" : "Next case"} ${icon("arrowRight", 12)}</button>
          <span class="mono small" style="align-self:center;color:var(--muted)">ENTER</span>
        </div>`;
      host.querySelector("#detNext").addEventListener("click", next);
    }
    updateStats();
  }

  function next() {
    if (!answered || finished) return;
    if (index >= CASES.length - 1) {
      finish();
      return;
    }
    index += 1;
    paintCase();
    container.scrollIntoView?.({ block: "start" });
  }

  function finish() {
    finished = true;
    window.removeEventListener("keydown", keyHandler);
    const accuracy = Math.round((correct / CASES.length) * 100);
    api.finish({
      score,
      accuracy,
      won: true,
      achievement: "material_explorer",
      title: "The evidence decides.",
      message: `Ten cases reviewed, ${correct} correct verdicts and a best streak of ${bestStreak}. The recurring pattern: appearance is not identification, contamination must be addressed before processing, and composite or non-target materials need a different route — not a shortcut.`,
      stats: [
        { label: "Correct verdicts", value: `${correct}/10` },
        { label: "Accuracy", value: `${accuracy}%` },
        { label: "Streak", value: `×${bestStreak}` },
      ],
    });
  }

  return () => {
    finished = true;
    window.removeEventListener("keydown", keyHandler);
  };
}
