import { nextGradId } from "./icons.js";
import { clamp } from "../utils.js";

const fmt = (v, d = 1) => Number(v).toLocaleString("en-US", { maximumFractionDigits: d });

export function donut(items, { centerValue = "", centerLabel = "", size = 360 } = {}) {
  const total = items.reduce((a, b) => a + b.value, 0) || 1;
  const R = 64;
  const C = 2 * Math.PI * R;
  let offset = 0;
  const segs = items
    .map((it) => {
      const frac = clamp(it.value / total, 0, 1);
      const len = Math.max(0, frac * C - 3);
      const el = `<circle cx="90" cy="90" r="${R}" fill="none" stroke="${it.color}" stroke-width="20"
        stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-offset}" stroke-linecap="round"
        transform="rotate(-90 90 90)"><title>${it.label}: ${fmt(it.value)}%</title></circle>`;
      offset += frac * C;
      return el;
    })
    .join("");
  return `<svg viewBox="0 0 180 180" width="${size}" height="${size}" role="img" aria-label="Composition chart">
    <circle cx="90" cy="90" r="${R}" fill="none" stroke="rgba(241,245,242,.07)" stroke-width="20"/>
    ${segs}
    <text x="90" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="22" font-weight="600" fill="#F1F5F2">${centerValue}</text>
    <text x="90" y="105" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" letter-spacing="1.5" fill="#9AADA8">${centerLabel}</text>
  </svg>`;
}

export function groupedBars(points, series, { height = 190, unit = "" } = {}) {
  const W = 380;
  const H = height;
  const padL = 34;
  const padR = 10;
  const padT = 12;
  const padB = 24;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const all = points.flatMap((p) => series.map((s) => Number(p[s.key]) || 0));
  const max = Math.max(...all, 0.001) * 1.15;
  const groupW = innerW / points.length;
  const barW = Math.min(11, (groupW * 0.62) / series.length);
  const grid = Array.from({ length: 4 }, (_, i) => {
    const y = padT + (innerH / 3) * i;
    const val = max - (max / 3) * i;
    return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(241,245,242,.08)" stroke-width="1"/>
      <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="7" fill="#7f928d">${fmt(val, val < 10 ? 1 : 0)}</text>`;
  }).join("");
  const bars = points
    .map((p, i) => {
      const cx = padL + groupW * i + groupW / 2;
      const sBars = series
        .map((s, si) => {
          const v = Number(p[s.key]) || 0;
          const h = Math.max(0, (v / max) * innerH);
          const x = cx - (series.length * barW) / 2 + si * barW;
          const y = padT + innerH - h;
          return `<rect x="${x}" y="${y}" width="${barW - 2}" height="${h}" rx="2.5" fill="${s.color}" opacity="${si === 0 ? 0.9 : 0.65}">
            <title>${s.label} ${p.label}: ${fmt(v, 2)}${unit}</title></rect>`;
        })
        .join("");
      return `${sBars}<text x="${cx}" y="${H - 8}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" fill="#9AADA8">${p.label}</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart">${grid}${bars}</svg>`;
}

export function lineChart(points, { height = 190, color = "#00C781", key = "value", unit = "", area = true, maxValue = null } = {}) {
  const W = 380;
  const H = height;
  const padL = 34;
  const padR = 12;
  const padT = 14;
  const padB = 24;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const values = points.map((p) => Number(p[key]) || 0);
  const max = (maxValue ?? Math.max(...values, 1)) * 1.12;
  const min = Math.min(0, ...values);
  const xFor = (i) => padL + (i / Math.max(1, points.length - 1)) * innerW;
  const yFor = (v) => padT + innerH - ((v - min) / (max - min || 1)) * innerH;
  const coords = values.map((v, i) => [xFor(i), yFor(v)]);
  const line = coords.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const areaPath = `${line} L${xFor(points.length - 1)} ${padT + innerH} L${xFor(0)} ${padT + innerH} Z`;
  const gid = nextGradId("ln");
  const grid = Array.from({ length: 4 }, (_, i) => {
    const y = padT + (innerH / 3) * i;
    const val = max - ((max - min) / 3) * i;
    return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(241,245,242,.08)"/>
      <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="7" fill="#7f928d">${fmt(val, max < 10 ? 1 : 0)}</text>`;
  }).join("");
  const labels = points
    .map((p, i) => `<text x="${xFor(i)}" y="${H - 8}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" fill="#9AADA8">${p.label}</text>`)
    .join("");
  const dots = coords
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#07131B" stroke="${color}" stroke-width="1.6"><title>${points[i].label}: ${fmt(values[i], 2)}${unit}</title></circle>`)
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </linearGradient></defs>
    ${grid}
    ${area ? `<path d="${areaPath}" fill="url(#${gid})"/>` : ""}
    <path d="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}${labels}
  </svg>`;
}

export function gauge(pct, { label = "", sub = "", color = "#00C781" } = {}) {
  const p = clamp(pct, 0, 100);
  const r = 70;
  const len = Math.PI * r;
  const dash = (p / 100) * len;
  const angle = Math.PI - (p / 100) * Math.PI;
  const cx = 100;
  const cy = 90;
  const mx = cx + Math.cos(angle) * (r - 8);
  const my = cy - Math.sin(angle) * (r - 8);
  const gid = nextGradId("gg");
  return `<svg viewBox="0 0 200 116" role="img" aria-label="${label} gauge">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#20C9D2"/></linearGradient></defs>
    <path d="M30 90 A70 70 0 0 1 170 90" fill="none" stroke="rgba(241,245,242,.09)" stroke-width="12" stroke-linecap="round"/>
    <path d="M30 90 A70 70 0 0 1 170 90" fill="none" stroke="url(#${gid})" stroke-width="12" stroke-linecap="round"
      stroke-dasharray="${dash} ${len}" />
    <circle cx="${mx}" cy="${my}" r="5" fill="#F1F5F2" stroke="${color}" stroke-width="2"/>
    <text x="100" y="80" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="22" font-weight="600" fill="#F1F5F2">${p.toFixed(1)}%</text>
    <text x="100" y="96" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" letter-spacing="1.4" fill="#9AADA8">${sub || label}</text>
  </svg>`;
}

export function hbars(items, { valueSuffix = "", max = null } = {}) {
  const W = 400;
  const rowH = 26;
  const H = items.length * rowH + 8;
  const labelW = 106;
  const valueW = 54;
  const barW = W - labelW - valueW - 8;
  const m = max ?? Math.max(...items.map((i) => i.value), 1);
  const rows = items
    .map((it, i) => {
      const y = i * rowH + 6;
      const w = Math.max(1.5, (it.value / m) * barW);
      return `<text x="0" y="${y + 11}" font-family="Inter, sans-serif" font-size="9" fill="#9AADA8">${it.label}</text>
        <rect x="${labelW}" y="${y + 2}" width="${barW}" height="8" rx="4" fill="rgba(241,245,242,.06)"/>
        <rect x="${labelW}" y="${y + 2}" width="${w}" height="8" rx="4" fill="${it.color || "#00C781"}"><title>${it.label}: ${fmt(it.value, 2)}${valueSuffix}</title></rect>
        <text x="${W}" y="${y + 11}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#F1F5F2">${fmt(it.value, it.value < 10 ? 2 : 0)}${valueSuffix}</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Horizontal bar chart">${rows}</svg>`;
}

export function flowDiagram(total, parts) {
  const W = 420;
  const H = 190;
  const left = { x: 8, y: 66, w: 108, h: 52 };
  const totalVal = parts.reduce((a, b) => a + b.value, 0) || 1;
  let y = 6;
  const rows = parts.map((p) => {
    const h = Math.max(22, (p.value / totalVal) * (H - 20)) ;
    const node = { x: 268, y, w: 144, h: Math.min(h, 54) };
    y += node.h + 8;
    return { ...p, node };
  });
  const paths = rows
    .map(
      (p) => `<path d="M${left.x + left.w} ${left.y + left.h / 2} C 190 ${left.y + left.h / 2}, 200 ${p.node.y + p.node.h / 2}, ${p.node.x} ${p.node.y + p.node.h / 2}"
        fill="none" stroke="${p.color}" stroke-width="2" opacity=".65"/>`
    )
    .join("");
  const boxes = rows
    .map(
      (p) => `<g>
        <rect x="${p.node.x}" y="${p.node.y}" width="${p.node.w}" height="${p.node.h}" rx="8" fill="rgba(16,35,43,.85)" stroke="${p.color}" stroke-opacity=".45"/>
        <text x="${p.node.x + 10}" y="${p.node.y + 16}" font-family="Inter, sans-serif" font-size="8.5" fill="#F1F5F2">${p.label}</text>
        <text x="${p.node.x + p.node.w - 10}" y="${p.node.y + p.node.h - 9}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="${p.color}">${fmt(p.value, 1)} t/day</text>
      </g>`
    )
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Material destination flow">
    <rect x="${left.x}" y="${left.y}" width="${left.w}" height="${left.h}" rx="9" fill="rgba(0,199,129,.1)" stroke="#00C781" stroke-opacity=".5"/>
    <text x="${left.x + 10}" y="${left.y + 18}" font-family="Inter, sans-serif" font-size="8.5" fill="#F1F5F2">Collected</text>
    <text x="${left.x + 10}" y="${left.y + 38}" font-family="JetBrains Mono, monospace" font-size="10" fill="#B8E986">${fmt(total)}</text>
    <text x="${left.x + 10}" y="${left.y + 48}" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#9AADA8">t/day, simulated</text>
    ${paths}${boxes}
  </svg>`;
}
