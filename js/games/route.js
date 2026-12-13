import { icon } from "../components/icons.js";
import { ROUTE_LEVELS } from "../data/route.js";
import { escapeHtml, shuffle } from "../utils.js";
import { renderIntro, feedbackBlock } from "./kit.js";

export function mount(container, api) {
  let levelIndex = 0;
  let lives = 3;
  let hand = [];
  let placed = 0;
  let correctTotal = 0;
  let wrongTotal = 0;
  let score = 0;
  let finished = false;
  let levelDone = false;
  const timers = [];

  renderIntro(container, api.game, {
    onStart: () => beginLevel(0),
    onExit: () => api.onExit(),
    startLabel: "Rebuild the first route",
    extra: `<p class="chart-note" style="margin-bottom:18px">Four market waste streams. Four sequences. One card in each hand does not belong at all — choose the order by what the material actually needs, not by what sounds efficient.</p>`,
  });

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function beginLevel(index) {
    levelIndex = index;
    lives = 3;
    placed = 0;
    levelDone = false;
    const level = ROUTE_LEVELS[levelIndex];
    hand = shuffle([...level.correct.map((c) => ({ ...c, bad: false })), { ...level.distractor, id: "__bad__", bad: true }]);
    paintLevel();
    updateStats();
  }

  function updateStats() {
    api.setStats([
      { label: "SCORE", value: String(score), accent: true, keep: true },
      { label: "LIVES", value: "♥".repeat(Math.max(0, lives)), warn: lives === 1, keep: true },
      { label: "ROUTE", value: `${levelIndex + 1}/4` },
      { label: "PLACED", value: `${placed}/${ROUTE_LEVELS[levelIndex].correct.length}` },
    ]);
  }

  function paintLevel() {
    const level = ROUTE_LEVELS[levelIndex];
    container.innerHTML = `
      <div class="route-layout">
        <div class="route-board">
          <div class="flex wrapflex" style="justify-content:space-between;align-items:center;margin-bottom:10px">
            <span class="eyebrow">ROUTE ${levelIndex + 1} / 4 · ${level.name.toUpperCase()}</span>
            <span class="mono small">SCORE ${score}</span>
          </div>
          <h2 style="font-size:clamp(1.2rem,2vw,1.6rem);margin-bottom:8px">${escapeHtml(level.name)}</h2>
          <p class="panel-sub" style="max-width:60ch">${escapeHtml(level.intro)}</p>
          <div class="route-slots" id="routeSlots" aria-label="Route sequence">
            ${level.correct
              .map(
                (step, i) => `<div class="route-slot ${i < placed ? "filled" : ""} ${i === placed ? "current" : ""}" data-slot="${i}">
                  ${i < placed ? escapeHtml(level.correct[i].label) : `STEP ${i + 1}`}
                </div>${i < level.correct.length - 1 ? `<span class="route-arrow">${icon("chevronRight", 14)}</span>` : ""}`
              )
              .join("")}
          </div>
          <div class="route-hand" id="routeHand">
            ${hand
              .map(
                (card, i) => `<button class="route-card" type="button" data-card="${i}">
                  <span>${escapeHtml(card.label)}</span>
                  <small>${escapeHtml(card.hint)}</small>
                </button>`
              )
              .join("")}
          </div>
          <div id="routeFeedback"></div>
        </div>
        <div class="route-side">
          <div class="panel">
            <h3>Lives</h3>
            <div class="route-lives" id="routeLives" style="margin-top:10px">
              ${[0, 1, 2].map((i) => `<i class="${i < lives ? "" : "lost"}"></i>`).join("")}
            </div>
            <p class="panel-sub" style="margin-top:10px">Three misplaced cards end the attempt. Lives reset on the next route.</p>
          </div>
          <div class="panel">
            <h3>How to build the route</h3>
            <p class="panel-sub" style="margin-top:6px">Read the cards, then click them in the order the material must move. Every route starts at collection and ends with a quality or destination check. The extra card describes a shortcut that should never happen.</p>
          </div>
          <div class="case-progress" aria-label="Routes completed">
            ${ROUTE_LEVELS.map((l, i) => `<i class="${i < levelIndex ? "done" : ""}"></i>`).join("")}
          </div>
          <div class="notice" style="padding:14px"><span>${icon("shield", 17)}</span><span>Industrial processing and authorised disposal are not the same as open burning or informal dumping. Routes must end at a controlled destination.</span></div>
        </div>
      </div>`;

    container.querySelectorAll("[data-card]").forEach((btn) =>
      btn.addEventListener("click", () => pickCard(Number(btn.dataset.card), btn))
    );
  }

  function pickCard(index, btn) {
    if (finished || levelDone) return;
    const level = ROUTE_LEVELS[levelIndex];
    const card = hand[index];
    if (!card || btn.classList.contains("used")) return;
    const expected = level.correct[placed];
    if (!card.bad && card.id === expected.id) {
      placed += 1;
      correctTotal += 1;
      score += 100;
      btn.classList.add("used");
      const slots = container.querySelectorAll("[data-slot]");
      slots.forEach((slot, i) => {
        slot.classList.toggle("filled", i < placed);
        slot.classList.toggle("current", i === placed);
        if (i < placed) slot.textContent = level.correct[i].label;
      });
      const feedback = container.querySelector("#routeFeedback");
      if (feedback) feedback.innerHTML = feedbackBlock("good", expected.label, expected.hint);
      updateStats();
      if (placed === level.correct.length) {
        levelDone = true;
        later(levelComplete, 550);
      }
      return;
    }

    lives -= 1;
    wrongTotal += 1;
    score = Math.max(0, score - 25);
    if (card.bad) btn.classList.add("used");
    const feedback = container.querySelector("#routeFeedback");
    if (feedback) {
      if (card.bad) {
        feedback.innerHTML = feedbackBlock("bad", "This is not part of a safe route", card.hint);
        api.toast("That shortcut does not belong in a recovery route.", { bad: true });
      } else {
        feedback.innerHTML = feedbackBlock(
          "bad",
          `Too early for ${card.label}`,
          `Think about what the material needs first. ${expected ? `The next step in this route is about "${expected.label.toLowerCase()}" — but use the process logic, not the slot name.` : ""}`
        );
        api.toast("That step comes later in the sequence.", { bad: true });
      }
    }
    const livesHost = container.querySelector("#routeLives");
    if (livesHost) {
      livesHost.innerHTML = [0, 1, 2].map((i) => `<i class="${i < lives ? "" : "lost"}"></i>`).join("");
    }
    updateStats();
    if (lives <= 0) {
      finished = true;
      later(
        () =>
          api.finish({
            score,
            accuracy: correctTotal + wrongTotal ? Math.round((correctTotal / (correctTotal + wrongTotal)) * 100) : 0,
            won: false,
            title: "The route collapsed.",
            message: `Three sequence errors ended route ${levelIndex + 1}. A recovery route is only as strong as its weakest ordering: skipping identification, cleaning or quality checks sends contaminated material forward.`,
            stats: [
              { label: "Correct steps", value: String(correctTotal) },
              { label: "Routes", value: `${levelIndex}/4` },
              { label: "Errors", value: String(wrongTotal) },
            ],
          }),
        700
      );
    }
  }

  function levelComplete() {
    if (finished) return;
    const level = ROUTE_LEVELS[levelIndex];
    const bonus = 150 + lives * 40;
    score += bonus;
    const last = levelIndex === ROUTE_LEVELS.length - 1;
    container.innerHTML = `
      <div class="panel" style="max-width:680px;margin:30px auto;text-align:center;padding:clamp(22px,4vw,40px)">
        <div class="end-orb" style="width:74px;height:74px;margin-bottom:18px">${icon("check", 30)}</div>
        <span class="eyebrow">ROUTE ${levelIndex + 1} COMPLETE</span>
        <h2 style="font-size:1.7rem;margin:8px 0 10px">${escapeHtml(level.name)} rebuilt.</h2>
        <p class="panel-sub" style="max-width:52ch;margin:0 auto 6px">${escapeHtml(level.knowledge)}</p>
        <div class="inline-feedback" style="text-align:left;margin-top:18px"><b>Process insight</b><span>${escapeHtml(level.correct.map((s) => s.label).join(" → "))}</span></div>
        <div class="end-stats" style="margin-top:18px">
          <div class="es"><b>+${bonus}</b><span>Step bonus</span></div>
          <div class="es"><b>${lives}</b><span>Lives left</span></div>
          <div class="es"><b>${score}</b><span>Total score</span></div>
        </div>
        <div class="end-actions">
          <button class="btn btn-primary" type="button" id="routeNext">${last ? "Finish route set" : "Next route"} ${icon("arrowRight", 14)}</button>
          <button class="btn btn-ghost" type="button" data-back>Game Center</button>
        </div>
      </div>`;
    container.querySelector("#routeNext").addEventListener("click", () => {
      if (last) {
        finished = true;
        api.finish({
          score,
          accuracy: Math.round((correctTotal / Math.max(1, correctTotal + wrongTotal)) * 100),
          won: true,
          title: "Every stream knows its path.",
          message: `All four routes rebuilt: plastic, organic, paper and the integrated market system. ${correctTotal} steps placed correctly, ${wrongTotal} sequence errors and ${score} points. The critical pattern is consistent — collect, separate, identify or remove contaminants, process, then verify the output.`,
          stats: [
            { label: "Correct steps", value: String(correctTotal) },
            { label: "Lives used", value: String(wrongTotal) },
            { label: "Routes", value: "4/4" },
          ],
        });
      } else {
        beginLevel(levelIndex + 1);
      }
    });
    container.querySelector("[data-back]").addEventListener("click", () => api.onExit());
    updateStats();
  }

  return () => {
    finished = true;
    timers.forEach(clearTimeout);
    timers.length = 0;
  };
}
