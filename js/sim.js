import { clamp } from "./utils.js";

export const STREAM_META = [
  { key: "organic", label: "Organic", color: "#B8E986" },
  { key: "plastic", label: "Plastic", color: "#20C9D2" },
  { key: "paper", label: "Paper", color: "#E9D5A8" },
  { key: "glassMetal", label: "Glass & metal", color: "#8FA3FF" },
  { key: "residual", label: "Residual", color: "#F16B66" },
];

export function composition(sim) {
  const organic = clamp(Number(sim.organic) || 0, 0, 100);
  const plastic = clamp(Number(sim.plastic) || 0, 0, 100);
  const paper = clamp(Number(sim.paper) || 0, 0, 100);
  const glassMetal = clamp(Number(sim.glassMetal) || 0, 0, 100);
  const sum = organic + plastic + paper + glassMetal;
  const residual = sum > 100 ? 0 : 100 - sum;
  const raw = { organic, plastic, paper, glassMetal, residual };
  const total = raw.organic + raw.plastic + raw.paper + raw.glassMetal + raw.residual || 1;
  const pct = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, (v / total) * 100]));
  return { pct, raw };
}

export function calculate(sim) {
  const vendors = Math.max(0, Number(sim.vendors) || 0);
  const perVendor = Math.max(0, Number(sim.wastePerVendor) || 0);
  const totalKg = vendors * perVendor;
  const sorting = clamp(Number(sim.sorting) || 0, 0, 100);
  const recovery = clamp(Number(sim.recovery) || 0, 0, 100);
  const capacityKg = Math.max(0, Number(sim.capacity) || 0);
  const blockMass = Math.max(0.1, Number(sim.blockMass) || 4.8);

  const { pct } = composition(sim);
  const mass = {};
  Object.entries(pct).forEach(([k, v]) => {
    mass[k] = (totalKg * v) / 100;
  });

  const sortedKg = totalKg * (sorting / 100);
  const recoverable = {};
  Object.entries(mass).forEach(([k, v]) => {
    recoverable[k] = v * (sorting / 100) * (recovery / 100);
  });
  const recoverableTotal = Object.values(recoverable).reduce((a, b) => a + b, 0);
  const processedKg = Math.min(recoverableTotal, capacityKg);
  const capacityFactor = recoverableTotal > 0 ? processedKg / recoverableTotal : 0;

  const processed = {};
  Object.entries(recoverable).forEach(([k, v]) => {
    processed[k] = v * capacityFactor;
  });

  const divertedKg = processedKg;
  const residualKg = Math.max(0, totalKg - divertedKg);
  const diversionPct = totalKg > 0 ? (divertedKg / totalKg) * 100 : 0;
  const recoveryPct = totalKg > 0 ? (divertedKg / totalKg) * 100 : 0;
  const eligibleKg = processed.plastic || 0;
  const blocks = eligibleKg / blockMass;
  const daily = {
    totalKg,
    sortedKg,
    recoverableTotal,
    processedKg,
    divertedKg,
    residualKg,
    blocks,
    eligibleKg,
    capacityKg,
    capacityFactor,
    sorting,
    recovery,
  };

  const month = {
    totalKg: totalKg * 30,
    divertedKg: divertedKg * 30,
    residualKg: residualKg * 30,
    eligibleKg: eligibleKg * 30,
    blocks: blocks * 30,
    processed: Object.fromEntries(Object.entries(processed).map(([k, v]) => [k, v * 30])),
  };

  return {
    vendors,
    perVendor,
    mass,
    pct,
    processed,
    daily,
    month,
    blockMass,
    diversionPct,
    recoveryPct,
  };
}

export function seriesDaily(sim, days = 7) {
  const base = calculate(sim).daily;
  const sorting = base.sorting / 100;
  return Array.from({ length: days }, (_, i) => {
    const wave = Math.sin((i + 1) * 1.15) * 0.08 + Math.cos(i * 0.7) * 0.05;
    const ramp = 1 + (i - (days - 1) / 2) * ((sorting - 0.5) * 0.02);
    return {
      label: `D${i + 1}`,
      total: Math.max(0, (base.totalKg / 1000) * (1 + wave)),
      diverted: Math.max(0, (base.divertedKg / 1000) * (1 + wave) * ramp),
      efficiency: Math.max(0, Math.min(100, base.sorting + Math.sin(i * 1.3) * 6)),
    };
  });
}

export function formatTons(kg, digits = 2) {
  const t = kg / 1000;
  return `${t.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })} t`;
}

export function defaultReport(sim) {
  const r = calculate(sim);
  const lines = [
    "PAVELAB — SIMULATION SUMMARY",
    "==============================",
    "Hypothetical demonstration data. Not measured real-market data.",
    "",
    `Generated: ${new Date().toLocaleString("en-GB")}`,
    "",
    `Vendors: ${r.vendors}`,
    `Waste per vendor: ${r.perVendor} kg/day`,
    `Daily waste generation: ${formatTons(r.daily.totalKg)}`,
    `Sorting efficiency: ${r.daily.sorting.toFixed(0)}%`,
    `Material recovery rate: ${r.daily.recovery.toFixed(0)}%`,
    `Processing capacity: ${formatTons(r.daily.capacityKg)}/day`,
    `Hypothetical material requirement per block: ${r.blockMass} kg`,
    "",
    `Daily diverted material: ${formatTons(r.daily.divertedKg)}`,
    `Daily residual to disposal: ${formatTons(r.daily.residualKg)}`,
    `Waste diversion: ${r.diversionPct.toFixed(1)}%`,
    `Eligible plastic processed: ${formatTons(r.daily.eligibleKg)}`,
    `Estimated paving-block output: ${Math.round(r.daily.blocks)} blocks/day`,
    "",
    "30-DAY PROJECTION (hypothetical)",
    `Waste generated: ${formatTons(r.month.totalKg)}`,
    `Diversion: ${formatTons(r.month.divertedKg)}`,
    `Estimated paving-block output: ${Math.round(r.month.blocks)} blocks`,
    "",
    "Assumptions & limitations",
    "- Collection is assumed to capture all generated waste.",
    "- Recovery efficiency is applied uniformly to each material stream.",
    "- Block output is a hypothetical calculation using a user-defined mass per unit.",
    "- This is not a production specification, certification or environmental claim.",
  ];
  return lines.join("\n");
}
