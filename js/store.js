import { ACHIEVEMENTS } from "./data/games.js";
import { debounce } from "./utils.js";

const KEY = "pavelab.v1";
const XP_PER_LEVEL = 300;

const DEFAULTS = {
  xp: 0,
  games: {},
  achievements: [],
  quiz: { best: 0, attempts: 0, lastTotal: 0, answered: 0, correct: 0 },
  spiral: { visited: [] },
  gallery: { seen: [] },
  settings: { reducedMotion: false },
  sim: {
    vendors: 120,
    wastePerVendor: 9,
    organic: 52,
    plastic: 24,
    paper: 13,
    glassMetal: 6,
    sorting: 58,
    recovery: 42,
    capacity: 1200,
    blockMass: 4.8,
  },
  updatedAt: null,
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULTS));
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw);
    const base = cloneDefaults();
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      sim: { ...base.sim, ...(parsed.sim || {}) },
      spiral: { ...base.spiral, ...(parsed.spiral || {}) },
      gallery: { ...base.gallery, ...(parsed.gallery || {}) },
      quiz: { ...base.quiz, ...(parsed.quiz || {}) },
      games: parsed.games || {},
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    };
  } catch {
    return cloneDefaults();
  }
}

let state = load();
const subscribers = new Set();
const events = new Map();

const persist = debounce(() => {
  state.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage may be unavailable */
  }
}, 160);

function notify(type = "change", detail = null) {
  subscribers.forEach((fn) => {
    try {
      fn(state, type, detail);
    } catch (err) {
      console.error(err);
    }
  });
  const set = events.get(type);
  if (set) set.forEach((fn) => fn(detail, state));
  persist();
}

export function on(type, fn) {
  if (!events.has(type)) events.set(type, new Set());
  events.get(type).add(fn);
  return () => events.get(type)?.delete(fn);
}

export function subscribe(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

export function getState() {
  return state;
}

export function getLevelInfo() {
  const level = Math.floor(state.xp / XP_PER_LEVEL) + 1;
  const into = state.xp % XP_PER_LEVEL;
  const titles = [
    "Field Intern",
    "Sorting Analyst",
    "Material Specialist",
    "Systems Strategist",
    "Lab Lead",
    "Environmental Scientist",
  ];
  const title = titles[Math.min(titles.length - 1, Math.floor((level - 1) / 2))];
  return { level, title, into, needed: XP_PER_LEVEL, pct: (into / XP_PER_LEVEL) * 100 };
}

export function addXP(amount, reason = "") {
  if (!amount) return;
  state.xp = Math.max(0, state.xp + Math.round(amount));
  notify("xp", { amount, reason });
  const info = getLevelInfo();
  if (info.level >= 5) unlock("level_5");
}

export function unlock(id, { silent = false } = {}) {
  if (state.achievements.includes(id)) return false;
  const def = ACHIEVEMENTS.find((a) => a.id === id);
  if (!def) return false;
  state.achievements.push(id);
  state.xp += 25;
  notify("achievement", def);
  if (silent) return true;
  return true;
}

export function hasAchievement(id) {
  return state.achievements.includes(id);
}

export function recordGameResult(gameId, result = {}) {
  const prev = state.games[gameId] || { plays: 0, best: 0, completed: false };
  const score = Math.round(result.score || 0);
  state.games[gameId] = {
    plays: prev.plays + 1,
    best: Math.max(prev.best || 0, score),
    completed: Boolean(result.completed || prev.completed),
    lastScore: score,
    accuracy: result.accuracy ?? prev.accuracy ?? null,
    lastPlayed: new Date().toISOString(),
  };
  const xp = Math.round(result.xp || 0);
  if (xp) state.xp += xp;
  if (result.achievement) unlock(result.achievement);
  notify("game", { gameId, ...result, xp });
  if (xp) notify("xp", { amount: xp, reason: gameId });
  const info = getLevelInfo();
  if (info.level >= 5) unlock("level_5");
  return state.games[gameId];
}

export function markSpiralVisited(index) {
  if (state.spiral.visited.includes(index)) return;
  state.spiral.visited.push(index);
  notify("spiral", { index });
  if (state.spiral.visited.length >= 8) unlock("spiral_navigator");
}

export function markGallerySeen(id) {
  if (state.gallery.seen.includes(id)) return;
  state.gallery.seen.push(id);
  notify("gallery", { id });
  if (state.gallery.seen.length >= 6) unlock("gallery_explorer");
}

export function recordQuiz({ score, total, correct, answered }) {
  const pct = total ? Math.round((correct / total) * 100) : 0;
  state.quiz.best = Math.max(state.quiz.best || 0, pct);
  state.quiz.attempts = (state.quiz.attempts || 0) + 1;
  state.quiz.lastTotal = total;
  state.quiz.answered = answered;
  state.quiz.correct = correct;
  if (pct >= 80) unlock("quiz_ace");
  unlock("quiz_complete");
  notify("quiz", { score, total, pct });
  return pct;
}

export function setSim(patch) {
  state.sim = { ...state.sim, ...patch };
  notify("sim", state.sim);
}

export function resetSim() {
  state.sim = { ...DEFAULTS.sim };
  notify("sim", state.sim);
}

export function setSetting(key, value) {
  state.settings[key] = value;
  notify("settings", { key, value });
}

export function resetProgress() {
  const reduced = state.settings.reducedMotion;
  state = cloneDefaults();
  state.settings.reducedMotion = reduced;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
  notify("reset");
}

export function getJsonSnapshot() {
  return JSON.stringify(state, null, 2);
}
