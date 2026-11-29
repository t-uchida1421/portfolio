"use client";

import { useMemo, useState } from "react";
import {
  CAMPAIGNS,
  byCampaign,
  change,
  daily,
  generateRows,
  inPeriod,
  periods,
  toCsv,
  totals,
  type Totals,
} from "@/lib/dashboard/data";
import { longDate, num, pct, rate, yen } from "@/lib/dashboard/format";
import { generateInsights } from "@/lib/dashboard/insights";
import { METRICS, TrendChart, type Metric } from "./TrendChart";

const RANGES = [7, 30, 90] as const;
type Range = (typeof RANGES)[number];

/** Which direction counts as an improvement for each KPI. */
const KPIS: { key: keyof Totals; label: string; format: (v: number | null) => string; better: "up" | "down" | null }[] = [
  { key: "cost", label: "費用", format: yen, better: null },
  { key: "clicks", label: "クリック", format: num, better: "up" },
  { key: "conversions", label: "CV", format: (v) => `${num(v)}件`, better: "up" },
  { key: "cpa", label: "CPA", format: yen, better: "down" },
];

// Generated once per page load; identical on the server and in the browser.
const ROWS = generateRows();

export function Dashboard() {
  const [range, setRange] = useState<Range>(30);
  const [campaignId, setCampaignId] = useState<string>("all");
  const [metric, setMetric] = useState<Metric>("cost");

  const view = useMemo(() => {
    const ids = campaignId === "all" ? CAMPAIGNS.map((c) => c.id) : [campaignId];
    const { current, previous } = periods(range);
    const rows = ROWS.filter((r) => ids.includes(r.campaignId));
    const cur = totals(rows.filter((r) => inPeriod(r, current)));
    const prev = totals(rows.filter((r) => inPeriod(r, previous)));
    const stats = byCampaign(ROWS, ids, current, previous);
    return {
      current,
      previous,
      cur,
      prev,
      stats,
      points: daily(rows, current),
      insights: generateInsights(cur, prev, stats),
      csvRows: rows.filter((r) => inPeriod(r, current)),
    };
  }, [range, campaignId]);

  function downloadCsv() {
    const blob = new Blob([toCsv(view.csvRows)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ad-report-dummy_${view.current.start}_${view.current.end}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const metricDef = METRICS.find((m) => m.key === metric)!;

  return (
    <div>
      {/* Filters: one row, above everything they scope. */}
      <div className="flex flex-wrap items-end gap-3">
        <fieldset>
          <legend className="text-xs font-bold text-muted">期間</legend>
          <div className="mt-1 inline-flex rounded-lg border border-line p-0.5">
            {RANGES.map((r) => (
              <label
                key={r}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                  range === r ? "bg-ink font-bold text-bg" : "hover:bg-surface"
                }`}
              >
                <input
                  type="radio"
                  name="range"
                  value={r}
                  checked={range === r}
                  onChange={() => setRange(r)}
                  className="sr-only"
                />
                {r}日
              </label>
            ))}
          </div>
        </fieldset>
        <label className="text-xs font-bold text-muted">
          キャンペーン
          <select
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
            className="mt-1 block rounded-lg border border-line bg-bg px-3 py-2 text-sm font-normal text-ink"
          >
            <option value="all">すべて</option>
            {CAMPAIGNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={downloadCsv}
          className="rounded-lg border border-line px-3 py-2 text-sm font-bold hover:border-accent hover:text-accent"
        >
          CSVをダウンロード
        </button>
      </div>
      <p className="mt-3 text-xs text-muted">
        {longDate(view.current.start)}〜{longDate(view.current.end)}（前期間：{longDate(view.previous.start)}〜
        {longDate(view.previous.end)}）
      </p>

      {/* KPI tiles */}
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {KPIS.map((k) => {
          const c = change(view.cur[k.key], view.prev[k.key]);
          const good = c === null || k.better === null || Math.abs(c) < 0.005 ? null : (c > 0) === (k.better === "up");
          return (
            <li key={k.key} className="border border-ink p-4">
              <p className="text-xs text-muted">{k.label}</p>
              <p className="mt-1 text-lg font-bold whitespace-nowrap md:text-2xl">{k.format(view.cur[k.key])}</p>
              <p
                className={`mt-1 text-xs font-bold ${good === null ? "text-muted" : good ? "text-good" : "text-bad"}`}
              >
                <span aria-hidden>{c === null ? "" : c > 0 ? "▲ " : c < 0 ? "▼ " : ""}</span>
                前期間比 {pct(c)}
                {good !== null && <span className="sr-only">（{good ? "改善" : "悪化"}）</span>}
              </p>
            </li>
          );
        })}
      </ul>

      {/* Generated findings */}
      <section className="mt-6 rounded-xl bg-surface p-5" aria-labelledby="insights">
        <h2 id="insights" className="font-bold">
          所見（自動生成）
        </h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed">
          {view.insights.map((i) => (
            <li key={i.text} className="flex gap-2">
              <span
                aria-hidden
                className={`mt-2 size-2 shrink-0 rounded-full ${
                  i.tone === "good" ? "bg-good" : i.tone === "bad" ? "bg-bad" : "bg-muted"
                }`}
              />
              <span>
                <span className="sr-only">{i.tone === "good" ? "良い傾向：" : i.tone === "bad" ? "要確認：" : ""}</span>
                {i.text}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">
          前期間比・費用とCVの構成比・CPAの要因分解（CPC÷CVR）などのルールから文章を組み立てています。
        </p>
      </section>

      {/* Daily trend */}
      <section className="mt-6 rounded-xl border border-line p-4 md:p-5" aria-labelledby="trend">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="trend" className="font-bold">
            日別の{metricDef.label}
          </h2>
          <div role="group" aria-label="グラフの指標" className="inline-flex rounded-lg border border-line p-0.5">
            {METRICS.map((m) => (
              <button
                key={m.key}
                type="button"
                aria-pressed={metric === m.key}
                onClick={() => setMetric(m.key)}
                className={`rounded-md px-2.5 py-1 text-xs ${metric === m.key ? "bg-ink font-bold text-bg" : "hover:bg-surface"}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 overflow-hidden">
          <TrendChart points={view.points} metric={metric} />
        </div>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-accent">日別の数値を表で見る</summary>
          <div className="mt-2 max-h-80 overflow-auto">
            <table className="w-full text-right text-xs whitespace-nowrap tabular-nums">
              <thead className="sticky top-0 bg-bg">
                <tr className="border-b border-line">
                  <th className="py-1.5 text-left font-bold">日付</th>
                  {METRICS.map((m) => (
                    <th key={m.key} className="py-1.5 pl-3 font-bold">
                      {m.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {view.points.map((p) => (
                  <tr key={p.date} className="border-b border-line">
                    <td className="py-1.5 text-left">{longDate(p.date)}</td>
                    {METRICS.map((m) => (
                      <td key={m.key} className="py-1.5 pl-3">
                        {m.format(p[m.key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      {/* Per-campaign table */}
      <section className="mt-6" aria-labelledby="campaigns">
        <h2 id="campaigns" className="font-bold">
          キャンペーン別
        </h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-right text-sm whitespace-nowrap tabular-nums">
            <thead className="bg-surface text-xs">
              <tr>
                <th className="px-3 py-2 text-left font-bold">キャンペーン</th>
                <th className="px-3 py-2 font-bold">費用</th>
                <th className="px-3 py-2 font-bold">表示回数</th>
                <th className="px-3 py-2 font-bold">クリック</th>
                <th className="px-3 py-2 font-bold">CTR</th>
                <th className="px-3 py-2 font-bold">CPC</th>
                <th className="px-3 py-2 font-bold">CV</th>
                <th className="px-3 py-2 font-bold">CVR</th>
                <th className="px-3 py-2 font-bold">CPA</th>
                <th className="px-3 py-2 font-bold">CPA前期間比</th>
              </tr>
            </thead>
            <tbody>
              {view.stats.map(({ campaign, current: c, previous: p }) => {
                const d = change(c.cpa, p.cpa);
                return (
                  <tr key={campaign.id} className="border-t border-line">
                    <th scope="row" className="px-3 py-2 text-left font-normal whitespace-nowrap">
                      {campaign.name}
                    </th>
                    <td className="px-3 py-2">{yen(c.cost)}</td>
                    <td className="px-3 py-2">{num(c.impressions)}</td>
                    <td className="px-3 py-2">{num(c.clicks)}</td>
                    <td className="px-3 py-2">{rate(c.ctr)}</td>
                    <td className="px-3 py-2">{yen(c.cpc)}</td>
                    <td className="px-3 py-2">{num(c.conversions)}</td>
                    <td className="px-3 py-2">{rate(c.cvr)}</td>
                    <td className="px-3 py-2">{yen(c.cpa)}</td>
                    <td className={`px-3 py-2 ${d === null ? "text-muted" : d < 0 ? "text-good" : "text-bad"}`}>
                      {pct(d)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {view.stats.length > 1 && (
              <tfoot className="border-t-2 border-line font-bold">
                <tr>
                  <th scope="row" className="px-3 py-2 text-left">
                    合計
                  </th>
                  <td className="px-3 py-2">{yen(view.cur.cost)}</td>
                  <td className="px-3 py-2">{num(view.cur.impressions)}</td>
                  <td className="px-3 py-2">{num(view.cur.clicks)}</td>
                  <td className="px-3 py-2">{rate(view.cur.ctr)}</td>
                  <td className="px-3 py-2">{yen(view.cur.cpc)}</td>
                  <td className="px-3 py-2">{num(view.cur.conversions)}</td>
                  <td className="px-3 py-2">{rate(view.cur.cvr)}</td>
                  <td className="px-3 py-2">{yen(view.cur.cpa)}</td>
                  <td className="px-3 py-2">{pct(change(view.cur.cpa, view.prev.cpa))}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>
    </div>
  );
}
