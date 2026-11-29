/* eslint-disable @next/next/no-img-element -- static export, images are unoptimized anyway */
import { readFileSync } from "node:fs";
import path from "node:path";
import { CAMPAIGNS, DATA_END, addDays, byCampaign, daily, generateRows, inPeriod, periods, totals } from "@/lib/dashboard/data";
import { generateInsights } from "@/lib/dashboard/insights";
import { InsightTicker } from "@/components/InsightTicker";
import { site } from "@/lib/site";

const DAYS = 60;
const W = 400;
const H = 300;

/** Daily spend of the dummy ad data as an SVG path (line + area). */
function chartPaths() {
  const rows = generateRows();
  const period = { start: addDays(DATA_END, -(DAYS - 1)), end: DATA_END };
  const values = daily(rows, period).map((p) => p.cost);
  const max = Math.max(...values) * 1.15;
  const min = Math.min(...values) * 0.7;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * W, H - ((v - min) / (max - min)) * H * 0.62 - H * 0.12]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  return { line, area: `${line}L${W},${H}L0,${H}Z` };
}

function sheetRows() {
  const rows = generateRows();
  const period = { start: addDays(DATA_END, -6), end: DATA_END };
  return CAMPAIGNS.map((c) => {
    const t = totals(rows.filter((r) => r.campaignId === c.id && inPeriod(r, period)));
    return { name: c.name.split("｜")[1] ?? c.name, cost: t.cost, cv: t.conversions };
  });
}

const fmt = new Intl.NumberFormat("ja-JP");

/** The same rule-based findings the dashboard sample shows, for 7/30/90 days. */
function insights(): string[] {
  const rows = generateRows();
  const ids = CAMPAIGNS.map((c) => c.id);
  const out: string[] = [];
  for (const days of [30, 7, 90]) {
    const { current, previous } = periods(days);
    const cur = totals(rows.filter((r) => inPeriod(r, current)));
    const prev = totals(rows.filter((r) => inPeriod(r, previous)));
    for (const i of generateInsights(cur, prev, byCampaign(rows, ids, current, previous))) {
      if (i.tone !== "good" && !out.includes(i.text)) out.push(`直近${days}日：${i.text}`);
    }
  }
  return out.slice(0, 4);
}

const STEPS = [
  { word: "作る", caption: "サイトを公開" },
  { word: "測る", caption: "数字を集計・可視化" },
  { word: "直す", caption: "ページ・導線を改善" },
];

/**
 * The large hero visual. With no photo configured it is assembled from this
 * site's own samples: the dummy ad data (chart, sheet) and the real GAS code.
 * Decorative: the same content is reachable as text elsewhere.
 */
export function HeroVisual() {
  if (site.heroMedia) {
    return (
      <img
        src={site.heroMedia.src}
        alt={site.heroMedia.alt}
        className="anim-zoom absolute inset-0 size-full object-cover"
      />
    );
  }

  const code = readFileSync(path.join(process.cwd(), "samples/gas/WeeklyReport.gs"), "utf8")
    .split("\n")
    .filter((l) => l.trim() && !l.trim().startsWith("*") && !l.trim().startsWith("/**"))
    .slice(0, 70)
    .join("\n");
  const { line, area } = chartPaths();

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-ink text-white select-none">
      {/* Code ticker: the actual GAS sample, scrolling. Duplicated for a seamless loop. */}
      <div className="anim-ticker absolute inset-x-0 top-0 px-5 pt-5 font-mono text-[10px] leading-[1.7] whitespace-pre text-white/22 md:text-[11px]">
        {code}
        {"\n"}
        {code}
      </div>

      {/* Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgb(255 255 255 / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.06) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Spend chart, drawn on a loop */}
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/4 w-full">
        <defs>
          <linearGradient id="hero-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2f3fe0" stopOpacity="0.55" />
            <stop offset="1" stopColor="#2f3fe0" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#hero-area)" className="anim-area" />
        <path
          d={line}
          fill="none"
          stroke="#9aa4ff"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          className="anim-draw"
        />
      </svg>

      {site.heroOverlay === "insight" && <InsightTicker items={insights()} />}

      {/* 作る → 測る → 直す, lit in turn on the chart's 9-second loop. */}
      {site.heroOverlay === "steps" && (
        <ol className="hero-card absolute top-12 flex flex-col gap-1.5 md:top-16 md:gap-2">
          {STEPS.map((s, i) => (
            <li key={s.word} className="flex flex-col items-start gap-1.5">
              <span
                className="anim-step flex items-baseline gap-3 border border-white/22 bg-ink/60 px-3 py-1.5 text-white md:px-4 md:py-2"
                style={{ animationDelay: i === 0 ? "0s" : `-${9 - i * 3}s` }}
              >
                <span className="font-display text-xl font-black md:text-2xl">{s.word}</span>
                <span className="text-[11px] md:text-xs">{s.caption}</span>
              </span>
              {i < STEPS.length - 1 && <span className="pl-4 text-xs text-white/40">↓</span>}
            </li>
          ))}
        </ol>
      )}

      {site.heroOverlay === "sheet" && (
        <div className="hero-card absolute top-12 border border-white/20 bg-ink/80 font-mono text-[10px] backdrop-blur-sm md:top-16 md:text-[11px]">
          <div className="grid grid-cols-[1fr_auto_auto] border-b border-white/20 text-white/60">
            <span className="px-2 py-1">キャンペーン</span>
            <span className="px-2 py-1 text-right">費用</span>
            <span className="px-2 py-1 text-right">CV</span>
          </div>
          {sheetRows().map((r, i) => (
            <div key={r.name} className="grid grid-cols-[1fr_auto_auto] border-b border-white/10 last:border-0">
              <span className="truncate px-2 py-1">{r.name}</span>
              <span className={`px-2 py-1 text-right tabular-nums ${i === 1 ? "anim-blink" : ""}`}>{fmt.format(r.cost)}</span>
              <span className="px-2 py-1 text-right tabular-nums">{r.cv}</span>
            </div>
          ))}
        </div>
      )}

      <p className="absolute top-4 left-4 bg-white/10 px-2 py-0.5 font-mono text-[10px] tracking-wider text-white/70 md:top-6 md:left-6">
        DUMMY DATA · 広告レポート / MCP
      </p>
    </div>
  );
}
