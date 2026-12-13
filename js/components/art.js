import { iconInner, nextGradId } from "./icons.js";

/* ------------------------------------------------------------------
   Waste object illustrations (120 × 120)
   ------------------------------------------------------------------ */
const ACCENTS = {
  organic: "#B8E986",
  plastic: "#20C9D2",
  paper: "#E9D5A8",
  cardboard: "#D3A46B",
  glass: "#7FE3E9",
  metal: "#C8D4D8",
  residual: "#F16B66",
  unknown: "#9AADA8",
};

export function wasteArt(kind, { size } = {}) {
  const id = nextGradId("w");
  const shadow = `<ellipse cx="60" cy="106" rx="34" ry="7" fill="#000" opacity=".28"/>`;
  const grad = (color, dark) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;
  let defs = "";
  let body = "";
  let label = kind;

  switch (kind) {
    case "banana":
    case "banana-peel":
      defs = grad("#F2DA73", "#C99A32");
      body = `
        <path d="M34 30c10-10 26-12 40-6 3 1 4 5 1 7-9 7-13 20-8 32 1 3-1 6-4 6-18 2-34-6-40-19-3-8-1-15 4-20Z" fill="url(#${id})"/>
        <path d="M38 36c8-6 20-8 30-4" stroke="#8d6a1f" stroke-width="2" fill="none" opacity=".5"/>
        <path d="M36 48c5 10 14 18 26 22" stroke="#8d6a1f" stroke-width="2" fill="none" opacity=".5"/>
        <path d="M72 26l6-6" stroke="#6B4E14" stroke-width="6" stroke-linecap="round"/>
        <path d="M30 70l-6 7" stroke="#6B4E14" stroke-width="6" stroke-linecap="round"/>
      `;
      label = "banana peel";
      break;
    case "leaves":
    case "vegetable":
      defs = grad("#8FD96B", "#2F7D3B");
      body = `
        <path d="M28 84C24 56 40 34 68 28c8-2 15-1 22 2-2 22-12 40-28 50-10 6-22 8-34 4Z" fill="url(#${id})"/>
        <path d="M36 78c10-22 26-36 46-42" stroke="#1E5A2A" stroke-width="2.4" fill="none" opacity=".65"/>
        <path d="M48 70c2-10 8-18 16-23M58 62c4 2 8 6 10 10" stroke="#1E5A2A" stroke-width="1.8" fill="none" opacity=".5"/>
        <path d="M22 92c12-6 24-8 36-6-6 10-16 16-28 15-4 0-7-3-8-9Z" fill="#4E9E45"/>
      `;
      label = "vegetable leaves";
      break;
    case "food":
      defs = grad("#F7806C", "#B83A3A");
      body = `
        <circle cx="58" cy="58" r="30" fill="url(#${id})"/>
        <path d="M58 28c0-8 6-14 14-16-2 10-6 16-14 16Z" fill="#5DA64A"/>
        <path d="M48 44c-4 6-4 14 0 20" stroke="#fff" stroke-width="3" opacity=".25" fill="none" stroke-linecap="round"/>
        <circle cx="46" cy="58" r="2.5" fill="#8C2A2A" opacity=".5"/><circle cx="64" cy="45" r="2" fill="#8C2A2A" opacity=".5"/><circle cx="66" cy="66" r="2.5" fill="#8C2A2A" opacity=".5"/>
      `;
      label = "food residue";
      break;
    case "bottle":
      defs = grad("#6FE3E6", "#147C90");
      body = `
        <path d="M52 18h16v9c0 3 1 5 3 7l6 8c2 3 3 6 3 9v35c0 5-4 9-9 9H49c-5 0-9-4-9-9V51c0-3 1-6 3-9l6-8c2-2 3-4 3-7Z" fill="url(#${id})" opacity=".9"/>
        <rect x="50" y="12" width="20" height="8" rx="3" fill="#D8F6F7"/>
        <path d="M44 60h32M44 72h32M44 84h32" stroke="#0B5A6A" stroke-width="2" opacity=".35"/>
        <path d="M50 44c3 6 3 14 0 20" stroke="#fff" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "bag":
      defs = grad("#DCE7E6", "#8FA3A1");
      body = `
        <path d="M34 42h52l8 58c1 6-4 10-10 10H36c-6 0-11-4-10-10Z" fill="url(#${id})" opacity=".92"/>
        <path d="M46 44c0-14 6-22 14-22s14 8 14 22" fill="none" stroke="#A7B8B5" stroke-width="5"/>
        <path d="M40 54c4 16 3 30-2 44M80 54c-3 18-2 32 2 44" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/>
        <path d="M48 78h24" stroke="#6E8482" stroke-width="2" opacity=".4"/>
      `;
      label = "plastic bag";
      break;
    case "carton":
    case "packaging":
      defs = grad("#F2E2BE", "#CBA96A");
      body = `
        <path d="M42 30h36l12 12v52H30V42Z" fill="url(#${id})"/>
        <path d="M42 30h36l12 12H30Z" fill="#E0C892"/>
        <path d="M30 42h60v10H30Z" fill="#4C8C63" opacity=".85"/>
        <circle cx="60" cy="70" r="12" fill="none" stroke="#4C8C63" stroke-width="3.5"/>
        <path d="M54 70l4 4 9-9" stroke="#4C8C63" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M30 84h60" stroke="#B38C4E" stroke-width="1.6" opacity=".5"/>
      `;
      label = "packaging carton";
      break;
    case "cardboard":
      defs = grad("#D2A063", "#8F6432");
      body = `
        <path d="M24 44 60 28l36 16v42L60 104 24 88Z" fill="url(#${id})"/>
        <path d="M24 44 60 60l36-16M60 60v44" stroke="#7A5426" stroke-width="2" opacity=".6"/>
        <path d="M42 36 78 52v14L42 50Z" fill="#E2BB82" opacity=".6"/>
        <path d="M36 54v34l18 8V62Z" fill="#000" opacity=".08"/>
      `;
      label = "cardboard box";
      break;
    case "jar":
      defs = grad("#A7EFDE", "#2C8E7A");
      body = `
        <rect x="38" y="36" width="44" height="60" rx="10" fill="url(#${id})" opacity=".85"/>
        <rect x="38" y="24" width="44" height="16" rx="5" fill="#DDF7EE"/>
        <rect x="38" y="24" width="44" height="6" rx="3" fill="#B9E6D6" opacity=".7"/>
        <path d="M46 48v36M74 48v36" stroke="#fff" stroke-width="3" opacity=".3" stroke-linecap="round"/>
        <path d="M50 66h20" stroke="#1F6E5E" stroke-width="2.4" opacity=".4"/>
      `;
      label = "glass jar";
      break;
    case "can":
      defs = grad("#DDE6E8", "#8B9CA2");
      body = `
        <rect x="42" y="28" width="36" height="68" rx="12" fill="url(#${id})"/>
        <ellipse cx="60" cy="32" rx="18" ry="6" fill="#EEF4F4"/>
        <ellipse cx="60" cy="32" rx="12" ry="4" fill="#B7C4C7"/>
        <path d="M42 52h36v22H42Z" fill="#00A37A" opacity=".85"/>
        <path d="M48 58h24M48 66h24" stroke="#0B3B30" stroke-width="2" opacity=".4"/>
        <path d="M46 40v48M74 40v48" stroke="#fff" stroke-width="2.5" opacity=".3" stroke-linecap="round"/>
      `;
      break;
    case "battery":
      defs = grad("#9AD96F", "#2F6B2D");
      body = `
        <rect x="40" y="26" width="40" height="72" rx="8" fill="url(#${id})"/>
        <rect x="52" y="18" width="16" height="10" rx="3" fill="#DDE9D5"/>
        <path d="M60 38v20M60 38l-9 14h18l-9-14Z" fill="#F2E38B" stroke="none"/>
        <path d="M46 54h28v10H46Z" fill="#123F1F" opacity=".35"/>
        <path d="M48 76h24" stroke="#fff" stroke-width="2" opacity=".3"/>
      `;
      label = "battery";
      break;
    case "ewaste":
    case "electronic":
      defs = grad("#3FA08A", "#164B41");
      body = `
        <rect x="30" y="34" width="60" height="52" rx="6" fill="url(#${id})"/>
        <rect x="48" y="50" width="24" height="20" rx="3" fill="#0B2A24"/>
        <path d="M38 44h10M38 50h6M72 44h10M72 76h10M38 76h12" stroke="#9BF0C9" stroke-width="2.5" opacity=".65"/>
        <circle cx="60" cy="44" r="2" fill="#B8E986"/><circle cx="70" cy="64" r="2" fill="#20C9D2"/><circle cx="44" cy="70" r="2" fill="#B8E986"/>
        <path d="M60 86v14M52 100h16" stroke="#0B2A24" stroke-width="3" stroke-linecap="round"/>
      `;
      label = "electronic waste";
      break;
    case "styrofoam":
      defs = grad("#E9EFEF", "#AEBDBD");
      body = `
        <path d="M36 34h48l-8 68H44Z" fill="url(#${id})"/>
        <ellipse cx="60" cy="36" rx="24" ry="8" fill="#F4F8F8"/>
        <path d="M42 52h36M46 70h28" stroke="#93A5A5" stroke-width="2" opacity=".45"/>
        <circle cx="50" cy="82" r="1.6" fill="#839494"/><circle cx="66" cy="60" r="1.6" fill="#839494"/>
      `;
      label = "foam container";
      break;
    case "aggregate":
      defs = grad("#B9C4C2", "#5E7370");
      body = `
        <path d="M24 88 42 58l18 8 14-22 18 26 16-10 10 28Z" fill="url(#${id})"/>
        <path d="M36 76 50 60l10 6M68 52l8 16 10-6" stroke="#4B5E5B" stroke-width="1.6" opacity=".45" fill="none"/>
        <circle cx="42" cy="84" r="3" fill="#8FA3A0" opacity=".7"/>
        <circle cx="68" cy="80" r="2.4" fill="#8FA3A0" opacity=".7"/>
        <circle cx="84" cy="86" r="3.4" fill="#8FA3A0" opacity=".7"/>
        <circle cx="56" cy="90" r="2" fill="#8FA3A0" opacity=".7"/>
      `;
      label = "graded mineral aggregate";
      break;
    case "mixed":
      defs = grad("#D9C7A2", "#6A7F74");
      body = `
        <rect x="34" y="40" width="34" height="48" rx="5" fill="#C9A86A"/>
        <path d="M44 40c0-10 4-16 10-16s10 6 10 16" fill="none" stroke="#AFC4C0" stroke-width="4"/>
        <circle cx="76" cy="64" r="18" fill="#1799A6"/>
        <path d="M70 56v16M76 52v24" stroke="#B9F3F5" stroke-width="2" opacity=".5"/>
      `;
      label = "mixed packaging";
      break;
    default:
      defs = grad("#5B7A72", "#263B3A");
      body = `
        <circle cx="60" cy="60" r="32" fill="url(#${id})"/>
        <path d="M50 52c0-7 5-12 12-12 6 0 11 4 11 10 0 8-10 8-10 16" stroke="#E7F1ED" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="61" cy="82" r="3" fill="#E7F1ED"/>
      `;
      label = "unknown sample";
  }

  const dim = size ? ` width="${size}" height="${size}"` : "";
  return `<svg viewBox="0 0 120 120"${dim} fill="none" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${defs ? `<defs>${defs}</defs>` : ""}${shadow}${body}</svg>`;
}

/* ------------------------------------------------------------------
   Game cover art (640 × 340)
   ------------------------------------------------------------------ */
export function gameCover(game) {
  const id = nextGradId("cov");
  const a = game.accent;
  const bg = `<defs>
    <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0e2630"/><stop offset="1" stop-color="#061118"/>
    </linearGradient>
    <radialGradient id="${id}g" cx=".7" cy=".2" r=".9">
      <stop offset="0" stop-color="${a}" stop-opacity=".28"/><stop offset="1" stop-color="${a}" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id}f"><feGaussianBlur stdDeviation="7"/></filter>
  </defs>`;
  const base = `<rect width="640" height="340" fill="url(#${id}b)"/><rect width="640" height="340" fill="url(#${id}g)"/>`;
  const grid = `<g opacity=".16" stroke="#9AADA8" stroke-width="1">
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 80} 0V340"/>`).join("")}
    ${Array.from({ length: 5 }, (_, i) => `<path d="M0 ${i * 80}H640"/>`).join("")}
  </g>`;
  const num = `<text x="596" y="304" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="86" fill="${a}" opacity=".1">${game.num}</text>`;
  let art = "";

  switch (game.art) {
    case "sort":
      art = `
        <g transform="translate(70 82)">
          <rect x="0" y="86" width="500" height="10" rx="5" fill="#1B3741"/>
          <g transform="rotate(-8)">
            <rect x="30" y="26" width="72" height="72" rx="14" fill="#132C35" stroke="${a}" stroke-opacity=".5"/>
            <g transform="translate(46 40) scale(1.6)" stroke="${a}" fill="none" stroke-width="1.4">${iconInner("bottle")}</g>
            <rect x="120" y="14" width="72" height="72" rx="14" fill="#132C35" stroke="${a}" stroke-opacity=".3"/>
            <g transform="translate(136 28) scale(1.6)" stroke="#B8E986" fill="none" stroke-width="1.4">${iconInner("leaf")}</g>
            <rect x="210" y="30" width="72" height="72" rx="14" fill="#132C35" stroke="${a}" stroke-opacity=".3"/>
            <g transform="translate(226 44) scale(1.6)" stroke="#E9D5A8" fill="none" stroke-width="1.4">${iconInner("paper")}</g>
          </g>
          <g transform="translate(0 120)" opacity=".9">
            ${["#B8E986", "#20C9D2", "#E9D5A8", "#7FE3E9", "#C8D4D8", "#F16B66"]
              .map((c, i) => `<g transform="translate(${i * 78} 0)"><path d="M8 0h52l6 12v38H2V12Z" fill="#0D222A" stroke="${c}" stroke-opacity=".45"/><rect x="10" y="20" width="48" height="5" rx="2" fill="${c}" opacity=".5"/></g>`)
              .join("")}
          </g>
        </g>`;
      break;
    case "camera":
      art = `
        <g transform="translate(200 60)">
          <circle cx="120" cy="110" r="86" fill="none" stroke="${a}" stroke-opacity=".25"/>
          <circle cx="120" cy="110" r="64" fill="#07161d" stroke="${a}" stroke-opacity=".6"/>
          <circle cx="120" cy="110" r="38" fill="none" stroke="${a}" stroke-width="2"/>
          <circle cx="108" cy="98" r="12" fill="${a}" opacity=".35" filter="url(#${id}f)"/>
          <circle cx="108" cy="98" r="8" fill="${a}" opacity=".7"/>
          <path d="M20 70V20h50M170 20h50v50M220 150v50h-50M70 200H20v-50" fill="none" stroke="#7FE3E9" stroke-width="3" stroke-linecap="round"/>
          <path d="M120 30v20M120 170v20M40 110h20M180 110h20" stroke="${a}" stroke-width="1.5" opacity=".5"/>
        </g>`;
      break;
    case "gesture":
      art = `
        <g transform="translate(250 44)">
          <g transform="translate(0 0) scale(8.6)" stroke="${a}" fill="none" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">${iconInner("hand")}</g>
        </g>
        <g fill="${a}">
          <circle cx="332" cy="96" r="6"/><circle cx="372" cy="118" r="4" opacity=".7"/><circle cx="300" cy="150" r="5" opacity=".5"/>
        </g>
        <g stroke="${a}" opacity=".35" fill="none">
          <path d="M360 250c40-20 70-60 84-110" stroke-dasharray="4 8"/>
          <path d="M180 240c-30 0-60-20-80-50" stroke-dasharray="4 8"/>
        </g>`;
      break;
    case "market":
      art = `
        <g transform="translate(70 108)">
          ${[0, 1, 2, 3].map((i) => {
            const x = i * 118;
            return `<g transform="translate(${x} ${i % 2 ? 24 : 0})">
              <path d="M0 20h100l-10 18H10Z" fill="${a}" opacity="${0.65 - i * 0.1}"/>
              <path d="M12 38h76v58H12Z" fill="#0E242C" stroke="${a}" stroke-opacity=".4"/>
              <path d="M24 52h52M24 64h38M24 76h44" stroke="#9AADA8" stroke-width="3" opacity=".3"/>
              <circle cx="66" cy="88" r="4" fill="${a}" opacity=".6"/>
            </g>`;
          }).join("")}
        </g>
        <g opacity=".5" stroke="${a}">
          <path d="M70 268h500" stroke-dasharray="12 10"/>
        </g>`;
      break;
    case "route":
      art = `
        <g transform="translate(70 80)" fill="none">
          <path d="M40 90h90l40-60h90l40 90h90" stroke="${a}" stroke-width="2.5" stroke-dasharray="6 7" opacity=".7"/>
          ${[
            [40, 90], [130, 90], [170, 30], [260, 30], [300, 120], [390, 120], [430, 60], [520, 60],
          ].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 3 ? 16 : 10}" fill="#0B2028" stroke="${a}" stroke-width="2"/>${i === 3 ? `<circle cx="${x}" cy="${y}" r="5" fill="${a}"/>` : ""}`).join("")}
          <g transform="translate(148 8) scale(1.1)" stroke="#7FE3E9" stroke-width="1.6">${iconInner("leaf")}</g>
          <g transform="translate(278 98) scale(1.1)" stroke="#E9D5A8" stroke-width="1.6">${iconInner("recycle")}</g>
        </g>`;
      break;
    case "detective":
      art = `
        <g transform="translate(240 44)">
          <circle cx="120" cy="110" r="96" fill="${a}" opacity=".06"/>
          <circle cx="112" cy="100" r="72" fill="none" stroke="${a}" stroke-width="10" opacity=".85"/>
          <path d="M168 160l52 58" stroke="${a}" stroke-width="16" stroke-linecap="round"/>
          <g transform="translate(76 66)">
            <rect x="0" y="0" width="40" height="30" rx="4" fill="#B8E986" opacity=".7" transform="rotate(-14 20 15)"/>
            <rect x="40" y="34" width="34" height="26" rx="4" fill="#20C9D2" opacity=".7" transform="rotate(12 57 47)"/>
            <rect x="8" y="48" width="26" height="22" rx="4" fill="#E9D5A8" opacity=".7" transform="rotate(-6 21 59)"/>
          </g>
          <circle cx="112" cy="100" r="90" fill="none" stroke="${a}" stroke-opacity=".2"/>
        </g>`;
      break;
    case "eco":
      art = `
        <g transform="translate(320 176)">
          ${[
            [0, 0, "#00C781", "collection"], [-56, 32, "#B8E986", "compost"], [56, 32, "#20C9D2", "recycle"], [0, 64, "#F2B84B", "bank"],
            [-112, 64, "#6FCA7A", "green"], [112, 64, "#6FCA7A", "green"], [-56, -32, "#6FCA7A", "green"], [56, -32, "#00C781", "collection"],
          ]
            .map(([x, y, c], i) => `<g transform="translate(${x - 26} ${y - 22})">
              <path d="M0 22 26 0l26 22-26 22Z" fill="${c}" opacity=".22" stroke="${c}" stroke-opacity=".5"/>
              <path d="M26 22v22l-18-10V12Z" fill="${c}" opacity=".14"/>
              <path d="M26 22v22l18-10V12Z" fill="${c}" opacity=".3"/>
              <rect x="18" y="-2" width="16" height="18" rx="2" fill="${c}" opacity=".7"/>
            </g>`).join("")}
        </g>`;
      break;
    default:
      art = `
        <g transform="translate(80 66)" fill="none" stroke="${a}">
          <path d="M40 90c80-40 130-40 210 0s120 40 230 0" stroke-width="2" opacity=".5" stroke-dasharray="5 8"/>
          ${[
            [40, 90, "A"], [150, 68, "B"], [250, 116, "C"], [370, 72, "D"], [480, 90, "?"],
          ].map(([x, y, l]) => `<g transform="translate(${x} ${y})"><circle r="24" fill="#0B2028" stroke="${a}" stroke-width="1.6"/><text x="0" y="5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="16" fill="${a}" stroke="none">${l}</text></g>`).join("")}
          <path d="M166 96c20 20 42 26 62 18M286 116c30-8 58-26 72-38" stroke="#7FE3E9" stroke-width="1.4" opacity=".5" stroke-dasharray="3 6"/>
        </g>`;
  }

  return `<svg viewBox="0 0 640 340" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${game.name} cover art" xmlns="http://www.w3.org/2000/svg">${bg}${base}${grid}${art}${num}</svg>`;
}

/* ------------------------------------------------------------------
   Action Spiral stage artwork (640 × 360)
   ------------------------------------------------------------------ */
export function stageArt(index) {
  const id = nextGradId("st");
  const palettes = [
    ["#00C781", "#20C9D2"],
    ["#20C9D2", "#7FE3E9"],
    ["#B8E986", "#00C781"],
    ["#F2B84B", "#E9D5A8"],
    ["#00C781", "#B8E986"],
    ["#20C9D2", "#B8E986"],
    ["#F2B84B", "#20C9D2"],
    ["#B8E986", "#20C9D2"],
  ];
  const glyphs = ["search", "truck", "layers", "scan", "recycle", "cube", "shield", "compass"];
  const [a, b] = palettes[index % palettes.length];
  const glyph = glyphs[index] || "spark";
  return `<svg viewBox="0 0 640 360" role="img" aria-label="Stage ${index + 1} illustration" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="${id}r" cx=".5" cy=".45" r=".62">
        <stop offset="0" stop-color="${a}" stop-opacity=".22"/><stop offset="1" stop-color="${a}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${a}" stop-opacity=".7"/><stop offset="1" stop-color="${b}" stop-opacity=".2"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="#0A1D25"/>
    <rect width="640" height="360" fill="url(#${id}r)"/>
    <g stroke="#9AADA8" stroke-opacity=".12">
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 80} 0V360"/>`).join("")}
      ${Array.from({ length: 5 }, (_, i) => `<path d="M0 ${i * 72}H640"/>`).join("")}
    </g>
    <g fill="none" stroke="url(#${id}l)">
      <ellipse cx="320" cy="180" rx="230" ry="96" stroke-width="1.4" opacity=".5"/>
      <ellipse cx="320" cy="180" rx="160" ry="66" stroke-width="1.2" opacity=".7" transform="rotate(-18 320 180)"/>
      <ellipse cx="320" cy="180" rx="90" ry="38" stroke-width="1" opacity=".8" transform="rotate(24 320 180)"/>
    </g>
    <g stroke="${a}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="4 7">
      <path d="M90 246 320 180 550 246"/>
      <path d="M150 88 320 180 500 92"/>
    </g>
    <circle cx="320" cy="180" r="52" fill="#07161d" stroke="${a}" stroke-opacity=".75" stroke-width="1.6"/>
    <g transform="translate(296 156) scale(2)" stroke="${a}" fill="none" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${iconInner(glyph)}</g>
    ${[
      [90, 246], [550, 246], [150, 88], [500, 92], [96, 132], [544, 138],
    ]
      .map(([x, y], i) => `<g><circle cx="${x}" cy="${y}" r="${5 - i * 0.4}" fill="${i % 2 ? b : a}"/><circle cx="${x}" cy="${y}" r="16" fill="none" stroke="${a}" stroke-opacity=".25"/></g>`)
      .join("")}
    <text x="36" y="332" font-family="JetBrains Mono, monospace" font-size="12" letter-spacing="4" fill="${b}" opacity=".6">STAGE ${String(index + 1).padStart(2, "0")}</text>
    <text x="604" y="332" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="3" fill="#9AADA8" opacity=".45">PAVELAB / ACTION SPIRAL</text>
  </svg>`;
}
