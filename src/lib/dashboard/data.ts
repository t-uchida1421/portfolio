// Dummy ad-report data for the dashboard sample. Everything here is generated
// from a fixed seed: no real account, campaign or measured figure is involved.
// The end date is fixed (not "today") so the prerendered HTML and the browser
// produce identical numbers.

export type Campaign = {
  id: string;
  name: string;
  /** Daily impressions on a weekday at the start of the period. */
  impressions: number;
  ctr: number;
  cpc: number;
  cvr: number;
  /** Multipliers applied over the period: [from, to] ramps linearly. */
  cpcDrift?: [number, number];
  cvrDrift?: [number, number];
  impressionDrift?: [number, number];
  weekendFactor: number;
};

export const CAMPAIGNS: Campaign[] = [
  {
    id: "search-brand",
    name: "検索｜指名キーワード",
    impressions: 1200,
    ctr: 0.14,
    cpc: 55,
    cvr: 0.085,
    weekendFactor: 0.85,
  },
  {
    id: "search-generic",
    name: "検索｜一般キーワード",
    impressions: 5200,
    ctr: 0.048,
    cpc: 160,
    cvr: 0.028,
    // Competition rises toward the end: CPC up, conversion rate roughly flat.
    cpcDrift: [0.9, 1.3],
    impressionDrift: [0.9, 1.15],
    weekendFactor: 0.75,
  },
  {
    id: "display-retargeting",
    name: "ディスプレイ｜リターゲティング",
    impressions: 42000,
    ctr: 0.0075,
    cpc: 48,
    cvr: 0.016,
    // Audience fatigue: conversion rate slowly declines.
    cvrDrift: [1.15, 0.7],
    weekendFactor: 1.05,
  },
  {
    id: "video-awareness",
    name: "動画｜認知拡大",
    impressions: 65000,
    ctr: 0.0035,
    cpc: 24,
    cvr: 0.0025,
    impressionDrift: [0.7, 1.2],
    weekendFactor: 1.15,
  },
];

export const DATA_DAYS = 180;
/** Last day of the dummy data (UTC date). */
export const DATA_END = "2026-11-22";

export type Row = {
  date: string; // YYYY-MM-DD
  campaignId: string;
  impressions: number;
  clicks: number;
  cost: number;
  conversions: number;
};

/** mulberry32: small, fast, deterministic PRNG. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Poisson sample (Knuth); fine for the small means used here. */
function poisson(rand: () => number, mean: number): number {
  if (mean <= 0) return 0;
  if (mean > 50) return Math.max(0, Math.round(mean + Math.sqrt(mean) * gaussian(rand)));
  const limit = Math.exp(-mean);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rand();
  } while (p > limit);
  return k - 1;
}

function gaussian(rand: () => number): number {
  const u = 1 - rand();
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const DAY_MS = 86_400_000;

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

function ramp(drift: [number, number] | undefined, t: number): number {
  return drift ? drift[0] + (drift[1] - drift[0]) * t : 1;
}

export function generateRows(seed = 20261122): Row[] {
  const rand = mulberry32(seed);
  const noise = (spread: number) => 1 + (rand() * 2 - 1) * spread;
  const start = addDays(DATA_END, -(DATA_DAYS - 1));
  const rows: Row[] = [];
  for (let d = 0; d < DATA_DAYS; d++) {
    const date = addDays(start, d);
    const dow = new Date(`${date}T00:00:00Z`).getUTCDay();
    const weekend = dow === 0 || dow === 6;
    const t = d / (DATA_DAYS - 1);
    for (const c of CAMPAIGNS) {
      const impressions = Math.round(
        c.impressions * ramp(c.impressionDrift, t) * (weekend ? c.weekendFactor : 1) * noise(0.12),
      );
      const clicks = Math.round(impressions * c.ctr * noise(0.15));
      const cost = Math.round(clicks * c.cpc * ramp(c.cpcDrift, t) * noise(0.1));
      const conversions = poisson(rand, clicks * c.cvr * ramp(c.cvrDrift, t));
      rows.push({ date, campaignId: c.id, impressions, clicks, cost, conversions });
    }
  }
  return rows;
}

export type Totals = {
  impressions: number;
  clicks: number;
  cost: number;
  conversions: number;
  ctr: number | null;
  cpc: number | null;
  cvr: number | null;
  cpa: number | null;
};

const ratio = (a: number, b: number) => (b > 0 ? a / b : null);

export function totals(rows: Row[]): Totals {
  let impressions = 0;
  let clicks = 0;
  let cost = 0;
  let conversions = 0;
  for (const r of rows) {
    impressions += r.impressions;
    clicks += r.clicks;
    cost += r.cost;
    conversions += r.conversions;
  }
  return {
    impressions,
    clicks,
    cost,
    conversions,
    ctr: ratio(clicks, impressions),
    cpc: ratio(cost, clicks),
    cvr: ratio(conversions, clicks),
    cpa: ratio(cost, conversions),
  };
}

export type Period = { start: string; end: string };

/** The last `days` days of the data and the `days` days before them. */
export function periods(days: number): { current: Period; previous: Period } {
  const curStart = addDays(DATA_END, -(days - 1));
  return {
    current: { start: curStart, end: DATA_END },
    previous: { start: addDays(curStart, -days), end: addDays(curStart, -1) },
  };
}

export const inPeriod = (r: Row, p: Period) => r.date >= p.start && r.date <= p.end;

/** Relative change; null when there is no base to compare against. */
export function change(cur: number | null, prev: number | null): number | null {
  if (cur === null || prev === null || prev === 0) return null;
  return cur / prev - 1;
}

export type DailyPoint = { date: string } & Totals;

export function daily(rows: Row[], p: Period): DailyPoint[] {
  const byDate = new Map<string, Row[]>();
  for (let d = p.start; d <= p.end; d = addDays(d, 1)) byDate.set(d, []);
  for (const r of rows) byDate.get(r.date)?.push(r);
  return [...byDate].map(([date, rs]) => ({ date, ...totals(rs) }));
}

export type CampaignStat = { campaign: Campaign; current: Totals; previous: Totals };

export function byCampaign(rows: Row[], ids: string[], cur: Period, prev: Period): CampaignStat[] {
  return CAMPAIGNS.filter((c) => ids.includes(c.id)).map((campaign) => {
    const rs = rows.filter((r) => r.campaignId === campaign.id);
    return {
      campaign,
      current: totals(rs.filter((r) => inPeriod(r, cur))),
      previous: totals(rs.filter((r) => inPeriod(r, prev))),
    };
  });
}

export function toCsv(rows: Row[]): string {
  const name = new Map(CAMPAIGNS.map((c) => [c.id, c.name]));
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    ["日付", "キャンペーン", "表示回数", "クリック", "費用", "CV"],
    ...rows.map((r) => [r.date, name.get(r.campaignId) ?? r.campaignId, r.impressions, r.clicks, r.cost, r.conversions]),
  ];
  // BOM so Excel opens the UTF-8 file without mojibake.
  return "﻿" + lines.map((l) => l.map(esc).join(",")).join("\r\n") + "\r\n";
}
