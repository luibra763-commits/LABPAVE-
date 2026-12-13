import { icon } from "../components/icons.js";
import { escapeHtml } from "../utils.js";
import { renderIntro, feedbackBlock } from "./kit.js";

const TF_URL = "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js";
const MOBILENET_URL = "https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js";

const STREAMS = {
  organic: { name: "Organic", icon: "leaf", advice: "Keep it free of plastic, ties and stickers. Organic material feeds compost — or rots badly when mixed." },
  plastic: { name: "Plastic", icon: "bottle", advice: "Empty and rinse. Polymer identity still needs verification; flexible multi-layer film is often not recyclable." },
  paper: { name: "Paper & board", icon: "paper", advice: "Dry fibre keeps its value. Grease and moisture usually send it to residual handling." },
  glass: { name: "Glass", icon: "glass", advice: "Intact containers can be reused or recycled. Handle broken glass as a hazard." },
  metal: { name: "Metal", icon: "metal", advice: "Empty cans and tins are highly recoverable. Watch sharp edges." },
  residual: { name: "Residual / check manually", icon: "trash", advice: "The model is not confident, or the object is not a standard container. Verify before choosing a route — never open-burn waste." },
};

const EXACT = {
  "beer bottle": "glass",
  "wine bottle": "glass",
  "pop bottle": "plastic",
  "water bottle": "plastic",
  "pill bottle": "plastic",
  "beer can": "metal",
  "pop can": "metal",
  "ashcan": "residual",
  "trash can": "residual",
  "paper towel": "paper",
  "toilet tissue": "paper",
  "plastic bag": "plastic",
};

const KEYWORDS = [
  { cat: "glass", words: ["glass", "goblet", "wine bottle", "beer bottle", "jar", "vase", "amphora", "pitcher", "decanter"] },
  { cat: "metal", words: ["can", "tin", "aluminium", "aluminum", "metal", "saucepan", "frying pan", "wok", "kettle", "pot"] },
  { cat: "paper", words: ["carton", "cardboard", "paper", "envelope", "book", "notebook", "binder", "comic", "menu", "newspaper", "magazine", "tissue", "towel", "packet"] },
  { cat: "organic", words: ["banana", "apple", "orange", "lemon", "fig", "pineapple", "strawberry", "pomegranate", "broccoli", "cauliflower", "cabbage", "cucumber", "pepper", "mushroom", "corn", "squash", "artichoke", "fruit", "vegetable", "leaf", "salad", "guacamole", "burrito", "carbonara", "pizza", "bread", "bagel", "pretzel", "cheeseburger", "hotdog", "hot dog", "meat", "fish", "egg", "melon", "citrus"] },
  { cat: "plastic", words: ["bottle", "plastic", "bag", "sachet", "shampoo", "soap", "detergent", "jug", "flask", "bucket", "barrel", "jerrycan", "container", "cup"] },
];

const MANUAL = [
  { name: "Clear PET drink bottle", answer: "plastic", note: "Empty, rinsed and dry. The resin code is visible on the base." },
  { name: "Banana peel", answer: "organic", note: "Clean fruit residue from a produce stall, with no plastic bag." },
  { name: "Dry cardboard box", answer: "paper", note: "Flattened, dry and free of tape and food residue." },
  { name: "Glass sauce jar", answer: "glass", note: "Intact and empty. The metal lid is handled separately where accepted." },
  { name: "Aluminium drink can", answer: "metal", note: "Empty and uncrushed, with no sharp exposed edge." },
  { name: "Used battery", answer: "residual", note: "Hazardous household item. It must go to authorised collection — never organics or open burning." },
];

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "1") resolve();
      else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), { once: true });
      }
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.crossOrigin = "anonymous";
    const timer = setTimeout(() => {
      s.remove();
      reject(new Error("Model library timed out."));
    }, 25000);
    s.onload = () => {
      clearTimeout(timer);
      s.dataset.loaded = "1";
      resolve();
    };
    s.onerror = () => {
      clearTimeout(timer);
      s.remove();
      reject(new Error("Model library could not be downloaded."));
    };
    document.head.appendChild(s);
  });
}

function mapLabel(label) {
  const l = label.toLowerCase();
  if (EXACT[l]) return EXACT[l];
  for (const group of KEYWORDS) {
    if (group.words.some((w) => new RegExp(`\\b${w}\\b`).test(l))) return group.cat;
  }
  return "residual";
}

function cameraErrorMessage(err) {
  const name = err?.name || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Camera permission was denied. You can allow access in the browser and retry, or continue in manual mode.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "No camera was found on this device. Manual mode is available.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "The camera is busy or unavailable. Close other apps using it, or use manual mode.";
  }
  if (!window.isSecureContext) {
    return "Camera access needs a secure context. Open this page on localhost or HTTPS.";
  }
  return "The camera could not start. You can retry, or continue in manual mode.";
}

export function mount(container, api) {
  let stream = null;
  let model = null;
  let modelLoading = false;
  let modelReady = false;
  let tickTimer = null;
  let inferring = false;
  let prediction = null;
  let samples = [];
  let manualIndex = 0;
  let manualCorrect = 0;
  let manualAttempts = 0;
  let answered = false;
  let finished = false;
  const timeouts = [];

  renderIntro(container, api.game, {
    onStart: () => startCamera(),
    onExit: () => api.onExit(),
    startLabel: "Open the camera lab",
    extra: `
      <div class="privacy-note" style="margin-bottom:14px">
        <b>Camera privacy, by design.</b> Frames stay in this browser tab and are processed locally with TensorFlow.js MobileNet.
        Nothing is uploaded, recorded or saved. There is no microphone access and no face analysis. Closing or leaving the game
        releases the camera immediately.
      </div>
      <p class="chart-note" style="margin-bottom:18px">The vision model is downloaded from a public CDN the first time you start.
      If the camera or model is unavailable, the manual classification path covers the same learning objectives.</p>`,
  });

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    timeouts.push(id);
    return id;
  }

  function setModelState(kind, text) {
    const el = container.querySelector("#modelStatus");
    if (!el) return;
    el.classList.toggle("ready", kind === "ready");
    el.innerHTML = `<i></i><span>${escapeHtml(text)}</span>`;
  }

  function updateSampleStats() {
    api.setStats([
      { label: "SAMPLES", value: `${samples.length}/5`, accent: true, keep: true },
      { label: "MODEL", value: modelReady ? "LOCAL" : modelLoading ? "LOADING" : "OFF", keep: true },
      { label: "STREAM", value: stream ? "LIVE" : "STOPPED" },
    ]);
    const count = container.querySelector("#camCount");
    if (count) count.textContent = `${samples.length}/5`;
  }

  function paintShell() {
    container.innerHTML = `
      <div class="cam-layout">
        <div>
          <div class="cam-stage" id="camStage">
            <video id="camVideo" playsinline muted autoplay aria-label="Live camera preview, processed locally"></video>
            <div class="cam-frame" id="camFrame" hidden></div>
            <div class="cam-scanline" id="camScanline" hidden></div>
            <div class="cam-hud" id="camHud" hidden>
              <span class="cam-tag">FRAMES STAY ON-DEVICE</span>
              <span class="cam-tag" id="camStateTag">STARTING</span>
            </div>
            <div class="cam-idle" id="camIdle">
              <div class="ci-ring" id="camIdleIcon">${icon("camera", 30)}</div>
              <h3 id="camIdleTitle">Requesting camera…</h3>
              <p id="camIdleText">Allow access when your browser asks. The preview never leaves this device.</p>
              <div class="flex wrapflex" id="camIdleActions" style="justify-content:center"></div>
            </div>
          </div>
          <div class="flex wrapflex" style="margin-top:12px;align-items:center">
            <button class="btn btn-primary btn-sm" type="button" id="camCapture" disabled>${icon("scan", 14)} Capture sample <span id="camCount">0/5</span></button>
            <button class="btn btn-ghost btn-sm" type="button" id="camStop" disabled>${icon("pause", 13)} Stop camera</button>
            <button class="btn btn-ghost btn-sm" type="button" id="camManual">${icon("hand", 13)} Manual mode</button>
          </div>
        </div>
        <div class="cam-side">
          <div class="model-status" id="modelStatus"><i></i><span>Initialising local model…</span></div>
          <div class="panel cam-result" id="camResult">
            <span class="eyebrow" style="font-size:.55rem">Live classification</span>
            <div class="cr-cat">Waiting for a clear view</div>
            <div class="cr-conf">Point the camera at one object</div>
            <div class="conf-bar"><i></i></div>
            <p class="cr-desc">Hold a bottle, carton, can or food item inside the frame. The model runs a few times per second on your device.</p>
            <div class="pred-list"></div>
          </div>
          <div class="panel">
            <h3>Captured findings</h3>
            <p class="panel-sub">Five distinct captures complete this lab.</p>
            <div id="camSamples" style="margin-top:8px"><p class="small muted">No samples yet.</p></div>
          </div>
          <div class="privacy-note"><b>No upload. No recording.</b> There is no capture file, no network request with image data and no face detection. Only class labels and confidence values are shown on screen.</div>
        </div>
      </div>`;

    container.querySelector("#camManual").addEventListener("click", () => renderManual("You chose the manual path."));
    container.querySelector("#camStop").addEventListener("click", () => stopCamera(true));
    container.querySelector("#camCapture").addEventListener("click", captureSample);
    paintSamples();
    const idle = container.querySelector("#camIdle");
    idle.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      if (btn.dataset.act === "retry" || btn.dataset.act === "start") startCamera();
      else if (btn.dataset.act === "manual") renderManual("The manual path covers the same objectives.");
    });
  }

  function setIdle(title, text, actions = []) {
    const idle = container.querySelector("#camIdle");
    if (!idle) return;
    idle.hidden = false;
    container.querySelector("#camIdleTitle").textContent = title;
    container.querySelector("#camIdleText").textContent = text;
    const host = container.querySelector("#camIdleActions");
    host.innerHTML = actions
      .map(
        (a) =>
          `<button class="btn ${a.primary ? "btn-primary" : "btn-ghost"} btn-sm" type="button" data-act="${a.act}">${a.label}</button>`
      )
      .join("");
  }

  function showLiveChrome() {
    const idle = container.querySelector("#camIdle");
    const frame = container.querySelector("#camFrame");
    const scan = container.querySelector("#camScanline");
    const hud = container.querySelector("#camHud");
    if (idle) idle.hidden = true;
    if (frame) frame.hidden = false;
    if (scan) scan.hidden = false;
    if (hud) hud.hidden = false;
    const tag = container.querySelector("#camStateTag");
    if (tag) tag.textContent = "LIVE · LOCAL INFERENCE";
    container.querySelector("#camStop").disabled = false;
  }

  function stopCamera(userInitiated = false) {
    releaseStream();
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = null;
    prediction = null;
    const video = container.querySelector("#camVideo");
    if (video) video.srcObject = null;
    const frame = container.querySelector("#camFrame");
    const scan = container.querySelector("#camScanline");
    const hud = container.querySelector("#camHud");
    if (frame) frame.hidden = true;
    if (scan) scan.hidden = true;
    if (hud) hud.hidden = true;
    const capture = container.querySelector("#camCapture");
    if (capture) capture.disabled = true;
    const stop = container.querySelector("#camStop");
    if (stop) stop.disabled = true;
    updateSampleStats();
    if (userInitiated && container.querySelector("#camIdle")) {
      setIdle(
        "Camera stopped",
        "The video stream has been released. Restart the camera, or switch to manual mode.",
        [
          { label: "Start camera", act: "start", primary: true },
          { label: "Manual mode", act: "manual" },
        ]
      );
    }
  }

  function releaseStream() {
    if (stream) {
      stream.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          /* track already ended */
        }
      });
      stream = null;
    }
  }

  async function startCamera() {
    if (finished) return;
    releaseStream();
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = null;
    if (!container.querySelector("#camVideo")) paintShell();
    setModelState(modelReady ? "ready" : "wait", modelReady ? "Local model ready" : "Local model loading…");
    setIdle("Requesting camera…", "Allow access when your browser asks. The preview never leaves this device.", []);
    updateSampleStats();
    setStatsBase();
    api.setStats([
      { label: "SAMPLES", value: `${samples.length}/5`, accent: true, keep: true },
      { label: "MODEL", value: modelReady ? "LOCAL" : "LOADING", keep: true },
      { label: "STREAM", value: "REQ", keep: true },
    ]);

    if (!navigator.mediaDevices?.getUserMedia) {
      setIdle("Camera is unavailable", "This browser does not expose a camera API. Manual mode is fully playable.", [
        { label: "Manual mode", act: "manual", primary: true },
      ]);
      setModelState("wait", "Camera API unavailable");
      loadModel();
      return;
    }

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
    } catch (err) {
      setIdle("Camera could not start", cameraErrorMessage(err), [
        { label: "Try again", act: "retry", primary: true },
        { label: "Use manual mode", act: "manual" },
      ]);
      setModelState("wait", "Camera unavailable");
      loadModel();
      return;
    }

    const video = container.querySelector("#camVideo");
    if (!video) {
      releaseStream();
      return;
    }
    video.srcObject = stream;
    video.muted = true;
    try {
      await video.play();
    } catch {
      /* autoplay policies: muted inline playback should still succeed */
    }
    showLiveChrome();
    updateSampleStats();
    const tag = container.querySelector("#camStateTag");
    if (tag) tag.textContent = "LIVE · LOCAL · NO UPLOAD";
    if (modelReady) {
      const capture = container.querySelector("#camCapture");
      if (capture) capture.disabled = false;
    }
    loadModel();
  }

  function setStatsBase() {
    if (!samples.length) {
      const result = container.querySelector("#camResult");
      if (result) {
        result.innerHTML = `<span class="eyebrow" style="font-size:.55rem">Live classification</span>
          <div class="cr-cat">Waiting for a clear view</div>
          <div class="cr-conf">Point the camera at one object</div>
          <div class="conf-bar"><i></i></div>
          <p class="cr-desc">Hold a bottle, carton, can or food item inside the frame. The model runs a few times per second on your device.</p>
          <div class="pred-list"></div>`;
      }
    }
  }

  async function loadModel() {
    if (model || modelLoading) {
      if (model) startTicking();
      return;
    }
    modelLoading = true;
    updateSampleStats();
    setModelState("wait", "Downloading MobileNet…");
    try {
      await loadScript(TF_URL);
      await loadScript(MOBILENET_URL);
      if (!window.mobilenet || !window.tf) throw new Error("Vision libraries did not initialise.");
      if (window.tf?.setBackend) {
        try {
          await window.tf.setBackend("webgl");
        } catch {
          /* CPU backend remains available */
        }
      }
      model = await window.mobilenet.load({ version: 2, alpha: 1.0 });
      modelReady = true;
      modelLoading = false;
      setModelState("ready", "MobileNet ready · runs locally");
      updateSampleStats();
      const capture = container.querySelector("#camCapture");
      if (capture) capture.disabled = !stream;
      startTicking();
      api.toast("Local vision model ready. Point the camera at a single object.");
    } catch (err) {
      console.error(err);
      modelLoading = false;
      modelReady = false;
      setModelState("wait", "Vision model unavailable");
      updateSampleStats();
      api.toast("The vision model could not load. Manual mode is available.", { bad: true });
      if (container.querySelector("#camIdle") && container.querySelector("#camIdle").hidden === false) {
        setIdle("Camera ready · model unavailable", "The preview works, but the on-device model could not load. Try again, or use manual mode.", [
          { label: "Retry model", act: "retry", primary: true },
          { label: "Manual mode", act: "manual" },
        ]);
      }
    }
  }

  function startTicking() {
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(tick, 700);
  }

  async function tick() {
    if (finished || !model || inferring || document.hidden) return;
    const video = container.querySelector("#camVideo");
    if (!video || video.readyState < 2 || !video.videoWidth) return;
    inferring = true;
    try {
      const results = await model.classify(video, 3);
      if (!results?.length || finished) return;
      prediction = results;
      paintPrediction(results);
      const capture = container.querySelector("#camCapture");
      if (capture) capture.disabled = false;
    } catch (err) {
      console.warn("Inference failed", err);
    } finally {
      inferring = false;
    }
  }

  function paintPrediction(results) {
    const host = container.querySelector("#camResult");
    if (!host) return;
    const top = results[0];
    const cat = mapLabel(top.className);
    const meta = STREAMS[cat];
    const conf = Math.round(top.probability * 100);
    const low = top.probability < 0.2;
    host.innerHTML = `
      <span class="eyebrow" style="font-size:.55rem">Live classification · on-device</span>
      <div class="cr-cat">${escapeHtml(top.className.split(",")[0])}</div>
      <div class="cr-conf">${icon(meta.icon, 12)} ${meta.name} · ${conf}% confidence${low ? " · low" : ""}</div>
      <div class="conf-bar"><i style="width:${conf}%"></i></div>
      <p class="cr-desc">${escapeHtml(meta.advice)}</p>
      <div class="pred-list">
        ${results
          .map(
            (r) =>
              `<div class="pred-row"><span>${escapeHtml(r.className.split(",")[0])}</span><b>${Math.round(r.probability * 100)}%</b></div>`
          )
          .join("")}
      </div>
      <p class="chart-note" style="margin-top:10px">A model guess is not an identification. ${low ? "Confidence is low — reposition the object or verify manually." : "Verify the polymer or material before choosing a recovery route."}</p>`;
  }

  function captureSample() {
    if (finished || !prediction) {
      api.toast("No classification yet. Hold an object in the frame for a moment.", { bad: true });
      return;
    }
    if (samples.length >= 5) return;
    const top = prediction[0];
    const cat = mapLabel(top.className);
    const item = {
      label: top.className.split(",")[0],
      cat,
      conf: Math.round(top.probability * 100),
    };
    samples.push(item);
    paintSamples();
    updateSampleStats();
    const stage = container.querySelector("#camStage");
    if (stage) {
      stage.animate?.(
        [{ boxShadow: "0 0 0 0 rgba(0,199,129,.6)" }, { boxShadow: "0 0 0 10px rgba(0,199,129,0)" }],
        { duration: 500, easing: "ease-out" }
      );
    }
    api.toast(`Sample ${samples.length}/5 captured — ${item.label} (${item.conf}%).`);
    if (samples.length === 5) {
      const capture = container.querySelector("#camCapture");
      if (capture) capture.disabled = true;
      later(finishCamera, 600);
    }
  }

  function paintSamples() {
    const host = container.querySelector("#camSamples");
    if (!host) return;
    if (!samples.length) {
      host.innerHTML = `<p class="small muted">No samples yet.</p>`;
      return;
    }
    host.innerHTML = samples
      .map(
        (s) =>
          `<div class="mm-inv"><span class="mi-label">${escapeHtml(s.label)} · ${STREAMS[s.cat].name}</span><b>${s.conf}%</b></div>`
      )
      .join("");
  }

  function finishCamera() {
    if (finished) return;
    finished = true;
    releaseStream();
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = null;
    const avg = samples.reduce((sum, s) => sum + s.conf, 0) / Math.max(1, samples.length);
    const distinct = new Set(samples.map((s) => s.label)).size;
    const score = Math.round(avg * 3) + distinct * 12;
    updateSampleStats();
    api.finish({
      score,
      accuracy: avg,
      won: true,
      achievement: "camera_scientist",
      title: "Five objects, read locally.",
      message: `The MobileNet model classified five samples in your browser and nothing was uploaded or recorded. Average confidence ${Math.round(avg)}% across ${distinct} distinct labels. A model prediction still needs human verification before a material route is chosen.`,
      stats: [
        { label: "Average confidence", value: `${Math.round(avg)}%` },
        { label: "Distinct labels", value: String(distinct) },
        { label: "Workflow", value: "On-device" },
      ],
    });
  }

  /* ------------------------- manual fallback ------------------------- */

  function renderManual(reason) {
    if (finished) return;
    releaseStream();
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = null;
    manualIndex = 0;
    manualCorrect = 0;
    manualAttempts = 0;
    answered = false;
    api.setStats([
      { label: "MANUAL", value: "0/6", accent: true, keep: true },
      { label: "CORRECT", value: "0", keep: true },
      { label: "MODE", value: "NO CAMERA" },
    ]);
    container.innerHTML = `
      <div class="game-intro" style="max-width:820px">
        <span class="eyebrow">Manual classification path</span>
        <h1 style="font-size:1.9rem">Six samples. One decision each.</h1>
        <p class="gi-copy">${escapeHtml(reason)} This path uses written descriptions, covers the same category knowledge and never requests a camera. The Camera Scientist achievement is reserved for real on-device scans.</p>
        <div class="panel" id="manualPanel" style="margin-top:22px"></div>
        <div class="flex wrapflex" style="margin-top:14px">
          <button class="btn btn-ghost btn-sm" type="button" id="manualCamera">${icon("camera", 13)} Try the camera instead</button>
          <button class="btn btn-ghost btn-sm" type="button" data-back>Back to Game Center</button>
        </div>
        <div class="privacy-note" style="margin-top:16px">No camera permission is requested in this mode. Nothing is sent anywhere.</div>
      </div>`;
    container.querySelector("#manualCamera").addEventListener("click", () => startCamera());
    container.querySelector("[data-back]").addEventListener("click", () => api.onExit());
    paintManual();
  }

  function paintManual() {
    const host = container.querySelector("#manualPanel");
    if (!host) return;
    if (manualIndex >= MANUAL.length) {
      finishManual();
      return;
    }
    const q = MANUAL[manualIndex];
    answered = false;
    host.innerHTML = `
      <div class="flex wrapflex" style="justify-content:space-between;margin-bottom:12px">
        <span class="mono small">SAMPLE ${manualIndex + 1} / ${MANUAL.length}</span>
        <span class="route-lives">${MANUAL.map((m, i) => `<i class="${i < manualIndex ? "done" : ""}"></i>`).join("")}</span>
      </div>
      <h3>${escapeHtml(q.name)}</h3>
      <p class="panel-sub" style="margin-top:6px">${escapeHtml(q.note)}</p>
      <div class="verdict-list" style="margin-top:16px">
        ${Object.entries(STREAMS)
          .map(
            ([code, meta]) =>
              `<button class="verdict-btn" type="button" data-mcat="${code}">
                <span class="vb-ico">${icon(meta.icon, 15)}</span>
                <span>${meta.name}</span>
              </button>`
          )
          .join("")}
      </div>
      <div id="manualFeedback"></div>`;
    host.querySelectorAll("[data-mcat]").forEach((btn) =>
      btn.addEventListener("click", () => answerManual(btn.dataset.mcat, btn))
    );
  }

  function answerManual(cat, btn) {
    if (answered) return;
    answered = true;
    manualAttempts += 1;
    const q = MANUAL[manualIndex];
    const good = cat === q.answer;
    if (good) manualCorrect += 1;
    btn.classList.add(good ? "correct" : "wrong");
    container.querySelectorAll("[data-mcat]").forEach((b) => {
      b.disabled = true;
      if (b.dataset.mcat === q.answer) b.classList.add("correct");
    });
    const fb = container.querySelector("#manualFeedback");
    if (fb) {
      fb.innerHTML = feedbackBlock(
        good ? "good" : "bad",
        good ? "Correct" : `Not quite — ${STREAMS[q.answer].name}`,
        q.note
      );
    }
    api.setStats([
      { label: "MANUAL", value: `${manualAttempts}/6`, accent: true, keep: true },
      { label: "CORRECT", value: String(manualCorrect), keep: true },
      { label: "MODE", value: "NO CAMERA" },
    ]);
    later(() => {
      manualIndex += 1;
      paintManual();
    }, 1300);
  }

  function finishManual() {
    if (finished) return;
    finished = true;
    const accuracy = manualAttempts ? Math.round((manualCorrect / manualAttempts) * 100) : 0;
    const won = manualCorrect >= 4;
    api.finish({
      score: manualCorrect * 70,
      accuracy,
      won,
      achievement: null,
      xp: won ? undefined : Math.round(api.game.xp * 0.4),
      title: won ? "Manual classification complete." : "Manual path finished.",
      message: won
        ? `You classified ${manualCorrect} of ${manualAttempts} samples correctly without a camera. Replaying with the camera unlocks Camera Scientist and adds a confidence-based score.`
        : `You completed ${manualCorrect} of ${manualAttempts} samples. Four correct out of six clears the manual path; the camera lab is still available for a confidence-based score.`,
      stats: [
        { label: "Correct", value: `${manualCorrect}/${manualAttempts}` },
        { label: "Mode", value: "Manual" },
        { label: "Camera used", value: "No" },
      ],
    });
  }

  return () => {
    timeouts.forEach(clearTimeout);
    timeouts.length = 0;
    releaseStream();
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = null;
    model = null;
  };
}
