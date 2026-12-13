import { icon } from "../components/icons.js";
import { gameCover } from "../components/art.js";
import { escapeHtml } from "../utils.js";

export function renderIntro(container, game, { onStart, onExit = null, extra = "", startLabel = "Start game" } = {}) {
  container.innerHTML = `
    <div class="game-intro">
      <div class="gi-art">${gameCover(game)}</div>
      <span class="eyebrow">GAME ${game.num} · ${game.category.toUpperCase()} · ${game.difficulty.toUpperCase()}</span>
      <h1>${escapeHtml(game.name)}</h1>
      <p class="gi-copy">${escapeHtml(game.description)}</p>
      <dl class="intro-facts">
        <div class="if"><dt>Difficulty</dt><dd>${game.difficulty}</dd></div>
        <div class="if"><dt>Duration</dt><dd>${game.duration}</dd></div>
        <div class="if"><dt>Controls</dt><dd>${game.controls}</dd></div>
      </dl>
      <div class="intro-objectives">
        <h4>Learning objectives</h4>
        <ul>${game.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join("")}</ul>
      </div>
      ${extra}
      <div class="flex wrapflex" style="margin-top:8px">
        <button class="btn btn-primary btn-lg" type="button" id="giStart">${startLabel} ${icon("play", 15)}</button>
        <button class="btn btn-ghost btn-lg" type="button" id="giExit">Back to Game Center</button>
      </div>
      <p class="chart-note" style="margin-top:18px">Progress and XP are stored locally in this browser. Camera and hand tracking, when offered, run entirely on your device.</p>
    </div>`;
  container.querySelector("#giStart")?.addEventListener("click", onStart);
  if (onExit) container.querySelector("#giExit")?.addEventListener("click", onExit);
}

export function feedbackBlock(kind, title, text) {
  return `<div class="inline-feedback ${kind === "bad" ? "bad" : ""}">
    <b>${escapeHtml(title)}</b>
    <span>${text}</span>
  </div>`;
}
