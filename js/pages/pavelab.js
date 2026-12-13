import { icon } from "../components/icons.js";
import { openModal } from "../components/modal.js";
import { toast } from "../components/toast.js";
import { donut, gauge, groupedBars, flowDiagram, hbars } from "../components/charts.js";
import { LAB_TECHNOLOGIES, LAB_MATERIALS, EQUIPMENT, FLOW_STEPS, QC_TESTS, QC_DEMO_SERIES, REFERENCES } from "../data/lab.js";
import { calculate, composition, seriesDaily, defaultReport, STREAM_META, formatTons } from "../sim.js";
import { getState, resetSim, setSim, subscribe, unlock } from "../store.js";
import { $, $$, downloadFile, fmtInt, fmtNum, setFill } from "../utils.js";

const ROUTE_META = {
  composite: {
    color: "#20C9D2",
    image: "assets/img/shredded-plastic.jpg",
    alt: "Shredded recycled plastic prepared for composite processing.",
    feed: ["Identified compatible recycled plastic", "Graded mineral aggregate", "Technically approved additives"],
    controls: ["Industrial compounding with engineered temperature control", "Fume extraction and emission management", "Traceable batch records"],
    limit: "Never a market-stall or open-flame process. Polymer identification is mandatory.",
  },
  cement: {
    color: "#F2B84B",
    image: "assets/img/aggregate-sand.jpg",
    alt: "Graded sand and mineral aggregate for cement-based blocks.",
    feed: ["Portland cement binder", "Suitable sand & mineral aggregate", "Clean water", "Tested recycled additions (conditional)"],
    controls: ["Validated mix design by qualified engineers", "Moist curing regime", "Testing against the applicable current standard"],
    limit: "Recycled content is conditional, never automatic. Formulation must be engineered and tested.",
  },
};

const SIM_FIELDS = [
  { key: "vendors", label: "Active vendors", min: 10, max: 400, step: 5, unit: "vendors", hint: "Market stalls contributing waste" },
  { key: "wastePerVendor", label: "Waste per vendor", min: 1, max: 30, step: 0.5, unit: "kg / day", hint: "Hypothetical average per stall" },
  { key: "sorting", label: "Sorting efficiency", min: 0, max: 100, step: 1, unit: "%", hint: "Share of material correctly separated" },
  { key: "recovery", label: "Recovery rate", min: 0, max: 100, step: 1, unit: "%", hint: "Share of sorted material actually recovered" },
  { key: "capacity", label: "Processing capacity", min: 100, max: 6000, step: 50, unit: "kg / day", hint: "Maximum material the facility can process" },
  { key: "blockMass", label: "Hypothetical block mass", min: 1, max: 15, step: 0.1, unit: "kg / unit", hint: "Assumed mass for block output estimate" },
];

const COMP_FIELDS = [
  { key: "organic", label: "Organic", color: "#B8E986" },
  { key: "plastic", label: "Plastic", color: "#20C9D2" },
  { key: "paper", label: "Paper", color: "#E9D5A8" },
  { key: "glassMetal", label: "Glass & metal", color: "#8FA3FF" },
];

export function render(root) {
  root.innerHTML = `
    <div class="page-head wrap">
      <span class="eyebrow alt">PASARPAVE Laboratory</span>
      <h1 class="display-xl" style="font-size:clamp(2.4rem,6vw,5rem)">Waste becomes<br />a material.</h1>
      <p class="lede">Two distinct laboratory routes, sixteen pieces of equipment, one eleven-step manufacturing logic and a quality programme built on evidence — plus a live simulator you control.</p>
      <div class="head-chips">
        <span class="chip"><span class="dot"></span> Route A · plastic–mineral composite</span>
        <span class="chip">Route B · cement-based</span>
        <span class="chip">16 equipment cards</span>
        <span class="chip">Demo data labelled</span>
      </div>
    </div>

    <section class="section" id="routes" style="padding-top:16px">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow">Two technologies, not one</span>
            <h2 class="display">Choose the route.</h2>
          </div>
          <p class="lede">These processes share collection, sorting, molding and testing — but their chemistry, feedstock and controls are fundamentally different. Never blend the descriptions.</p>
        </div>
        <div class="tech-split" id="techSplit">
          ${LAB_TECHNOLOGIES.map((t) => {
            const meta = ROUTE_META[t.id];
            return `
            <article class="tech-card route-card" data-route="${t.id}" style="--route-c:${meta.color}">
              <div class="route-media"><img src="${meta.image}" alt="${meta.alt}" loading="lazy" /></div>
              <div class="route-top">
                <span class="tech-badge" style="color:${meta.color};border-color:${meta.color}55">${t.label}</span>
                <span class="mono small">${t.id === "composite" ? "POLYMER MATRIX" : "HYDRAULIC BINDER"}</span>
              </div>
              <h3>${t.title}</h3>
              <p>${t.body}</p>
              <div class="route-cols">
                <div><span class="mono">FEEDSTOCK</span><ul class="mini-list">${meta.feed.map((f) => `<li>${f}</li>`).join("")}</ul></div>
                <div><span class="mono">CONTROLS</span><ul class="mini-list">${meta.controls.map((f) => `<li>${f}</li>`).join("")}</ul></div>
              </div>
              <div class="tech-note"><b>Critical limit.</b> ${t.note}</div>
              <button class="btn btn-ghost btn-sm route-focus" type="button" data-focus="${t.id}">Focus this route in the flow ${icon("arrowRight", 13)}</button>
            </article>`;
          }).join("")}
        </div>
        <div class="notice" style="margin-top:18px">
          <span>${icon("shield", 18)}</span>
          <span><strong>Industrial safety framing.</strong> Both routes require engineered equipment, trained operators, ventilation, guards, emergency controls and environmental permits. No melting, burning or chemical mixing belongs in a market or household. PAVELAB describes laboratory concepts only.</span>
        </div>

        <div class="section-head" style="margin-top:52px">
          <span class="eyebrow">Inputs</span>
          <h2 class="display" style="font-size:clamp(1.8rem,3.4vw,2.8rem)">Six prepared materials.</h2>
        </div>
        <div class="mat-grid">
          ${LAB_MATERIALS.map(
            (m) => `
            <article class="mat-card reveal">
              <span class="mat-code mono">${m.code}</span>
              <span class="mat-icon">${icon(m.icon, 22)}</span>
              <h4>${m.name}</h4>
              <p>${m.body}</p>
              <span class="mat-limit">${m.limit}</span>
            </article>`
          ).join("")}
        </div>
      </div>
    </section>

    <section class="section" id="equipment">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow alt">Equipment library</span>
            <h2 class="display">16 industrial tools.<br />Zero shortcuts.</h2>
          </div>
          <p class="lede">Each card explains function, stage and why the tool matters. Safety is not a footnote — open a card to see the operating hazard controls that apply.</p>
        </div>
        <div class="filter-row" id="equipFilters" role="group" aria-label="Filter equipment by stage"></div>
        <div class="equip-grid" id="equipGrid"></div>
      </div>
    </section>

    <section class="section" id="process">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow">Manufacturing logic</span>
            <h2 class="display">Eleven steps from<br />pile to prototype.</h2>
          </div>
          <div>
            <p class="lede" style="margin-bottom:14px">Steps shared by both routes and the steps exclusive to one. No invented temperatures, ratios or curing durations — those are engineering decisions validated per product.</p>
            <div class="flex wrapflex" id="laneFilter" role="group" aria-label="Filter flow by route">
              <button class="chip active" data-lane="all" type="button">All steps</button>
              <button class="chip" data-lane="plastic" type="button">Route A · composite</button>
              <button class="chip" data-lane="cement" type="button">Route B · cement</button>
            </div>
          </div>
        </div>
        <div class="flow-list" id="flowList"></div>
      </div>
    </section>

    <section class="section" id="qc">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow alt">Quality programme</span>
            <h2 class="display">Test before<br />you claim.</h2>
          </div>
          <p class="lede">The values below are <strong>fictional demonstration data</strong> for an educational prototype. They are not test results for a real product and must never be used as a performance claim or certification.</p>
        </div>
        <div class="qc-grid">
          <div class="qc-panel">
            <div class="flex between wrapflex" style="margin-bottom:14px">
              <div>
                <h4 style="font-family:var(--font-head)">Prototype comparison</h4>
                <span class="small">Compressive strength · MPa · fictional demo batch series</span>
              </div>
              <span class="chip">DEMO DATA</span>
            </div>
            <div class="qc-chart">${hbars(QC_DEMO_SERIES.map((s, i) => ({ label: s.label, value: s.strength, color: ["#00C781", "#20C9D2", "#B8E986"][i] })), { valueSuffix: " MPa" })}</div>
            <div class="qc-chart" style="margin-top:18px">${hbars(QC_DEMO_SERIES.map((s, i) => ({ label: `${s.label} · absorption`, value: s.absorption, color: ["#F2B84B", "#E9D5A8", "#F16B66"][i] })), { valueSuffix: "%" })}</div>
            <p class="chart-note">Illustrative only. A credible programme requires documented methods, controlled specimens, calibrated equipment and testing against the currently applicable standard.</p>
          </div>
          <div class="qc-panel">
            <h4 style="font-family:var(--font-head);margin-bottom:6px">Test programme</h4>
            <p class="small">Six measurements that determine whether a prototype deserves further development.</p>
            <div class="qc-list">
              ${QC_TESTS.map(
                (t) => `
                <div class="qc-row">
                  <div class="qc-name">${t.name}<small>${t.why}</small></div>
                  <span class="qc-val">${t.demo.split("—")[1]?.trim() || t.demo}</span>
                </div>`
              ).join("")}
            </div>
            <div class="notice" style="margin-top:18px">
              ${icon("info", 16)}
              <span>No SNI certification is claimed. SNI 03-0691-1996 is cited as historical technical background only — current applicability must be confirmed with BSN.</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="simulator">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow alt">Live simulator</span>
            <h2 class="display">Run the numbers.</h2>
          </div>
          <p class="lede">Change the assumptions and watch diversion, recovery, capacity pressure and hypothetical block output respond. Everything here is a transparent calculation — not a measurement of a real market.</p>
        </div>
        <div class="sim-layout">
          <aside class="sim-controls" aria-label="Simulation controls">
            <h3>Assumptions</h3>
            <p class="small" style="margin:0">All values are hypothetical inputs.</p>
            <div class="ctrl">
              ${SIM_FIELDS.slice(0, 2)
                .map(
                  (f) => `
                <div class="ctrl">
                  <div class="ctrl-head"><label for="sim-${f.key}">${f.label}<small>${f.hint}</small></label><output id="out-${f.key}" for="sim-${f.key}"></output></div>
                  <input type="range" id="sim-${f.key}" data-sim="${f.key}" min="${f.min}" max="${f.max}" step="${f.step}" />
                </div>`
                )
                .join("")}
            </div>
            <div class="sim-divider"><span>WASTE COMPOSITION</span><b id="compTotal">100%</b></div>
            ${COMP_FIELDS.map(
              (f) => `
              <div class="ctrl">
                <div class="ctrl-head"><label for="sim-${f.key}" style="color:${f.color}">${f.label}</label><output id="out-${f.key}" for="sim-${f.key}"></output></div>
                <input type="range" id="sim-${f.key}" data-sim="${f.key}" min="0" max="100" step="1" />
              </div>`
            ).join("")}
            <div class="compo-residual"><span>Auto-calculated residual</span><b id="residualPct">0%</b></div>
            <div class="sim-divider"><span>PERFORMANCE &amp; CAPACITY</span></div>
            ${SIM_FIELDS.slice(2)
              .map(
                (f) => `
              <div class="ctrl">
                <div class="ctrl-head"><label for="sim-${f.key}">${f.label}<small>${f.hint}</small></label><output id="out-${f.key}" for="sim-${f.key}"></output></div>
                <input type="range" id="sim-${f.key}" data-sim="${f.key}" min="${f.min}" max="${f.max}" step="${f.step}" />
              </div>`
              )
              .join("")}
            <div class="sim-actions">
              <button class="btn btn-ghost btn-sm" type="button" id="simReset">${icon("restart", 13)} Reset</button>
              <button class="btn btn-ghost btn-sm" type="button" id="simRandom">${icon("spark", 13)} Randomise</button>
              <button class="btn btn-ghost btn-sm" type="button" id="simExport">${icon("download", 13)} Export</button>
              <button class="btn btn-ghost btn-sm" type="button" id="simPrint">${icon("printer", 13)} Print</button>
            </div>
          </aside>
          <div class="sim-main">
            <div class="sim-kpis" id="simKpis"></div>
            <div class="chart-grid">
              <div class="chart-card">
                <h4>Waste composition</h4>
                <div class="cc-sub">Share of daily incoming mass</div>
                <div id="simDonut"></div>
              </div>
              <div class="chart-card">
                <h4>Diversion rate</h4>
                <div class="cc-sub">Processed material ÷ total collected</div>
                <div class="gauge-wrap" id="simGauge"></div>
              </div>
              <div class="chart-card full">
                <h4>Daily destination flow</h4>
                <div class="cc-sub">Hypothetical tonnes per day by processing outcome</div>
                <div id="simFlow"></div>
                <p class="chart-note">Block output counts only Route A eligible plastic — glass, metal, paper and organics follow separate recovery routes. Block mass is an assumption, not a specification.</p>
              </div>
              <div class="chart-card full">
                <h4>Seven-day projection</h4>
                <div class="cc-sub">Collected vs diverted tonnes · simulated variability</div>
                <div id="simSeries"></div>
              </div>
            </div>
            <div class="notice">
              <span>${icon("info", 18)}</span>
              <span><strong>Transparent and hypothetical.</strong> Diversion = processed mass ÷ incoming mass. Recovery is applied per stream, then capped by processing capacity. No field measurement or certification is implied.</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="cta-band">
          <div>
            <span class="eyebrow alt">From lab to dashboard</span>
            <h2 class="display" style="font-size:clamp(1.9rem,4vw,3.2rem)">Your settings are the dashboard.</h2>
            <p class="lede" style="margin-top:12px">The impact dashboard reads this exact simulator state. Change it here, then measure the consequences, take the quiz and plan a community action.</p>
          </div>
          <div class="flex wrapflex">
            <a class="btn btn-primary btn-lg" href="#/impact">Open impact dashboard ${icon("arrowRight", 16)}</a>
            <a class="btn btn-ghost btn-lg" href="#/games?g=detective">Try Material Detective</a>
          </div>
        </div>
        <div class="ref-mini">
          ${REFERENCES.slice(0, 3)
            .map(
              (r) => `<a href="${r.url}" target="_blank" rel="noopener noreferrer"><span class="mono">${r.badge}</span>${r.name} ${icon("arrowUpRight", 12)}</a>`
            )
            .join("")}
          <a href="#/about"><span class="mono">ALL</span>References &amp; limitations ${icon("arrowRight", 12)}</a>
        </div>
      </div>
    </section>
  `;

  const state = { lane: "all", route: "both", equipStage: "All" };
  mountRouteFocus(root, state);
  mountEquipment(root, state);
  const stopFlow = mountFlow(root, state);
  const stopSim = mountSimulator(root);

  const section = (location.hash.split("?")[1] || "").split("&")[0];
  if (section === "section=simulator") {
    setTimeout(() => $("#simulator")?.scrollIntoView({ behavior: "smooth", block: "start" }), 180);
  }

  return () => {
    stopFlow();
    stopSim();
  };
}

function mountRouteFocus(root, state) {
  root.querySelectorAll("[data-focus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const route = btn.dataset.focus;
      state.route = route;
      state.lane = route === "composite" ? "plastic" : "cement";
      $$(".route-card", root).forEach((c) => c.classList.toggle("focused", c.dataset.route === route));
      $$("#laneFilter [data-lane]", root).forEach((b) => {
        const on = b.dataset.lane === state.lane;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      renderFlow(root, state);
      $("#process")?.scrollIntoView({ behavior: "smooth", block: "start" });
      toast(`Flow filtered to the ${route === "composite" ? "plastic–mineral composite" : "cement-based"} route.`, { iconName: "layers" });
    });
  });
}

function mountEquipment(root, state) {
  const stages = ["All", ...Array.from(new Set(EQUIPMENT.map((e) => e.stage)))];
  const filters = $("#equipFilters", root);
  filters.innerHTML = stages
    .map((s, i) => `<button class="chip ${i === 0 ? "active" : ""}" type="button" data-stage="${s}" aria-pressed="${i === 0}">${s}</button>`)
    .join("");
  const grid = $("#equipGrid", root);

  function paint() {
    const list = state.equipStage === "All" ? EQUIPMENT : EQUIPMENT.filter((e) => e.stage === state.equipStage);
    grid.innerHTML = list
      .map(
        (e) => `
        <button class="equip-card" type="button" data-equip="${e.name.replaceAll('"', "&quot;")}">
          <span class="eq-ico">${icon(e.icon, 20)}</span>
          <span class="eq-stage">${e.stage}</span>
          <h4>${e.name}</h4>
          <p class="small" style="margin:6px 0 0">${e.fn}</p>
          <span class="eq-more">Safety &amp; role →</span>
        </button>`
      )
      .join("");
    grid.querySelectorAll("[data-equip]").forEach((card) =>
      card.addEventListener("click", () => {
        const eq = EQUIPMENT.find((e) => e.name === card.dataset.equip);
        if (!eq) return;
        openModal({
          label: eq.name,
          html: `
            <span class="eyebrow">${eq.stage}</span>
            <h3>${eq.name}</h3>
            <p>${eq.fn}</p>
            <dl class="detail-list">
              <div class="dl-row"><dt>Why it matters</dt><dd>${eq.why}</dd></div>
              <div class="dl-row"><dt>Safety requirements</dt><dd>${eq.safety}</dd></div>
            </dl>
            <div class="notice">
              ${icon("shield", 16)}
              <span>Equipment must only be operated by trained personnel under a documented safety management system. Guards, interlocks and emergency stops are non-negotiable.</span>
            </div>
            <div class="modal-actions"><button class="btn btn-ghost" type="button" data-close-modal>Close</button></div>`
        });
      })
    );
  }

  filters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-stage]");
    if (!btn) return;
    state.equipStage = btn.dataset.stage;
    filters.querySelectorAll("[data-stage]").forEach((b) => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-pressed", String(b === btn));
    });
    paint();
  });
  paint();
}

function mountFlow(root, state) {
  const lane = $("#laneFilter", root);
  lane?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lane]");
    if (!btn) return;
    state.lane = btn.dataset.lane;
    lane.querySelectorAll("[data-lane]").forEach((b) => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-pressed", String(b === btn));
    });
    renderFlow(root, state);
  });
  renderFlow(root, state);

  const reviewed = new Set();
  let unlocked = false;
  const checkReviewed = () => {
    if (unlocked) return;
    $$("#flowList .flow-step", root).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 40) reviewed.add(el.dataset.step);
    });
    if (reviewed.size >= FLOW_STEPS.length) {
      unlocked = true;
      unlock("pave_researcher");
      window.removeEventListener("scroll", checkReviewed);
      window.removeEventListener("resize", checkReviewed);
    }
  };
  window.addEventListener("scroll", checkReviewed, { passive: true });
  window.addEventListener("resize", checkReviewed, { passive: true });
  const t = setTimeout(checkReviewed, 700);

  return () => {
    clearTimeout(t);
    window.removeEventListener("scroll", checkReviewed);
    window.removeEventListener("resize", checkReviewed);
  };
}

function renderFlow(root, state) {
  const list = $("#flowList", root);
  if (!list) return;
  const steps = FLOW_STEPS.filter((s) => state.lane === "all" || s.lane === "both" || s.lane === state.lane);
  list.innerHTML = steps
    .map(
      (s) => `
      <article class="flow-step" data-step="${s.n}">
        <span class="fs-num">${s.n}</span>
        <div>
          <h4>${s.name}</h4>
          <small>${s.short}</small>
          <p class="flow-detail">${s.detail}</p>
          <span class="flow-safety">${icon("shield", 12)} ${s.safety}</span>
        </div>
        <span class="fs-tech ${s.lane === "both" ? "both" : s.lane}">${s.lane === "both" ? "SHARED" : s.lane === "plastic" ? "ROUTE A" : "ROUTE B"}</span>
      </article>`
    )
    .join("");
}

function mountSimulator(root) {
  const sim = () => getState().sim;
  const inputs = $$("[data-sim]", root);

  const fmtVal = (key, v) => {
    if (key === "wastePerVendor" || key === "blockMass") return fmtNum(v, 1);
    return fmtInt(v);
  };

  function sync() {
    const s = sim();
    inputs.forEach((inp) => {
      const key = inp.dataset.sim;
      inp.value = s[key];
      setFill(inp);
      const out = $(`#out-${key}`, root);
      if (out) {
        const field = SIM_FIELDS.find((f) => f.key === key);
        out.textContent = `${fmtVal(key, s[key])}${field ? ` ${field.unit}` : "%"}`;
      }
    });
    updateCompTotal();
  }

  function updateCompTotal() {
    const c = composition(sim());
    const sum = ["organic", "plastic", "paper", "glassMetal"].reduce((a, k) => a + (Number(sim()[k]) || 0), 0);
    const totalEl = $("#compTotal", root);
    if (totalEl) {
      totalEl.textContent = `${fmtInt(sum)}%`;
      totalEl.classList.toggle("over", sum > 100);
    }
    const resEl = $("#residualPct", root);
    if (resEl) resEl.textContent = `${fmtNum(c.pct.residual, 1)}%`;
  }

  function paintResults() {
    const s = sim();
    const r = calculate(s);
    const d = r.daily;
    const overCapacity = d.capacityFactor < 0.999 && d.recoverableTotal > 0;

    $("#simKpis", root).innerHTML = `
      <div class="kpi"><div class="kpi-label">Collected / day</div><div class="kpi-value">${fmtInt(d.totalKg)}<small> kg</small></div><div class="kpi-delta">${fmtInt(s.vendors)} vendors × ${fmtNum(s.wastePerVendor, 1)} kg</div></div>
      <div class="kpi"><div class="kpi-label">Diverted / day</div><div class="kpi-value">${fmtInt(d.divertedKg)}<small> kg</small></div><div class="kpi-delta">${fmtNum(r.diversionPct, 1)}% of incoming mass</div></div>
      <div class="kpi ${overCapacity ? "warn" : ""}"><div class="kpi-label">Residual / day</div><div class="kpi-value">${fmtInt(d.residualKg)}<small> kg</small></div><div class="kpi-delta">${overCapacity ? "Capacity constraint active" : "Within processing capacity"}</div></div>
      <div class="kpi"><div class="kpi-label">Est. blocks / day</div><div class="kpi-value">${fmtInt(d.blocks)}<small> units</small></div><div class="kpi-delta">Route A plastic ÷ ${fmtNum(s.blockMass, 1)} kg</div></div>`;

    const comp = STREAM_META.map((m) => ({ label: m.label, value: r.pct[m.key], color: m.color }));
    $("#simDonut", root).innerHTML = donut(comp, {
      centerValue: fmtInt(d.totalKg),
      centerLabel: "KG / DAY",
      size: 230,
    });
    $("#simGauge", root).innerHTML = `
      ${gauge(r.diversionPct, { color: overCapacity ? "#F2B84B" : "#00C781" })}
      <div class="gauge-meta">
        <div class="gv">${fmtNum(r.diversionPct, 1)}%</div>
        <div class="gl">DIVERTED</div>
        <div class="gauge-target">Capacity use: ${fmtNum(d.capacityFactor * 100, 0)}%${overCapacity ? " · limit reached" : ""}</div>
      </div>`;

    const parts = STREAM_META.map((m) => ({
      label: m.label,
      value: (r.processed[m.key] || 0) / 1000,
      color: m.color,
    }));
    $("#simFlow", root).innerHTML = flowDiagram(d.totalKg / 1000, parts);

    const series = seriesDaily(s, 7);
    $("#simSeries", root).innerHTML = groupedBars(
      series.map((p) => ({ label: p.label, total: p.total, diverted: p.diverted })),
      [
        { key: "total", label: "Collected", color: "#20C9D2" },
        { key: "diverted", label: "Diverted", color: "#00C781" },
      ],
      { unit: " t" }
    );

    const meta = $("#simMeta", root);
    if (meta) meta.textContent = `Updated from ${fmtInt(s.vendors)} vendors · ${formatTons(d.totalKg)} per day`;
  }

  inputs.forEach((inp) => {
    inp.addEventListener("input", () => {
      const key = inp.dataset.sim;
      setSim({ [key]: Number(inp.value) });
      setFill(inp);
      const out = $(`#out-${key}`, root);
      const field = SIM_FIELDS.find((f) => f.key === key);
      if (out) out.textContent = `${fmtVal(key, Number(inp.value))}${field ? ` ${field.unit}` : "%"}`;
      updateCompTotal();
    });
  });

  $("#simReset", root)?.addEventListener("click", () => {
    resetSim();
    sync();
    toast("Simulator reset to the default hypothetical scenario.", { iconName: "restart" });
  });

  $("#simRandom", root)?.addEventListener("click", () => {
    const organic = 30 + Math.round(Math.random() * 30);
    const plastic = 14 + Math.round(Math.random() * 20);
    const paper = 6 + Math.round(Math.random() * 12);
    const glassMetal = 3 + Math.round(Math.random() * 8);
    const capComp = Math.min(100, organic + plastic + paper + glassMetal);
    setSim({
      vendors: 40 + Math.round(Math.random() * 220),
      wastePerVendor: 4 + Math.random() * 10,
      organic: Math.min(organic, capComp),
      plastic: Math.min(plastic, Math.max(0, capComp - organic)),
      paper: Math.min(paper, Math.max(0, capComp - organic - plastic)),
      glassMetal: Math.min(glassMetal, Math.max(0, capComp - organic - plastic - paper)),
      sorting: 30 + Math.round(Math.random() * 55),
      recovery: 28 + Math.round(Math.random() * 55),
      capacity: 500 + Math.round(Math.random() * 2200),
      blockMass: 3.5 + Math.random() * 3.2,
    });
    sync();
    toast("New hypothetical scenario generated.", { iconName: "spark" });
  });

  $("#simExport", root)?.addEventListener("click", () => {
    downloadFile(`pavelab-simulation-${Date.now()}.txt`, defaultReport(sim()));
    toast("Simulation report exported.", { iconName: "download" });
  });

  $("#simPrint", root)?.addEventListener("click", () => window.print());

  sync();
  paintResults();
  const unsub = subscribe((state, type) => {
    if (type === "sim") paintResults();
  });
  return () => unsub();
}
