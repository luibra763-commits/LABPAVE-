import { icon } from "../components/icons.js";
import { wasteArt } from "../components/art.js";
import { unlock } from "../store.js";
import { $, escapeHtml, shuffle, prefersReducedMotion } from "../utils.js";
import { renderIntro } from "./kit.js";

const BINS = [
  { id: "organic", name: "Organic", sub: "FOOD & GARDEN", icon: "leaf", color: "#B8E986" },
  { id: "plastic", name: "Plastic", sub: "PACKAGING", icon: "bottle", color: "#20C9D2" },
  { id: "paper", name: "Paper", sub: "FIBRE & BOARD", icon: "paper", color: "#E9D5A8" },
  { id: "glass", name: "Glass", sub: "CONTAINERS", icon: "glass", color: "#8FA3FF" },
  { id: "metal", name: "Metal", sub: "CANS & TINS", icon: "metal", color: "#F2B84B" },
  { id: "residual", name: "Residual", sub: "NOT RECOVERABLE", icon: "trash", color: "#F16B66" },
];

const ITEMS = [
  { name: "Banana peel", kind: "banana", cat: "organic", note: "Fruit residue belongs in organic collection when it is free of packaging." },
  { name: "Cabbage leaves", kind: "leaves", cat: "organic", note: "Clean vegetable trimmings are ideal compost feedstock." },
  { name: "Tomato scraps", kind: "food", cat: "organic", note: "High-moisture organic waste decomposes quickly and must be handled the same day." },
  { name: "Rice leftovers", kind: "food", cat: "organic", note: "Food residues are organic — but remove any plastic or foam packaging first." },
  { name: "Corn husks", kind: "leaves", cat: "organic", note: "Plant trimmings can be composted when separated from plastic ties." },
  { name: "Clear drink bottle", kind: "bottle", cat: "plastic", note: "Empty and rinse. Polymer identity still needs verification before recovery." },
  { name: "Plastic carry bag", kind: "bag", cat: "plastic", note: "Flexible film is hard to recycle. Never burn it; follow local collection rules." },
  { name: "Yogurt cup", kind: "bottle", cat: "plastic", note: "Remove residue and check the polymer code before routing to recycling." },
  { name: "Shampoo bottle", kind: "bottle", cat: "plastic", note: "Empty the container; caps and pumps may need separate handling." },
  { name: "Instant noodle wrapper", kind: "bag", cat: "plastic", note: "Multi-layer packaging may not be recyclable — contamination matters." },
  { name: "Cardboard box", kind: "cardboard", cat: "paper", note: "Keep dry and flatten. Wet or greasy fibre loses value." },
  { name: "Newspaper", kind: "carton", cat: "paper", note: "Clean, dry paper can be repulped." },
  { name: "Paper bag", kind: "carton", cat: "paper", note: "Dry paper bags are recyclable; greasy bags are not." },
  { name: "Egg carton", kind: "carton", cat: "paper", note: "Clean moulded pulp belongs with paper fibre." },
  { name: "Sauce jar", kind: "jar", cat: "glass", note: "Intact glass can be reused or recycled. Broken glass must be handled safely." },
  { name: "Glass beverage bottle", kind: "jar", cat: "glass", note: "Separate cullet carefully — glass shards contaminate other streams." },
  { name: "Jam jar", kind: "jar", cat: "glass", note: "Empty the jar; metal lids go with metal where accepted." },
  { name: "Aluminium can", kind: "can", cat: "metal", note: "Empty cans are highly recoverable. Do not burn or bury them." },
  { name: "Tin food can", kind: "can", cat: "metal", note: "Rinse and remove sharp lid edges before collection." },
  { name: "Metal bottle cap", kind: "can", cat: "metal", note: "Small metal items can be collected with metal where facilities allow." },
  { name: "Foam food box", kind: "styrofoam", cat: "residual", note: "Expanded polystyrene is rarely recovered and must not be burned." },
  { name: "Used battery", kind: "battery", cat: "residual", note: "Hazardous — store separately and hand to authorised collection. Never in organics." },
  { name: "Broken ceramic plate", kind: "mixed", cat: "residual", note: "Ceramics are not glass recycling. Wrap safely and follow residual disposal rules." },
  { name: "Used tissue", kind: "mixed", cat: "residual", note: "Soiled fibre cannot be recycled and belongs in residual waste." },
  { name: "Old phone charger", kind: "ewaste", cat: "residual", note: "Electronic waste needs authorised handling for materials and safety." },
  { name: "Dirty food wrapper", kind: "bag", cat: "residual", note: "Heavy food contamination makes recovery unrealistic; dispose responsibly." },
  { name: "Pineapple crown", kind: "leaves", cat: "organic", note: "Bulky plant material can be composted or processed as organic feedstock." },
  { name: "Melon rind", kind: "food", cat: "organic", note: "Separate from plastic wrap and collect with organics." },
  { name: "Detergent bottle", kind: "bottle", cat: "plastic", note: "Triple-rinse according to local guidance; never mix with food waste." },
  { name: "Receipt paper", kind: "carton", cat: "residual", note: "Thermal receipt paper is often not recyclable with standard paper fibre." },
];

const LEVELS = [
  { n: 1, count: 8, time: 70 },
  { n: 2, count: 10, time: 66 },
  { n: 3, count: 12, time: 62 },
  { n: 4, count: 14, time: 58 },
  { n: 5, count: 16, time: 54 },
];

export function mount(container, api) {
  renderIntro(container, api.game, {
    onStart: () => startLevel(0),
    onExit: () => api.onExit(),
  });

  let level = 0;
  let items = [];
  let cursor = 0;
  let score = 0;
  let lives = 3;
  let combo = 0;
  let bestCombo = 0;
  let correct = 0;
  let attempts = 0;
  let timeLeft = 0;
  let timer = null;
  let busy = false;
  let over = false;
  let paused = false;
  const timeouts = [];
  let keyHandler = null;

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    timeouts.push(id);
    return id;
  }

  function cleanupTimers() {
    timeouts.forEach(clearTimeout);
    timeouts.length = 0;
    if (timer) clearInterval(timer);
    timer = null;
    if (keyHandler) window.removeEventListener("keydown", keyHandler);
    keyHandler = null;
  }

  const onPause = (e) => {
    paused = Boolean(e.detail?.paused);
  };
  window.addEventListener("pavelab:pause", onPause);

  function updateStats() {
    const scoreEl = container.querySelector("#sortScoreHud");
    if (scoreEl) scoreEl.textContent = String(score);
    const livesEl = container.querySelector("#sortLivesHud");
    if (livesEl) livesEl.textContent = "♥".repeat(Math.max(0, lives));
    const timerEl = container.querySelector("#sortTimer");
    if (timerEl) timerEl.textContent = `${timeLeft}s`;
    api.setStats([
      { label: "SCORE", value: score, accent: true, keep: true },
      { label: "LIVES", value: "♥".repeat(Math.max(0, lives)), warn: lives === 1, keep: true },
      { label: "LEVEL", value: `${level + 1}/5` },
      { label: "TIME", value: `${timeLeft}s` },
    ]);
  }

  function startLevel(index) {
    cleanupTimers();
    level = index;
    const conf = LEVELS[level];
    items = shuffle(ITEMS).slice(0, conf.count);
    cursor = 0;
    combo = 0;
    timeLeft = conf.time;
    busy = false;
    over = false;
    if (index === 0) {
      score = 0;
      lives = 3;
      correct = 0;
      attempts = 0;
      bestCombo = 0;
    }
    paintArena();
    renderCurrent();
    updateStats();
    timer = setInterval(() => {
      if (over || paused) return;
      timeLeft -= 1;
      updateStats();
      const t = container.querySelector("#sortTimer");
      if (t) t.textContent = `${Math.max(0, timeLeft)}s`;
      if (timeLeft <= 0) {
        fail("Time ran out", `The market queue kept growing. You sorted ${correct} of ${attempts} items correctly before the clock stopped.`);
      }
    }, 1000);
    keyHandler = (e) => {
      if (!container.isConnected || paused) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 6) {
        e.preventDefault();
        choose(BINS[n - 1].id);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        choose(BINS[(BINS.findIndex((b) => b.id === selectedCat()) + 1) % 6].id);
      }
    };
    window.addEventListener("keydown", keyHandler);
  }

  function paintArena() {
    container.innerHTML = `
      <div class="sort-hud">
        <div class="flex wrapflex" style="gap:14px">
          <div class="sort-level" aria-label="Level ${level + 1} of 5">
            ${LEVELS.map((l, i) => `<i class="${i <= level ? "done" : ""}"></i>`).join("")}
          </div>
          <span class="mono" style="font-size:.62rem;letter-spacing:.14em">LEVEL ${level + 1} · ${LEVELS[level].count} ITEMS</span>
        </div>
        <div class="flex wrapflex" style="gap:10px">
          <span class="mono small">SCORE <b id="sortScoreHud" style="color:var(--hi)">${score}</b></span>
          <span class="mono small">LIVES <b id="sortLivesHud" style="color:var(--err)">${"♥".repeat(Math.max(0, lives))}</b></span>
          <span class="mono small" id="sortTimer">${timeLeft}s</span>
        </div>
      </div>
      <div class="sort-arena">
        <div class="sort-stage-card">
          <div class="sort-market"><img src="assets/img/market-produce-waste.jpg" alt="" /></div>
          <div class="sort-stage-top"><span>STALL QUEUE · MIXED WASTE</span><span>DRAG OR PRESS 1–6</span></div>
          <div class="sort-item-wrap" id="sortItemWrap"></div>
          <div class="sort-queue" id="sortQueue" aria-hidden="true"></div>
          <div class="sort-feedback-overlay" id="sortFeedback" hidden></div>
        </div>
        <div class="sort-bins" id="sortBins">
          ${BINS.map(
            (b) => `<button class="sort-bin" type="button" data-bin="${b.id}" style="--binc:${b.color}" aria-label="Put item in ${b.name}">
              <span class="bin-ico" style="color:${b.color}">${icon(b.icon, 19)}</span>
              <b>${b.name}</b>
              <small>${b.sub}</small>
              <span class="bin-count" data-count="${b.id}">0</span>
            </button>`
          ).join("")}
        </div>
      </div>
      <div class="sort-info">
        <div class="sort-combo" id="sortCombo">STREAK ×0</div>
        <div class="sort-help">Drag the item onto a bin, tap to select then tap a bin, or press <kbd>1</kbd>–<kbd>6</kbd>. Wrong answers cost a life.</div>
      </div>`;
    container.querySelectorAll("[data-bin]").forEach((bin) => {
      bin.addEventListener("click", () => choose(bin.dataset.bin));
      bin.addEventListener("dragover", (e) => {
        e.preventDefault();
        bin.classList.add("over");
      });
      bin.addEventListener("dragleave", () => bin.classList.remove("over"));
      bin.addEventListener("drop", (e) => {
        e.preventDefault();
        bin.classList.remove("over");
        choose(bin.dataset.bin);
      });
    });
  }

  function renderCurrent() {
    const wrap = container.querySelector("#sortItemWrap");
    const queue = container.querySelector("#sortQueue");
    if (!wrap) return;
    const item = items[cursor];
    if (!item) {
      levelCleared();
      return;
    }
    wrap.innerHTML = `
      <div class="sort-item" id="sortItem" draggable="true" tabindex="0" role="button" aria-label="${escapeHtml(item.name)}. Select this item, then choose a bin.">
        <div class="si-art">${wasteArt(item.kind)}</div>
        <div class="si-name">${escapeHtml(item.name)}</div>
        <span class="si-hint">DRAG · TAP · KEYS</span>
      </div>`;
    const token = wrap.querySelector("#sortItem");
    token.addEventListener("click", () => {
      if (busy) return;
      token.classList.toggle("selected");
    });
    token.addEventListener("dragstart", (e) => {
      if (busy) {
        e.preventDefault();
        return;
      }
      e.dataTransfer.setData("text/plain", item.cat);
      e.dataTransfer.effectAllowed = "move";
      token.classList.add("dragging", "selected");
    });
    token.addEventListener("dragend", () => token.classList.remove("dragging"));
    if (queue) {
      queue.innerHTML = items
        .slice(cursor + 1, cursor + 4)
        .map((it) => `<span class="sq" title="${escapeHtml(it.name)}">${wasteArt(it.kind)}</span>`)
        .join("");
    }
    updateStats();
  }

  function selectedCat() {
    const sel = container.querySelector(".sort-item.selected");
    return sel ? items[cursor]?.cat : null;
  }

  function choose(cat) {
    if (busy || over || paused) return;
    const item = items[cursor];
    if (!item) return;
    const bins = container.querySelectorAll("[data-bin]");
    const selectedToken = container.querySelector(".sort-item.selected");
    if (!selectedToken) {
      const token = container.querySelector("#sortItem");
      if (token) {
        token.classList.add("selected");
        flash(token);
      }
      return;
    }
    busy = true;
    attempts += 1;
    const good = cat === item.cat;
    const bin = container.querySelector(`[data-bin="${cat}"]`);
    const feedback = container.querySelector("#sortFeedback");
    const countEl = container.querySelector(`[data-count="${cat}"]`);

    if (good) {
      correct += 1;
      combo += 1;
      bestCombo = Math.max(bestCombo, combo);
      score += 100 + (combo - 1) * 20;
      if (correct === 1) unlock("first_sort");
      if (countEl) countEl.textContent = String(Number(countEl.textContent || 0) + 1);
      bin?.classList.add("over");
      showFeedback(true, `Correct · ${item.name}`, item.note);
      burst(container.querySelector(".sort-item-wrap"), `+${100 + (combo - 1) * 20}`);
    } else {
      combo = 0;
      lives -= 1;
      score = Math.max(0, score - 25);
      bin?.style.setProperty("border-color", "var(--err)");
      const right = container.querySelector(`[data-bin="${item.cat}"]`);
      right?.classList.add("over");
      showFeedback(false, `Not ${cat} · ${item.name} is ${item.cat}`, item.note);
    }
    const comboEl = container.querySelector("#sortCombo");
    if (comboEl) comboEl.textContent = `STREAK ×${combo}${combo >= 3 ? " · ON FIRE" : ""}`;
    updateStats();

    later(() => {
      busy = false;
      bins.forEach((b) => {
        b.classList.remove("over");
        b.style.removeProperty("border-color");
      });
      if (over) return;
      if (lives <= 0) {
        fail("The queue overwhelmed you", `Three mistakes ended the round. Final streak ×${bestCombo}; ${correct} items sorted correctly.`);
        return;
      }
      cursor += 1;
      renderCurrent();
    }, good ? 720 : 1500);
  }

  function flash(el) {
    if (prefersReducedMotion()) return;
    el.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.03)" }, { transform: "scale(1)" }],
      { duration: 320, easing: "ease-out" }
    );
  }

  function burst(wrap, text) {
    if (!wrap) return;
    const el = document.createElement("div");
    el.className = "combo-burst";
    el.textContent = text;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  function showFeedback(good, title, note) {
    const fb = container.querySelector("#sortFeedback");
    if (!fb) return;
    fb.hidden = false;
    fb.className = `sort-feedback-overlay ${good ? "" : "bad"}`;
    fb.innerHTML = `<b>${escapeHtml(title)}</b><span>${escapeHtml(note)}</span>`;
    later(() => {
      fb.hidden = true;
    }, good ? 650 : 1350);
  }

  function levelCleared() {
    if (over) return;
    over = true;
    if (timer) clearInterval(timer);
    timer = null;
    if (level >= LEVELS.length - 1) {
      finish(true);
      return;
    }
    const accuracy = attempts ? Math.round((correct / attempts) * 100) : 0;
    container.innerHTML = `
      <div class="game-end">
        <div class="end-orb">${icon("check", 34)}</div>
        <div class="end-score">${score}</div>
        <div class="end-label">LEVEL ${level + 1} CLEARED</div>
        <h2>Queue cleared.</h2>
        <p>${LEVELS[level].count} items sorted across level ${level + 1}. Lives remaining: ${lives}. The next level arrives faster.</p>
        <div class="end-stats">
          <div class="es"><b>${accuracy}%</b><span>Accuracy</span></div>
          <div class="es"><b>×${bestCombo}</b><span>Best streak</span></div>
          <div class="es"><b>${lives}</b><span>Lives left</span></div>
        </div>
        <div class="end-actions">
          <button class="btn btn-primary" type="button" id="sortNextLevel">Level ${level + 2} ${icon("arrowRight", 14)}</button>
          <button class="btn btn-ghost" type="button" id="sortStop">End session</button>
        </div>
      </div>`;
    $("#sortNextLevel", container)?.addEventListener("click", () => startLevel(level + 1));
    $("#sortStop", container)?.addEventListener("click", () => finish(true));
  }

  function fail(title, message) {
    if (over) return;
    over = true;
    cleanupTimers();
    finish(false, title, message);
  }

  function finish(won, title, message) {
    over = true;
    cleanupTimers();
    const accuracy = attempts ? Math.round((correct / attempts) * 100) : 0;
    api.finish({
      score,
      won,
      accuracy,
      title: won ? "Market calmed." : title,
      message: won
        ? `Five levels, ${correct} correct classifications and a best streak of ×${bestCombo}. Accuracy landed at ${accuracy}%. Source separation is now a reflex.`
        : message || "The stall queue won this round.",
      stats: [
        { label: "Accuracy", value: `${accuracy}%` },
        { label: "Best streak", value: `×${bestCombo}` },
        { label: "Correct", value: String(correct) },
      ],
    });
  }

  return () => {
    cleanupTimers();
    window.removeEventListener("pavelab:pause", onPause);
  };
}
