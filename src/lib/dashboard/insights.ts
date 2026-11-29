// Rule-based findings. Each rule reads the same numbers the KPI cards and the
// table show, so a sentence can always be checked against the screen.
import { change, type CampaignStat, type Totals } from "./data";
import { pct, yen } from "./format";

export type Insight = { tone: "good" | "bad" | "neutral"; text: string };

/** Below this many conversions a CPA swing is mostly noise. */
const MIN_CV = 5;
const FLAT = 0.05;

export function generateInsights(cur: Totals, prev: Totals, stats: CampaignStat[]): Insight[] {
  const out: Insight[] = [];

  // 1. Overall CPA and conversions.
  const cpaChg = change(cur.cpa, prev.cpa);
  const cvChg = change(cur.conversions, prev.conversions);
  if (cur.cpa === null) {
    out.push({ tone: "bad", text: `この期間はCVが0件で、費用${yen(cur.cost)}がCVにつながっていません。` });
  } else if (cpaChg === null) {
    out.push({ tone: "neutral", text: `CPAは${yen(cur.cpa)}です。前期間はCVがなく比較できません。` });
  } else if (Math.abs(cpaChg) < FLAT) {
    out.push({
      tone: "neutral",
      text: `CPAは${yen(cur.cpa)}で前期間とほぼ横ばい（${pct(cpaChg)}）、CVは${cur.conversions}件（${pct(cvChg)}）です。`,
    });
  } else {
    out.push({
      tone: cpaChg < 0 ? "good" : "bad",
      text: `CPAは${yen(cur.cpa)}で前期間比${pct(cpaChg)}と${cpaChg < 0 ? "改善" : "悪化"}、CVは${cur.conversions}件（${pct(cvChg)}）です。`,
    });
  }

  if (cur.conversions > 0 && cur.conversions < MIN_CV * 2) {
    out.push({
      tone: "neutral",
      text: `CVが${cur.conversions}件と少ないため、CPAの増減は偶然のぶれを含みます。期間を広げて傾向を確認してください。`,
    });
  }

  const reliable = stats.filter((s) => s.current.conversions >= MIN_CV && s.previous.conversions >= MIN_CV);

  // 2. The campaign whose CPA worsened most, and whether CPC or CVR drove it.
  //    CPA = CPC / CVR, so the two changes explain the CPA change.
  const worst = reliable
    .map((s) => ({ s, chg: change(s.current.cpa, s.previous.cpa) ?? 0 }))
    .filter((x) => x.chg >= 0.1)
    .sort((a, b) => b.chg - a.chg)[0];
  if (worst) {
    const cpcChg = change(worst.s.current.cpc, worst.s.previous.cpc) ?? 0;
    const cvrChg = change(worst.s.current.cvr, worst.s.previous.cvr) ?? 0;
    const cause =
      cpcChg > 0 && cpcChg >= -cvrChg
        ? `主因はクリック単価の上昇（${pct(cpcChg)}）です。入札や競合状況、キーワードの見直し候補です`
        : `主因はCVRの低下（${pct(cvrChg)}）です。広告文・遷移先ページ・配信対象の見直し候補です`;
    out.push({
      tone: "bad",
      // With one campaign selected, sentence 1 already states the CPA change.
      text:
        stats.length === 1
          ? `CPA悪化の${cause}。`
          : `「${worst.s.campaign.name}」のCPAが前期間比${pct(worst.chg)}。${cause}。`,
    });
  }

  if (stats.length > 1 && cur.conversions > 0 && cur.cost > 0) {
    // 3. The most efficient campaign and its share of conversions.
    const best = stats
      .filter((s) => s.current.conversions >= MIN_CV && s.current.cpa !== null)
      .sort((a, b) => (a.current.cpa ?? 0) - (b.current.cpa ?? 0))[0];
    if (best) {
      out.push({
        tone: "good",
        text: `CPAが最も低いのは「${best.campaign.name}」（${yen(best.current.cpa)}）で、CV全体の${share(best.current.conversions, cur.conversions)}を占めます。`,
      });
    }

    // 4. Spend that is out of proportion to the conversions it brings.
    const skew = stats
      .map((s) => ({
        s,
        costShare: s.current.cost / cur.cost,
        cvShare: s.current.conversions / cur.conversions,
      }))
      .filter((x) => x.costShare - x.cvShare >= 0.15)
      .sort((a, b) => b.costShare - b.cvShare - (a.costShare - a.cvShare))[0];
    if (skew) {
      out.push({
        tone: "bad",
        text: `「${skew.s.campaign.name}」は費用の${share(skew.s.current.cost, cur.cost)}を使う一方、CVは${share(skew.s.current.conversions, cur.conversions)}です。目的（認知か獲得か）に照らして予算配分を確認してください。`,
      });
    }
  }

  // 5. Clicks falling off relative to impressions.
  for (const s of stats) {
    const ctrChg = change(s.current.ctr, s.previous.ctr);
    if (ctrChg !== null && ctrChg <= -0.15) {
      out.push({
        tone: "bad",
        text: `「${s.campaign.name}」のクリック率が前期間比${pct(ctrChg)}。広告文やクリエイティブの見直し候補です。`,
      });
      break;
    }
  }

  return out.slice(0, 5);
}

function share(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—";
}
