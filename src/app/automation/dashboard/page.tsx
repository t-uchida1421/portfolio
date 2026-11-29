import Link from "next/link";
import { ContactCta } from "@/components/ContactCta";
import { PageIntro } from "@/components/PageIntro";
import { pageMetadata } from "@/lib/seo";
import { DATA_DAYS } from "@/lib/dashboard/data";
import { pages } from "@/lib/site";
import { Dashboard } from "./Dashboard";

export const metadata = pageMetadata(pages.dashboard);

export default function DashboardPage() {
  return (
    <>
      <PageIntro
        page={pages.dashboard}
        parents={[pages.automation]}
        heading="広告レポート ダッシュボード"
        lead="期間とキャンペーンを切り替えると、KPI・前期間比・グラフ・表・所見コメントがすべて連動して変わります。ブラウザだけで動いており、サーバーへの送信はありません。"
      />
      <div className="mx-auto max-w-5xl px-5 pt-8">
        <p
          role="note"
          className="mb-6 rounded-lg border border-[#f2c94c] bg-[#fff8e1] px-4 py-3 text-sm leading-relaxed"
        >
          <strong>ダミーデータです。</strong>
          シード付き乱数で生成した架空の{DATA_DAYS}日分のデータで、実在する広告アカウント・企業・実績とは関係ありません。
        </p>
        <Dashboard />
        <div className="mt-10 rounded-xl bg-surface p-5 text-sm leading-relaxed">
          <h2 className="font-bold">実際のご依頼では</h2>
          <p className="mt-2 text-muted">
            Google広告やGA4のデータをGAS・APIで定期取得し、スプレッドシート、またはこのような専用画面に集計する形でお作りします。所見コメントのルールは、ご担当者が普段見ている観点に合わせて設計します。
          </p>
          <Link href={pages.automation.path} className="mt-3 inline-block font-bold text-accent hover:underline">
            ほかの自動化サンプルを見る →
          </Link>
        </div>
      </div>
      <ContactCta />
    </>
  );
}
