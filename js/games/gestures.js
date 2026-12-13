import { icon } from "../components/icons.js";
import { wasteArt } from "../components/art.js";
import { escapeHtml, shuffle } from "../utils.js";
import { renderIntro } from "./kit.js";

const WASM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const LANES = [
  { id: "organic", name: "Organic", icon: "leaf", color: "#B8E986" },
  { id: "plastic", name: "Plastic", icon: "bottle", color: "#20C9D2" },
  { id: "paper", name: "Paper", icon: "paper", color: "#E9D5A8" },
];

const POOL = [
  { cat: "organic", name: "Banana peel", kind: "banana" },
  { cat: "organic", name: "Melon rind", kind: "food" },
  { cat: "organic", name: "Cabbage leaves", kind: "leaves" },
  { cat: "plastic", name: "Drink bottle", kind: "bottle" },
  { cat: "plastic", name: "Carry bag", kind: "bag" },
  { cat: "plastic", name: "Yogurt cup", kind: "bottle" },
  { cat: "paper", name: "Cardboard box", kind: "cardboard" },
  { cat: "paper", name: "Newspaper", kind: "carton" },
  { cat: "paper", name: "Paper bag", kind: "carton" },
];

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const SLOTS = [
  [0.28, 0.3],
  [0.5, 0.22],
  [0.72, 0.33],
];

export function mount(container, api) {
  let stream = null;
  let handLandmarker = null;
  let loadingModel = false;
  let raf = null;
  let resizeObserver = null;
  let lastVideoTime = -1;
  let lastHandAt = 0;
  let handSeen = false;
  let handPresent = false;
  let pinchClosed = false;
  let threshold = 0.05;
  let dragging = null;
  let draggingSource = null;
  let pointerDown = false;
  let cursor = { x: 0, y: 0 };
  let target = { x: 0, y: 0 };
  let cursorVisible = false;
  let mode = "starting";
  let queue = [];
  let objects = [];
  let sorted = 0;
  let correct = 0;
  let lives = 3;
  let score = 0;
  let streak = 0;
  let spawnIndex = 0;
  let finished = false;
  let cameraWanted = false;
  let feedbackTimer = null;
  let camTagTimer = null;

  renderIntro(container, api.game, {
    onStart: () => startGame(),
    onExit: () => api.onExit(),
    startLabel: "Start hand tracking",
    extra: `
      <div class="privacy-note" style="margin-bottom:14px">
        <b>Hand tracking, on your device.</b> MediaPipe reads hand landmarks from the video in this tab. Frames are never
        uploaded, recorded or stored. Faces are not detected or analysed, the microphone is never requested, and the camera
        is released when you stop or leave. If the camera is denied, you can play the entire game with a mouse or keyboard.
      </div>
      <p class="chart-note" style="margin-bottom:18px">Pinch your thumb and index finger to grab a floating item, drag it over
      the correct lane and release. Keyboard and mouse always work in parallel — the fallback is a first-class way to play.</p>`,
  });

  function startGame() {
    queue = shuffle(POOL);
    objects = [];
    sorted = 0;
    correct = 0;
    lives = 3;
    score = 0;
    streak = 0;
    spawnIndex = 0;
    finished = false;
    handSeen = false;
    cursor = { x: 0, y: 0 };
    target = { x: 0, y: 0 };
    paintShell();
    container.querySelector("#gWrap")?.focus({ preventScroll: true });
    api.setStats([
      { label: "ROUND", value: "0/9", accent: true, keep: true },
      { label: "LIVES", value: "♥♥♥", keep: true },
      { label: "SCORE", value: "0" },
    ]);
    spawnUpTo3();
    updateProgress();
    startCamera();
    startLoop();
  }

  function paintShell() {
    container.innerHTML = `
      <div class="gesture-layout">
        <div>
          <div class="gesture-canvas-wrap" id="gWrap" tabindex="0" style="touch-action:none"
            aria-label="Recycling play area. Pinch or click an item, then drop it on the organic, plastic or paper lane. Arrow keys move the cursor and Space grabs or releases.">
            <video id="gVideo" playsinline muted autoplay></video>
            <canvas id="gCanvas" style="pointer-events:none"></canvas>
            <div class="gesture-overlay">
              <div class="gesture-objects" id="gObjects"></div>
              <div class="gesture-cursor" id="gCursor"></div>
              <div class="gesture-lane" id="gLanes">
                ${LANES.map(
                  (l) =>
                    `<div class="gesture-bin" data-lane="${l.id}" style="box-shadow:inset 0 -2px 0 ${l.color}66">
                      <span style="display:inline-flex;align-items:center;gap:5px">${icon(l.icon, 13)} ${l.name}</span>
                    </div>`
                ).join("")}
              </div>
            </div>
            <span class="cam-tag" id="gCamTag" style="position:absolute;left:12px;top:12px;z-index:4">STARTING CAMERA · POINTER READY</span>
            <div class="sr-only" aria-live="polite" id="gLive"></div>
          </div>
          <div class="flex wrapflex" style="margin-top:12px;align-items:center;gap:8px">
            <button class="btn btn-ghost btn-sm" type="button" id="gFallback">${icon("mouse", 13)} Pointer &amp; keyboard only</button>
            <button class="btn btn-ghost btn-sm" type="button" id="gStop">${icon("pause", 13)} Stop camera</button>
            <span class="mono small" style="color:var(--muted)">Keys: arrows move · space grab/drop · 1–3 quick sort</span>
          </div>
        </div>
        <div class="gesture-side">
          <div class="hand-status">
            <span id="hsHand">HAND —</span>
            <span id="hsPinch">PINCH OPEN</span>
            <span id="hsMode">MODE STARTING</span>
          </div>
          <div class="panel">
            <h3>Sort nine floating items</h3>
            <p class="panel-sub" style="margin-top:6px">Grab an item, carry it over the matching lane and release. A miss costs one of three lives. You can also press <kbd>1</kbd>, <kbd>2</kbd> or <kbd>3</kbd> to send the nearest item straight to organic, plastic or paper.</p>
            <div class="fill-row" style="margin-top:14px">
              <div class="fill-bar"><i id="gProgress"></i></div>
              <span class="fill-val" id="gProgressText">0/9</span>
            </div>
          </div>
          <div class="sensitivity">
            <span class="mono small">PINCH SENSITIVITY</span>
            <input id="gSensitivity" type="range" min="2" max="10" step="1" value="5" aria-label="Pinch sensitivity" />
            <b class="mono small" id="gSensVal">5</b>
          </div>
          <div id="gFeedback"></div>
          <div class="privacy-note"><b>No face analysis. No recording.</b> Only hand landmark positions are used. The stream stops immediately when you press Stop camera, finish the round or leave the game.</div>
        </div>
      </div>`;

    const wrap = container.querySelector("#gWrap");
    wrap.addEventListener("pointermove", onPointerMove);
    wrap.addEventListener("pointerdown", onPointerDown);
    wrap.addEventListener("pointerup", onPointerUp);
    wrap.addEventListener("pointercancel", onPointerUp);
    wrap.addEventListener("pointerleave", () => {
      if (!dragging) cursorVisible = false;
    });
    wrap.addEventListener("keydown", onKeyDown);
    wrap.addEventListener("focus", () => {
      cursorVisible = true;
      if (!cursor.x) {
        const r = wrap.getBoundingClientRect();
        cursor = { x: r.width / 2, y: r.height * 0.45 };
        target = { ...cursor };
      }
    });
    container.querySelector("#gFallback").addEventListener("click", enablePointerMode);
    container.querySelector("#gStop").addEventListener("click", () => stopCamera(true));
    container.querySelector("#gSensitivity").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      threshold = 0.02 + v * 0.006;
      container.querySelector("#gSensVal").textContent = String(v);
    });

    const canvas = container.querySelector("#gCanvas");
    const setup = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!cursor.x) {
        cursor = { x: r.width / 2, y: r.height * 0.45 };
        target = { ...cursor };
      }
    };
    setup();
    if (window.ResizeObserver) {
      resizeObserver = new ResizeObserver(setup);
      resizeObserver.observe(wrap);
    }
  }

  /* ------------------------------ camera ------------------------------ */

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      onCameraFail("Camera API unavailable — pointer mode is fully playable.");
      return;
    }
    cameraWanted = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
      });
    } catch (err) {
      console.warn("Gesture camera error", err);
      const name = err?.name || "";
      const msg =
        name === "NotAllowedError" || name === "PermissionDeniedError"
          ? "Camera permission was denied. Pointer and keyboard mode are active."
          : name === "NotFoundError"
            ? "No camera found. Pointer and keyboard mode are active."
            : "Camera unavailable. Pointer and keyboard mode are active.";
      onCameraFail(msg);
      return;
    }
    if (!cameraWanted || finished) {
      releaseStream();
      return;
    }
    const video = container.querySelector("#gVideo");
    if (!video) {
      releaseStream();
      return;
    }
    video.muted = true;
    video.srcObject = stream;
    try {
      await video.play();
    } catch {
      /* muted inline playback */
    }
    setMode("HAND");
    setTag("CAMERA LIVE · LOCAL TRACKING");
    setHandStatus("on", "HAND READY");
    loadHandModel();
  }

  function onCameraFail(message) {
    stopCamera(false);
    setMode("POINTER");
    setTag("CAMERA OFF · POINTER READY");
    api.toast(message, { bad: true });
    setFeedback("bad", "Pointer mode active", message);
  }

  async function loadHandModel() {
    if (handLandmarker || loadingModel) return;
    loadingModel = true;
    setHandStatus("", "LOADING HAND MODEL");
    try {
      const vision = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm");
      if (finished || !cameraWanted) return;
      const fileset = await vision.FilesetResolver.forVisionTasks(WASM_BASE);
      try {
        handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands: 1,
        });
      } catch {
        handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
          runningMode: "VIDEO",
          numHands: 1,
        });
      }
      setHandStatus("on", "HAND READY");
      setTag("HAND TRACKING · LOCAL");
    } catch (err) {
      console.error(err);
      setHandStatus("", "HAND MODEL UNAVAILABLE");
      setMode("POINTER");
      api.toast("Hand tracking could not load. Pointer and keyboard mode work fully.", { bad: true });
      setTag("CAMERA LIVE · POINTER READY");
    } finally {
      loadingModel = false;
    }
  }

  function stopCamera(user) {
    cameraWanted = false;
    releaseStream();
    const video = container.querySelector("#gVideo");
    if (video) video.srcObject = null;
    lastVideoTime = -1;
    handPresent = false;
    pinchClosed = false;
    setHandStatus("", "HAND OFF");
    setTag("CAMERA OFF · POINTER READY");
    if (user) {
      setMode("POINTER");
      api.toast("Camera stopped and released. Pointer and keyboard mode remain active.");
    }
  }

  function enablePointerMode() {
    cameraWanted = false;
    stopCamera(false);
    if (handLandmarker) {
      try {
        handLandmarker.close();
      } catch {
        /* already closed */
      }
      handLandmarker = null;
    }
    setMode("POINTER");
    setTag("POINTER & KEYBOARD · CAMERA OFF");
    api.toast("Pointer and keyboard mode active. The camera is off.");
    container.querySelector("#gWrap")?.focus();
  }

  function releaseStream() {
    if (stream) {
      stream.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          /* already stopped */
        }
      });
      stream = null;
    }
  }

  /* ------------------------------ loop ------------------------------ */

  function startLoop() {
    if (raf) cancelAnimationFrame(raf);
    const step = (now) => {
      raf = requestAnimationFrame(step);
      if (finished) return;
      const wrap = container.querySelector("#gWrap");
      const video = container.querySelector("#gVideo");
      if (!wrap) return;
      if (handLandmarker && video && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        try {
          const res = handLandmarker.detectForVideo(video, now);
          consumeHand(res, now);
        } catch (err) {
          console.warn("Hand detection skipped", err);
        }
      }
      if (handPresent) {
        if (now - lastHandAt > 700 && draggingSource === "hand") {
          finishDrag("hand");
        }
      }
      cursor.x += (target.x - cursor.x) * 0.38;
      cursor.y += (target.y - cursor.y) * 0.38;
      paintCursor();
      if (dragging) {
        dragging.el.style.left = `${cursor.x}px`;
        dragging.el.style.top = `${cursor.y}px`;
      }
      highlightLane(laneAt(cursor));
    };
    raf = requestAnimationFrame(step);
  }

  function consumeHand(result, now) {
    const wrap = container.querySelector("#gWrap");
    const canvas = container.querySelector("#gCanvas");
    if (!wrap || !canvas) return;
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    const lm = result?.landmarks?.[0];
    if (!lm) {
      handPresent = false;
      setHandStatus("", "HAND —");
      if (pinchClosed) {
        pinchClosed = false;
        setPinch(false);
      }
      if (draggingSource === "hand") finishDrag("hand");
      return;
    }
    handPresent = true;
    handSeen = true;
    lastHandAt = now;
    setHandStatus("on", "HAND TRACKED");
    const thumb = lm[4];
    const index = lm[8];
    const px = (x) => (1 - x) * w;
    const py = (y) => y * h;
    const cx = (px(thumb.x) + px(index.x)) / 2;
    const cy = (py(thumb.y) + py(index.y)) / 2;
    target = { x: cx, y: cy };
    cursorVisible = true;
    const pinchPx = Math.hypot((thumb.x - index.x) * w, (thumb.y - index.y) * h);
    const closed = pinchPx < threshold * Math.min(w, h);
    if (closed && !pinchClosed) {
      pinchClosed = true;
      setPinch(true);
      beginGrab("hand");
    } else if (!closed && pinchClosed) {
      pinchClosed = false;
      setPinch(false);
      finishDrag("hand");
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(32,201,210,.85)";
    ctx.beginPath();
    HAND_CONNECTIONS.forEach(([a, b]) => {
      ctx.moveTo(px(lm[a].x), py(lm[a].y));
      ctx.lineTo(px(lm[b].x), py(lm[b].y));
    });
    ctx.stroke();
    ctx.fillStyle = "rgba(184,233,134,.95)";
    lm.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(px(p.x), py(p.y), i === 4 || i === 8 ? 4 : 2.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = closed ? "rgba(184,233,134,1)" : "rgba(241,245,242,.55)";
    ctx.beginPath();
    ctx.moveTo(px(thumb.x), py(thumb.y));
    ctx.lineTo(px(index.x), py(index.y));
    ctx.stroke();
  }

  function paintCursor() {
    const cur = container.querySelector("#gCursor");
    if (!cur) return;
    cur.style.left = `${cursor.x}px`;
    cur.style.top = `${cursor.y}px`;
    cur.classList.toggle("on", cursorVisible);
    cur.classList.toggle("pinching", pinchClosed || (draggingSource !== "hand" && Boolean(dragging)));
  }

  function highlightLane(lane) {
    container.querySelectorAll("[data-lane]").forEach((el) => el.classList.toggle("active", el.dataset.lane === lane));
  }

  function laneAt(point) {
    const wrap = container.querySelector("#gWrap");
    if (!wrap) return null;
    const wr = wrap.getBoundingClientRect();
    let found = null;
    container.querySelectorAll("[data-lane]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (
        point.x + wr.left >= r.left &&
        point.x + wr.left <= r.right &&
        point.y + wr.top >= r.top &&
        point.y + wr.top <= r.bottom
      ) {
        found = el.dataset.lane;
      }
    });
    return found;
  }

  /* ------------------------------ input ------------------------------ */

  function onPointerMove(e) {
    const wrap = container.querySelector("#gWrap");
    if (!wrap) return;
    const r = wrap.getBoundingClientRect();
    target = { x: e.clientX - r.left, y: e.clientY - r.top };
    cursorVisible = true;
    if (mode === "starting") setMode("POINTER");
  }

  function onPointerDown(e) {
    const wrap = container.querySelector("#gWrap");
    if (!wrap) return;
    e.preventDefault();
    wrap.focus({ preventScroll: true });
    try {
      wrap.setPointerCapture(e.pointerId);
    } catch {
      /* capture unsupported */
    }
    pointerDown = true;
    if (mode === "starting") setMode("POINTER");
    beginGrab("pointer");
  }

  function onPointerUp() {
    if (!pointerDown) return;
    pointerDown = false;
    finishDrag("pointer");
  }

  function onKeyDown(e) {
    const wrap = container.querySelector("#gWrap");
    if (!wrap) return;
    const step = 26;
    let moved = true;
    if (e.key === "ArrowLeft") target.x -= step;
    else if (e.key === "ArrowRight") target.x += step;
    else if (e.key === "ArrowUp") target.y -= step;
    else if (e.key === "ArrowDown") target.y += step;
    else if (e.key === " ") {
      if (dragging) finishDrag("keyboard");
      else if (beginGrab("keyboard")) api.toast("Item grabbed. Move to a lane and press Space again.");
    } else if (["1", "2", "3"].includes(e.key)) {
      const cat = LANES[Number(e.key) - 1].id;
      const obj = dragging ? dragging : nearestObject(cursor, 220);
      if (obj) {
        if (dragging === obj) clearDrag();
        resolveObject(obj, cat, "keyboard");
      }
    } else if (e.key === "Escape") {
      moved = false;
    } else {
      moved = false;
    }
    if (moved) {
      e.preventDefault();
      cursorVisible = true;
      target.x = Math.max(0, Math.min(wrap.clientWidth, target.x));
      target.y = Math.max(0, Math.min(wrap.clientHeight, target.y));
    }
  }

  /* ------------------------------ objects ------------------------------ */

  function spawnUpTo3() {
    while (objects.length < 3 && queue.length) {
      const item = queue.shift();
      const slot = SLOTS[spawnIndex % SLOTS.length];
      spawnIndex += 1;
      const jitterX = (Math.random() - 0.5) * 0.1;
      const jitterY = (Math.random() - 0.5) * 0.08;
      createObject(item, slot[0] + jitterX, slot[1] + jitterY);
    }
  }

  function createObject(item, xPct, yPct) {
    const host = container.querySelector("#gObjects");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "g-obj";
    el.style.left = `${xPct * 100}%`;
    el.style.top = `${yPct * 100}%`;
    el.style.transform = "translate(-50%, -50%)";
    el.innerHTML = `<span class="g-ico">${wasteArt(item.kind)}</span><span>${escapeHtml(item.name)}</span>`;
    el.dataset.cat = item.cat;
    host.appendChild(el);
    const entry = { ...item, el, xPct, yPct };
    objects.push(entry);
  }

  function nearestObject(point, radius = 90) {
    const wrap = container.querySelector("#gWrap");
    if (!wrap) return null;
    let best = null;
    let bestD = Infinity;
    objects.forEach((obj) => {
      const r = obj.el.getBoundingClientRect();
      const wr = wrap.getBoundingClientRect();
      const ox = r.left - wr.left + r.width / 2;
      const oy = r.top - wr.top + r.height / 2;
      const d = Math.hypot(ox - point.x, oy - point.y);
      if (d < radius && d < bestD) {
        best = obj;
        bestD = d;
      }
    });
    return best;
  }

  function beginGrab(source) {
    if (dragging) return true;
    const obj = nearestObject(cursor, 100);
    if (!obj) return false;
    dragging = obj;
    draggingSource = source;
    obj.el.classList.add("selected");
    cursorVisible = true;
    return true;
  }

  function clearDrag() {
    if (dragging) {
      dragging.el.classList.remove("selected");
      dragging.el.style.left = `${dragging.xPct * 100}%`;
      dragging.el.style.top = `${dragging.yPct * 100}%`;
    }
    dragging = null;
    draggingSource = null;
    pointerDown = false;
    pinchClosed = false;
    setPinch(false);
  }

  function finishDrag(source) {
    if (!dragging) return;
    if (source && draggingSource !== source) return;
    const lane = laneAt(cursor);
    const obj = dragging;
    if (!lane) {
      const el = obj.el;
      el.classList.remove("selected");
      el.style.left = `${obj.xPct * 100}%`;
      el.style.top = `${obj.yPct * 100}%`;
      dragging = null;
      draggingSource = null;
      pointerDown = false;
      if (source === "hand") {
        pinchClosed = false;
        setPinch(false);
      }
      return;
    }
    clearDrag();
    resolveObject(obj, lane, source);
  }

  function resolveObject(obj, lane, source) {
    if (!objects.includes(obj) || finished) return;
    const good = lane === obj.cat;
    const laneMeta = LANES.find((l) => l.id === lane);
    objects = objects.filter((o) => o !== obj);
    sorted += 1;
    if (good) {
      correct += 1;
      streak += 1;
      score += 100 + Math.max(0, streak - 1) * 15;
      obj.el.classList.add("done");
      setFeedback("good", `Correct · ${laneMeta.name}`, `${obj.name} belongs in ${laneMeta.name.toLowerCase()}. ${streak > 1 ? `Streak ×${streak}. ` : ""}Keep the streams separate.`);
    } else {
      streak = 0;
      lives -= 1;
      score = Math.max(0, score - 20);
      obj.el.classList.add("done");
      setFeedback("bad", `Not ${laneMeta.name} · it is ${obj.cat}`, `${obj.name} was dropped in the ${laneMeta.name.toLowerCase()} lane. Mixed lanes contaminate the whole batch. Lives: ${Math.max(0, lives)}.`);
      api.toast(`Wrong lane — ${obj.name} is ${obj.cat}.`, { bad: true });
    }
    setTimeout(() => obj.el.remove(), 650);
    spawnUpTo3();
    updateProgress();
    api.setStats([
      { label: "ROUND", value: `${sorted}/9`, accent: true, keep: true },
      { label: "LIVES", value: "♥".repeat(Math.max(0, lives)), warn: lives === 1, keep: true },
      { label: "SCORE", value: String(score) },
    ]);
    if (lives <= 0) {
      later(() => finish(false, "Lives exhausted"), 700);
    } else if (sorted >= 9) {
      later(() => finish(true), 700);
    }
  }

  function setFeedback(kind, title, text) {
    const host = container.querySelector("#gFeedback");
    if (!host) return;
    host.innerHTML = `<div class="inline-feedback ${kind === "bad" ? "bad" : ""}"><b>${escapeHtml(title)}</b><span>${escapeHtml(text)}</span></div>`;
    const live = container.querySelector("#gLive");
    if (live) live.textContent = `${title}. ${text}`;
    if (feedbackTimer) clearTimeout(feedbackTimer);
    if (!title) {
      host.innerHTML = "";
      return;
    }
    feedbackTimer = setTimeout(() => {
      host.innerHTML = "";
    }, 4200);
  }

  function updateProgress() {
    const bar = container.querySelector("#gProgress");
    const txt = container.querySelector("#gProgressText");
    if (bar) bar.style.width = `${Math.min(100, (sorted / 9) * 100)}%`;
    if (txt) txt.textContent = `${sorted}/9`;
  }

  function setHandStatus(on, text) {
    const el = container.querySelector("#hsHand");
    if (!el) return;
    el.classList.toggle("on", on === "on");
    el.textContent = text;
  }

  function setPinch(closed) {
    const el = container.querySelector("#hsPinch");
    if (!el) return;
    el.classList.toggle("on", closed);
    el.textContent = closed ? "PINCH CLOSED" : "PINCH OPEN";
  }

  function setMode(text) {
    mode = text;
    const el = container.querySelector("#hsMode");
    if (el) {
      el.textContent = `MODE ${text}`;
      el.classList.toggle("on", text === "HAND");
    }
  }

  function setTag(text) {
    const el = container.querySelector("#gCamTag");
    if (!el) return;
    el.textContent = text;
  }

  function later(fn, ms) {
    return setTimeout(fn, ms);
  }

  function finish(won, reason) {
    if (finished) return;
    finished = true;
    stopCamera(false);
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    setFeedback("", "", "");
    api.finish({
      score,
      accuracy: Math.round((correct / Math.max(1, sorted)) * 100),
      won,
      title: won ? "Every stream in its place." : reason || "Round ended",
      message: won
        ? `Nine items, ${correct} correct and ${lives} ${lives === 1 ? "life" : "lives"} to spare. ${handSeen ? "Hand tracking drove the session." : "Pointer and keyboard mode completed the session — the same sorting logic applies."} Contaminated batches are still the main risk in real recovery, so separation has to become routine.`
        : `The lanes filled up with three mistakes. ${correct} of ${sorted} items were sorted correctly. On a real market floor, contamination spreads fast — slow down before dropping.`,
      stats: [
        { label: "Correct", value: `${correct}/${sorted || 9}` },
        { label: "Input", value: handSeen ? "Hand tracking" : "Pointer" },
        { label: "Lives left", value: String(Math.max(0, lives)) },
      ],
    });
  }

  return () => {
    finished = true;
    releaseStream();
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    if (resizeObserver) resizeObserver.disconnect();
    resizeObserver = null;
    if (feedbackTimer) clearTimeout(feedbackTimer);
    if (camTagTimer) clearTimeout(camTagTimer);
    if (handLandmarker) {
      try {
        handLandmarker.close();
      } catch {
        /* already closed */
      }
      handLandmarker = null;
    }
    container.querySelectorAll(".g-obj").forEach((el) => el.remove());
  };
}
