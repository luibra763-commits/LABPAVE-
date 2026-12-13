import { icon } from "../components/icons.js";
import { gameCover } from "../components/art.js";
import { toast } from "../components/toast.js";
import { ACHIEVEMENTS, GAMES, GAME_BY_ID } from "../data/games.js";
import { getLevelInfo, getState, recordGameResult, subscribe } from "../store.js";
import { $, $$, escapeHtml, fmtInt, initReveals } from "../utils.js";

const MODULES = {
  sorting: () => import("../games/sorting.js"),
  camera: () => import("../games/camera.js"),
  gestures: () => import("../games/gestures.js"),
  market: () => import("../games/market.js"),
  route: () => import("../games/route.js"),
  detective: () => import("../games/detective.js"),
  ecocity: () => import("../games/ecocity.js"),
  quest: () => import("../games/quest.js"),
};

export function render(root) {
  root.innerHTML = `
    <section class="games-hero">
      <div class="wrap">
        <span class="eyebrow alt">Game Center</span>
        <h1 class="display-xl">PLAY. LEARN. <em>TRANSFORM.</em></h1>
        <p class="lede">Eight distinct games. One connected progression. Sort under pressure, scan real objects with an on-device neural network, recycle with your hand, run a market, solve routes and build a cleaner city.</p>
        <div class="profile-bar" style="margin-top:32px">
          <div class="profile-card" id="profileCard"></div>
          <div class="profile-stats" id="profileStats"></div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:40px">
      <div class="wrap">
        <div class="games-toolbar">
          <div>
            <span class="eyebrow">Select a challenge</span>
            <h2>Eight ways in.</h2>
          </div>
          <div class="filter-chips" id="gameFilters" role="group" aria-label="Filter games by category"></div>
        </div>
        <div class="game-grid" id="gameGrid"></div>

        <div class="section-head split" style="margin-top:64px">
          <div>
            <span class="eyebrow alt">Achievements</span>
            <h2 class="display" style="font-size:clamp(1.7rem,3.2vw,2.6rem)">Evidence of curiosity.</h2>
          </div>
          <p class="lede">Twelve achievements across games, exploration and knowledge. No loot boxes, no random rewards — only what you actually complete.</p>
        </div>
        <div class="ach-grid" id="achGrid"></div>

        <div class="notice" style="margin-top:34px">
          <span>${icon("shield", 18)}</span>
          <span><strong>Privacy &amp; accessibility.</strong> Camera and hand-tracking games process everything on your device, never upload frames, never request the microphone and never analyse faces. Every camera game has a manual or keyboard alternative. Progress is stored locally and can be reset from the footer.</span>
        </div>
      </div>
    </section>

    <div id="gameStageRoot"></div>
  `;

  const state = { filter: "All", stageOpen: false, activeCleanup: null, current: null, finished: false, keyHandler: null, paused: false, pauseKey: null };

  function paintProfile() {
    const s = getState();
    const info = getLevelInfo();
    const completed = Object.values(s.games).filter((g) => g.completed).length;
    const card = $("#profileCard", root);
    if (card) {
      const circ = 2 * Math.PI * 34;
      const dash = (info.pct / 100) * circ;
      card.innerHTML = `
        <div class="rank-orb">
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(241,245,242,.09)" stroke-width="5"/>
            <circle cx="40" cy="40" r="34" fill="none" stroke="#00C781" stroke-width="5" stroke-linecap="round"
              stroke-dasharray="${dash} ${circ}" transform="rotate(-90 40 40)"/>
          </svg>
          <span class="rk-num">${info.level}</span>
          <span class="rk-tag">LEVEL</span>
        </div>
        <div class="profile-meta">
          <div class="pm-rank">${info.title}</div>
          <div class="pm-xp"><b>${fmtInt(s.xp)} XP</b> · ${Math.round(info.into)} / ${info.needed} to next level</div>
        </div>
        <span class="chip">${info.pct >= 100 ? "LEVEL UP READY" : `${Math.round(info.pct)}% TO NEXT`}</span>`;
    }
    const stats = $("#profileStats", root);
    if (stats) {
      stats.innerHTML = `
        <div class="ps"><div class="ps-label">Total XP</div><div class="ps-val">${fmtInt(s.xp)}</div></div>
        <div class="ps"><div class="ps-label">Games cleared</div><div class="ps-val">${completed}<small>/8</small></div></div>
        <div class="ps"><div class="ps-label">Achievements</div><div class="ps-val">${s.achievements.length}<small>/12</small></div></div>
        <div class="ps"><div class="ps-label">Quiz best</div><div class="ps-val">${s.quiz.best ? `${s.quiz.best}<small>%</small>` : "—"}</div></div>`;
    }
  }

  function paintFilters() {
    const host = $("#gameFilters", root);
    if (!host) return;
    const cats = ["All", ...Array.from(new Set(GAMES.map((g) => g.category)))];
    host.innerHTML = cats
      .map((c) => `<button class="chip ${state.filter === c ? "active" : ""}" type="button" data-gfilter="${c}" aria-pressed="${state.filter === c}">${c}</button>`)
      .join("");
    host.querySelectorAll("[data-gfilter]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.gfilter;
        paintFilters();
        paintGames();
      })
    );
  }

  function paintGames() {
    const host = $("#gameGrid", root);
    if (!host) return;
    const s = getState();
    const list = GAMES.filter((g) => state.filter === "All" || g.category === state.filter);
    host.innerHTML = list
      .map((g) => {
        const res = s.games[g.id];
        return `<button class="game-card reveal" type="button" data-game="${g.id}" aria-label="Play ${escapeHtml(g.name)}">
          <div class="game-cover">
            ${gameCover(g)}
            <span class="gc-num">GAME ${g.num}</span>
            <span class="gc-diff" data-d="${g.difficulty}">${g.difficulty}</span>
          </div>
          <div class="game-body">
            <span class="gb-cat"><i></i>${g.category}</span>
            <h3>${g.name}</h3>
            <p>${g.tagline}</p>
            <div class="game-meta-row">
              <span>${icon("clock", 12)} ${g.duration}</span>
              <span>${icon("keyboard", 12)} ${g.controls}</span>
            </div>
            <div class="game-foot">
              <span class="best-score">${res ? `BEST <b>${fmtInt(res.best)}</b>${res.completed ? ` · <b style="color:var(--accent)">CLEARED</b>` : ""}` : "NOT PLAYED YET"}</span>
              <span class="btn btn-primary btn-sm">Play ${icon("play", 11)}</span>
            </div>
          </div>
        </button>`;
      })
      .join("");
    host.querySelectorAll("[data-game]").forEach((card) =>
      card.addEventListener("click", () => openStage(card.dataset.game))
    );
    initReveals(host);
  }

  function paintAchievements() {
    const host = $("#achGrid", root);
    if (!host) return;
    const got = new Set(getState().achievements);
    host.innerHTML = ACHIEVEMENTS.map((a) => {
      const on = got.has(a.id);
      return `<div class="ach ${on ? "unlocked" : ""}">
        <span class="ach-ico">${icon(on ? a.icon : "lock", 18)}</span>
        <div>
          <h4>${a.name}</h4>
          <p>${a.desc}</p>
          <span class="mono" style="font-size:.5rem;color:${on ? "var(--accent)" : "var(--muted)"}">${on ? "UNLOCKED" : "LOCKED"}</span>
        </div>
      </div>`;
    }).join("");
  }

  function paintHub() {
    paintProfile();
    paintGames();
    paintAchievements();
  }

  /* ---------------------------- stage ---------------------------- */

  function openStage(id) {
    const game = GAME_BY_ID[id];
    if (!game) return;
    if (state.keyHandler) {
      window.removeEventListener("keydown", state.keyHandler);
      state.keyHandler = null;
    }
    if (state.pauseKey) {
      window.removeEventListener("keydown", state.pauseKey, true);
      state.pauseKey = null;
    }
    state.paused = false;
    closeStage();
    state.current = game;
    state.stageOpen = true;
    state.finished = false;
    const stageRoot = $("#gameStageRoot", root);
    stageRoot.innerHTML = `
      <section class="game-stage" role="dialog" aria-modal="true" aria-label="${escapeHtml(game.name)}">
        <header class="gs-head">
          <div class="flex" style="gap:10px;min-width:0">
            <button class="icon-btn" type="button" id="gsBack" aria-label="Back to Game Center">${icon("arrowLeft", 15)}</button>
            <div class="gs-title"><span class="gs-idx">${game.num}</span><h2>${game.name}</h2></div>
          </div>
          <div class="gs-actions">
            <div class="flex" id="gsStats" style="gap:7px"></div>
            <button class="icon-btn" type="button" id="gsPauseBtn" aria-label="Pause game" aria-pressed="false">${icon("pause", 15)}</button>
            <button class="icon-btn" type="button" id="gsClose" aria-label="Close game">${icon("close", 15)}</button>
          </div>
        </header>
        <div class="gs-body"><div class="gs-inner wide" id="gsInner"></div></div>
      </section>`;
    document.body.style.overflow = "hidden";
    $("#gsBack", stageRoot)?.addEventListener("click", exitStage);
    $("#gsClose", stageRoot)?.addEventListener("click", exitStage);
    $("#gsPauseBtn", stageRoot)?.addEventListener("click", () => setPaused(!state.paused));
    state.pauseKey = (e) => {
      if (!state.paused) return;
      if (e.key !== "Escape" && e.key !== "Tab") {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", state.pauseKey, true);
    state.keyHandler = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        exitStage();
      }
    };
    window.addEventListener("keydown", state.keyHandler);
    loadModule();
  }

  function setPaused(paused) {
    if (!state.stageOpen) return;
    const stage = $("#gameStageRoot .game-stage", root);
    if (!stage) return;
    state.paused = paused;
    stage.classList.toggle("paused", paused);
    const btn = $("#gsPauseBtn", stage);
    btn?.setAttribute("aria-pressed", String(paused));
    btn?.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
    let overlay = stage.querySelector("#gsPauseOverlay");
    if (paused && !overlay) {
      overlay = document.createElement("div");
      overlay.id = "gsPauseOverlay";
      overlay.className = "gs-pause";
      overlay.innerHTML = `
        <div class="gs-pause-card" role="dialog" aria-modal="true" aria-label="Game paused">
          <span class="eyebrow">Paused</span>
          <h2>Take a moment.</h2>
          <p>Your round is held. Timed challenges stop their clock while this panel is open.</p>
          <div class="flex wrapflex">
            <button class="btn btn-primary" type="button" id="gsResume">Resume</button>
            <button class="btn btn-ghost" type="button" id="gsRestart">Restart game</button>
            <button class="btn btn-ghost" type="button" id="gsPauseExit">Exit</button>
          </div>
        </div>`;
      overlay.addEventListener("click", (e) => {
        if (e.target.closest("#gsResume")) setPaused(false);
        else if (e.target.closest("#gsRestart")) {
          setPaused(false);
          loadModule();
        } else if (e.target.closest("#gsPauseExit")) exitStage();
      });
      stage.appendChild(overlay);
      $("#gsResume", overlay)?.focus({ preventScroll: true });
    } else if (!paused && overlay) {
      overlay.remove();
    }
    window.dispatchEvent(new CustomEvent("pavelab:pause", { detail: { paused } }));
  }

  function loadModule() {    const game = state.current;
    if (!game) return;
    const inner = $("#gsInner", root);
    if (!inner) return;
    stopActive();
    state.finished = false;
    state.activeCleanup = null;
    $("#gsPauseBtn", root)?.removeAttribute("hidden");
    inner.innerHTML = `<div class="panel" style="max-width:520px;margin:60px auto;text-align:center"><h3>Loading ${game.name}…</h3><p class="panel-sub">Preparing the game surface.</p></div>`;
    setStats([
      { label: "SCORE", value: "0", accent: true, keep: true },
      { label: "STATUS", value: "READY", keep: true },
    ]);

    const loader = MODULES[game.id];
    loader()
      .then((mod) => {
        if (!state.stageOpen || state.current?.id !== game.id) return;
        inner.innerHTML = "";
        const api = buildApi(game, inner);
        state.activeCleanup = mod.mount(inner, api) || null;
      })
      .catch((err) => {
        console.error(err);
        inner.innerHTML = `<div class="panel" style="max-width:560px;margin:40px auto">
          <h3>This game could not load.</h3>
          <p class="panel-sub">Check your connection (the camera games load model libraries from a CDN) and try again.</p>
          <div class="flex wrapflex" style="margin-top:16px">
            <button class="btn btn-primary btn-sm" type="button" id="gsRetry">Retry</button>
            <button class="btn btn-ghost btn-sm" type="button" data-back>Back to Game Center</button>
          </div>
        </div>`;
        $("#gsRetry", inner)?.addEventListener("click", loadModule);
        inner.querySelector("[data-back]")?.addEventListener("click", exitStage);
      });
  }

  function setStats(items) {
    const host = $("#gsStats", root);
    if (!host) return;
    host.innerHTML = (items || [])
      .map(
        (it) =>
          `<span class="gs-stat ${it.accent ? "accent" : ""} ${it.warn ? "warn" : ""} ${it.keep ? "keep" : ""}">${it.label} <b>${it.value}</b></span>`
      )
      .join("");
  }

  function buildApi(game, inner) {
    return {
      game,
      inner,
      setStats,
      toast,
      onExit: exitStage,
      finish: (result = {}) => finishGame(game, inner, result),
    };
  }

  function stopActive() {
    if (state.activeCleanup) {
      try {
        state.activeCleanup();
      } catch (err) {
        console.error(err);
      }
      state.activeCleanup = null;
    }
  }

  function finishGame(game, inner, result) {
    if (state.finished) return;
    state.finished = true;
    stopActive();
    const won = result.won !== false;
    const score = Math.max(0, Math.round(result.score || 0));
    const accuracy = result.accuracy == null ? null : Math.round(result.accuracy);
    const achievementId = result.achievement !== undefined ? result.achievement : won ? game.achievement : null;
    const xp = result.xp != null ? Math.round(result.xp) : won ? game.xp : Math.round(game.xp * 0.4);
    recordGameResult(game.id, {
      score,
      xp,
      completed: won,
      accuracy,
      achievement: achievementId,
    });

    const achDef = achievementId ? ACHIEVEMENTS.find((a) => a.id === achievementId) : null;
    const stats = (result.stats || []).slice(0, 3);
    setStats([
      { label: "SCORE", value: fmtInt(score), accent: true, keep: true },
      { label: "RESULT", value: won ? "CLEARED" : "ENDED", keep: true },
    ]);
    $("#gsPauseBtn", root)?.setAttribute("hidden", "");
    const next = GAMES[(GAMES.findIndex((g) => g.id === game.id) + 1) % GAMES.length];
    inner.innerHTML = `
      <div class="game-end">
        <div class="end-orb">${icon(won ? "award" : "info", 38)}</div>
        <div class="end-score">${fmtInt(score)}</div>
        <div class="end-label">${won ? "ROUND COMPLETE" : "ROUND ENDED"}</div>
        <h2>${escapeHtml(result.title || (won ? "Challenge cleared." : "Session ended."))}</h2>
        <p>${escapeHtml(result.message || (won ? `You completed ${game.name}. The knowledge and XP are saved to your local profile.` : "No progress is lost — review the feedback and try again when you are ready."))}</p>
        ${achDef ? `<div class="end-badge">${icon(achDef.icon, 15)} ACHIEVEMENT · ${achDef.name.toUpperCase()}</div>` : ""}
        <div class="end-stats">
          <div class="es"><b>+${fmtInt(xp)}</b><span>XP earned</span></div>
          <div class="es"><b>${accuracy == null ? fmtInt(score) : `${accuracy}%`}</b><span>${accuracy == null ? "Score" : "Accuracy"}</span></div>
          <div class="es"><b>${stats[0]?.value ?? (won ? "DONE" : "—")}</b><span>${stats[0]?.label ?? "Status"}</span></div>
        </div>
        <div class="end-actions">
          <button class="btn btn-primary" type="button" id="endAgain">Play again</button>
          <button class="btn btn-ghost" type="button" id="endExit">Game Center</button>
          <button class="btn btn-ghost" type="button" id="endNext">Next: ${next.name}</button>
        </div>
        <p class="chart-note" style="margin-top:18px">XP and achievements are saved locally only. Replaying keeps your best score.</p>
      </div>`;
    $("#endAgain", inner)?.addEventListener("click", () => loadModule());
    $("#endExit", inner)?.addEventListener("click", exitStage);
    $("#endNext", inner)?.addEventListener("click", () => openStage(next.id));
    paintHub();
  }

  function closeStage() {
    const stage = $("#gameStageRoot .game-stage", root);
    if (stage) stage.remove();
  }

  function exitStage() {
    stopActive();
    closeStage();
    if (state.keyHandler) {
      window.removeEventListener("keydown", state.keyHandler);
      state.keyHandler = null;
    }
    if (state.pauseKey) {
      window.removeEventListener("keydown", state.pauseKey, true);
      state.pauseKey = null;
    }
    state.paused = false;
    state.stageOpen = false;
    state.current = null;
    document.body.style.overflow = "";
    paintHub();
  }

  const unsub = subscribe((s, type) => {
    if (!state.stageOpen) {
      if (["xp", "achievement", "game", "quiz", "change", "reset", "spiral", "gallery"].includes(type)) paintHub();
    }
  });

  paintFilters();
  paintHub();

  // Deep link support: #/games?g=camera
  const q = location.hash.split("?")[1] || "";
  const wanted = new URLSearchParams(q).get("g");
  const deepLinkTimer = wanted && GAME_BY_ID[wanted] ? setTimeout(() => {
    if (root.isConnected) openStage(wanted);
  }, 120) : null;

  return () => {
    if (deepLinkTimer) clearTimeout(deepLinkTimer);
    exitStage();
    unsub();
  };
}
