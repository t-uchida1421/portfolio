import { readFileSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { ContactCta } from "@/components/ContactCta";
import { CopyButton } from "@/components/CopyButton";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { pageMetadata } from "@/lib/seo";
import { pages } from "@/lib/site";

export const metadata = pageMetadata(pages.automation);

// Read at build time: the page shows the same file that lives in the repo.
const gasCode = readFileSync(path.join(process.cwd(), "samples/gas/WeeklyReport.gs"), "utf8");

const overview = [
  { href: "#dashboard", label: "01", title: "広告レポート ダッシュボード", detail: "ダミーデータで操作できる集計画面" },
  { href: "#gas", label: "02", title: "週次レポートのGAS自動化", detail: "集計からPDF化・通知まで毎週自動" },
  { href: "#mcp", label: "03", title: "GA4・Search Console 連携サーバー", detail: "生成AIから解析データを参照する仕組み" },
];

const gasFlow = [
  { title: "集計", detail: "「データ」シートから先週と前週の数値をキャンペーン別に集計" },
  { title: "レポートシート作成", detail: "CTR・CPC・CVR・CPAと前週比を計算し、書式を整えたシートを作成" },
  { title: "PDF化", detail: "レポートシートだけをA4横でPDFにしてGoogleドライブに保存" },
  { title: "メール・チャット通知", detail: "要約とPDFをメールで送付、Google Chatにも要約を投稿" },
  { title: "時間主導トリガー", detail: "毎週月曜の朝に自動実行。人が操作する必要はありません" },
];

const gasPoints = [
  {
    title: "設定はコードの外に置く",
    detail: "通知先・Webhook・保存先フォルダはスクリプトプロパティで管理します。担当者が変わっても、コードを触らずに変更できます。",
  },
  {
    title: "何度実行しても壊れない",
    detail: "同じ週のレポートシートは作り直し、トリガーは既存のものを消してから登録します。手動で再実行しても重複しません。",
  },
  {
    title: "PDFの中身を確定させてから出力",
    detail: "書き込み直後のPDF化で古い内容が出ないよう、出力前に SpreadsheetApp.flush() で反映を確定させています。",
  },
  {
    title: "ダミーデータですぐ試せる",
    detail: "createDummyData を実行すると検証用のデータができるため、本番データをつなぐ前に一連の動作を確認できます。",
  },
];

const mcpPoints = [
  {
    title: "Cloud Run で stateless に動かす",
    detail: "MCP（生成AIと外部ツールをつなぐ規格）のサーバーを、セッションを持たない HTTP サーバーとして Cloud Run に置いています。生成AIのWeb版とローカルの開発環境の両方から同じURLで使えます。",
  },
  {
    title: "Bearer 認証と Secret Manager",
    detail: "エンドポイントは Bearer トークンが一致しなければ 401 を返します。トークンは Secret Manager に置いて Cloud Run に注入し、コードやリポジトリには含めません。Google API へはサービスアカウントで接続し、鍵ファイルは作らず、権限は読み取り専用に絞っています。",
  },
  {
    title: "サイト設定と測定IDの照合",
    detail: "サイトごとに GA4 のプロパティIDと測定IDを持たせ、Admin API で「そのプロパティが期待する測定IDのストリームを持つか」を照合します。IDの取り違えで別サイトの数値を分析する事故を防ぎます。",
  },
  {
    title: "URL Inspection のレート制御",
    detail: "Search Console の URL検査API は、1分あたり・1日あたりの上限がサイトごとにあります。送信間隔をサーバー内で制御し、1日の送信数は Firestore に記録して、上限の手前で止めます。",
  },
  {
    title: "コスト管理",
    detail: "最小インスタンス数を0にして、使っていない時間は課金されない構成です。最大インスタンス数は1に固定してレート制御をプロセス内で完結させ、予算アラートで想定外の課金をメールで検知します。",
  },
  {
    title: "取得に徹し、分析は呼び出し側で",
    detail: "サーバーは定型の分析を持たず、次元・指標・期間・フィルタを指定してデータを返すことに徹しています。分析の切り口を変えるたびにサーバーを改修する必要がありません。",
  },
];

const mcpArch = [
  { title: "生成AI（Claude）", detail: "Web版・開発環境" },
  { title: "MCPサーバー", detail: "Cloud Run／stateless／最小0台" },
  { title: "Google API", detail: "GA4 Data・Admin／Search Console" },
];

export default function AutomationPage() {
  return (
    <>
      <PageIntro
        page={pages.automation}
        heading="自動化サンプル"
        lead="実際の業務で使っている考え方で作ったサンプルです。動かして確かめられます。数値はすべてダミーデータです。"
      />

      <nav aria-label="このページの目次" className="mx-auto max-w-5xl px-5 pt-8">
        <ul className="grid gap-3 md:grid-cols-3">
          {overview.map((o) => (
            <li key={o.href}>
              <a href={o.href} className="block h-full border-t-2 border-ink pt-4 hover:text-accent">
                <span className="text-sm font-bold text-accent">{o.label}</span>
                <span className="mt-1 block font-bold">{o.title}</span>
                <span className="mt-1 block text-sm text-muted">{o.detail}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section
        id="dashboard"
        eyebrow="SAMPLE 01"
        title="広告レポート ダッシュボード"
        lead="広告の数値を毎回スプレッドシートで集計して報告している、という作業を置き換えるための画面です。ダミーデータで実際に操作できます。"
      >
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {[
            "期間（7日・30日・90日）とキャンペーンで絞り込み",
            "費用・クリック・CV・CPAを前期間比つきで表示",
            "日別推移のグラフと、キャンペーン別の表",
            "数値から所見コメントをルールで自動生成",
            "表示中の期間のデータをCSVで出力",
            "サーバー不要。ブラウザだけで動作",
          ].map((t) => (
            <li key={t} className="rounded-lg bg-surface px-4 py-3">
              {t}
            </li>
          ))}
        </ul>
        <Link
          href={pages.dashboard.path}
          className="mt-6 inline-block rounded-full bg-accent px-6 py-3 font-bold text-accent-ink hover:opacity-90"
        >
          ダッシュボードを開く
        </Link>
      </Section>

      <Section
        id="gas"
        eyebrow="SAMPLE 02"
        title="週次レポートのGAS自動化"
        lead="毎週月曜に、先週の広告数値を前週と比べたレポートを作り、PDFにして関係者へ送るまでを自動化するスクリプトです。スプレッドシートに貼り付ければそのまま動きます。"
      >
        <ol className="grid gap-3 md:grid-cols-5">
          {gasFlow.map((s, i) => (
            <li key={s.title} className="border border-ink p-4">
              <p className="text-xs font-bold text-accent">STEP {i + 1}</p>
              <p className="mt-1 text-sm font-bold">{s.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{s.detail}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-10 font-bold">作り方で気をつけていること</h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {gasPoints.map((p) => (
            <li key={p.title} className="border-t-2 border-ink pt-4">
              <p className="font-bold">{p.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.detail}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold">コード全文</h3>
          <CopyButton text={gasCode} />
        </div>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm text-accent">
            コードを表示（{gasCode.split("\n").length}行）
          </summary>
          <div className="mt-3">
            <CodeBlock code={gasCode} lang="javascript" title="WeeklyReport.gs" />
          </div>
        </details>
      </Section>

      <Section
        id="mcp"
        eyebrow="SAMPLE 03"
        title="GA4・Search Console 連携サーバー"
        lead="個人で運営しているサイトの分析用に自作した、生成AIからGA4とSearch Consoleのデータを直接取得するためのサーバーです。ここでは構成だけを紹介します。"
      >
        <ol className="flex flex-col items-stretch gap-2 md:flex-row md:items-center" aria-label="構成">
          {mcpArch.map((a, i) => (
            <li key={a.title} className="flex flex-col items-center gap-2 md:flex-1 md:flex-row">
              <div className="w-full border border-ink p-4 text-center">
                <p className="font-bold">{a.title}</p>
                <p className="mt-1 text-xs text-muted">{a.detail}</p>
              </div>
              {i < mcpArch.length - 1 && (
                <span aria-hidden className="text-muted md:px-1">
                  <span className="md:hidden">↓</span>
                  <span className="hidden md:inline">→</span>
                </span>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          生成AI → サーバーは HTTPS＋Bearer 認証、サーバー → Google API はサービスアカウント（読み取り専用）。トークンは
          Secret Manager、URL検査の送信数は Firestore に保管。
        </p>

        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {mcpPoints.map((p) => (
            <li key={p.title} className="border-t-2 border-ink pt-4">
              <p className="font-bold">{p.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.detail}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted">
          対象サイト名・ドメイン・GCPのプロジェクトID・GA4のプロパティID・エンドポイントURLは掲載していません。
        </p>
      </Section>

      <ContactCta />
    </>
  );
}
