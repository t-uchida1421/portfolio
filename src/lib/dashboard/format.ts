const int = new Intl.NumberFormat("ja-JP", { maximumFractionDigits: 0 });

export const num = (v: number | null) => (v === null ? "—" : int.format(v));
export const yen = (v: number | null) => (v === null ? "—" : `${int.format(Math.round(v))}円`);
export const rate = (v: number | null, digits = 2) =>
  v === null ? "—" : `${(v * 100).toFixed(digits)}%`;

/** Signed percentage change, e.g. "+12.3%" / "−4.0%". */
export function pct(v: number | null): string {
  if (v === null || !Number.isFinite(v)) return "—";
  const s = (Math.abs(v) * 100).toFixed(1);
  return v > 0 ? `+${s}%` : v < 0 ? `−${s}%` : "±0.0%";
}

/** "2026-11-22" -> "11/22" */
export const shortDate = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;
/** "2026-11-22" -> "2026/11/22" */
export const longDate = (d: string) => d.replaceAll("-", "/");
