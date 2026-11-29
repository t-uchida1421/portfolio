// Everything a visitor reads about the person lives here, so a change of
// availability or wording happens in one place and every page agrees.
//
// Publishing rule (do not relax): no employer, client or brand names, no
// industry, no real measured figures from the day job, no URLs or screenshots
// of sites operated there. Numbers on this site come from dummy data or from
// measurements of this site itself.

export const site = {
  name: "新川拓哉",
  url: "https://t-uchida.jp",
  role: "Web制作・業務自動化",
  catch: "集客と計測まで見据えて、サイトを作り、作業を自動化します。",
  title: "Web制作・GAS業務自動化｜新川拓哉",
  description:
    "コーポレートサイト・LPの制作と、Googleスプレッドシート／GASによる集計・レポートの自動化を承ります。Webマーケティング（広告運用・SEO・AIO・データ分析）の知見を活かし、集客と計測まで見据えて作ります。",
  avatar: "/avatar.webp",
  // Logo mark (transparent PNG). Favicons are generated from the same mark:
  // src/app/favicon.ico, icon.png, apple-icon.png.
  logo: "/logo.png",
  // Large visual in the top page hero. null = the animated visual built from
  // this site's own samples. Set { src, alt } (e.g. "/hero.webp") to swap in
  // a photo; it gets a slow zoom.
  heroMedia: null as { src: string; alt: string } | null,
  // What sits in the top-left of the animated visual:
  // "insight" = findings typed out, "steps" = 作る→測る→直す lit in turn,
  // "sheet" = the per-campaign mini table.
  heroOverlay: "insight" as "insight" | "steps" | "sheet",
  locale: "ja_JP"
} as const;

// `num` + `unit` are the same facts split for the large-number display.
export const availability = [
  { label: "休日", value: "8時間 / 日", num: "8", unit: "時間/日" },
  { label: "平日", value: "2〜3時間 / 日", num: "2〜3", unit: "時間/日" },
  { label: "返信", value: "当日中にご返信", num: "当日", unit: "中" }
] as const;

export const nav = [
  { href: "/works/", label: "制作サンプル" },
  { href: "/automation/", label: "自動化サンプル" },
  { href: "/profile/", label: "プロフィール" }
] as const;

export type Service = {
  id: string;
  index: string;
  title: string;
  lead: string;
  items: { title: string; detail: string }[];
  link: { href: string; label: string };
};

export const services: Service[] = [
  {
    id: "web",
    index: "01",
    title: "Web制作",
    lead: "コーポレートサイト・サービスサイト・LPを、スマートフォンでの見やすさと検索流入を前提に制作します。",
    items: [
      {
        title: "新規サイト・LPの制作",
        detail: "構成案からの一式制作、またはデザインデータ支給でのコーディング"
      },
      {
        title: "レスポンシブ対応",
        detail: "PC向けのみのサイトをスマートフォン表示に対応"
      },
      {
        title: "既存サイトの改修・リニューアル",
        detail: "ページ追加・文言差し替え・表示速度の改善・構成の見直し"
      },
      {
        title: "SEO・AIOを前提とした構成設計",
        detail:
          "title・description設計、見出し構造、内部リンク、構造化データ、sitemap。AIの回答に引用されやすい文章構成やllms.txtにも対応"
      }
    ],
    link: { href: "/works/", label: "このサイトの設計を見る" }
  },
  {
    id: "automation",
    index: "02",
    title: "業務自動化",
    lead: "毎週・毎月の手作業になっている集計やレポート作成を、Googleスプレッドシート／GASで自動化します。",
    items: [
      {
        title: "集計・レポートの自動化",
        detail: "複数シートやCSVのデータを集計し、決まった形式のレポートに整形"
      },
      {
        title: "定期実行・通知",
        detail: "毎朝・毎週月曜などの自動実行、Gmail・チャットへの結果通知"
      },
      {
        title: "PDF出力・API連携",
        detail: "シートをPDF化して保存・送付、外部サービスのデータを自動取得"
      },
      {
        title: "広告・アクセス解析データの取得と分析",
        detail: "Google広告／GA4／Search Consoleのデータ取得、ダッシュボード化"
      }
    ],
    link: { href: "/automation/", label: "自動化サンプルを見る" }
  }
];

export const skills = [
  {
    group: "Web制作",
    items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS"]
  },
  {
    group: "自動化・データ",
    items: ["Google Apps Script", "Googleスプレッドシート", "Python"]
  },
  {
    group: "マーケティング",
    items: ["Google広告", "GA4", "Search Console", "SEO", "AIO"]
  },
  {
    group: "生成AI",
    items: ["Claude などの生成AI（調査・実装・文章作成の効率化）"]
  }
] as const;

export const steps = [
  {
    title: "ご相談",
    detail: "メッセージ、またはお問い合わせフォームから、現状とやりたいことをお送りください。"
  },
  {
    title: "内容の確認・お見積り",
    detail: "必要な作業を洗い出し、作業範囲・納期・金額をご提示します。不明点はこの段階で質問させてください。"
  },
  {
    title: "制作・実装",
    detail: "途中経過を共有しながら進めます。自動化はダミーデータでの動作確認を経てから本番データに適用します。"
  },
  {
    title: "納品・調整",
    detail: "納品後の修正に対応します。自動化は使い方と設定の変え方をまとめた手順書をお渡しします。"
  }
] as const;

export const samples = [
  {
    href: "/works/",
    kind: "Web制作",
    title: "このサイト",
    detail: "構成・表示速度・SEO・アクセシビリティまで、制作の進め方をこのサイト自体でお見せします。"
  },
  {
    href: "/automation/dashboard/",
    kind: "業務自動化",
    title: "広告レポート ダッシュボード",
    detail: "ダミーデータで実際に操作できます。期間・キャンペーンの切り替えと、所見コメントの自動生成。"
  },
  {
    href: "/automation/#gas",
    kind: "業務自動化",
    title: "週次レポートのGAS自動化",
    detail: "集計 → レポートシート作成 → PDF化 → メール送付までを毎週自動で行うスクリプト。"
  },
  {
    href: "/automation/#mcp",
    kind: "API連携",
    title: "GA4・Search Console 連携サーバー",
    detail: "アクセス解析データを生成AIから直接参照するための、自作のAPI連携サーバーの構成。"
  }
] as const;

// One entry per indexable page. Titles, descriptions, the sitemap and the
// title-design table on /works/ all read from here, so they cannot drift.
// The build check (scripts/check-out.mjs) verifies the generated HTML
// independently instead of trusting this list.
export type PageMeta = {
  path: string;
  /** Page name used in navigation and breadcrumbs. */
  name: string;
  /** <title> before the "｜site name" suffix. The top page uses site.title as is. */
  title: string;
  description: string;
};

export const pages = {
  home: {
    path: "/",
    name: "トップ",
    title: site.title,
    description: site.description
  },
  works: {
    path: "/works/",
    name: "制作サンプル",
    title: "制作サンプル：このサイトの設計と実装",
    description:
      "このサイト自体を制作サンプルとしてお見せします。構成の考え方、title設計、構造化データ、AIO対策、ビルド時の自動検査まで解説します。"
  },
  automation: {
    path: "/automation/",
    name: "自動化サンプル",
    title: "自動化サンプル：GAS・ダッシュボード・API連携",
    description:
      "ダミーデータで動く広告レポートのダッシュボード、週次レポートを自動化するGASのコード、GA4・Search Consoleと連携する自作サーバーの構成を掲載しています。"
  },
  dashboard: {
    path: "/automation/dashboard/",
    name: "広告レポート ダッシュボード",
    title: "広告レポート ダッシュボード（ダミーデータ）",
    description:
      "ダミーデータで実際に操作できる広告レポートのダッシュボードです。期間とキャンペーンの絞り込み、前期間比、日別推移、所見コメントの自動生成、CSV出力に対応しています。"
  },
  profile: {
    path: "/profile/",
    name: "プロフィール",
    title: "プロフィール：経歴・スキル・稼働時間",
    description:
      "Webマーケティング（広告運用・SEO・データ分析・サイト制作・業務自動化）の実務経験と、使用ツール、対応範囲、稼働時間をまとめています。"
  },
  contact: {
    path: "/contact/",
    name: "お問い合わせ",
    title: "お問い合わせ",
    description:
      "Web制作・業務自動化のご相談はこちらから。CrowdWorksでやり取り中の方は、CrowdWorksのメッセージからご連絡ください。当日中にご返信します。"
  },
  privacy: {
    path: "/privacy/",
    name: "プライバシーポリシー",
    title: "プライバシーポリシー",
    description:
      "お問い合わせフォームでお預かりする個人情報の利用目的、管理方法、第三者提供、開示請求の窓口について定めています。"
  }
} as const satisfies Record<string, PageMeta>;

/** Pages that exist but are kept out of the index and the sitemap. */
export const unlistedPages = {
  thanks: {
    path: "/contact/thanks/",
    name: "送信完了",
    title: "送信完了",
    description: "お問い合わせを受け付けました。"
  }
} as const satisfies Record<string, PageMeta>;

export const samplesNote = "このサイト自体と、ダミーデータで実際に動くサンプルで、技術と進め方をご確認いただけます。";

export const contact = {
  formName: "contact",
  crowdworksNote:
    "CrowdWorksでお仕事のご相談・やり取り中の方は、CrowdWorksのメッセージ機能からご連絡ください。契約・お支払いもCrowdWorks上で行います。",
  formNote: "CrowdWorks以外からお越しの方、ご依頼前の簡単なご質問はこちらのフォームからどうぞ。",
  categories: ["Web制作", "業務自動化（GAS・スプレッドシート）", "その他・ご質問"]
} as const;

// Career text is kept free of employer names, industry and measured figures.
export const profile = {
  summary:
    "Webマーケティングの実務で、広告運用・SEO・データ分析に加えて、サイトの制作・改修と、集計やレポート作成の自動化まで自分で手を動かしてきました。この経験を活かして、Web制作とその後の運用改善をお手伝いします。",
  career: [
    {
      label: "実務",
      title: "Webマーケティング",
      detail:
        "Google広告の運用、SEOとAIO、GA4・Search Consoleを使ったデータ分析、担当サイトの制作・改修、GAS・Pythonによる集計とレポートの自動化。"
    },
    {
      label: "個人",
      title: "Webサイトの企画・構築・運用",
      detail:
        "個人でWebサイトを企画・構築・運用。Next.jsでの静的サイト構築、SEO・AIO対策、GA4・Search Consoleのデータを生成AIから参照するためのAPI連携サーバーを自作しています。"
    }
  ],
  strengths: [
    {
      title: "作って終わりにしない",
      detail:
        "広告・SEO・AIO・アクセス解析を日々扱っているため、公開後に計測できること、検索・AI検索・広告から人が来ることまで考えて作ります。"
    },
    {
      title: "手作業を仕組みに置き換える",
      detail:
        "毎週・毎月の集計やレポート作成を、自分の業務で実際に自動化してきました。使う人が設定を変えられる形で納品します。"
    },
    {
      title: "確認しながら進める",
      detail: "作業範囲と不明点を最初に洗い出し、途中経過を共有しながら進めます。連絡は当日中に返信します。"
    }
  ],
  notOffered: ["平日日中の電話・リアルタイムでの打ち合わせ", "ロゴ・イラストなどのグラフィック制作"]
} as const;

// Shown on the top page and emitted as FAQPage structured data: each answer
// is self-contained so it can be quoted on its own (AI answers, snippets).
export const faq = [
  {
    q: "どんな依頼に対応できますか？",
    a: "コーポレートサイト・LPの制作、既存サイトの改修やスマートフォン対応などのWeb制作と、Googleスプレッドシート／GASによる集計・レポート作成の自動化に対応しています。"
  },
  {
    q: "SEOやAI検索（AIO）への対策もお願いできますか？",
    a: "対応できます。title・見出し・内部リンク・構造化データといった検索向けの設計に加えて、AIの回答に引用されやすい文章構成（質問に直接答える書き方）、FAQの構造化データ、llms.txtの設置まで行います。このサイトにも同じ対策を入れて運用しています。"
  }
] as const;

// Top page. The reader is a stranger deciding in seconds whether to ask:
// lead with what they get, not who this is.
export const hero = {
  headline: ["作って終わりにしない", "Web制作から運用改善まで"],
  lead: "作るところから、数字を見て直すところまで一続きで引き受けます。続けるための集計やレポートは自動化します。",
  verbs: [
    { word: "作る", note: "LP・サイトの制作、改修、スマホ対応" },
    { word: "測る", note: "アクセス解析と、集計・レポートの自動化" },
    { word: "直す", note: "数字を見て、ページや導線を改善" }
  ],
  // Jobs around the emblem.
  badge: "WEB PRODUCTION ・ OPERATION ・ SEO / AIO ・ AUTOMATION ・ "
} as const;

/** Requests in the client's own words, and what they receive. */
export const asks = [
  { ask: "LP・サイトを作りたい", get: "スマホで読みやすく、検索とAIに見つかる構成で公開まで", href: "/works/" },
  { ask: "今のサイトを直したい", get: "スマホ対応、表示速度の改善、ページや文言の追加", href: "/works/" },
  {
    ask: "毎週の集計・報告をなくしたい",
    get: "スプレッドシート／GASで、集計からPDF送付まで自動に",
    href: "/automation/#gas"
  },
  {
    ask: "広告やアクセスの数字を見たい",
    get: "広告・GA4のデータを取得し、ひと目で分かる画面に",
    href: "/automation/dashboard/"
  }
] as const;

/** Hamburger menu entries: English label, page name, one-line description. */
export const menu = [
  { href: "/", en: "TOP", label: "トップ", desc: "作る・測る・直す" },
  { href: "/works/", en: "WORKS", label: "制作サンプル", desc: "このサイトの設計と実装" },
  { href: "/automation/", en: "AUTOMATION", label: "自動化サンプル", desc: "ダッシュボード・GAS・API連携" },
  { href: "/profile/", en: "PROFILE", label: "プロフィール", desc: "経歴・スキル・対応範囲" }
] as const;
