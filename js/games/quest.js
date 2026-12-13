import { icon } from "../components/icons.js";
import { QUEST_ENDINGS, QUEST_NODES, QUEST_START_STATS, QUEST_STAT_INFO } from "../data/quest.js";
import { escapeHtml, clamp } from "../utils.js";
import { renderIntro } from "./kit.js";

const TOTAL_STEPS = 7;

export function mount(container, api) {
  let current = "start";
  let stats = { ...QUEST_START_STATS };
  let log = [];
  let step = 1;
  let betterCount = 0;
  let answered = false;
  let finished = false;

  renderIntro(container, api.game, {
    onStart: () => {
      current = "start";
      stats = { ...QUEST_START_STATS };
      log = [];
      step = 1;
      betterCount = 0;
      answered = false;
      paintNode();
    },
    onExit: () => api.onExit(),
    startLabel: "Begin day one",
    extra: `<p class="chart-note" style="margin-bottom:18px">Seven decisions, four indicators and no single perfect route. Choices that look cheap or fast often move the cost into cleanliness, trust or the environment — and those costs come back.</p>`,
  });

  function keyHandler(e) {
    if (finished || !container.querySelector("#questChoices")) return;
    const choices = container.querySelectorAll("#questChoices [data-choice]");
    if (!choices.length) return;
    const n = Number(e.key);
    if (!answered && n >= 1 && n <= choices.length) {
      e.preventDefault();
      choices[n - 1].click();
    } else if (answered && (e.key === "Enter" || e.key === "ArrowRight")) {
      e.preventDefault();
      container.querySelector("#questContinue")?.click();
    }
  }
  window.addEventListener("keydown", keyHandler);

  function statMarkup() {
    return Object.entries(QUEST_STAT_INFO)
      .map(([key, info]) => {
        const val = Math.round(stats[key]);
        return `<div class="qstat ${info.cls}">
          <div class="qs-top"><span>${info.label}</span><b>${val}</b></div>
          <div class="qs-bar"><i style="width:${val}%"></i></div>
        </div>`;
      })
      .join("");
  }

  function paintNode() {
    const node = QUEST_NODES[current];
    answered = false;
    container.innerHTML = `
      <div class="quest-shell">
        <div class="quest-scene">
          <div class="quest-visual">
            <img src="assets/img/${node.image}" alt="Illustrative scene of a traditional market" loading="lazy" />
            <div class="qv-grad"></div>
            <span class="qv-badge">${icon("route", 13)} ${escapeHtml(node.day)} · Decision ${step} of ${TOTAL_STEPS}</span>
          </div>
          <div class="quest-body">
            <span class="q-node">${escapeHtml(node.day).toUpperCase()} · ${escapeHtml(node.title).toUpperCase()}</span>
            <h3>${escapeHtml(node.title)}</h3>
            <p class="q-text">${escapeHtml(node.text)}</p>
            <div class="quest-choices" id="questChoices">
              ${node.choices
                .map(
                  (c, i) => `<button class="quest-choice" type="button" data-choice="${i}">
                    <span class="qk">${String.fromCharCode(65 + i)}</span>
                    <span><b>${escapeHtml(c.label)}</b><br><span class="small muted">${escapeHtml(c.detail)}</span></span>
                  </button>`
                )
                .join("")}
            </div>
            <div id="questFeedback"></div>
            <div class="quest-log">
              <h4>Decision log</h4>
              <ol id="questLog">${log.length ? log.map((l) => `<li>${escapeHtml(l)}</li>`).join("") : "<li>No decisions yet.</li>"}</ol>
            </div>
          </div>
        </div>
        <div class="quest-side">
          <div class="panel">
            <h3>Market indicators</h3>
            <p class="panel-sub" style="margin:4px 0 14px">All four indicators shape the final outcome.</p>
            <div id="questStats" style="display:grid;gap:13px">${statMarkup()}</div>
          </div>
          <div class="panel">
            <h3>Reading the trade-offs</h3>
            <p class="panel-sub" style="margin-top:6px">A decision can improve one indicator while damaging another. Short-term savings often show up later as cleanliness, trust or environmental costs.</p>
          </div>
          <div class="notice" style="padding:14px"><span>${icon("info", 17)}</span><span>This is a fictional learning scenario. It reflects common trade-offs, not a specific market's measured conditions.</span></div>
        </div>
      </div>`;
    const live = document.createElement("div");
    live.className = "sr-only";
    live.setAttribute("aria-live", "polite");
    live.textContent = `${node.title}. ${node.text}`;
    container.appendChild(live);

    container.querySelectorAll("[data-choice]").forEach((btn) =>
      btn.addEventListener("click", () => choose(Number(btn.dataset.choice)))
    );
  }

  function choose(index) {
    if (answered || finished) return;
    const node = QUEST_NODES[current];
    const choice = node.choices[index];
    if (!choice) return;
    answered = true;
    const deltaParts = [];
    Object.entries(choice.effects).forEach(([key, val]) => {
      stats[key] = clamp(stats[key] + val, 0, 100);
      deltaParts.push(
        `<span class="mono" style="color:${val >= 0 ? "var(--accent)" : "var(--err)"};border:1px solid var(--line);border-radius:999px;padding:3px 8px;font-size:.56rem">${val >= 0 ? "+" : ""}${val} ${QUEST_STAT_INFO[key].label}</span>`
      );
    });
    if (choice.better) betterCount += 1;
    log.push(`${node.title} — ${choice.label}`);
    const logEl = container.querySelector("#questLog");
    if (logEl) logEl.innerHTML = log.map((l) => `<li>${escapeHtml(l)}</li>`).join("");
    const statsEl = container.querySelector("#questStats");
    if (statsEl) statsEl.innerHTML = statMarkup();
    container.querySelectorAll("[data-choice]").forEach((b) => (b.disabled = true));
    const host = container.querySelector("#questFeedback");
    if (host) {
      host.innerHTML = `<div class="inline-feedback ${choice.better ? "" : "bad"}" style="margin-top:18px">
        <b>${choice.better ? "A stronger choice" : "A costly choice"}</b>
        <span>${escapeHtml(choice.feedback)}</span>
        <div class="flex wrapflex" style="margin-top:10px">${deltaParts.join("")}</div>
        <div class="end-actions" style="margin-top:14px;justify-content:flex-start">
          <button class="btn btn-primary btn-sm" type="button" id="questContinue">${choice.next === "end" ? "Close the month" : "Continue"} ${icon("arrowRight", 12)}</button>
        </div>
      </div>`;
      host.querySelector("#questContinue").addEventListener("click", () => advance(choice.next));
    }
    api.setStats([
      { label: "DECISION", value: `${step}/${TOTAL_STEPS}`, accent: true, keep: true },
      { label: "CLEAN", value: `${Math.round(stats.cleanliness)}%`, keep: true },
      { label: "AVG", value: `${avg()}%` },
    ]);
  }

  function advance(next) {
    if (finished) return;
    if (next === "end") {
      finish();
      return;
    }
    const node = QUEST_NODES[next];
    if (!node) {
      finish();
      return;
    }
    current = next;
    step += 1;
    paintNode();
    container.scrollIntoView?.({ block: "start" });
    api.setStats([
      { label: "DECISION", value: `${step}/${TOTAL_STEPS}`, accent: true, keep: true },
      { label: "CLEAN", value: `${Math.round(stats.cleanliness)}%`, keep: true },
      { label: "AVG", value: `${avg()}%` },
    ]);
  }

  function avg() {
    return Math.round(Object.values(stats).reduce((s, v) => s + v, 0) / 4);
  }

  function finish() {
    if (finished) return;
    finished = true;
    const average = avg();
    const ending = QUEST_ENDINGS.find((e) => average >= e.min) || QUEST_ENDINGS[QUEST_ENDINGS.length - 1];
    const won = average >= 46;
    api.finish({
      score: Math.round(average * 10 + betterCount * 20),
      accuracy: average,
      won,
      achievement: null,
      title: ending.title,
      message: `${ending.text} Final average: ${average}/100 across cleanliness, sorting, budget and environment. You chose the stronger option ${betterCount} of ${log.length} times — consistency, not one dramatic decision, moved the system.`,
      stats: [
        { label: "Final average", value: `${average}/100` },
        { label: "Strong choices", value: `${betterCount}/${log.length}` },
        { label: "Grade", value: ending.grade },
      ],
    });
  }

  return () => {
    finished = true;
    window.removeEventListener("keydown", keyHandler);
  };
}
