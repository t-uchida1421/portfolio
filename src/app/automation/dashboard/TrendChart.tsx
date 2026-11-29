"use client";

import { useEffect, useRef, useState } from "react";
import type { DailyPoint } from "@/lib/dashboard/data";
import { longDate, num, shortDate, yen } from "@/lib/dashboard/format";

export type Metric = "cost" | "clicks" | "conversions" | "cpa";

export const METRICS: { key: Metric; label: string; format: (v: number | null) => string }[] = [
  { key: "cost", label: "費用", format: yen },
  { key: "clicks", label: "クリック", format: num },
  { key: "conversions", label: "CV", format: (v) => (v === null ? "—" : `${num(v)}件`) },
  { key: "cpa", label: "CPA", format: yen },
];

const H = 240;
const M = { top: 12, right: 16, bottom: 28, left: 56 };
const compact = new Intl.NumberFormat("ja-JP", { notation: "compact", maximumFractionDigits: 1 });
const tick = (v: number) => (v >= 10_000 ? compact.format(v) : num(v));

/** 0-based "nice" ticks: 1, 2, 2.5 or 5 times a power of ten. */
function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
}

export function TrendChart({ points, metric }: { points: DailyPoint[]; metric: Metric }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const def = METRICS.find((m) => m.key === metric)!;
  const values = points.map((p) => p[metric]);
  const ticks = niceTicks(Math.max(0, ...values.map((v) => v ?? 0)));
  const top = ticks[ticks.length - 1];
  const innerW = width - M.left - M.right;
  const innerH = H - M.top - M.bottom;
  const n = points.length;
  const x = (i: number) => M.left + (n === 1 ? innerW / 2 : (i * innerW) / (n - 1));
  const y = (v: number) => M.top + innerH - (v / top) * innerH;

  // Line segments break at days with no value (CPA on a day with 0 CV).
  const segments: string[] = [];
  let seg = "";
  values.forEach((v, i) => {
    if (v === null) {
      if (seg) segments.push(seg);
      seg = "";
      return;
    }
    seg += `${seg ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
  });
  if (seg) segments.push(seg);
  const area =
    metric !== "cpa" && values.every((v) => v !== null)
      ? `${segments[0]}L${x(n - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z`
      : null;

  const labelEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(innerW / 56))));
  const xLabels = points.map((p, i) => ({ i, d: p.date })).filter(({ i }) => (n - 1 - i) % labelEvery === 0);

  function pick(clientX: number, svg: SVGSVGElement) {
    const left = svg.getBoundingClientRect().left;
    const i = Math.round(((clientX - left - M.left) / innerW) * (n - 1));
    setActive(Math.min(n - 1, Math.max(0, i)));
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setActive((a) => {
      const cur = a ?? n - 1;
      return Math.min(n - 1, Math.max(0, cur + (e.key === "ArrowRight" ? 1 : -1)));
    });
  }

  const ap = active === null ? null : points[active];
  const tipLeft = active === null ? 0 : Math.min(Math.max(x(active), 90), width - 90);

  return (
    <div ref={boxRef} className="relative">
      <svg
        width={width}
        height={H}
        role="img"
        aria-label={`日別の${def.label}の推移。←→キーで日付を移動できます。数値は下の「日別の数値」の表にもあります。`}
        tabIndex={0}
        className="block touch-pan-y select-none"
        onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
        onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((a) => a ?? n - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={onKey}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? "var(--color-axis)" : "var(--color-grid)"} />
            <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[11px] tabular-nums">
              {tick(t)}
            </text>
          </g>
        ))}
        {xLabels.map(({ i, d }) => (
          <text key={d} x={x(i)} y={H - 8} textAnchor="middle" className="fill-muted text-[11px] tabular-nums">
            {shortDate(d)}
          </text>
        ))}
        {area && <path d={area} fill="var(--color-series-1)" opacity={0.1} />}
        {segments.map((d) => (
          <path key={d} d={d} fill="none" stroke="var(--color-series-1)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        ))}
        {ap && active !== null && (
          <g pointerEvents="none">
            <line x1={x(active)} x2={x(active)} y1={M.top} y2={M.top + innerH} stroke="var(--color-axis)" />
            {ap[metric] !== null && (
              <circle cx={x(active)} cy={y(ap[metric]!)} r={4.5} fill="var(--color-series-1)" stroke="var(--color-bg)" strokeWidth={2} />
            )}
          </g>
        )}
      </svg>
      {ap && (
        <div
          className="pointer-events-none absolute top-0 z-10 w-44 -translate-x-1/2 rounded-lg border border-line bg-bg p-3 text-xs shadow-md"
          style={{ left: tipLeft }}
          aria-live="polite"
        >
          <p className="text-muted">{longDate(ap.date)}</p>
          <p className="mt-0.5 text-base font-bold">
            {ap[metric] === null ? <span className="text-sm">CV 0件のため算出なし</span> : def.format(ap[metric])}
          </p>
          <dl className="mt-2 space-y-0.5">
            {METRICS.filter((m) => m.key !== metric).map((m) => (
              <div key={m.key} className="flex justify-between gap-2">
                <dt className="text-muted">{m.label}</dt>
                <dd className="tabular-nums">{m.format(ap[m.key])}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
