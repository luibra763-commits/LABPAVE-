import { icon } from "../components/icons.js";
import { escapeHtml } from "../utils.js";
import { renderIntro } from "./kit.js";

const DAYS = 30;
const DAILY_BUDGET = 100;

const ZONES = [
  { name: "Produce row", type: "ORGANIC-HEAVY", icon: "leaf", fill: 62, growth: 6, organic: true },
  { name: "Cooked food court", type: "ORGANIC + OIL", icon: "store", fill: 55, growth: 6.5, organic: true },
  { name: "Dry goods aisle", type: "PAPER + FILM", icon: "cube", fill: 68, growth: 4 },
  { name: "Packaging stalls", type: "PLASTIC-HEAVY", icon: "bottle", fill: 44, growth: 5 },
  { name: "Mixed collection", type: "MIXED WASTE", icon: "trash", fill: 74, growth: 5.5 },
  { name: "Loading bay", type: "BULKY + BOARD", icon: "truck", fill: 50, growth: 3.5 },
];

const TEAMS = [
  { id: "crew", name: "Collection crew", cost: 12, hint: "Empties bins across all zones." },
  { id: "sorters", name: "Sorting team", cost: 16, hint: "Improves separation and recovery quality." },
  { id: "compost", name: "Compost operators", cost: 10, hint: "Cuts organic fill and stabilises the pile." },
  { id: "bins", name: "Extra bin capacity", cost: 8, hint: "Slows overflow and reduces spillover." },
];

const EVENTS = {
  5: { tag: "WEATHER", title: "Heavy rain", text: "Runoff soaks the loading bay. Collection slows and wet fibre loses value.", fill: 6, clean: -2, recovery: -2 },
  10: { tag: "COMMUNITY", title: "Vendor complaint", text: "Traders near the mixed collection point report odour and pests.", fill: 2, clean: -3, satisfaction: -7 },
  15: { tag: "PARTNER", title: "Recycler visit", text: "A recycler inspects your separated plastic. Cleaner batches earn a better route.", recovery: 4, clean: 1 },
  20: { tag: "MARKET", title: "Weekend festival", text: "Visitor numbers surge. Waste volumes rise for a single day.", fill: 9, recovery: 2 },
  25: { tag: "AUDIT", title: "Sanitation inspection", text: "An inspector reviews the site. Records and cleanliness matter.", fill: 2, clean: 1 },
  30: { tag: "AUDIT", title: "Month-end review", text: "The month closes. Your final cleanliness, recovery and reserve are assessed.", clean: 0 },
};

const PRESETS = {
  crew: 2,
  sorters: 2,
  compost: 1,
  bins: 1,
};

export function mount(container, api) {
  let day = 1;
  let alloc = { ...PRESETS };
  let zones = ZONES.map((z) => ({ ...z }));
  let cleanliness = 58;
  let recovery = 34;
  let satisfaction = 64;
  let reserve = 90;
  let finished = false;

  renderIntro(container, api.game, {
    onStart: startGame,
    onExit: () => api.onExit(),
    startLabel: "Open the market office",
    extra: `<div class="notice" style="margin-bottom:14px"><span>${icon("info", 17)}</span><span><strong>Illustrative simulation.</strong> Budgets, fill levels and outcomes are game mechanics, not measured market data. The trade-offs mirror real collection, sorting, composting and capacity constraints.</span></div>`,
  });

  function costOf(a = alloc) {
    return TEAMS.reduce((sum, t) => sum + t.cost * (a[t.id] || 0), 0);
  }

  function startGame() {
    day = 1;
    alloc = { ...PRESETS };
    zones = ZONES.map((z) => ({ ...z }));
    cleanliness = 58;
    recovery = 34;
    satisfaction = 64;
    reserve = 90;
    finished = false;
    paintShell();
    updateAll();
  }

  function paintShell() {
    container.innerHTML = `
      <div class="mm-layout">
        <div class="mm-map-wrap">
          <div class="mm-sky">
            <span id="mmDay">DAY 01 / 30</span>
            <span id="mmWeather">ROUTINE OPERATIONS</span>
          </div>
          <div class="mm-map" id="mmMap">
            ${zones
              .map(
                (z, i) => `<article class="mm-stall" data-zone="${i}">
                  <div class="ms-top">
                    <span class="ms-ico" style="color:var(--accent)">${icon(z.icon, 16)}</span>
                    <span class="al-slot"></span>
                  </div>
                  <div class="ms-name">${z.name}</div>
                  <div class="ms-type">${z.type}</div>
                  <div class="fill-row">
                    <div class="fill-bar"><i></i></div>
                    <span class="fill-val">0%</span>
                  </div>
                  <div class="ms-staff"></div>
                </article>`
              )
              .join("")}
          </div>
          <p class="panel-sub" style="margin-top:14px">Each zone fills daily. Collection crews and extra bins slow overflow; compost operators cut the organic load specifically.</p>
        </div>
        <div class="mm-side">
          <div class="mm-kpis" id="mmKpis"></div>
          <div class="panel">
            <div class="flex" style="justify-content:space-between;align-items:baseline;gap:8px">
              <h3>Today's allocation</h3>
              <span class="mono small" id="mmBudget"></span>
            </div>
            <div id="mmAlloc" style="margin-top:8px"></div>
            <div class="mm-actions" style="margin-top:12px">
              <button class="btn btn-primary btn-sm" type="button" id="mmRun">Run day ${icon("arrowRight", 12)}</button>
              <button class="btn btn-ghost btn-sm" type="button" id="mmFast">Skip 5 days</button>
              <button class="btn btn-ghost btn-sm" type="button" id="mmAuto">Balanced plan</button>
              <button class="btn btn-ghost btn-sm" type="button" id="mmClear">Clear</button>
            </div>
            <p class="panel-sub" style="margin-top:9px">Half of any unspent budget moves to the reserve. Extra bin capacity is purchased per day, not permanently.</p>
          </div>
          <div class="mm-event" id="mmEvent"></div>
          <div id="mmFeedback"></div>
        </div>
      </div>`;

    container.querySelector("#mmRun").addEventListener("click", () => runDays(1));
    container.querySelector("#mmFast").addEventListener("click", () => runDays(5));
    container.querySelector("#mmAuto").addEventListener("click", () => {
      alloc = { ...PRESETS };
      paintAlloc();
      updateAll();
    });
    container.querySelector("#mmClear").addEventListener("click", () => {
      alloc = { crew: 0, sorters: 0, compost: 0, bins: 0 };
      paintAlloc();
      updateAll();
    });
    container.querySelector("#mmAlloc").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-step]");
      if (!btn) return;
      const id = btn.dataset.team;
      const delta = Number(btn.dataset.step);
      const next = Math.max(0, Math.min(3, (alloc[id] || 0) + delta));
      if (next === alloc[id]) return;
      const candidate = { ...alloc, [id]: next };
      if (costOf(candidate) > DAILY_BUDGET) {
        api.toast("That exceeds today's budget. Reduce another team first.", { bad: true });
        return;
      }
      alloc = candidate;
      paintAlloc();
      updateAll();
    });
    paintAlloc();
  }

  function paintAlloc() {
    const host = container.querySelector("#mmAlloc");
    if (!host) return;
    host.innerHTML = TEAMS.map(
      (t) => `<div class="mm-inv">
        <div>
          <span class="mi-label">${t.name}</span>
          <div class="mono" style="font-size:.5rem;color:var(--muted);margin-top:2px">${t.cost} cr · ${t.hint}</div>
        </div>
        <div class="mi-btns">
          <button type="button" data-team="${t.id}" data-step="-1" aria-label="Remove one ${t.name}">${icon("minus", 11)}</button>
          <b>${alloc[t.id]}</b>
          <button type="button" data-team="${t.id}" data-step="1" aria-label="Add one ${t.name}">${icon("plus", 11)}</button>
        </div>
      </div>`
    ).join("");
  }

  function updateAll() {
    const cost = costOf();
    const left = DAILY_BUDGET - cost;
    const budgetEl = container.querySelector("#mmBudget");
    if (budgetEl) {
      budgetEl.innerHTML = `COST <b style="color:${cost > DAILY_BUDGET ? "var(--err)" : "var(--text)"}">${cost}</b> / ${DAILY_BUDGET} · LEFT ${left}`;
    }
    const run = container.querySelector("#mmRun");
    if (run) run.disabled = cost > DAILY_BUDGET || finished;
    const fast = container.querySelector("#mmFast");
    if (fast) fast.disabled = cost > DAILY_BUDGET || finished;
    updateMap();
    updateKpis();
    updateEvent();
    updateHeader();
    api.setStats([
      { label: "DAY", value: `${Math.min(day, DAYS)}/${DAYS}`, accent: true, keep: true },
      { label: "CLEAN", value: `${Math.round(cleanliness)}%`, keep: true },
      { label: "RECOVERY", value: `${Math.round(recovery)}%` },
      { label: "RESERVE", value: `${reserve}` },
    ]);
  }

  function updateHeader() {
    const d = container.querySelector("#mmDay");
    if (d) d.textContent = `DAY ${String(Math.min(day, DAYS)).padStart(2, "0")} / ${DAYS}`;
    const w = container.querySelector("#mmWeather");
    const ev = EVENTS[day];
    if (w) w.textContent = ev ? `${ev.tag} · ${ev.title.toUpperCase()}` : "ROUTINE OPERATIONS";
  }

  function updateMap() {
    zones.forEach((z, i) => {
      const card = container.querySelector(`[data-zone="${i}"]`);
      if (!card) return;
      const fill = Math.round(z.fill);
      const bar = card.querySelector(".fill-bar i");
      if (bar) {
        bar.style.width = `${fill}%`;
        bar.className = fill >= 85 ? "bad" : fill >= 70 ? "warn" : "";
      }
      const val = card.querySelector(".fill-val");
      if (val) val.textContent = `${fill}%`;
      const slot = card.querySelector(".al-slot");
      if (slot) slot.innerHTML = fill >= 80 ? `<span class="ms-alert">!</span>` : "";
      const staff = card.querySelector(".ms-staff");
      if (staff) staff.innerHTML = Array.from({ length: alloc.bins || 0 }, () => "<i></i>").join("");
    });
  }

  function updateKpis() {
    const host = container.querySelector("#mmKpis");
    if (!host) return;
    const rows = [
      { k: "Cleanliness", v: `${Math.round(cleanliness)}%`, tone: cleanliness >= 65 ? "var(--accent)" : "var(--warn)" },
      { k: "Recovery", v: `${Math.round(recovery)}%`, tone: recovery >= 55 ? "var(--accent-2)" : "var(--warn)" },
      { k: "Vendor trust", v: `${Math.round(satisfaction)}%`, tone: satisfaction >= 60 ? "var(--hi)" : "var(--err)" },
      { k: "Reserve", v: `${reserve} cr`, tone: "var(--text)" },
    ];
    host.innerHTML = rows
      .map(
        (r) => `<div class="mm-kpi"><div class="k">${r.k}</div><div class="v" style="color:${r.tone}">${r.v}</div></div>`
      )
      .join("");
  }

  function updateEvent() {
    const host = container.querySelector("#mmEvent");
    if (!host) return;
    const ev = EVENTS[day];
    if (!ev) {
      host.innerHTML = `<b>ROUTINE DAY</b>No scheduled disruption. Keep collection and sorting steady.`;
      return;
    }
    host.innerHTML = `<b>${ev.tag} · DAY ${day}</b>${escapeHtml(ev.title)} — ${escapeHtml(ev.text)}`;
  }

  function simulateDay() {
    const cost = costOf();
    if (cost > DAILY_BUDGET) {
      api.toast("Allocation exceeds the daily budget.", { bad: true });
      return false;
    }
    const ev = EVENTS[day];
    const dayGrowth = 1 + day * 0.15;
    const eventFill = ev?.fill || 0;
    zones.forEach((z) => {
      const reduction = alloc.crew * 3 + alloc.bins * 1.3 + (z.organic ? alloc.compost * 2.1 : 0);
      z.fill = Math.max(4, Math.min(100, z.fill + z.growth + dayGrowth + eventFill - reduction));
    });
    reserve += Math.round((DAILY_BUDGET - cost) * 0.5) + (ev?.reserve || 0);
    const avgFill = zones.reduce((s, z) => s + z.fill, 0) / zones.length;
    const oldClean = cleanliness;
    const oldRec = recovery;
    cleanliness = Math.max(0, Math.min(95, cleanliness + (65 - avgFill) * 0.2 + alloc.bins * 0.5 - 1 + (ev?.clean || 0)));
    recovery = Math.max(0, Math.min(90, recovery + alloc.sorters * 0.9 + alloc.compost * 0.6 + alloc.bins * 0.3 - 1.4 + (ev?.recovery || 0)));
    satisfaction = Math.max(0, Math.min(95, satisfaction + (cleanliness - 60) * 0.06 + (recovery - 40) * 0.02 + (ev?.satisfaction || 0)));

    const parts = [];
    if (ev) parts.push(`${ev.tag.toLowerCase()}: ${ev.title.toLowerCase()}`);
    parts.push(`cleanliness ${oldClean < cleanliness ? "+" : ""}${Math.round(cleanliness - oldClean)}`);
    parts.push(`recovery ${oldRec < recovery ? "+" : ""}${Math.round(recovery - oldRec)}`);
    parts.push(`reserve +${Math.round((DAILY_BUDGET - cost) * 0.5)}`);
    setFeedback(parts.join(" · "));
    day += 1;
    if (day > DAYS) {
      finish();
      return true;
    }
    updateAll();
    return true;
  }

  function setFeedback(text) {
    const host = container.querySelector("#mmFeedback");
    if (!host) return;
    host.innerHTML = `<div class="inline-feedback"><b>Day closed</b><span>${escapeHtml(text)}</span></div>`;
  }

  function runDays(count) {
    if (finished) return;
    const cost = costOf();
    if (cost > DAILY_BUDGET) {
      api.toast("Allocation exceeds the daily budget.", { bad: true });
      return;
    }
    let ran = 0;
    for (let i = 0; i < count; i += 1) {
      if (finished || day > DAYS) break;
      if (!simulateDay()) break;
      ran += 1;
    }
    if (ran > 1 && !finished) {
      api.toast(`${ran} days advanced with the same allocation.`);
    }
  }

  function finish() {
    if (finished) return;
    finished = true;
    const score = Math.round(cleanliness * 3 + recovery * 2.5 + satisfaction * 2 + reserve * 0.2);
    const won = score >= 520;
    api.finish({
      score,
      won,
      accuracy: Math.round((cleanliness + recovery + satisfaction) / 3),
      title: won ? "A market that holds together." : "The month got away.",
      message: won
        ? `Thirty days of collection, sorting and organic management produced ${Math.round(cleanliness)}% cleanliness, ${Math.round(recovery)}% recovery and ${reserve} credits in reserve. The lesson is not one heroic purchase: it is a daily rhythm of crews, capacity and separation.`
        : `The month closed with ${Math.round(cleanliness)}% cleanliness, ${Math.round(recovery)}% recovery and ${reserve} credits in reserve. Overflow, weak sorting or an empty reserve pulled the score down. Rebalance the daily allocation and try again.`,
      stats: [
        { label: "Cleanliness", value: `${Math.round(cleanliness)}%` },
        { label: "Recovery", value: `${Math.round(recovery)}%` },
        { label: "Reserve", value: `${reserve} cr` },
      ],
    });
  }

  return () => {};
}
