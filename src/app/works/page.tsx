import { readFileSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { ContactCta } from "@/components/ContactCta";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { fullTitle, pageMetadata } from "@/lib/seo";
import { pages, samplesNote } from "@/lib/site";

export const metadata = pageMetadata(pages.works);

const checkScript = readFileSync(path.join(process.cwd(), "scripts/check-out.mjs"), "utf8");

const principles = [
  {
    title: "読ませるより、判断できること",
    detail:
      "このサイトを開くのは、提案文を読んだ発注者の方です。数十秒で「頼めるか」を判断できるよう、ファーストビューでは自己紹介を省き、何を引き受けて、頼むと何が変わるか（作る・測る・直す）だけを伝えています。",
  },
  {
    title: "スマートフォンが先",
    detail:
      "提案文からスマートフォンで開かれる前提で、1カラムで上から読めば判断材料がそろう順に並べ、PCでは横に並べ直しています。",
  },
  {
    title: "触って確かめられること",
    detail:
      "説明を読むより、実物を触るほうが早く判断できます。このサイトそのものと、ダミーデータで実際に動くサンプルで、技術と進め方を確かめていただける構成にしました。",
  },
];

const structure = [
  { page: pages.home, role: "何を引き受けて何が変わるかを一目で伝え、サンプルと問い合わせへつなぐ入口" },
  { page: pages.works, role: "Web制作の証明。このページ自体がサイトの設計書を兼ねる" },
  { page: pages.automation, role: "業務自動化の証明。動くもの・コード・構成を段階的に見せる" },
  { page: pages.dashboard, role: "ダミーデータで操作できる、自動化サンプルの実物" },
  { page: pages.profile, role: "経歴・スキル・対応範囲・稼働時間の確認用" },
  { page: pages.contact, role: "CrowdWorks経由の方はメッセージへ、それ以外はフォームへ振り分け" },
];

const seo = [
  {
    title: "canonical と URL の統一",
    detail:
      "全ページが自分自身の正規URLを canonical で指し、URLは末尾スラッシュに統一しています。Netlify の初期サブドメインは独自ドメインへ 301 でリダイレクトし、評価が分散しないようにしています。",
  },
  {
    title: "sitemap.xml と robots.txt",
    detail:
      "sitemap はページ一覧のデータから生成し、送信完了ページなど検索に出す必要のないページは noindex にしたうえで sitemap から外しています。ビルドのたびに全ページが更新されたように見せないよう、lastmod は出力していません。",
  },
  {
    title: "構造化データ",
    detail:
      "トップページに WebSite と Person、下層ページにパンくず（BreadcrumbList）を JSON-LD で出力しています。パンくずは画面表示と同じデータから作るため、見た目と構造化データがずれません。",
  },
  {
    title: "見出し構造",
    detail: "各ページの h1 は1つだけにし、h2・h3 を内容の階層どおりに使っています。h1 が1つであることはビルド時に検査します。",
  },
  {
    title: "404 を正しく返す",
    detail: "存在しないURLには、ステータスコード 404 と、トップ・主要ページへのリンクを持つページを返します。",
  },
];

const aio = [
  {
    title: "質問に直接答える文章",
    detail:
      "AIの回答は、質問に対して完結した答えになっている文を引用します。トップページに「よくある質問」を置き、1つの問いに1つの答えを、前後の文脈がなくても意味が通る形で書いています。",
  },
  {
    title: "FAQ・人物・サイトの構造化データ",
    detail:
      "よくある質問を FAQPage として構造化データにも出力し、誰の何のサイトかを WebSite と Person で明示しています。画面の文章と同じデータから出力するため、内容がずれません。",
  },
  {
    title: "llms.txt",
    detail:
      "サイトの概要・対応範囲・稼働条件・ページ一覧を、AI向けのテキスト（/llms.txt）にまとめています。ページ一覧と同じデータから生成し、ページの追加漏れはビルド時の検査で検出します。",
  },
  {
    title: "AIクローラーを拒否しない",
    detail:
      "robots.txt で、ChatGPT・Claude・Perplexity・Google（Gemini）などのAIクローラーの巡回を明示的に許可しています。すべてのページが静的HTMLなので、JavaScriptを実行しないクローラーでも本文を読めます。",
  },
];

const speed = [
  {
    title: "完全な静的サイト",
    detail:
      "Next.js の静的出力で、すべてのページを事前にHTMLにしています。サーバーで処理を待つ時間がなく、ホスティングも無料枠に収まります。",
  },
  {
    title: "JavaScript は必要な所だけ",
    detail:
      "動きのある部分（ダッシュボード、フォーム、コピーボタン）だけをクライアント側で動かし、それ以外は HTML と CSS だけで表示します。コードの色付けもビルド時に済ませています。",
  },
  {
    title: "Webフォントは見出しだけ",
    detail:
      "本文は端末に入っている日本語フォントで表示し、Webフォントは見出しと大きな数字だけに使っています。フォントはこのサイトから配信し、読み込み中も代わりのフォントで文字が先に表示されるようにしています。",
  },
  {
    title: "キャッシュ",
    detail: "ファイル名にハッシュが付くJS・CSSは1年間キャッシュさせ、再訪問時はほぼ通信なしで表示されます。",
  },
];

const maintain = [
  {
    title: "文言は1か所に集約",
    detail:
      "サービス内容・稼働時間・各ページの title と description は1つのファイルにまとめています。稼働時間を変えるときは1か所の修正で全ページがそろいます。",
  },
  {
    title: "デザインはトークンで管理",
    detail: "色・フォントは CSS のデザイントークンとして1か所で定義し、ページ側はトークン名だけを参照しています。",
  },
  {
    title: "問い合わせフォーム",
    detail:
      "Netlify Forms を使い、サーバーを持たずに受け付けています。受信先のメールアドレスはコードに書かず管理画面で設定し、ボット対策にハニーポットを入れています。",
  },
  {
    title: "アクセシビリティ",
    detail:
      "フォームのラベル、キーボード操作時のフォーカス表示、本文へのスキップリンクを用意しています。グラフはキーボードで日付を移動でき、同じ数値を表でも確認できます。増減は色だけでなく記号と文字でも示しています。",
  },
];

const checks = [
  "<title> が空・サイト名だけ・他ページと重複していないか",
  "description が空・他ページと重複していないか",
  "canonical が自分自身の正規URLを指しているか、og:title が <title> と一致するか",
  "h1 が各ページに1つだけか",
  "内部リンクの飛び先（#付きのページ内リンクを含む）が存在するか",
  "sitemap.xml の URL が、検索に出すページとちょうど一致するか",
  "構造化データ（JSON-LD）が正しいJSONか",
  "llms.txt に、検索に出すすべてのページが載っているか",
  "HTMLにメールアドレスが含まれていないか",
  "問い合わせフォームの項目が、Netlify の検出用フォームと一致しているか",
];

export default function WorksPage() {
  const titleRows = Object.values(pages);
  return (
    <>
      <PageIntro
        page={pages.works}
        heading="制作サンプル：このサイトの設計と実装"
        lead={samplesNote}
      />

      <Section eyebrow="CONCEPT" title="設計の考え方">
        <ul className="grid gap-4 md:grid-cols-3">
          {principles.map((p) => (
            <li key={p.title} className="border-t-2 border-ink pt-4">
              <p className="font-bold">{p.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        eyebrow="STRUCTURE"
        title="ページ構成"
        lead="1ページに1つの役割を持たせ、どのページからも問い合わせに進めるようにしています。"
      >
        <ul className="divide-y divide-line border-y-2 border-ink">
          {structure.map((s) => (
            <li key={s.page.path} className="grid gap-1 p-4 md:grid-cols-[14rem_1fr]">
              <Link href={s.page.path} className="font-bold text-accent hover:underline">
                {s.page.name}
              </Link>
              <p className="text-sm leading-relaxed text-muted">{s.role}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="title"
        eyebrow="SEO"
        title="title・description の設計"
        lead={
          <>
            トップは「名前｜何を頼めるか」、下層は「ページの内容：補足｜名前」の型にそろえ、検索結果でもタブでも内容が分かるようにしています。下の表は、実際に出力している値を同じデータから表示したものです。
          </>
        }
      >
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-surface text-xs">
              <tr>
                <th className="px-4 py-2 font-bold">ページ</th>
                <th className="px-4 py-2 font-bold">title</th>
                <th className="px-4 py-2 font-bold">description（文字数）</th>
              </tr>
            </thead>
            <tbody>
              {titleRows.map((p) => (
                <tr key={p.path} className="border-t border-line align-top">
                  <th scope="row" className="px-4 py-3 font-normal whitespace-nowrap">
                    <code className="text-xs">{p.path}</code>
                  </th>
                  <td className="px-4 py-3 font-bold">{fullTitle(p)}</td>
                  <td className="px-4 py-3 text-muted">
                    {p.description}
                    <span className="ml-1 text-xs whitespace-nowrap">（{[...p.description].length}字）</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section eyebrow="SEO" title="技術的なSEO">
        <ul className="grid gap-4 md:grid-cols-2">
          {seo.map((s) => (
            <li key={s.title} className="border-t-2 border-ink pt-4">
              <p className="font-bold">{s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="aio"
        eyebrow="AIO"
        title="AI検索への対策（AIO）"
        lead="検索結果のAIによる要約や、ChatGPTなどの対話型AIから紹介されることも集客の入口になっています。検索エンジン向けのSEOに加えて、AIに正しく読まれ、引用されるための対策を入れて運用しています。"
      >
        <ul className="grid gap-4 md:grid-cols-2">
          {aio.map((s) => (
            <li key={s.title} className="border-t-2 border-ink pt-4">
              <p className="font-bold">{s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="PERFORMANCE" title="表示速度と運用コスト">
        <ul className="grid gap-4 md:grid-cols-2">
          {speed.map((s) => (
            <li key={s.title} className="border-t-2 border-ink pt-4">
              <p className="font-bold">{s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="build-check"
        eyebrow="QUALITY"
        title="公開前の自動検査"
        lead="「titleが全ページ同じになっていた」といった不具合は、画面を見ても気づけません。そこで、ビルドで出力したHTMLを機械的に検査し、1つでも問題があれば公開そのものを止める仕組みにしています。"
      >
        <ul className="space-y-2">
          {checks.map((c) => (
            <li key={c} className="flex gap-2 text-sm">
              <span aria-hidden className="text-good">
                ✓
              </span>
              {c}
            </li>
          ))}
        </ul>
        <details className="mt-6">
          <summary className="cursor-pointer text-sm text-accent">検査スクリプトを表示</summary>
          <div className="mt-3">
            <CodeBlock code={checkScript} lang="javascript" title="scripts/check-out.mjs" />
          </div>
        </details>
      </Section>

      <Section eyebrow="MAINTENANCE" title="更新しやすさとアクセシビリティ">
        <ul className="grid gap-4 md:grid-cols-2">
          {maintain.map((s) => (
            <li key={s.title} className="border-t-2 border-ink pt-4">
              <p className="font-bold">{s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.detail}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">
          使用技術：Next.js（App Router・静的出力）／TypeScript／Tailwind CSS／Netlify（ホスティング・フォーム）
        </p>
      </Section>

      <ContactCta />
    </>
  );
}
