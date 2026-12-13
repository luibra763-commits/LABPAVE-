import { icon } from "../components/icons.js";
import { wasteArt } from "../components/art.js";
import { toast } from "../components/toast.js";
import { donut, gauge, groupedBars, flowDiagram, hbars } from "../components/charts.js";
import { calculate, seriesDaily, STREAM_META, formatTons } from "../sim.js";
import { COMMUNITY_ACTIONS, ROLES } from "../data/categories.js";
import { QUIZ_QUESTIONS } from "../data/quiz.js";
import { getState, recordQuiz, setSim, subscribe } from "../store.js";
import { $, $$, downloadFile, fmtInt, fmtNum, initReveals, shuffle } from "../utils.js";

const PLAN_KEY = "pavelab.plan.v1";
const BUDGET = 8;
const DEFAULT_ROLE = {
  separation: "managers",
  compost: "orgs",
  bank: "students",
  partners: "recyclers",
  campaign: "orgs",
  governance: "gov",
  training: "vendors",
  monitor: "students",
};

export function render(root) {
  root.innerHTML = `
    <div class="page-head wrap">
      <span class="eyebrow alt">Impact &amp; Action</span>
      <h1 class="display-xl" style="font-size:clamp(2.4rem,6vw,5rem)">Measure.<br />Understand. Act.</h1>
      <p class="lede">A dashboard that obeys your simulator, a thirty-question challenge across five question types, and a community planner that turns knowledge into assigned responsibilities.</p>
      <div class="head-chips">
        <span class="chip"><span class="dot"></span> Live from simulator</span>
        <span class="chip">30-question quiz</span>
        <span class="chip">Planner with roles</span>
        <span class="chip">Clear disclosures</span>
      </div>
    </div>

    <section class="section" id="dashboard" style="padding-top:16px">
      <div class="wrap">
        <div class="dash-head">
          <div>
            <span class="live-dot"><i></i> DASHBOARD SYNCED TO SIMULATOR</span>
            <p class="small" id="dashMeta" style="margin:8px 0 0"></p>
          </div>
          <div class="flex wrapflex">
            <a href="#/pavelab?section=simulator" class="btn btn-ghost btn-sm">Adjust assumptions ${icon("sliders", 14)}</a>
            <button class="btn btn-ghost btn-sm" type="button" id="dashReset">Reset scenario</button>
          </div>
        </div>
        <div class="sim-kpis dash-kpis" id="dashKpis"></div>
        <div class="chart-grid">
          <div class="chart-card">
            <h4>Stream composition</h4>
            <div class="cc-sub">Share of simulated incoming mass</div>
            <div id="dashDonut"></div>
          </div>
          <div class="chart-card">
            <h4>Diversion performance</h4>
            <div class="cc-sub">Processed ÷ collected · capacity aware</div>
            <div class="gauge-wrap" id="dashGauge"></div>
          </div>
          <div class="chart-card">
            <h4>30-day destination</h4>
            <div class="cc-sub">Simulated tonnes processed per stream</div>
            <div id="dashBars"></div>
          </div>
          <div class="chart-card">
            <h4>Seven-day pulse</h4>
            <div class="cc-sub">Collected vs diverted tonnes</div>
            <div id="dashSeries"></div>
          </div>
          <div class="chart-card full">
            <h4>Material destination flow</h4>
            <div class="cc-sub">Daily tonnes from collection to recovery routes</div>
            <div id="dashFlow"></div>
            <p class="chart-note">All values are hypothetical outputs of the PAVELAB simulator. They are not measurements from a real market and must not be cited as environmental performance.</p>
          </div>
        </div>

        <div class="levers">
          <div class="lever-intro">
            <span class="eyebrow">What changes the outcome?</span>
            <h3>Three levers, quantified.</h3>
            <p class="small">Each action edits the shared simulator state and shows the hypothetical monthly change in diverted material.</p>
          </div>
          <div class="lever-grid" id="leverGrid"></div>
        </div>

        <div class="notice">
          <span>${icon("info", 18)}</span>
          <span><strong>Science disclosure.</strong> Diversion is calculated as processed mass ÷ incoming mass; recovery is applied by stream and capped by processing capacity. Fictional block masses and demo QC values are assumptions, not specifications. Always consult SIPSN, BSN and MENLHK for current official data and standards.</span>
        </div>
      </div>
    </section>

    <section class="section" id="quiz">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow alt">Knowledge check</span>
            <h2 class="display">Thirty questions.<br />Five formats.</h2>
          </div>
          <p class="lede">Multiple choice, true/false, image identification, matching and ordering — each with an explanation. Your best score is saved with XP and achievements.</p>
        </div>
        <div id="quizRoot"></div>
      </div>
    </section>

    <section class="section" id="community">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow">Community Action Center</span>
            <h2 class="display">Plan the work.<br />Assign the roles.</h2>
          </div>
          <p class="lede">Choose actions within an effort budget, then assign a lead role to each. Export the plan and bring it to a market meeting. Effort points are a planning device — not money, not measured impact.</p>
        </div>
        <div class="planner" id="planner"></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="cta-band">
          <div>
            <span class="eyebrow alt">Keep going</span>
            <h2 class="display" style="font-size:clamp(1.9rem,4vw,3.2rem)">Knowledge becomes practice in the Game Center.</h2>
            <p class="lede" style="margin-top:12px">Eight games, one progression. Camera vision, hand tracking, simulation and branching decisions — all local to your device.</p>
          </div>
          <a class="btn btn-primary btn-lg" href="#/games">Play now ${icon("arrowRight", 16)}</a>
        </div>
      </div>
    </section>
  `;

  const stopDash = mountDashboard(root);
  mountQuiz(root);
  mountPlanner(root);

  const section = (location.hash.split("?")[1] || "").split("&")[0];
  if (section === "section=quiz") {
    setTimeout(() => $("#quiz")?.scrollIntoView({ behavior: "smooth" }), 160);
  } else if (section === "section=community") {
    setTimeout(() => $("#community")?.scrollIntoView({ behavior: "smooth" }), 160);
  }

  initReveals(root);
  return () => stopDash();
}

function mountDashboard(root) {
  function paint() {
    const s = getState().sim;
    const r = calculate(s);
    const d = r.daily;
    const m = r.month;
    const over = d.capacityFactor < 0.999 && d.recoverableTotal > 0;
    const meta = $("#dashMeta", root);
    if (meta) {
      meta.textContent = `${fmtInt(s.vendors)} vendors · ${fmtNum(s.wastePerVendor, 1)} kg/vendor/day · sorting ${fmtInt(s.sorting)}% · recovery ${fmtInt(s.recovery)}% · capacity ${fmtInt(s.capacity)} kg/day`;
    }

    $("#dashKpis", root).innerHTML = `
      <div class="kpi"><div class="kpi-label">Collected / 30 days</div><div class="kpi-value">${fmtNum(m.totalKg / 1000, 1)}<small> t</small></div><div class="kpi-delta">${formatTons(m.totalKg)} hypothetical</div></div>
      <div class="kpi"><div class="kpi-label">Diverted / 30 days</div><div class="kpi-value">${fmtNum(m.divertedKg / 1000, 1)}<small> t</small></div><div class="kpi-delta">${fmtNum(r.diversionPct, 1)}% diversion</div></div>
      <div class="kpi ${over ? "warn" : ""}"><div class="kpi-label">Residual / 30 days</div><div class="kpi-value">${fmtNum(m.residualKg / 1000, 1)}<small> t</small></div><div class="kpi-delta">${over ? "Capacity limits recovery" : "Capacity sufficient"}</div></div>
      <div class="kpi"><div class="kpi-label">Est. blocks / 30 days</div><div class="kpi-value">${fmtInt(m.blocks)}<small> units</small></div><div class="kpi-delta">Route A eligible plastic only</div></div>`;

    $("#dashDonut", root).innerHTML = donut(
      STREAM_META.map((x) => ({ label: x.label, value: r.pct[x.key], color: x.color })),
      { centerValue: fmtInt(d.totalKg), centerLabel: "KG / DAY", size: 230 }
    );
    $("#dashGauge", root).innerHTML = `
      ${gauge(r.diversionPct, { color: over ? "#F2B84B" : "#00C781" })}
      <div class="gauge-meta">
        <div class="gv">${fmtNum(r.diversionPct, 1)}%</div>
        <div class="gl">DIVERTED</div>
        <div class="gauge-target">Capacity use ${fmtNum(d.capacityFactor * 100, 0)}%${over ? " · constrained" : ""}</div>
      </div>`;

    $("#dashBars", root).innerHTML = hbars(
      STREAM_META.map((x) => ({
        label: x.label,
        value: (m.processed[x.key] || 0) / 1000,
        color: x.color,
      })),
      { valueSuffix: " t", max: Math.max(...STREAM_META.map((x) => (m.processed[x.key] || 0) / 1000), 0.1) * 1.1 }
    );

    const series = seriesDaily(s, 7);
    $("#dashSeries", root).innerHTML = groupedBars(
      series.map((p) => ({ label: p.label, total: p.total, diverted: p.diverted })),
      [
        { key: "total", label: "Collected", color: "#20C9D2" },
        { key: "diverted", label: "Diverted", color: "#00C781" },
      ],
      { unit: " t" }
    );

    $("#dashFlow", root).innerHTML = flowDiagram(
      d.totalKg / 1000,
      STREAM_META.map((x) => ({ label: x.label, value: (r.processed[x.key] || 0) / 1000, color: x.color }))
    );

    paintLevers();
  }

  function paintLevers() {
    const s = getState().sim;
    const cur = calculate(s);
    const base = cur.month.divertedKg / 1000;
    const proposals = [
      {
        id: "sorting",
        title: "Raise sorting by 10 points",
        desc: "Better source separation means more material reaches the right route.",
        patch: { sorting: Math.min(100, s.sorting + 10) },
        disabled: s.sorting >= 100,
        icon: "sort",
      },
      {
        id: "recovery",
        title: "Raise recovery by 10 points",
        desc: "Stronger processing relationships convert more sorted material into output.",
        patch: { recovery: Math.min(100, s.recovery + 10) },
        disabled: s.recovery >= 100,
        icon: "recycle",
      },
      {
        id: "capacity",
        title: "Increase capacity by 25%",
        desc: "Extra processing capacity removes the ceiling on recoverable material.",
        patch: { capacity: Math.round(s.capacity * 1.25) },
        disabled: false,
        icon: "factory",
      },
    ];
    $("#leverGrid", root).innerHTML = proposals
      .map((p) => {
        const next = calculate({ ...s, ...p.patch });
        const delta = next.month.divertedKg / 1000 - base;
        return `<div class="lever-card">
          <span class="lever-ico">${icon(p.icon, 18)}</span>
          <div>
            <h4>${p.title}</h4>
            <p>${p.desc}</p>
            <span class="lever-delta">${delta > 0.005 ? `+${fmtNum(delta, 1)} t` : "no change"} diverted / 30 days</span>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" data-lever="${p.id}" ${p.disabled ? "disabled" : ""}>Apply</button>
        </div>`;
      })
      .join("");
    $$("[data-lever]", root).forEach((btn) =>
      btn.addEventListener("click", () => {
        const p = proposals.find((x) => x.id === btn.dataset.lever);
        if (!p) return;
        setSim(p.patch);
        toast("Simulator updated. The dashboard recalculated.", { iconName: "sliders" });
      })
    );
  }

  $("#dashReset", root)?.addEventListener("click", () => {
    import("../store.js").then((m) => {
      m.resetSim();
      toast("Scenario reset to defaults.", { iconName: "restart" });
    });
  });

  paint();
  return subscribe((state, type) => {
    if (type === "sim") paint();
  });
}

/* ------------------------------------------------------------------ */
/* QUIZ                                                                */
/* ------------------------------------------------------------------ */

function mountQuiz(root) {
  const host = $("#quizRoot", root);
  if (!host) return;

  const session = {
    active: false,
    questions: [],
    index: 0,
    answers: {},
    checked: false,
    results: {},
    orderState: {},
    startedAt: 0,
  };

  function intro() {
    session.active = false;
    const q = getState().quiz;
    host.innerHTML = `
      <div class="quiz-intro">
        <div class="quiz-intro-visual">
          ${icon("quiz", 44)}
          <span class="mono">30 QUESTIONS · 5 FORMATS</span>
        </div>
        <div class="quiz-intro-body">
          <h3>Test the whole system.</h3>
          <p>Classification, composting, recycling, PASARPAVE and circular economy. Every answer includes an explanation. You can retry the full set or only the questions you missed.</p>
          <div class="quiz-meta-row">
            <div><span class="mono">BEST SCORE</span><b>${q.best ? `${q.best}%` : "—"}</b></div>
            <div><span class="mono">ATTEMPTS</span><b>${q.attempts || 0}</b></div>
            <div><span class="mono">FORMATS</span><b>MCQ · T/F · IMAGE · MATCH · ORDER</b></div>
          </div>
          <div class="flex wrapflex" style="margin-top:20px">
            <button class="btn btn-primary" type="button" id="quizStart">Start the challenge ${icon("arrowRight", 15)}</button>
            <span class="small">Estimated 8–12 minutes · progress is kept until you leave the page</span>
          </div>
        </div>
      </div>`;
    $("#quizStart")?.addEventListener("click", () => start(QUIZ_QUESTIONS));
  }

  function start(questions) {
    session.active = true;
    session.questions = questions;
    session.index = 0;
    session.answers = {};
    session.checked = false;
    session.results = {};
    session.orderState = {};
    session.startedAt = Date.now();
    paintQuestion();
  }

  function current() {
    return session.questions[session.index];
  }

  function correctIndexFor(q) {
    if (q.type === "tf") return q.correct ? 0 : 1;
    return q.correct;
  }

  function isCorrect(q) {
    const a = session.answers[q.id];
    if (a == null) return false;
    if (q.type === "match") {
      return q.pairs.every((p, i) => a[i] != null && a[i] === p.right);
    }
    if (q.type === "order") {
      return Array.isArray(a) && a.length === q.sequence.length && a.every((s, i) => s === q.sequence[i]);
    }
    return a === correctIndexFor(q);
  }

  function canCheck(q) {
    const a = session.answers[q.id];
    if (q.type === "match") return a && q.pairs.every((_, i) => a[i]);
    if (q.type === "order") return Array.isArray(a) && a.length === q.sequence.length;
    return a != null;
  }

  function paintQuestion() {
    const q = current();
    const total = session.questions.length;
    const progress = (session.index / total) * 100;
    const answered = Object.keys(session.results).length;
    const correctSoFar = Object.values(session.results).filter(Boolean).length;
    const isChecked = session.checked;

    let body = "";
    let prompt = q.q || q.prompt || "";

    if (q.type === "image") {
      body += `<div class="quiz-visual">
        <div class="qv-art">${wasteArt(q.visual?.art || "mixed")}</div>
        <div><strong>${q.visual?.title || "Material in frame"}</strong><span>${q.visual?.caption || ""}</span></div>
      </div>`;
    }

    if (q.type === "mcq" || q.type === "tf" || q.type === "image") {
      const options = q.type === "tf" ? ["True", "False"] : q.options;
      const chosen = session.answers[q.id];
      body += `<div class="quiz-options" role="group" aria-label="Answer options">
        ${options
          .map((opt, i) => {
            const isChosen = chosen === i;
            const isRight = isChecked && i === correctIndexFor(q);
            const isWrong = isChecked && isChosen && !isRight;
            return `<button class="quiz-option ${isChosen ? "selected" : ""} ${isRight ? "right" : ""} ${isWrong ? "wrong" : ""}" type="button" data-opt="${i}" ${isChecked ? "disabled" : ""} aria-pressed="${isChosen}">
              <span class="qo-key">${String.fromCharCode(65 + i)}</span>
              <span>${opt}</span>
              ${isRight ? icon("check", 16) : isWrong ? icon("close", 16) : ""}
            </button>`;
          })
          .join("")}
      </div>`;
    } else if (q.type === "match") {
      const assignment = session.answers[q.id] || {};
      const rights = session.orderState[q.id] || (session.orderState[q.id] = shuffle(q.pairs.map((p) => p.right)));
      body += `<div class="match-grid">
        ${q.pairs
          .map((p, i) => {
            const val = assignment[i];
            const right = isChecked && val === p.right;
            const wrong = isChecked && val && val !== p.right;
            return `<div class="match-row ${right ? "right" : ""} ${wrong ? "wrong" : ""}">
              <span class="match-left">${p.left}</span>
              <span class="match-arrow">${icon("arrowRight", 14)}</span>
              <select data-match="${i}" ${isChecked ? "disabled" : ""} aria-label="Match for ${p.left}">
                <option value="">Select a match…</option>
                ${rights.map((rt) => `<option value="${rt}" ${val === rt ? "selected" : ""}>${rt}</option>`).join("")}
              </select>
            </div>`;
          })
          .join("")}
      </div>`;
    } else if (q.type === "order") {
      const order = session.answers[q.id] || (session.answers[q.id] = shuffle(q.sequence.slice()));
      body += `<div class="order-wrap">
        <ol class="order-list">
          ${order
            .map((item, i) => {
              const rightPos = isChecked && q.sequence[i] === item;
              return `<li class="order-item ${isChecked ? (rightPos ? "right" : "wrong") : ""}">
                <span class="oi-num">${i + 1}</span>
                <span class="oi-label">${item}</span>
                ${!isChecked ? `<span class="oi-btns">
                  <button type="button" class="icon-btn sm" data-move="${i}:-1" aria-label="Move ${item} up" ${i === 0 ? "disabled" : ""}>${icon("chevronUp", 13)}</button>
                  <button type="button" class="icon-btn sm" data-move="${i}:1" aria-label="Move ${item} down" ${i === order.length - 1 ? "disabled" : ""}>${icon("chevronDown", 13)}</button>
                </span>` : ""}
              </li>`;
            })
            .join("")}
        </ol>
        ${isChecked && !isCorrect(q) ? `<div class="order-correct"><span class="mono">CORRECT ORDER</span><ol>${q.sequence.map((s) => `<li>${s}</li>`).join("")}</ol></div>` : ""}
      </div>`;
    }

    let feedback = "";
    if (isChecked) {
      const ok = isCorrect(q);
      feedback = `<div class="quiz-feedback ${ok ? "ok" : "bad"}">
        <div class="qf-head">${icon(ok ? "check" : "info", 16)} <strong>${ok ? "Correct" : "Not quite"}</strong></div>
        <p>${q.explanation || ""}</p>
        ${q.type === "match" ? `<p class="small">Matched ${q.pairs.filter((p, i) => (session.answers[q.id] || {})[i] === p.right).length} of ${q.pairs.length}.</p>` : ""}
      </div>`;
    }

    host.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-top">
          <div class="mono">QUESTION ${String(session.index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</div>
          <div class="flex wrapflex" style="gap:8px">
            <span class="chip">${q.topic}</span>
            <span class="chip">${q.type.toUpperCase()}</span>
            <span class="mono small">${correctSoFar} correct · ${answered} answered</span>
          </div>
        </div>
        <div class="quiz-bar"><i style="width:${progress}%"></i></div>
        <h3 class="quiz-prompt">${prompt}</h3>
        ${body}
        <div id="quizFeedback">${feedback}</div>
        <div class="quiz-actions">
          <span class="small">${isChecked ? "Explanation recorded." : "Choose an answer, then check."}</span>
          <div class="flex" style="gap:8px">
            ${!isChecked
              ? `<button class="btn btn-primary" type="button" id="quizCheck" ${canCheck(q) ? "" : "disabled"}>Check answer</button>`
              : `<button class="btn btn-primary" type="button" id="quizNext">${session.index === total - 1 ? "See report" : "Next question"} ${icon("arrowRight", 14)}</button>`}
          </div>
        </div>
      </div>`;

    if (q.type === "image") {
      const art = host.querySelector(".qv-art svg");
      if (art) art.setAttribute("aria-label", q.visual?.title || "Material illustration");
    }

    if (!isChecked && (q.type === "mcq" || q.type === "tf" || q.type === "image")) {
      host.querySelectorAll("[data-opt]").forEach((btn) =>
        btn.addEventListener("click", () => {
          session.answers[q.id] = Number(btn.dataset.opt);
          paintQuestion();
        })
      );
    }
    if (!isChecked && q.type === "match") {
      host.querySelectorAll("[data-match]").forEach((sel) =>
        sel.addEventListener("change", () => {
          const a = session.answers[q.id] || {};
          a[Number(sel.dataset.match)] = sel.value;
          session.answers[q.id] = a;
          const check = $("#quizCheck", host);
          if (check) check.disabled = !canCheck(q);
        })
      );
    }
    if (!isChecked && q.type === "order") {
      host.querySelectorAll("[data-move]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const [idxStr, dirStr] = btn.dataset.move.split(":");
          const idx = Number(idxStr);
          const dir = Number(dirStr);
          const arr = session.answers[q.id];
          const j = idx + dir;
          if (!arr || j < 0 || j >= arr.length) return;
          [arr[idx], arr[j]] = [arr[j], arr[idx]];
          paintQuestion();
        })
      );
    }

    $("#quizCheck", host)?.addEventListener("click", () => {
      if (!canCheck(q)) return;
      session.checked = true;
      const ok = isCorrect(q);
      session.results[q.id] = ok;
      paintQuestion();
    });
    $("#quizNext", host)?.addEventListener("click", () => {
      if (session.index === total - 1) {
        finish();
        return;
      }
      session.index += 1;
      session.checked = false;
      paintQuestion();
      host.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function finish() {
    const total = session.questions.length;
    const correct = Object.values(session.results).filter(Boolean).length;
    const score = total ? Math.round((correct / total) * 100) : 0;
    recordQuiz({ score, total, correct, answered: total });
    session.active = false;

    const topics = {};
    session.questions.forEach((q) => {
      topics[q.topic] = topics[q.topic] || { correct: 0, total: 0 };
      topics[q.topic].total += 1;
      if (session.results[q.id]) topics[q.topic].correct += 1;
    });
    const wrong = session.questions.filter((q) => !session.results[q.id]);

    host.innerHTML = `
      <div class="quiz-report">
        <div class="report-top">
          <div class="report-score">
            <span class="mono">YOUR SCORE</span>
            <strong>${score}<em>%</em></strong>
            <span>${correct} / ${total} correct</span>
          </div>
          <div class="report-meta">
            <h3>${score >= 80 ? "Excellent diagnostic." : score >= 55 ? "Solid foundation." : "The system needs another pass."}</h3>
            <p>${score >= 80 ? "You can distinguish streams, routes and evidence limits. Try the games for applied practice." : score >= 55 ? "Review the explanations for missed questions, then retry only those." : "Retry the challenge and read each explanation carefully — the concepts build on one another."}</p>
            <div class="flex wrapflex" style="margin-top:14px">
              <button class="btn btn-primary btn-sm" type="button" id="quizRetryAll">Retry all 30</button>
              ${wrong.length ? `<button class="btn btn-ghost btn-sm" type="button" id="quizRetryWrong">Retry ${wrong.length} missed</button>` : ""}
              <button class="btn btn-ghost btn-sm" type="button" id="quizDownload">${icon("download", 13)} Download report</button>
              <a class="btn btn-ghost btn-sm" href="#/games">Game Center ${icon("arrowRight", 13)}</a>
            </div>
          </div>
        </div>
        <div class="report-grid">
          <div class="report-topics">
            <h4>Topic breakdown</h4>
            ${Object.entries(topics)
              .map(
                ([topic, t]) => `
                <div class="topic-row">
                  <span>${topic}</span>
                  <span class="mono">${t.correct}/${t.total}</span>
                  <div class="topic-bar"><i style="width:${(t.correct / t.total) * 100}%"></i></div>
                </div>`
              )
              .join("")}
          </div>
          <div class="report-review">
            <h4>Answer review</h4>
            <p class="small" style="margin-bottom:8px">${wrong.length ? `${wrong.length} question${wrong.length === 1 ? "" : "s"} to revisit.` : "Perfect run — every explanation confirmed."}</p>
            <div class="review-list">
              ${session.questions
                .map((q) => {
                  const ok = session.results[q.id];
                  return `<div class="review-item ${ok ? "ok" : "bad"}">
                    <span class="ri-mark">${ok ? icon("check", 12) : icon("close", 12)}</span>
                    <div><strong>${q.topic}</strong><p>${q.q || q.prompt}</p>${ok ? "" : `<p class="ri-exp">${q.explanation || ""}</p>`}</div>
                  </div>`;
                })
                .join("")}
            </div>
          </div>
        </div>
      </div>`;

    $("#quizRetryAll", host)?.addEventListener("click", () => start(QUIZ_QUESTIONS));
    $("#quizRetryWrong", host)?.addEventListener("click", () => {
      if (wrong.length) start(wrong);
    });
    $("#quizDownload", host)?.addEventListener("click", () => {
      const lines = [
        "PAVELAB — QUIZ REPORT",
        `Date: ${new Date().toISOString()}`,
        `Score: ${score}% (${correct}/${total})`,
        "",
        ...Object.entries(topics).map(([t, v]) => `${t}: ${v.correct}/${v.total}`),
        "",
        ...session.questions.map((q, i) => `${i + 1}. [${session.results[q.id] ? "CORRECT" : "MISSED"}] ${q.topic} — ${q.q || q.prompt}`),
        "",
        "Educational self-assessment only.",
      ];
      downloadFile(`pavelab-quiz-${Date.now()}.txt`, lines.join("\n"));
      toast("Quiz report downloaded.", { iconName: "download" });
    });
    host.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  intro();
}

/* ------------------------------------------------------------------ */
/* COMMUNITY PLANNER                                                   */
/* ------------------------------------------------------------------ */

function loadPlan() {
  try {
    const raw = localStorage.getItem(PLAN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        selected: Array.isArray(parsed.selected) ? parsed.selected : [],
        roles: parsed.roles || {},
      };
    }
  } catch {
    /* ignore */
  }
  return { selected: [], roles: {} };
}

function mountPlanner(root) {
  const host = $("#planner", root);
  if (!host) return;
  let plan = loadPlan();

  function persist() {
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    } catch {
      /* ignore */
    }
  }

  function paint() {
    const used = plan.selected.reduce((sum, id) => {
      const a = COMMUNITY_ACTIONS.find((x) => x.id === id);
      return sum + (a ? a.cost : 0);
    }, 0);
    const impact = plan.selected.reduce((sum, id) => {
      const a = COMMUNITY_ACTIONS.find((x) => x.id === id);
      return sum + (a ? a.impact : 0);
    }, 0);
    const maxImpact = COMMUNITY_ACTIONS.reduce((s, a) => s + a.impact, 0);

    host.innerHTML = `
      <div class="planner-list">
        <div class="planner-list-head">
          <span class="mono">ACTIONS · EFFORT POINTS</span>
          <span class="mono">${used} / ${BUDGET} USED</span>
        </div>
        <div class="budget-bar"><i style="width:${Math.min(100, (used / BUDGET) * 100)}%"></i></div>
        ${COMMUNITY_ACTIONS.map((a) => {
          const on = plan.selected.includes(a.id);
          const blocked = !on && used + a.cost > BUDGET;
          return `<button class="action-toggle ${on ? "on" : ""}" type="button" data-action="${a.id}" aria-pressed="${on}" ${blocked ? "disabled" : ""}>
            <span class="at-ico">${icon(a.icon, 18)}</span>
            <span class="at-body"><strong>${a.label}</strong><span>${a.cost} effort point${a.cost > 1 ? "s" : ""} · heuristic weight ${fmtNum(a.impact, 1)}</span></span>
            <span class="at-check">${on ? icon("check", 14) : icon("plus", 14)}</span>
          </button>`;
        }).join("")}
        <div class="planner-legend">Roles available: ${ROLES.map((r) => r.label).join(" · ")}</div>
      </div>
      <aside class="planner-summary">
        <div class="flex between wrapflex">
          <span class="mono">YOUR PLAN</span>
          <span class="chip">${plan.selected.length} ACTIONS</span>
        </div>
        <div class="plan-score">
          <div><span class="mono">EFFORT</span><b>${used}<small>/${BUDGET}</small></b></div>
          <div><span class="mono">IMPACT INDEX</span><b>${fmtNum(impact, 1)}<small>/${fmtNum(maxImpact, 1)}</small></b></div>
        </div>
        <div class="plan-roles">
          ${
            plan.selected.length
              ? plan.selected
                  .map((id) => {
                    const a = COMMUNITY_ACTIONS.find((x) => x.id === id);
                    if (!a) return "";
                    const roleId = plan.roles[id] || DEFAULT_ROLE[id] || ROLES[0].id;
                    return `<div class="plan-item">
                      <div class="pi-head"><span>${a.label}</span><button class="icon-btn sm" type="button" data-remove="${id}" aria-label="Remove ${a.label}">${icon("close", 12)}</button></div>
                      <label class="pi-role"><span>Lead role</span>
                        <select data-role="${id}">
                          ${ROLES.map((r) => `<option value="${r.id}" ${r.id === roleId ? "selected" : ""}>${r.label}</option>`).join("")}
                        </select>
                      </label>
                    </div>`;
                  })
                  .join("")
              : `<p class="small" style="padding:10px 0">Select actions to build a plan. Assign a lead role to each so responsibilities are explicit before the first meeting.</p>`
          }
        </div>
        <div class="plan-actions">
          <button class="btn btn-primary btn-sm" type="button" id="planExport" ${plan.selected.length ? "" : "disabled"}>${icon("download", 13)} Export plan</button>
          <button class="btn btn-ghost btn-sm" type="button" id="planReset" ${plan.selected.length ? "" : "disabled"}>Clear</button>
        </div>
        <p class="chart-note">Impact index is a planning heuristic based on the relative weights in this prototype. It is not a measured environmental outcome, cost estimate or guarantee.</p>
      </aside>`;

    host.querySelectorAll("[data-action]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.action;
        const action = COMMUNITY_ACTIONS.find((a) => a.id === id);
        if (!action) return;
        if (plan.selected.includes(id)) {
          plan.selected = plan.selected.filter((x) => x !== id);
        } else {
          const usedNow = plan.selected.reduce((s, x) => s + (COMMUNITY_ACTIONS.find((a) => a.id === x)?.cost || 0), 0);
          if (usedNow + action.cost > BUDGET) {
            toast("Effort budget exceeded. Remove another action first.", { bad: true, iconName: "info" });
            return;
          }
          plan.selected.push(id);
          if (!plan.roles[id]) plan.roles[id] = DEFAULT_ROLE[id] || ROLES[0].id;
        }
        persist();
        paint();
      })
    );
    host.querySelectorAll("[data-remove]").forEach((btn) =>
      btn.addEventListener("click", () => {
        plan.selected = plan.selected.filter((x) => x !== btn.dataset.remove);
        persist();
        paint();
      })
    );
    host.querySelectorAll("[data-role]").forEach((sel) =>
      sel.addEventListener("change", () => {
        plan.roles[sel.dataset.role] = sel.value;
        persist();
      })
    );
    $("#planReset", host)?.addEventListener("click", () => {
      plan = { selected: [], roles: {} };
      persist();
      paint();
      toast("Plan cleared.", { iconName: "restart" });
    });
    $("#planExport", host)?.addEventListener("click", () => {
      const lines = [
        "PAVELAB — COMMUNITY ACTION PLAN",
        `Generated: ${new Date().toISOString()}`,
        `Effort: ${used}/${BUDGET} points`,
        `Impact index (heuristic): ${fmtNum(impact, 1)} / ${fmtNum(maxImpact, 1)}`,
        "",
        ...plan.selected.map((id, i) => {
          const a = COMMUNITY_ACTIONS.find((x) => x.id === id);
          const role = ROLES.find((r) => r.id === (plan.roles[id] || DEFAULT_ROLE[id]));
          return `${i + 1}. ${a?.label || id}\n   Lead role: ${role?.label || "Unassigned"}\n   Effort: ${a?.cost || "?"} point(s)`;
        }),
        "",
        "Planning document only. Validate feasibility, budget and local regulations before implementation.",
      ];
      downloadFile(`pavelab-action-plan-${Date.now()}.txt`, lines.join("\n"));
      toast("Community action plan exported.", { iconName: "download" });
    });
  }

  paint();
}
