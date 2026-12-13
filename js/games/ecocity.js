import { icon } from "../components/icons.js";
import { escapeHtml } from "../utils.js";
import { unlock } from "../store.js";
import { renderIntro } from "./kit.js";

const TOOLS = [
  { id: "collection", name: "Collection point", cost: 15, icon: "trash", hint: "+ coverage, + cleanliness" },
  { id: "compost", name: "Compost yard", cost: 25, icon: "leaf", hint: "+ organic recovery" },
  { id: "recycle", name: "Recycling centre", cost: 30, icon: "recycle", hint: "+ recovery" },
  { id: "bank", name: "Waste bank", cost: 20, icon: "bank", hint: "+ recovery, + trust" },
  { id: "green", name: "Green space", cost: 10, icon: "spark", hint: "+ cleanliness, + trust" },
];

const STAGES = [
  { name: "Establish coverage", goals: { coverage: 30, clean: 32 }, grant: 0 },
  { name: "Recover the organics", goals: { recovery: 30, coverage: 36 }, grant: 70 },
  { name: "Cut contamination", goals: { recovery: 45, clean: 48 }, grant: 70 },
  { name: "Earn community trust", goals: { recovery: 56, satisfaction: 55 }, grant: 80 },
  { name: "Close the loop", goals: { recovery: 68, clean: 58, satisfaction: 58 }, grant: 90 },
];

const START_BUDGET = 140;
const GOAL_LABEL = { coverage: "Coverage", clean: "Cleanliness", recovery: "Recovery", satisfaction: "Community trust" };

export function mount(container, api) {
  let stageIndex = 0;
  let budget = START_BUDGET;
  let score = 0;
  let selected = "collection";
  let buildings = [];
  let finished = false;

  renderIntro(container, api.game, {
    onStart: startGame,
    onExit: () => api.onExit(),
    startLabel: "Open the district map",
    extra: `<div class="notice" style="margin-bottom:14px"><span>${icon("info", 17)}</span><span><strong>Illustrative planning model.</strong> Coverage, recovery and trust are game mechanics. Real infrastructure decisions need local waste data, site surveys, budgets and community consultation.</span></div>`,
  });

  function startGame() {
    stageIndex = 0;
    budget = START_BUDGET;
    score = 0;
    selected = "collection";
    finished = false;
    buildings = Array(36).fill(null);
    buildings[14] = { type: "collection", level: 1 };
    buildings[21] = { type: "green", level: 1 };
    paintShell();
    renderAll();
  }

  function stats() {
    const weighted = { collection: 0, compost: 0, recycle: 0, bank: 0, green: 0 };
    const present = new Set();
    buildings.forEach((b) => {
      if (!b) return;
      present.add(b.type);
      weighted[b.type] += b.level === 2 ? 1.7 : 1;
    });
    const diversity = present.size * 2;
    const coverage = clamp(8 + weighted.collection * 4 + weighted.bank * 1.2 + weighted.green * 0.8 + diversity, 0, 100);
    const clean = clamp(
      12 + weighted.collection * 4 + weighted.compost * 2.5 + weighted.green * 3 + weighted.recycle * 1.5 + diversity,
      0,
      100
    );
    const recovery = clamp(8 + weighted.recycle * 7 + weighted.compost * 5 + weighted.bank * 3 + diversity, 0, 100);
    const satisfaction = clamp(38 + weighted.green * 5 + weighted.bank * 4 + weighted.compost * 1 + diversity, 0, 100);
    return { coverage, clean, recovery, satisfaction };
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function goalsMet() {
    const s = stats();
    const goals = STAGES[stageIndex].goals;
    return Object.entries(goals).every(([k, v]) => Math.round(s[k]) >= v);
  }

  function paintShell() {
    container.innerHTML = `
      <div class="eco-layout">
        <div class="eco-stage">
          <span class="eco-score-badge" id="ecoStageTag">STAGE 1 / 5</span>
          <div class="eco-iso" id="ecoGrid" role="grid" aria-label="Six by six district map">
            ${Array.from(
              { length: 36 },
              (_, i) => `<button class="eco-tile" type="button" data-cell="${i}" role="gridcell" aria-label="Empty tile ${i + 1}">
                <span class="build-slot"></span>
              </button>`
            ).join("")}
          </div>
          <p class="eco-hint">Select a tool, then click a tile. Click an occupied tile again with the same tool to upgrade it to level 2.</p>
        </div>
        <div class="eco-side" style="display:grid;gap:12px">
          <div class="panel">
            <div class="flex" style="justify-content:space-between;align-items:baseline;gap:8px">
              <h3>Stage goals</h3>
              <span class="mono small" id="ecoBudget"></span>
            </div>
            <p class="panel-sub" style="margin:4px 0 12px" id="ecoStageName"></p>
            <div id="ecoGoals" style="display:grid;gap:8px"></div>
            <p class="panel-sub" style="margin-top:10px">Meet every goal, then evaluate. The next stage adds a grant and higher targets.</p>
          </div>
          <div class="panel">
            <h3>Build palette</h3>
            <div class="eco-palette" id="ecoPalette" style="margin-top:10px"></div>
            <div class="mm-actions" style="margin-top:12px">
              <button class="btn btn-primary btn-sm" type="button" id="ecoEval">Evaluate stage ${icon("check", 12)}</button>
              <button class="btn btn-ghost btn-sm" type="button" id="ecoRestart">Restart city</button>
            </div>
            <div id="ecoFeedback"></div>
          </div>
          <div class="mm-kpis" id="ecoStats"></div>
          <div class="notice" style="padding:13px"><span>${icon("users", 16)}</span><span>Infrastructure only works where people use it. Waste banks and collection points need participation, not just concrete.</span></div>
        </div>
      </div>`;

    container.querySelector("#ecoGrid").addEventListener("click", (e) => {
      const tile = e.target.closest("[data-cell]");
      if (tile) place(Number(tile.dataset.cell));
    });
    container.querySelector("#ecoPalette").addEventListener("click", (e) => {
      const tool = e.target.closest("[data-tool]");
      if (!tool) return;
      selected = tool.dataset.tool;
      renderPalette();
      api.toast(`${TOOLS.find((t) => t.id === selected).name} selected.`);
    });
    container.querySelector("#ecoEval").addEventListener("click", evaluate);
    container.querySelector("#ecoRestart").addEventListener("click", () => {
      startGame();
      api.toast("City reset. Stage 1 and the starting budget restored.");
    });
  }

  function renderAll() {
    renderTiles();
    renderPalette();
    renderGoals();
    renderStats();
    const tag = container.querySelector("#ecoStageTag");
    if (tag) tag.textContent = `STAGE ${stageIndex + 1} / ${STAGES.length}`;
    const budgetEl = container.querySelector("#ecoBudget");
    if (budgetEl) budgetEl.innerHTML = `BUDGET <b style="color:var(--hi)">${budget}</b> cr`;
    const nameEl = container.querySelector("#ecoStageName");
    if (nameEl) nameEl.textContent = STAGES[stageIndex].name;
    api.setStats([
      { label: "STAGE", value: `${stageIndex + 1}/5`, accent: true, keep: true },
      { label: "COVERAGE", value: `${Math.round(stats().coverage)}%`, keep: true },
      { label: "RECOVERY", value: `${Math.round(stats().recovery)}%` },
      { label: "BUDGET", value: String(budget) },
    ]);
  }

  function renderTiles() {
    buildings.forEach((b, i) => {
      const tile = container.querySelector(`[data-cell="${i}"]`);
      if (!tile) return;
      const tool = b ? TOOLS.find((t) => t.id === b.type) : null;
      tile.dataset.b = b ? b.type : "";
      tile.classList.toggle("occupied", Boolean(b));
      tile.setAttribute("aria-label", b ? `${tool.name}, level ${b.level}. Tile ${i + 1}` : `Empty tile ${i + 1}`);
      tile.innerHTML = b
        ? `<span class="building">${icon(tool.icon, 20)}</span>${b.level === 2 ? `<span class="lv">2</span>` : ""}`
        : `<span class="build-slot"></span>`;
    });
  }

  function renderPalette() {
    const host = container.querySelector("#ecoPalette");
    if (!host) return;
    host.innerHTML = TOOLS.map((t) => {
      const disabled = budget < t.cost;
      return `<button class="eco-tool ${selected === t.id ? "active" : ""}" type="button" data-tool="${t.id}" ${disabled ? "disabled" : ""}
        aria-pressed="${selected === t.id}">
        <span class="et-ico" style="color:var(--accent)">${icon(t.icon, 14)}</span>
        <span style="min-width:0">
          <span style="display:block">${t.name}</span>
          <span class="mono" style="font-size:.48rem;color:var(--muted)">${t.hint}</span>
        </span>
        <span class="et-cost">${t.cost}<small> cr</small></span>
      </button>`;
    }).join("");
  }

  function renderGoals() {
    const host = container.querySelector("#ecoGoals");
    if (!host) return;
    const s = stats();
    host.innerHTML = Object.entries(STAGES[stageIndex].goals)
      .map(([key, target]) => {
        const val = Math.round(s[key]);
        const pct = Math.min(100, (val / target) * 100);
        const met = Math.round(s[key]) >= target;
        return `<div class="eco-goal">
          <b>${GOAL_LABEL[key]} <span style="float:right;color:${met ? "var(--accent)" : "var(--muted)"}">${val} / ${target}</span></b>
          <div class="eg-bar"><i style="width:${pct}%;background:${met ? "var(--accent)" : "var(--warn)"}"></i></div>
        </div>`;
      })
      .join("");
  }

  function renderStats() {
    const host = container.querySelector("#ecoStats");
    if (!host) return;
    const s = stats();
    host.innerHTML = [
      { k: "Coverage", v: s.coverage },
      { k: "Cleanliness", v: s.clean },
      { k: "Recovery", v: s.recovery },
      { k: "Trust", v: s.satisfaction },
    ]
      .map(
        (r) => `<div class="mm-kpi"><div class="k">${r.k}</div><div class="v">${Math.round(r.v)}%</div></div>`
      )
      .join("");
  }

  function place(i) {
    if (finished) return;
    const tool = TOOLS.find((t) => t.id === selected);
    if (!tool) return;
    const existing = buildings[i];
    if (existing) {
      if (existing.type !== selected) {
        api.toast("That tile is already built. Select the same tool to upgrade it.", { bad: true });
        return;
      }
      if (existing.level >= 2) {
        api.toast("This building is already at level 2.");
        return;
      }
      if (budget < tool.cost) {
        api.toast("Not enough budget to upgrade this building.", { bad: true });
        return;
      }
      budget -= tool.cost;
      existing.level = 2;
      setFeedback("good", `${tool.name} upgraded`, `Level 2 increases the effect of this building. Remaining budget: ${budget} credits.`);
    } else {
      if (budget < tool.cost) {
        api.toast("Not enough budget. Evaluate the stage or choose a cheaper tool.", { bad: true });
        return;
      }
      budget -= tool.cost;
      buildings[i] = { type: selected, level: 1 };
      setFeedback("good", `${tool.name} built`, `${tool.hint}. Remaining budget: ${budget} credits.`);
    }
    renderAll();
    const tile = container.querySelector(`[data-cell="${i}"]`);
    tile?.animate?.([{ transform: "scale(.9)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
  }

  function evaluate() {
    if (finished) return;
    const goals = STAGES[stageIndex].goals;
    const s = stats();
    const missing = Object.entries(goals).filter(([k, v]) => Math.round(s[k]) < v);
    if (missing.length) {
      const text = missing.map(([k, v]) => `${GOAL_LABEL[k]} ${Math.round(s[k])}/${v}`).join(" · ");
      const cheapest = Math.min(...TOOLS.map((t) => t.cost));
      if (budget < cheapest) {
        finish(false, "The budget ran out before the targets were met.");
        return;
      }
      setFeedback("bad", "Targets not met yet", `${text}. Keep building where the shortfall is largest, then evaluate again.`);
      api.toast("Stage targets are not met yet.");
      return;
    }

    unlock("eco_architect");
    score += 250 + stageIndex * 50;
    const last = stageIndex === STAGES.length - 1;
    if (last) {
      finish(true);
      return;
    }
    stageIndex += 1;
    budget += STAGES[stageIndex].grant;
    setFeedback(
      "good",
      `Stage cleared · +${250 + (stageIndex - 1) * 50} pts`,
      `A grant of ${STAGES[stageIndex].grant} credits supports the next stage: ${STAGES[stageIndex].name.toLowerCase()}.`
    );
    renderAll();
  }

  function setFeedback(kind, title, text) {
    const host = container.querySelector("#ecoFeedback");
    if (!host) return;
    host.innerHTML = `<div class="inline-feedback ${kind === "bad" ? "bad" : ""}"><b>${escapeHtml(title)}</b><span>${escapeHtml(text)}</span></div>`;
  }

  function finish(won, reason) {
    if (finished) return;
    finished = true;
    const s = stats();
    const finalScore = score + Math.round((s.coverage + s.clean + s.recovery + s.satisfaction) / 2) + Math.round(budget / 2);
    api.finish({
      score: finalScore,
      won,
      accuracy: Math.round((s.coverage + s.clean + s.recovery + s.satisfaction) / 4),
      title: won ? "The district closes its loop." : "An unfinished district.",
      message: won
        ? `All five stages met. The finished district reaches ${Math.round(s.coverage)}% coverage, ${Math.round(s.recovery)}% recovery and ${Math.round(s.satisfaction)}% community trust. Distribution matters as much as technology: collection near the source, organics close to where they are produced, and a waste bank people actually use.`
        : reason || `The city still needs work: ${Math.round(s.coverage)}% coverage, ${Math.round(s.recovery)}% recovery and ${Math.round(s.satisfaction)}% trust. Replan the layout so collection, organics and recovery infrastructure support each other.`,
      stats: [
        { label: "Stages cleared", value: won ? "5/5" : `${stageIndex}/5` },
        { label: "Recovery", value: `${Math.round(s.recovery)}%` },
        { label: "Trust", value: `${Math.round(s.satisfaction)}%` },
      ],
    });
  }

  return () => {
    finished = true;
  };
}
